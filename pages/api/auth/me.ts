import type { NextApiRequest, NextApiResponse } from 'next';
import { currentUser } from '../../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  const user = await currentUser(req, res);
  res.status(200).json({ signedIn: !!user, email: user?.email ?? null });
}
