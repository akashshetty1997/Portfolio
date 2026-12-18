// Search and AI discoverability, built only from published, visible content (via lib/content).
import { contentAt, hasPage, type Post, type Project } from './content.ts';
import { FAMILIES, PATTERNS, sectionOf } from './library.ts';
import { uxTerms } from './library-vocab.ts';

type Content = ReturnType<typeof contentAt>;
type Site = Awaited<ReturnType<Content['getSite']>>;

export const SITE_URL = 'https://www.iamakashshetty.com';
export const abs = (path: string) => (path.startsWith('http') ? path : `${SITE_URL}${path}`);
// The CMS share image when set, else the generated card at /og.png.
export const ogImage = (site: Site) => site.seo.ogImage ?? '/og.png';
// A post's share image: the CMS one, else its cover, else the card generated at /blog/<slug>/og.png.
export const postImage = (p: Pick<Post, 'slug' | 'cover' | 'seo'>) => p.seo.ogImage ?? p.cover ?? `/blog/${p.slug}/og.png`;
export const hasBlog = (site: Site, posts: Post[]) => site.sections.writing && posts.length > 0;

/* ---------- robots ---------- */
const PRIVATE = ['/keystatic', '/api'];
const SEARCH = ['Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot'];
const AI_SEARCH = ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User'];
const AI_TRAINING = ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'meta-externalagent', 'Bytespider'];

type Rule = { userAgent: string | string[]; allow?: string | string[]; disallow?: string | string[] };

// A crawler hint, not security: drafts and the admin are protected by lib/content and GitHub auth.
export function crawlerRules(allowAiTraining: boolean): Rule[] {
  return [
    { userAgent: [...SEARCH, ...AI_SEARCH], allow: '/', disallow: PRIVATE },
    allowAiTraining ? { userAgent: AI_TRAINING, allow: '/', disallow: PRIVATE } : { userAgent: AI_TRAINING, disallow: '/' },
    { userAgent: '*', allow: '/', disallow: PRIVATE },
  ];
}

/* ---------- sitemap, feed, llms.txt ---------- */
export async function sitemapEntries(c: Content): Promise<{ url: string; lastModified?: string }[]> {
  const [site, projects, posts] = await Promise.all([c.getSite(), c.getProjects(), c.getPosts()]);
  const blog = hasBlog(site, posts);
  return [
    { url: abs('/') },
    ...projects.filter(hasPage).map((p) => ({ url: abs(`/projects/${p.slug}`) })),
    ...(blog ? [{ url: abs('/blog'), lastModified: posts[0].publishedAt }] : []),
    ...(blog ? posts.map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: p.publishedAt })) : []),
    { url: abs('/library') },
    ...FAMILIES.map((f) => ({ url: abs(`/library/components/${f.slug}`) })),
    ...PATTERNS.map((p) => ({ url: abs(`/library/${sectionOf(p)}/${p.slug}`) })),
    ...uxTerms().map((x) => ({ url: abs(`/library/interaction/${x.id}`) })),
  ];
}

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function rssFeed(c: Content): Promise<string> {
  const [site, all] = await Promise.all([c.getSite(), c.getPosts()]);
  const posts = site.sections.writing ? all : [];
  const items = posts.map((p) => `    <item>
      <title>${xml(p.title)}</title>
      <link>${abs(`/blog/${p.slug}`)}</link>
      <guid isPermaLink="true">${abs(`/blog/${p.slug}`)}</guid>
      <pubDate>${new Date(`${p.publishedAt}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${xml(p.excerpt)}</description>${p.category ? `\n      <category>${xml(p.category)}</category>` : ''}
    </item>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(site.name)} · Writing</title>
    <link>${abs('/blog')}</link>
    <atom:link href="${abs('/blog/feed.xml')}" rel="self" type="application/rss+xml"/>
    <description>${xml(site.seo.description)}</description>
    <language>en</language>
${items.join('\n')}
  </channel>
</rss>
`;
}

const linkList = (links: Project['links']) =>
  (Object.entries(links) as [string, string | null][]).filter(([, u]) => u).map(([k, u]) => `${k} ${u}`).join(', ');
const since = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export async function llmsTxt(c: Content): Promise<string> {
  const [site, projects, posts, experience, education] = await Promise.all([c.getSite(), c.getProjects(), c.getPosts(), c.getExperience(), c.getEducation()]);
  const built = projects.filter((p) => p.kind !== 'open-source');
  const oss = projects.filter((p) => p.kind === 'open-source');
  const socials = site.socials.filter((s) => s.url).map((s) => `${s.label}: ${s.url}`);
  const out = [
    `# ${site.name}`,
    '',
    `> ${site.role} ${site.location}.${site.availability.open && site.availability.label ? ` ${site.availability.label}.` : ''}`,
    '',
    [`Email: ${site.email}`, ...socials, `Resume: ${abs('/resume')}`].map((l) => `- ${l}`).join('\n'),
    '',
    '## Projects',
    ...built.map((p) => {
      const title = hasPage(p) ? `[${p.title}](${abs(`/projects/${p.slug}`)})` : p.title;
      const role = p.role ? ` Role: ${p.role}${p.current ? ' (current)' : ''}.` : '';
      const links = linkList(p.links);
      const line = p.oneLiner ? `: ${p.oneLiner.replace(/\.$/, '')}` : '';
      return `- ${title} (${p.kind} project)${line}.${role}${links ? ` Links: ${links}` : ''}`;
    }),
  ];
  if (site.sections.openSource && oss.length) {
    out.push('', '## Open-source contributions');
    for (const p of oss) {
      out.push(`- ${p.organisation || p.title}${p.since ? ` (contributor since ${since(p.since)})` : ''}: ${p.summary || p.oneLiner}${p.links.repo ? ` Repository: ${p.links.repo}` : ''}`);
      for (const pr of p.pullRequests) out.push(`  - Merged PR: [${pr.title}](${pr.url})`);
    }
  }
  if (experience.length) out.push('', '## Experience', ...experience.map((r) => `- ${r.title}, ${r.org}${r.start ? ` (${r.start} – ${r.end || 'present'})` : ''}`));
  if (education.length) out.push('', '## Education', ...education.map((r) => `- ${r.title}, ${r.org} (${r.start} – ${r.end})`));
  if (site.sections.writing && posts.length) out.push('', '## Writing', ...posts.map((p) => `- [${p.title}](${abs(`/blog/${p.slug}`)}): ${p.excerpt}`));
  return out.join('\n') + '\n';
}

/* ---------- JSON-LD ---------- */
export const serializeJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

const youtubeId = (u: string) => (u.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
const personRef = (site: Site) => ({ '@type': 'Person', '@id': `${SITE_URL}/#person`, name: site.name, url: SITE_URL });

export const jsonLd = {
  profilePage(site: Site, education: readonly { org: string }[], skills: readonly { items: readonly string[] }[]) {
    return {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: SITE_URL,
      mainEntity: {
        ...personRef(site),
        jobTitle: site.role.replace(/\.$/, ''),
        email: `mailto:${site.email}`,
        address: { '@type': 'PostalAddress', addressLocality: site.location },
        ...(site.about.portrait && { image: abs(site.about.portrait) }),
        sameAs: site.socials.flatMap((s) => (s.url ? [s.url] : [])),
        alumniOf: education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.org })),
        knowsAbout: skills.flatMap((g) => g.items).slice(0, 30),
      },
    };
  },
  blogPosting(post: Post, site: Site) {
    const image = postImage(post);
    return {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.seo.description || post.excerpt,
      datePublished: post.publishedAt,
      url: abs(`/blog/${post.slug}`),
      mainEntityOfPage: abs(`/blog/${post.slug}`),
      author: personRef(site),
      image: abs(image),
      ...(post.category && { articleSection: post.category }),
      ...(post.tags.length && { keywords: post.tags.join(', ') }),
    };
  },
  project(p: Project, site: Site): object[] {
    const out: object[] = [];
    if (p.kind === 'open-source') {
      out.push({
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: p.organisation || p.title,
        description: p.summary || p.oneLiner,
        ...(p.links.repo && { codeRepository: p.links.repo }),
        ...(p.links.website && { url: p.links.website }),
        contributor: personRef(site),
      });
    } else {
      const os = [p.links.appStore && 'iOS', p.links.googlePlay && 'Android'].filter(Boolean).join(', ');
      out.push({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: p.title,
        description: p.oneLiner,
        url: abs(`/projects/${p.slug}`),
        ...(p.logo && { image: abs(p.logo) }),
        ...(os && { operatingSystem: os, applicationCategory: 'MobileApplication' }),
        sameAs: [p.links.website, p.links.appStore, p.links.googlePlay, p.links.repo].filter(Boolean),
        creator: personRef(site),
      });
    }
    if (p.video) {
      const id = p.video.kind === 'youtube' ? youtubeId(p.video.src) : undefined;
      out.push({
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: p.video.caption || `${p.title} demo`,
        description: p.oneLiner || p.video.caption,
        ...(p.video.thumbnail && { thumbnailUrl: abs(p.video.thumbnail) }),
        ...(id ? { embedUrl: `https://www.youtube.com/embed/${id}`, url: `https://www.youtube.com/watch?v=${id}` } : { contentUrl: abs(p.video.src) }),
      });
    }
    return out;
  },
};
