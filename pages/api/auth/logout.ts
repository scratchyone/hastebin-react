import type { NextApiRequest, NextApiResponse } from 'next';
import { session, sameOrigin } from '../../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!sameOrigin(req)) return res.status(403).end();
  (await session(req, res)).destroy();
  res.status(204).end();
}
