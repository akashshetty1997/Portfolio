import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { CONTENT_ROOT, publishedMedia } from '@/lib/content';

// Only files referenced by published, visible entries get a URL; drafts' media stays unreachable.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await publishedMedia()).map((p) => ({ path: p.split('/') }));
}

const TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const rel = (await params).path.join('/');
  if (!(await publishedMedia()).includes(rel)) return new Response('Not found', { status: 404 });
  const body = await readFile(join(CONTENT_ROOT, 'content/media', rel));
  const ext = extname(rel).toLowerCase();
  return new Response(new Uint8Array(body), {
    headers: {
      'Content-Type': TYPES[ext] ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=3600',
      // An uploaded SVG must not run script on this origin. PDFs are exempt: a sandbox stops the browser's PDF viewer.
      ...(ext !== '.pdf' && { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" }),
    },
  });
}
