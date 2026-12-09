import type { Post } from '@/lib/content';

export const postDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

// Hidden entirely until the first post is published.
export function Writing({ posts, line }: { posts: Post[]; line: string }) {
  if (posts.length === 0) return null;
  return (
    <section id="blog" className="blog" aria-labelledby="blog-h">
      <p className="eyebrow">Writing</p>
      <h2 id="blog-h" className="d sm">Things I’m thinking about.</h2>
      <div className="posts">
        <span className="land l-blog" data-pose="read" data-face="left" data-bub="left" data-say={line}></span>
        {posts.map((p) => (
          <a className="post" key={p.slug} href={`/blog/${p.slug}`}>
            <p className="pm">
              {p.category && <span className="cat">{p.category}</span>}
              <time dateTime={p.publishedAt}>{postDate(p.publishedAt)}</time>
              <span>{p.readingTime} min read</span>
            </p>
            <div><h3>{p.title}</h3><p className="mut">{p.excerpt}</p></div>
            <span className="go" aria-hidden="true">→</span>
          </a>
        ))}
      </div>
      <a className="ul allp" href="/blog">Read all articles →</a>
    </section>
  );
}
