import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArticleBody } from '@/components/site/article-body';
import { Shell } from '@/components/site/shell';
import { PostMeta } from '@/components/site/writing';
import { ReadTracker } from '@/components/site/read-tracker';
import { getMascot, getPost, getPosts, getSite, imageSize } from '@/lib/content';
import { JsonLd } from '@/components/site/json-ld';
import { jsonLd, postImage } from '@/lib/seo';
import '@/styles/article.css';

// Published posts only; any other slug (drafts included) is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const image = postImage(post);
  return {
    title: post.seo.title || post.title,
    description: post.seo.description || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: 'article', url: `/blog/${post.slug}`, publishedTime: post.publishedAt, tags: post.tags, images: [image] },
  };
}

export default async function Article({ params }: Props) {
  const [post, site, mascot] = await Promise.all([getPost((await params).slug), getSite(), getMascot()]);
  if (!post || !site.sections.writing) notFound();
  const cover = post.cover && imageSize(post.cover);
  const { hero } = post;
  const shots = hero.before && hero.after ? [[hero.before, hero.beforeLabel], [hero.after, hero.afterLabel]] : [];
  const pic = hero.image ? imageSize(hero.image) : null;
  return (
    <Shell ember>
      <JsonLd data={jsonLd.blogPosting(post, site)} />
      <article className="article" aria-labelledby="post-h">
        <header className={shots.length || pic ? 'post-hero' : undefined}>
          <div className="ph-top">
            <PostMeta p={post} />
            <h1 id="post-h" className="d">{post.title}</h1>
            <p className="lead">{post.excerpt}</p>
            {hero.hook && <p className="hook">{hero.hook}</p>}
          </div>
          <div className="ph-end">
            {hero.chips.length > 0 && (
              <ul className="chips" aria-label="What changed">
                {hero.chips.map((c) => <li key={c.href + c.text}><a href={c.href} data-ph="blog_chip_clicked" data-ph-slug={post.slug}>{c.text}</a></li>)}
              </ul>
            )}
            {hero.cta.label && hero.cta.href && <a className="demo-btn hero-cta" href={hero.cta.href} data-ph="blog_cta_clicked" data-ph-slug={post.slug}>{hero.cta.label} <span aria-hidden="true">↓</span></a>}
          </div>
          {pic && (
            <figure className="hero-shots hero-pic">
              <Image src={hero.image!} alt={hero.imageAlt ?? ''} width={pic.width} height={pic.height} sizes="(max-width: 860px) 100vw, 520px" priority />
            </figure>
          )}
          {shots.length > 0 && (
            <div className="hero-shots">
              {hero.tag && <span className="demo-tag real">{hero.tag}</span>}
              <div className="hero-pair">
                {shots.map(([src, label], i) => {
                  const size = imageSize(src!);
                  return (
                    <figure key={src} className={i ? 'shot-after' : 'shot-before'}>
                      <div className="hero-phone"><Image src={src!} alt="" width={size.width} height={size.height} sizes="(max-width: 860px) 42vw, 220px" priority /></div>
                      <figcaption>{label}</figcaption>
                    </figure>
                  );
                })}
              </div>
            </div>
          )}
        </header>
        {post.cover && cover && (
          <Image className="cover" src={post.cover} alt={post.coverAlt} width={cover.width} height={cover.height} sizes="(max-width: 860px) 100vw, 900px" priority />
        )}
        <ArticleBody body={post.body} />
        <ReadTracker slug={post.slug} />
        {post.tags.length > 0 && <p className="tags">{post.tags.map((t) => <span key={t}>#{t}</span>)}</p>}
      </article>
      <div className="after">
        <a className="ul" href="/blog">← All articles</a>
        <span className="land l-blog" data-pose="read" data-face="left" data-bub="left" data-say={mascot.lines.writing}></span>
      </div>
    </Shell>
  );
}
