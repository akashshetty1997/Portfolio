import type { MetadataRoute } from 'next';
import { getSite } from '@/lib/content';
import { abs, crawlerRules } from '@/lib/seo';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSite();
  return { rules: crawlerRules(site.allowAiTraining), sitemap: abs('/sitemap.xml') };
}
