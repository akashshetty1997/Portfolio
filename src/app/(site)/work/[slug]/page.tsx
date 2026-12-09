import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleBody } from '@/components/site/article-body';
import { OpenSource } from '@/components/site/open-source';
import { Shell } from '@/components/site/shell';
import { Feature } from '@/components/site/work';
import { JsonLd } from '@/components/site/json-ld';
import { getProjects, getSite, hasPage } from '@/lib/content';
import { jsonLd, ogImage } from '@/lib/seo';
import '@/styles/article.css';

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProjects()).filter(hasPage).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getProjects()).find((p) => p.slug === slug && hasPage(p));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [p, site] = await Promise.all([find((await params).slug), getSite()]);
  if (!p) return {};
  return {
    title: p.title,
    description: p.oneLiner || p.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { images: [p.video?.thumbnail ?? p.screens[0]?.src ?? ogImage(site)] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const [p, site] = await Promise.all([find((await params).slug), getSite()]);
  if (!p) notFound();
  return (
    <Shell>
      {jsonLd.project(p, site).map((d, i) => <JsonLd key={i} data={d} />)}
      {p.kind === 'open-source' ? (
        <OpenSource projects={[p]} heading="h1" />
      ) : (
        <section className="work-page" aria-label={p.title}>
          <p className="eyebrow"><a href="/#work">Things I’ve built</a></p>
          <Feature p={p} index={0} heading="h1" />
        </section>
      )}
      {p.body.children?.length > 0 && (
        <div className="article"><ArticleBody body={p.body} /></div>
      )}
    </Shell>
  );
}
