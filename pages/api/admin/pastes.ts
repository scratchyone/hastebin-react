import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../components/db';
import { currentUser } from '../../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  if (!(await currentUser(req, res))) return res.status(401).json({ message: 'Sign in first' });
  const pastes: { id: string; timestamp: Date; characters: number }[] = await prisma.$queryRaw`
    SELECT id, timestamp, length(text) AS characters FROM Document ORDER BY timestamp ASC`;
  res.status(200).json({
    pastes: pastes.map((p) => ({
      id: p.id,
      timestamp: formatAge(new Date(p.timestamp).getTime()),
      characters: Number(p.characters),
    })),
  });
}

function formatAge(timestamp: number) {
  const difference = Date.now() - timestamp;
  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (parts.length === 0) return 'Just now';
  const last = parts.pop();
  return parts.length === 0 ? last + ' ago' : parts.join(', ') + ', and ' + last + ' ago';
}
