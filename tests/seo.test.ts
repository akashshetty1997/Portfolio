import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contentAt } from '../src/lib/content.ts';
import { crawlerRules, llmsTxt, postImage, rssFeed, serializeJsonLd, sitemapEntries } from '../src/lib/seo.ts';

const fixture = contentAt(new URL('./fixtures/ok', import.meta.url).pathname);
const real = contentAt(new URL('..', import.meta.url).pathname);

const groupFor = (rules: ReturnType<typeof crawlerRules>, bot: string) => rules.find((r) => ([] as string[]).concat(r.userAgent ?? []).includes(bot));

test('crawlerRules(false): training crawlers blocked, search and AI search allowed', () => {
  const rules = crawlerRules(false);
  for (const bot of ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'meta-externalagent', 'Bytespider']) {
    assert.equal(groupFor(rules, bot)?.disallow, '/', bot);
  }
  for (const bot of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot', 'Claude-User']) {
    assert.equal(groupFor(rules, bot)?.allow, '/', bot);
  }
});

test('crawlerRules(true): training crawlers allowed', () => {
  assert.equal(groupFor(crawlerRules(true), 'GPTBot')?.allow, '/');
});

test('crawlerRules: every allowed group still disallows the admin and API', () => {
  for (const r of crawlerRules(true)) assert.deepEqual(r.disallow, ['/keystatic', '/api'], String(r.userAgent));
});

test('sitemap: published and visible only; no drafts, hidden or link-only projects', async () => {
  const urls = (await sitemapEntries(fixture)).map((e) => e.url);
  assert.ok(urls.includes('https://www.iamakashshetty.com/'));
  assert.ok(urls.includes('https://www.iamakashshetty.com/blog/published-one'));
  assert.ok(urls.includes('https://www.iamakashshetty.com/projects/alpha'));
  assert.ok(!urls.some((u) => u.includes('draft-post')), 'draft');
  assert.ok(!urls.some((u) => u.includes('gamma')), 'hidden');
});

test('sitemap: the blog and its published post are listed', async () => {
  const urls = (await sitemapEntries(real)).map((e) => e.url);
  assert.ok(urls.includes('https://www.iamakashshetty.com/blog'));
  assert.ok(urls.includes('https://www.iamakashshetty.com/blog/fitlens-ui-engineering'));
  assert.ok(urls.includes('https://www.iamakashshetty.com/projects/fitlens-ai'));
  assert.ok(!urls.includes('https://www.iamakashshetty.com/projects/fleetdoc'), 'link-only project has no page');
});

test('rss: published posts only', async () => {
  const xml = await rssFeed(fixture);
  assert.match(xml, /<title>Published one<\/title>/);
  assert.doesNotMatch(xml, /Draft post/);
  assert.equal((await rssFeed(real)).match(/<item>/g)?.length, 1);
});

test('llms.txt: lists projects and open source, never drafts', async () => {
  const txt = await llmsTxt(real);
  assert.match(txt, /^# Akash Shetty/);
  assert.match(txt, /FitLens AI/);
  assert.match(txt, /Open Food Facts/);
  assert.doesNotMatch(await llmsTxt(fixture), /Draft post/);
});

test('llms.txt: no doubled periods, and personal entries are not called products', async () => {
  const txt = await llmsTxt(real);
  assert.doesNotMatch(txt, /\.\./);
  assert.doesNotMatch(txt, /personal product/);
  assert.match(txt, /Mini Issue Tracker \(personal project\)/);
});

test('serializeJsonLd escapes < so content cannot close the script tag', () => {
  assert.doesNotMatch(serializeJsonLd({ name: '</script><script>alert(1)</script>' }), /<\/script>/);
});

test('postImage: a hand-made share image wins, then the cover, then the generated card', () => {
  const p = { slug: 'hello', cover: null, seo: { title: '', description: '', ogImage: null } };
  assert.equal(postImage(p), '/blog/hello/og.png');
  assert.equal(postImage({ ...p, cover: '/media/posts/hello/cover.webp' }), '/media/posts/hello/cover.webp');
  assert.equal(postImage({ ...p, cover: '/c.webp', seo: { ...p.seo, ogImage: '/s.png' } }), '/s.png');
});
