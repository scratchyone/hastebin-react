import type { IncomingMessage, ServerResponse } from 'http';
import { getIronSession, type SessionOptions } from 'iron-session';
import * as oidc from 'openid-client';

// Creating, deleting and listing pastes needs a Lodestar (OIDC) sign-in.
// Reading a paste never does. All settings come from the environment; when
// any is missing, sign-in fails and nothing can be created (fail closed).

export interface Viewer {
  email: string;
  name?: string;
}

interface SessionData {
  user?: Viewer;
}

interface FlowData {
  state?: string;
  verifier?: string;
  next?: string;
}

const SESSION_TTL = 60 * 60 * 24 * 7;
const FLOW_TTL = 60 * 15;

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export function publicUrl(): string {
  return env('PUBLIC_URL').replace(/\/+$/, '');
}

function cookieOptions(cookieName: string, ttl: number): SessionOptions {
  return {
    cookieName,
    password: env('SESSION_SECRET'),
    ttl,
    cookieOptions: {
      httpOnly: true,
      secure: publicUrl().startsWith('https://'),
      sameSite: 'lax',
      path: '/',
    },
  };
}

type Req = IncomingMessage;
type Res = ServerResponse;

export function session(req: Req, res: Res) {
  return getIronSession<SessionData>(req, res, cookieOptions('paste_session', SESSION_TTL));
}

function flow(req: Req, res: Res) {
  return getIronSession<FlowData>(req, res, cookieOptions('paste_signin', FLOW_TTL));
}

export async function currentUser(req: Req, res: Res): Promise<Viewer | null> {
  try {
    const s = await session(req, res);
    return s.user && allowed(s.user.email) ? s.user : null;
  } catch {
    return null;
  }
}

function allowedEmails(): string[] {
  return (process.env.ALLOWED_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function allowed(email: string | undefined): boolean {
  return !!email && allowedEmails().includes(email.toLowerCase());
}

let configPromise: Promise<oidc.Configuration> | null = null;
function config(): Promise<oidc.Configuration> {
  if (!configPromise) {
    configPromise = oidc
      .discovery(new URL(env('OIDC_ISSUER')), env('OIDC_CLIENT_ID'), env('OIDC_CLIENT_SECRET'))
      .catch((e) => {
        configPromise = null;
        throw e;
      });
  }
  return configPromise;
}

const redirectUri = () => `${publicUrl()}/api/auth/callback`;

// Only same-site paths: "/x" but never "//host" or "/\host".
export function safeNext(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/';
  if (value.startsWith('//') || value.startsWith('/\\')) return '/';
  return value;
}

export async function startSignIn(req: Req, res: Res, next: string): Promise<string> {
  const cfg = await config();
  const f = await flow(req, res);
  f.state = oidc.randomState();
  f.verifier = oidc.randomPKCECodeVerifier();
  f.next = safeNext(next);
  await f.save();
  return oidc
    .buildAuthorizationUrl(cfg, {
      redirect_uri: redirectUri(),
      scope: 'openid email profile groups',
      code_challenge: await oidc.calculatePKCECodeChallenge(f.verifier),
      code_challenge_method: 'S256',
      state: f.state,
    })
    .toString();
}

export class SignInRefused extends Error {}

export async function finishSignIn(req: Req, res: Res): Promise<string> {
  const cfg = await config();
  const f = await flow(req, res);
  const { state, verifier, next } = f;
  f.destroy();
  if (!state || !verifier) throw new SignInRefused('The sign-in expired. Start it again.');
  const tokens = await oidc.authorizationCodeGrant(cfg, new URL(req.url || '/', publicUrl()), {
    pkceCodeVerifier: verifier,
    expectedState: state,
    idTokenExpected: true,
  });
  const claims: Record<string, unknown> = tokens.claims() ?? {};
  const email = typeof claims.email === 'string' ? claims.email : undefined;
  const groups: unknown[] = Array.isArray(claims.groups) ? claims.groups : [];
  if (claims.email_verified !== true || !allowed(email) || !groups.includes(env('ALLOWED_GROUP'))) {
    throw new SignInRefused('This Lodestar account may not create pastes here.');
  }
  const s = await session(req, res);
  s.user = { email: email!, name: typeof claims.name === 'string' ? claims.name : undefined };
  await s.save();
  return safeNext(next);
}

// Requests that change something must come from this site's own pages.
export function sameOrigin(req: Req): boolean {
  const site = req.headers['sec-fetch-site'];
  if (site) return site === 'same-origin';
  const origin = req.headers.origin;
  return !origin || origin === publicUrl();
}
