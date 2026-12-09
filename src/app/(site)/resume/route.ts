import { getSite } from '@/lib/content';

// Permanent URL for the résumé: always points at the PDF currently set in the admin.
export const dynamic = 'force-static';

export async function GET() {
  const { resume } = await getSite();
  if (!resume) return new Response('Not found', { status: 404 });
  return new Response(null, { status: 302, headers: { Location: resume } });
}
