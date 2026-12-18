import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LibraryLayout } from '@/components/library/library-layout';
import { Shell } from '@/components/site/shell';
import { getSite } from '@/lib/content';
import { ogImage } from '@/lib/seo';
import { FAMILIES, findFamily, findPattern, findTerm, PATTERNS, sectionOf, type Section } from '@/lib/library';
import { uxTerms } from '@/lib/library-vocab';
import '@/styles/library.css';

export const dynamicParams = false;
export const generateStaticParams = () => [
  ...FAMILIES.map((f) => ({ section: 'components', slug: f.slug })),
  ...PATTERNS.map((p) => ({ section: sectionOf(p), slug: p.slug })),
  ...uxTerms().map((x) => ({ section: 'interaction', slug: x.id })),
];

type Props = { params: Promise<{ section: string; slug: string }> };
const resolve = async (params: Props['params']) => {
  const { section, slug } = await params;
  if (section === 'components') return { family: findFamily(slug) };
  if (section === 'interaction') { const term = findTerm(slug); return { term: term?.ux ? term : undefined }; }
  return { pattern: findPattern(section, slug) };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, slug } = await params;
  const { family, pattern, term } = await resolve(params);
  const url = `/library/${section}/${slug}`;
  // Its own openGraph stops the homepage's preview title/description from being inherited.
  const canonical = { alternates: { canonical: url }, openGraph: { url, images: [ogImage(await getSite())] } };
  if (term) return { title: `${term.name}: what it means and what to tell your AI`, description: term.plain, ...canonical };
  const item = family ?? pattern;
  if (!item) return {};
  const aka = item.aliases.length ? ` (also called ${item.aliases.map((a) => a.name).join(', ')})` : '';
  const more = family?.boards ? ' Learn the name of every part and state, and copy a prompt for any AI tool.' : family ? (family.variations.length === 1 ? ' See it live with a copyable prompt.' : ` ${family.variations.length} variations, each live with a copyable prompt.`) : ' See it live and copy a prompt for any AI tool.';
  return { title: `${item.name}${aka}`, description: `${item.summary}${more}`, ...canonical };
}

export default async function LibraryItemPage({ params }: Props) {
  const { section, slug } = await params;
  const { family, pattern, term } = await resolve(params);
  if (!family && !pattern && !term) notFound();
  return <Shell><LibraryLayout section={section as Section} slug={slug} /></Shell>;
}
