import type { MetadataRoute } from 'next';
import { CONTENT_ROOT, contentAt } from '@/lib/content';
import { sitemapEntries } from '@/lib/seo';

export default function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries(contentAt(CONTENT_ROOT));
}
