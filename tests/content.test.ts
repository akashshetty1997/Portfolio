import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import Markdoc from '@markdoc/markdoc';
import { contentAt, imageSize, latestPosts, readingTime, textOf, type Body } from '../src/lib/content.ts';

const ok = contentAt(new URL('./fixtures/ok', import.meta.url).pathname);
const tooMany = contentAt(new URL('./fixtures/too-many-featured', import.meta.url).pathname);

test('posts: drafts are excluded and the newest comes first', async () => {
  assert.deepEqual((await ok.getPosts()).map((p) => p.slug), ['published-two', 'published-one']);
});

test('posts: a draft slug resolves to null', async () => {
  assert.equal(await ok.getPost('draft-post'), null);
  assert.equal((await ok.getPost('published-one'))?.category, 'Engineering');
});

test('posts: latestPosts of none is empty and caps at n', async () => {
  assert.deepEqual(latestPosts([]), []);
  assert.equal(latestPosts(await ok.getPosts(), 1).length, 1);
});

test('readingTime: 440 words is 2 minutes, never below 1', () => {
  assert.equal(readingTime('word '.repeat(440)), 2);
  assert.equal(readingTime(''), 1);
});

test('reading time skips collapsed details, which readers open by choice', () => {
  const body = Markdoc.parse('one two three\n\n{% details summary="s" %}\nfour five six seven\n{% /details %}') as unknown as Body;
  assert.equal(textOf(body).split(/\s+/).filter(Boolean).length, 3);
});

test('posts: reading time is computed from the body', async () => {
  assert.equal((await ok.getPost('published-one'))?.readingTime, 2);
});

test('projects: hidden entries are excluded', async () => {
  assert.ok(!(await ok.getProjects()).some((p) => p.slug === 'gamma'));
});

test('projects: featured are sorted by order', async () => {
  assert.deepEqual((await ok.getProjects({ featured: true })).map((p) => p.slug), ['beta', 'alpha']);
});

test('projects: kind filter', async () => {
  assert.deepEqual((await ok.getProjects({ kind: 'open-source' })).map((p) => p.slug), ['oss']);
});

test('projects: more than 3 featured throws', async () => {
  await assert.rejects(tooMany.getProjects(), /featured > 3/);
});

test('projects: a project without optional fields loads with empty defaults', async () => {
  const bare = (await ok.getProjects()).find((p) => p.slug === 'bare');
  assert.ok(bare);
  assert.equal(bare.kind, 'personal');
  assert.equal(bare.video, null);
  assert.equal(bare.logo, null);
  assert.deepEqual(bare.screens, []);
  assert.deepEqual(bare.facts, []);
  assert.deepEqual(bare.links, { website: null, appStore: null, googlePlay: null, repo: null });
});

test('projects: video is normalised', async () => {
  const alpha = (await ok.getProjects()).find((p) => p.slug === 'alpha');
  assert.deepEqual(alpha?.video, {
    kind: 'youtube',
    src: 'https://www.youtube.com/shorts/QGk4jx_cY7c',
    thumbnail: '/media/projects/alpha/thumb.webp',
    caption: 'Alpha demo',
    aspect: '9/16',
  });
});

test('publishedMedia: published references only', async () => {
  const media = await ok.publishedMedia();
  for (const p of ['projects/alpha/logo.png', 'projects/alpha/thumb.webp', 'posts/published-one/inline.png', 'site/resume.pdf']) assert.ok(media.includes(p), p);
  for (const p of ['posts/draft-post/cover.png', 'projects/gamma/logo.png']) assert.ok(!media.includes(p), p);
});

test('publishedMedia: only real /media/ values; text, code, external URLs and .. are ignored', async () => {
  const media = await ok.publishedMedia();
  assert.ok(!media.includes('posts/draft-post/cover.png'), 'a text or code mention publishes nothing');
  assert.ok(!media.some((m) => m.includes('GabcXYZ')), 'an external URL containing /media/ is not ours');
  assert.ok(!media.some((m) => m.split('/').includes('..')), 'no .. segments');
});

test('experience: sorted by order', async () => {
  assert.deepEqual((await ok.getExperience()).map((r) => r.slug), ['now-co', 'later-co', 'early-co', 'off-path']);
});

test('careerPath: on-path entries by start year, current last as Now', async () => {
  assert.deepEqual(await ok.careerPath(), [
    { year: '2019', label: 'Early' },
    { year: '2024', label: 'Later' },
    { year: '2025', label: 'Uni' },
    { year: 'Now', label: 'Now Co' },
  ]);
});

const real = contentAt(new URL('..', import.meta.url).pathname);

test('real content: featured, open source and path match the frozen design', async () => {
  // No Bad Days Club and Krue are hidden until Akash has permission to show them.
  assert.deepEqual((await real.getProjects({ featured: true })).map((p) => p.slug), ['fitlens-ai', 'whereithurts', 'ai-native-assignments']);
  assert.ok((await real.getProjects({ featured: true })).every((p) => p.stack.length > 0), 'featured projects list their stack');
  assert.deepEqual((await real.getProjects({ kind: 'open-source' })).map((p) => p.slug), ['open-food-facts']);
  assert.deepEqual((await real.getProjects({ featured: false, kind: 'personal' })).map((p) => p.title), [
    'Derm Platform', 'FleetDoc', 'Memory Machines', 'Mini Issue Tracker',
  ]);
  assert.deepEqual((await real.careerPath()).map((s) => `${s.year} ${s.label}`), [
    '2019 Byte Academy', '2021 SoftXways', '2024 Goodpass', '2025 Northeastern', '2026 Amazon Search', 'Now FitLens AI',
  ]);
  const shown = (await real.getProjects()).map((p) => p.slug);
  assert.ok(!shown.includes('krue') && !shown.includes('no-bad-days-club'), 'hidden until permission');
  assert.deepEqual((await real.getPosts()).map((p) => p.slug), ['better-ai-prompts-start-with-better-vocabulary', 'we-already-had-celery-so-why-was-our-chat-still-slow', 'fitlens-ui-engineering']);
});

test('real content: every referenced media file exists', async () => {
  for (const m of await real.publishedMedia()) assert.ok(existsSync(new URL(`../content/media/${m}`, import.meta.url)), m);
});

test('projects: a featured project without a one-liner throws', async () => {
  await assert.rejects(contentAt(new URL('./fixtures/featured-no-oneliner', import.meta.url).pathname).getProjects(), /one-liner/);
});

test('imageSize: reads webp, png and svg dimensions from media files', () => {
  const at = new URL('..', import.meta.url).pathname;
  assert.deepEqual(imageSize('/media/projects/fitlens-ai/screen-1.webp', at), { width: 660, height: 1434 });
  assert.deepEqual(imageSize('/media/projects/no-bad-days-club/screen-1.webp', at), { width: 660, height: 1428 });
  assert.deepEqual(imageSize('/media/projects/open-food-facts/logo.png', at), { width: 389, height: 129 });
  assert.deepEqual(imageSize('/media/projects/fitlens-ai/logo.svg', at), { width: 256, height: 256 });
  assert.deepEqual(imageSize('/media/site/about/portrait.webp', at), { width: 640, height: 800 });
});

test('site and mascot load', async () => {
  assert.equal((await ok.getSite()).resume, '/media/site/resume.pdf');
  assert.equal((await ok.getMascot()).lines.work, 'See it?');
});
