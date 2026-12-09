// The only module that reads Keystatic content. Drafts and hidden entries are dropped here,
// so nothing downstream (pages, sitemap, feed, media) can expose them.
import { createReader } from '@keystatic/core/reader';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import config from '../../keystatic.config.ts';

export type Kind = 'personal' | 'professional' | 'open-source';
export type Aspect = '16/9' | '9/16' | '1/1' | '4/5';
export type Video = { kind: 'youtube' | 'file'; src: string; thumbnail: string | null; caption: string; aspect: Aspect };
// Markdoc AST node as stored by Keystatic; rendered by src/lib/markdoc.tsx.
export type Body = { type: string; attributes: Record<string, unknown>; children: Body[] };

export type Project = {
  slug: string;
  title: string;
  kind: Kind;
  role: string;
  current: boolean;
  status: string;
  oneLiner: string;
  facts: { value: string; label: string }[];
  featured: boolean;
  order: number;
  logo: string | null;
  stage: 'ring' | 'brand';
  brandColor: string;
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

const MAX_FEATURED = 3;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;

export function readingTime(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function latestPosts(posts: Post[], n = 3): Post[] {
  return posts.slice(0, n);
}

function textOf(node: Body): string {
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
        featured: e.featured,
        order: e.order ?? 0,
        logo: e.logo,
        stage: e.stage,
        brandColor: e.brandColor,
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
  async function publishedMedia(): Promise<string[]> {
    const sources = [await getSite(), await getProjects(), await getPosts()];
    const found = JSON.stringify(sources).match(/\/media\/[^"\s)]+/g) ?? [];
    return [...new Set(found.map((m) => m.slice('/media/'.length)))].sort();
  }

  return { getSite, getMascot, getSkills, getExperience, getEducation, careerPath, getProjects, getPosts, getPost, publishedMedia };
}

export const { getSite, getMascot, getSkills, getExperience, getEducation, careerPath, getProjects, getPosts, getPost, publishedMedia } =
  contentAt(process.cwd());
