# hastebin

Rachel's hastebin clone (Next.js, Prisma, SQLite), live at https://paste.rachel.systems.

Anyone with a link can read a paste. Saving a new paste, deleting one and the
admin list (`/admin`) need a sign-in with Lodestar (OpenID Connect).

## Configuration

| Variable | What |
|---|---|
| `DATABASE_URL` | SQLite file, e.g. `file:/data/data.db3`. Mount the whole folder so SQLite's journal sits next to the database. |
| `PORT` | Port to listen on (image default 3000). |
| `PUBLIC_URL` | The site's address, e.g. `https://paste.rachel.systems`. The OIDC callback is `$PUBLIC_URL/api/auth/callback`. |
| `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` | The Lodestar client. S256 PKCE is always used. |
| `ALLOWED_GROUP` | Group that must be in the `groups` claim. |
| `ALLOWED_EMAILS` | Comma-separated addresses that may sign in; the address must also be verified. |
| `SESSION_SECRET` | At least 32 characters; encrypts the session cookie (7 days). |

With any of the sign-in settings missing, sign-in fails and nothing can be saved.

## Building

```sh
docker build -t ghcr.io/scratchyone/hastebin-react:<version> .
docker push ghcr.io/scratchyone/hastebin-react:<version>
```

The image runs as `node` (uid 1000). Run `npx prisma migrate deploy` with the
same `DATABASE_URL` before starting a new version.

## Development

```sh
npm ci
npx prisma generate
npm test
npm run dev
```
