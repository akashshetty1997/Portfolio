// The only module that reads Keystatic content. Drafts and hidden entries are dropped here,
// so nothing downstream (pages, sitemap, feed, media) can expose them.
import { createReader } from '@keystatic/core/reader';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import config from '../../keystatic.config.ts';

export type Kind = 'personal' | 'professional' | 'open-source';
export type Aspect = '16/9' | '9/16' | '1/1' | '4/5';
export type Video = { kind: 'youtube' | 'file'; src: string; thumbnail: string | null; caption: string; aspect: Aspect };
// Markdoc AST node as stored by Keystatic; rendered by src/lib/markdoc.tsx.
export type Body = { type: string; tag?: string; attributes: Record<string, unknown>; children: Body[] };

export type Project = {
  slug: string;
  title: string;
  kind: Kind;
  role: string;
  current: boolean;
  status: string;
  oneLiner: string;
  facts: { value: string; label: string }[];
  stack: string[];
  featured: boolean;
  order: number;
  logo: string | null;
  stage: 'ring' | 'brand';
  screens: { src: string; alt: string }[];
  screensNote: string;
  links: { website: string | null; appStore: string | null; googlePlay: string | null; repo: string | null };
  video: Video | null;
  organisation: string;
  since: string | null;
  summary: string;
  pullRequests: { title: string; url: string }[];
  body: Body;
};

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  category: string | null;
  tags: string[];
  cover: string | null;
  coverAlt: string;
  seo: { title: string; description: string; ogImage: string | null };
  hero: {
    hook: string; tag: string; image?: string | null; imageAlt?: string; before: string | null; beforeLabel: string; after: string | null; afterLabel: string;
    chips: { text: string; href: string }[]; cta: { label: string; href: string };
  };
  readingTime: number;
  body: Body;
};

export type Role = {
  slug: string;
  org: string;
  title: string;
  start: string;
  end: string;
  highlights: string[];
  onPath: boolean;
  pathLabel: string;
  order: number;
};

// Where content/ lives; CONTENT_ROOT lets e2e checks build the site from test fixtures.
export const CONTENT_ROOT = process.env.CONTENT_ROOT ?? process.cwd();
const MAX_FEATURED = 3;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;

export function readingTime(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

// Projects with something to say get a /work page; link-only entries would be thin pages.
export const hasPage = (p: Project) => Boolean(p.oneLiner || p.summary || p.body.children?.length);

export function latestPosts(posts: Post[], n = 3): Post[] {
  return posts.slice(0, n);
}

// Intrinsic size of a /media/... image, so <img> gets width/height and the layout never shifts.
export function imageSize(src: string, root = CONTENT_ROOT): { width: number; height: number } {
  const b = readFileSync(join(root, 'content', src));
  const ascii = (at: number, n: number) => b.toString('latin1', at, at + n);
  if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') {
    const chunk = ascii(12, 4);
    if (chunk === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (chunk === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === 'VP8X') return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
  }
  if (b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length; ) {
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  const svg = ascii(0, 2048);
  const vb = svg.match(/viewBox="[\d.\s-]*?\s([\d.]+)\s+([\d.]+)"/);
  if (vb) return { width: Number(vb[1]), height: Number(vb[2]) };
  throw new Error(`content: cannot read the size of ${src}`);
}

// Text a reader reads straight through; collapsed {% details %} are opened by choice, so they don't count.
export function textOf(node: Body): string {
  if (node.type === 'tag' && node.tag === 'details') return '';
  const own = typeof node.attributes?.content === 'string' ? (node.attributes.content as string) : '';
  return [own, ...(node.children ?? []).map(textOf)].join(' ');
}

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export function contentAt(root: string) {
  const reader = createReader(root, config);

  async function getSite() {
    const site = await reader.singletons.site.readOrThrow();
    return site;
  }

  async function getMascot() {
    return reader.singletons.mascot.readOrThrow();
  }

  async function getSkills() {
    return (await reader.singletons.skills.read())?.groups ?? [];
  }

  async function roles(which: 'experience' | 'education'): Promise<Role[]> {
    const all = await reader.collections[which].all();
    return all.map(({ slug, entry }) => ({ slug, ...entry, highlights: [...entry.highlights], order: entry.order ?? 0 })).sort(byOrder);
  }

  const getExperience = () => roles('experience');
  const getEducation = () => roles('education');

  async function careerPath(): Promise<{ year: string; label: string }[]> {
    const all = [...(await getExperience()), ...(await getEducation())].filter((r) => r.onPath);
    const year = (r: Role) => (r.end ? (r.start.match(/\d{4}/)?.[0] ?? '') : 'Now');
    const rank = (y: string) => (y === 'Now' ? Infinity : Number(y));
    return all.map((r) => ({ year: year(r), label: r.pathLabel || r.org })).sort((a, b) => rank(a.year) - rank(b.year));
  }

  function video(v: { discriminant: string; value?: unknown }, slug: string): Video | null {
    if (v.discriminant === 'none' || !v.value) return null;
    const val = v.value as { url?: string; file?: string | null; thumbnail: string | null; caption: string; aspect: Aspect };
    const src = v.discriminant === 'youtube' ? val.url : val.file;
    if (!src) return null;
    if (v.discriminant === 'upload' && statSync(join(root, 'content', src)).size > MAX_VIDEO_BYTES) {
      throw new Error(`content: ${slug} video is over 25 MB`);
    }
    return { kind: v.discriminant === 'youtube' ? 'youtube' : 'file', src, thumbnail: val.thumbnail, caption: val.caption, aspect: val.aspect };
  }

  async function allProjects(): Promise<Project[]> {
    const all = await reader.collections.projects.all({ resolveLinkedFiles: true });
    const projects = all
      .filter(({ entry }) => !entry.hidden)
      .map(({ slug, entry: e }): Project => ({
        slug,
        title: e.title,
        kind: e.kind,
        role: e.role,
        current: e.current,
        status: e.status,
        oneLiner: e.oneLiner,
        facts: [...e.facts],
        stack: e.stack.filter(Boolean),
        featured: e.featured,
        order: e.order ?? 0,
        logo: e.logo,
        stage: e.stage,
        screens: e.screens.filter((s) => s.image).map((s) => ({ src: s.image as string, alt: s.alt })),
        screensNote: e.screensNote,
        links: { ...e.links },
        video: video(e.video, slug),
        organisation: e.organisation,
        since: e.since,
        summary: e.summary,
        pullRequests: e.pullRequests.flatMap((pr) => (pr.url ? [{ title: pr.title, url: pr.url }] : [])),
        body: e.body.node as unknown as Body,
      }))
      .sort(byOrder);
    const featured = projects.filter((p) => p.featured);
    if (featured.length > MAX_FEATURED) throw new Error(`content: featured > 3 (${featured.map((p) => p.slug).join(', ')})`);
    for (const p of featured) {
      if (p.kind === 'open-source') throw new Error(`content: ${p.slug} is open source and cannot be featured`);
      if (!p.logo) throw new Error(`content: featured project ${p.slug} needs a logo`);
      if (!p.oneLiner) throw new Error(`content: featured project ${p.slug} needs a one-liner`);
    }
    return projects;
  }

  async function getProjects(opts: { kind?: Kind; featured?: boolean } = {}): Promise<Project[]> {
    return (await allProjects()).filter(
      (p) => (opts.kind === undefined || p.kind === opts.kind) && (opts.featured === undefined || p.featured === opts.featured),
    );
  }

  async function getPosts(): Promise<Post[]> {
    const [all, categories] = await Promise.all([
      reader.collections.posts.all({ resolveLinkedFiles: true }),
      reader.collections.categories.all(),
    ]);
    const names = new Map(categories.map(({ slug, entry }) => [slug, entry.name]));
    return all
      .filter(({ entry }) => entry.status === 'published' && entry.publishedAt)
      .map(({ slug, entry: e }): Post => {
        const body = e.body.node as unknown as Body;
        return {
          slug,
          title: e.title,
          excerpt: e.excerpt,
          publishedAt: e.publishedAt as string,
          category: e.category ? (names.get(e.category) ?? null) : null,
          tags: [...e.tags],
          cover: e.cover,
          coverAlt: e.coverAlt,
          seo: { ...e.seo },
          hero: { ...e.hero, chips: e.hero.chips.map((c) => ({ ...c })), cta: { ...e.hero.cta } },
          readingTime: readingTime(textOf(body)),
          body,
        };
      })
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }

  async function getPost(slug: string): Promise<Post | null> {
    return (await getPosts()).find((p) => p.slug === slug) ?? null;
  }

  // Every /media/... path a published, visible entry references, relative to content/media.
  // Only whole string values count (fields, image src, link href); Markdoc text and code live in `content`.
  async function publishedMedia(): Promise<string[]> {
    const sources = JSON.parse(JSON.stringify([await getSite(), await getProjects(), await getPosts()]));
    const found = new Set<string>();
    const walk = (v: unknown, key = ''): void => {
      if (typeof v === 'string') {
        if (key === 'content' || !v.startsWith('/media/')) return;
        const rel = decodeURI(v.slice('/media/'.length));
        if (rel && !rel.split('/').includes('..')) found.add(rel);
      } else if (Array.isArray(v)) v.forEach((x) => walk(x));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
    };
    walk(sources);
    return [...found].sort();
  }

  return { getSite, getMascot, getSkills, getExperience, getEducation, careerPath, getProjects, getPosts, getPost, publishedMedia };
}

export const { getSite, getMascot, getSkills, getExperience, getEducation, careerPath, getProjects, getPosts, getPost, publishedMedia } =
  contentAt(CONTENT_ROOT);
