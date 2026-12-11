import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Shell } from '@/components/site/shell';
import { PostList } from '@/components/site/writing';
import { getPosts, getSite } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Articles on engineering, AI and building products.',
  alternates: { canonical: '/blog', types: { 'application/rss+xml': '/blog/feed.xml' } },
};

export default async function BlogIndex() {
  const [site, posts] = await Promise.all([getSite(), getPosts()]);
  if (!site.sections.writing || posts.length === 0) notFound();
  return (
    <Shell>
      <section className="blog bloglist" aria-labelledby="blog-h">
        <p className="eyebrow">Writing</p>
        <h1 id="blog-h" className="d sm">Things I’m thinking about.</h1>
        <PostList posts={posts} />
      </section>
    </Shell>
  );
}
