import type { NextApiRequest, NextApiResponse } from 'next';
import { startSignIn } from '../../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    res.redirect(302, await startSignIn(req, res, String(req.query.next || '/')));
  } catch (e) {
    console.error('sign-in start failed', e);
    res.status(503).send('Lodestar sign-in is unavailable right now.');
  }
}
