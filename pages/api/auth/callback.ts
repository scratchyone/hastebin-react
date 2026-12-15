import type { NextApiRequest, NextApiResponse } from 'next';
import { finishSignIn, SignInRefused } from '../../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    res.redirect(302, await finishSignIn(req, res));
  } catch (e) {
    if (e instanceof SignInRefused) return res.status(403).send(e.message);
    console.error('sign-in callback failed', e);
    res.status(400).send('The Lodestar sign-in failed. Go back and try again.');
  }
}
