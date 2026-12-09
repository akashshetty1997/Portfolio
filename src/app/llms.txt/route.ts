import { CONTENT_ROOT, contentAt } from '@/lib/content';
import { llmsTxt } from '@/lib/seo';

export const dynamic = 'force-static';

export async function GET() {
  return new Response(await llmsTxt(contentAt(CONTENT_ROOT)), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
