import { prisma } from '../../components/db';

export default function Raw() {
  return null;
}

export async function getServerSideProps(ctx) {
  const realId = String(ctx.params.id).split('.')[0];
  const paste = await prisma.document.findUnique({
    where: { id: realId },
    select: { text: true },
  });
  if (!paste) return { notFound: true };
  ctx.res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  ctx.res.setHeader('X-Robots-Tag', 'noindex');
  ctx.res.end(paste.text);
  return { props: {} };
}
