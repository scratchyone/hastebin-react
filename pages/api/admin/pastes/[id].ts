import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../../components/db';
import { currentUser, sameOrigin } from '../../../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') return res.status(405).end();
  if (!sameOrigin(req)) return res.status(403).end();
  if (!(await currentUser(req, res))) return res.status(401).json({ message: 'Sign in first' });
  const { count } = await prisma.document.deleteMany({ where: { id: String(req.query.id) } });
  res.status(count ? 200 : 404).send(count ? 'Paste deleted' : 'No such paste');
}
