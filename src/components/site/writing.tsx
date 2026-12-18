import type { Post } from '@/lib/content';

export const postDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function PostMeta({ p }: { p: Post }) {
  return (
    <p className="pm">
      {p.category && <span className="cat">{p.category}</span>}
      <time dateTime={p.publishedAt}>{postDate(p.publishedAt)}</time>
      <span>{p.readingTime} min read</span>
    </p>
  );
}

// The post rows shared by the home Writing section and /blog; `land` adds Ember's reading spot.
export function PostList({ posts, line }: { posts: Post[]; line?: string }) {
  return (
    <div className="posts">
      {line !== undefined && <span className="land l-blog" data-pose="read" data-face="left" data-bub="left" data-say={line}></span>}
      {posts.map((p) => (
        <a className="post" key={p.slug} href={`/blog/${p.slug}`} data-ph="blog_post_clicked" data-ph-slug={p.slug}>
          <PostMeta p={p} />
          <div><h3>{p.title}</h3><p className="mut">{p.excerpt}</p></div>
          <span className="go" aria-hidden="true">→</span>
        </a>
      ))}
    </div>
  );
}

// Hidden entirely until the first post is published.
export function Writing({ posts, line }: { posts: Post[]; line: string }) {
  if (posts.length === 0) return null;
  return (
    <section id="blog" className="blog" aria-labelledby="blog-h">
      <p className="eyebrow">Writing</p>
      <h2 id="blog-h" className="d sm">Things I’m thinking about.</h2>
      <PostList posts={posts} line={line} />
      <a className="ul allp" href="/blog">Read all articles →</a>
    </section>
  );
}
