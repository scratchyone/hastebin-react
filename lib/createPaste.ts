import { prisma } from '../components/db';
import { Document } from '@prisma/client';
import { createKey } from './keys';

export const MAX_PASTE_BYTES = 5 * 1024 * 1024;

export async function createPaste(text: string): Promise<Document> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = createKey();
    const existing = await prisma.document.findUnique({ where: { id }, select: { id: true } });
    if (existing) continue;
    return prisma.document.create({ data: { id, text } });
  }
  throw new Error('Could not find a free key');
}
