import { CONTENT_ROOT, contentAt, getPosts, getSite } from '@/lib/content';
import { hasBlog, rssFeed } from '@/lib/seo';

export const dynamic = 'force-static';

// Same rule as /blog: no published posts (or writing switched off) means no feed.
export async function GET() {
  const [site, posts] = await Promise.all([getSite(), getPosts()]);
  if (!hasBlog(site, posts)) return new Response('Not found', { status: 404 });
  return new Response(await rssFeed(contentAt(CONTENT_ROOT)), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
