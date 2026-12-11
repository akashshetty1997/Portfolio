import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArticleBody } from '@/components/site/article-body';
import { Shell } from '@/components/site/shell';
import { PostMeta } from '@/components/site/writing';
import { getMascot, getPost, getPosts, getSite, imageSize } from '@/lib/content';
import { JsonLd } from '@/components/site/json-ld';
import { jsonLd, ogImage } from '@/lib/seo';
import '@/styles/article.css';

// Published posts only; any other slug (drafts included) is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [post, site] = await Promise.all([getPost((await params).slug), getSite()]);
  if (!post) return {};
  const image = post.seo.ogImage ?? post.cover ?? ogImage(site);
  return {
    title: post.seo.title || post.title,
    description: post.seo.description || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: 'article', publishedTime: post.publishedAt, tags: post.tags, images: [image] },
  };
}

export default async function Article({ params }: Props) {
  const [post, site, mascot] = await Promise.all([getPost((await params).slug), getSite(), getMascot()]);
  if (!post || !site.sections.writing) notFound();
  const cover = post.cover && imageSize(post.cover);
  return (
    <Shell ember>
      <JsonLd data={jsonLd.blogPosting(post, site)} />
      <article className="article" aria-labelledby="post-h">
        <header>
          <PostMeta p={post} />
          <h1 id="post-h" className="d">{post.title}</h1>
          <p className="lead">{post.excerpt}</p>
        </header>
        {post.cover && cover && (
          <Image className="cover" src={post.cover} alt={post.coverAlt} width={cover.width} height={cover.height} sizes="(max-width: 860px) 100vw, 900px" priority />
        )}
        <ArticleBody body={post.body} />
        {post.tags.length > 0 && <p className="tags">{post.tags.map((t) => <span key={t}>#{t}</span>)}</p>}
      </article>
      <div className="after">
        <a className="ul" href="/blog">← All articles</a>
        <span className="land l-blog" data-pose="read" data-face="left" data-bub="left" data-say={mascot.lines.writing}></span>
      </div>
    </Shell>
  );
}
