import type { NextApiRequest, NextApiResponse } from 'next';
import { createPaste, MAX_PASTE_BYTES } from '../../lib/createPaste';
import { currentUser, sameOrigin } from '../../lib/auth';

export const config = {
  api: { bodyParser: { sizeLimit: '6mb' } },
};

// POST /api/documents with JSON {"text": "..."}, or a plain-text body (also
// at POST /documents, haste-server's address). Needs a Lodestar sign-in.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Expected POST' });
  }
  if (!sameOrigin(req)) return res.status(403).json({ message: 'Cross-site request refused' });
  if (!(await currentUser(req, res))) {
    return res.status(401).json({ message: 'Sign in with Lodestar to save a paste' });
  }
  const text = typeof req.body === 'string' ? req.body : req.body?.text;
  if (typeof text !== 'string' || text.length === 0) {
    return res.status(400).json({ message: 'Nothing to save' });
  }
  if (Buffer.byteLength(text) > MAX_PASTE_BYTES) {
    return res.status(413).json({ message: 'Paste is too large' });
  }
  const paste = await createPaste(text);
  res.status(200).json({ key: paste.id });
}
