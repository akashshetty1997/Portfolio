# Portfolio Stage 5 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the frozen Digital Playground design as a static Next.js site whose content Akash edits in Keystatic.
**Architecture:** Keystatic stores content in `content/`. `src/lib/content.ts` filters it and exposes typed objects. Server components render semantic HTML, and one client module adds motion, sound, Ember and video.
**Tech stack:** Next 16.1 App Router, React 19.2, `@keystatic/core` 0.6.10 + `@keystatic/next` 5.0.5, Markdoc (bundled with Keystatic), Shiki (build-time code highlighting), plain CSS. Tests: `node --test` (built in) and Python Playwright scripts in `tests/e2e/`.
**Spec:** `docs/architecture.md`. Design reference: `../artifacts/portfolio-redesign/interactive.html`, `interactive.js`, `assets/`.

## Progress
- [x] 0. Worktree `redesign/stage5`; Keystatic compatibility test passed; Vercel and private-repo check done; spec consolidated
- [x] 1. CMS: routes, schema, loader, migration, media, résumé (Checkpoint 1 pending: Akash creates the Keystatic app and adds the Vercel env vars)
- [x] 2. Public design: layout, CSS port, home sections, responsive
- [x] 3. Interactions: parallax, logo objects, sound, tour, travelling Ember
- [x] 4. Project pages, video modal, open source, blog list and article
- [x] 5. SEO: metadata, JSON-LD, robots, sitemap, llms.txt, RSS, verification (Akash adds GOOGLE_SITE_VERIFICATION and BING_SITE_VERIFICATION in Vercel)
- [ ] 6. Verification: security, a11y, throttled performance, visual parity, real YouTube, dependency cleanup

## Global Constraints
- Do not change the design. Copy, layout, colours, type, motion values and Ember poses come from the prototype files as they are.
- New runtime dependencies: `@keystatic/core`, `@keystatic/next` and `shiki` only. The old-site dependencies are removed in Task 6.2.
- Native scroll only. Sound stays off until a click. No autoplay on page load. Reduced motion or lite mode means no parallax or jumps.
- Ember stays at most 128 px wide on desktop and 86 px on mobile. It never covers text or controls. On screens ≤ 860 px it shows no speech bubbles.
- Never commit secrets, push, merge, deploy or change repo visibility.
- Krue: `role` stays empty, and `kind` uses the placeholder `professional` until Akash confirms (marked `// TODO(akash)` in the content).

## Review Focus
1. **Optional fields missing** (no video, screens, logo or links): the layout holds and the matching buttons don't render. Test: in `tests/content.test.ts`, the fixture project without optional fields renders through `projectView()` without throwing.
2. **Zero published posts:** the Writing section and the nav Blog link are absent, `/blog` returns 404, the feed is empty, and the sitemap has no `/blog`. Test: `tests/content.test.ts` `latestPosts([]) → []`, plus the e2e check `no-posts.py`.
3. **Direct requests for a draft or hidden URL or its media:** 404. Test: e2e `drafts.py` requests the fixture draft's `/blog/<slug>` and `/media/...` against the production build.
4. **YouTube blocked or offline:** the modal still shows "Watch on YouTube ↗". Test: e2e `video.py` routes the YouTube host to abort and asserts the link is visible.
5. **JS disabled, reduced motion, browsers without `animation-timeline`:** all content stays visible and Ember sits still. Test: the e2e runs in `parity.py` with `java_script_enabled=False` and with `reduced_motion='reduce'`.

---

### Phase 1: CMS

#### Task 1.1: Route groups and the admin shell
**Files:**
- Move `src/app/layout.tsx` and `page.tsx` → `src/app/(site)/`.
- Rewrite `src/app/keystatic/layout.tsx` as its own root layout (`<html><body>`).
- Modify `next.config.ts`: `allowedDevOrigins: ['127.0.0.1']`; `headers()` with the security headers, plus `X-Robots-Tag: noindex` for `/keystatic/:path*` and `/api/:path*`; `redirects()` from `/documents/akash_shetty_resume.pdf` to `/resume`.

**Interfaces:**
- Produces: `keystatic.config.ts` default export `config`, with storage chosen by `NEXT_PUBLIC_KEYSTATIC_STORAGE` (`github` → repo `akashshetty1997/Portfolio`; otherwise `local`).

- [ ] Run `next dev`: `/keystatic` shows the dashboard and `/` still renders.
- [ ] Run `curl -sI /keystatic`: the response includes `x-robots-tag: noindex`.
- [ ] Commit `feat(cms): keystatic admin routes, headers, redirects`.

#### Task 1.2: Schema, loader and migration
**Files:**
- Modify `keystatic.config.ts`: add every entry from spec §3.
- Create `content/**` by migrating `src/content/*.json`, plus the new projects and the Open Food Facts PRs.
- Create `src/lib/content.ts` and `tests/content.test.ts`.
- Add `"test": "node --test tests/"` to `package.json`.

**Interfaces (produces):**
- `getSite(): Promise<Site>`, `getMascot(): Promise<Mascot>`, `getSkills()`, `getExperience(): Promise<Role[]>` and `getEducation()`, each sorted by `order`.
- `getProjects(opts?: { kind?: Kind; featured?: boolean }): Promise<Project[]>`: excludes `hidden`, sorts by `order`, and throws `"featured > 3"` when more than 3 are featured.
- `getPosts(): Promise<Post[]>`: published only, newest first. `latestPosts(posts, n = 3)`.
- `getPost(slug): Promise<Post | null>`.
- `readingTime(text: string): number`: `Math.max(1, Math.round(words / 220))`.
- `publishedMedia(): Promise<string[]>`: the media paths referenced by published, visible entries.

**Steps:**
- [ ] Tests first, using fixtures in `tests/fixtures/content/`:
  - drafts are excluded;
  - hidden entries are excluded;
  - 4 featured → throws;
  - kind filter;
  - order sort;
  - `readingTime('word '.repeat(440)) === 2`;
  - `publishedMedia()` leaves out a draft's cover;
  - a project without optional fields loads.
- [ ] Run `npm test` (expect it to fail), implement, then run `npm test` again (expect it to pass).
- [ ] Commit `feat(cms): content model, loader, migrated content`.

#### Task 1.3: Media and résumé
**Files:**
- Create `src/app/media/[...path]/route.ts`: `generateStaticParams` from `publishedMedia()`, `dynamicParams = false`, `Content-Type` set from the file extension.
- Create `src/app/(site)/resume/route.ts`: 302 to the media URL of `site.resume`.
- Move `public/documents/akash_shetty_resume.pdf` → `content/media/site/resume.pdf`.

**Steps:**
- [ ] Run `next build && next start`. Check: `/resume` → 302 → PDF 200; the old path → `/resume`; the fixture draft's cover → 404.
- [ ] Commit.

- [ ] Local rebuild check: in local mode, change `site.role` in `/keystatic`, run `next build`, and confirm the new text is in `.next/server/app/index.html`. Then revert the change.

#### Checkpoint 1 (Akash)
Create the GitHub App through `/keystatic/setup` and add the 4 env vars in Vercel. Then make one edit in the admin on a preview and confirm a Vercel build is triggered by a commit he authored.

### Phase 2: Public design

#### Task 2.1: Layout, fonts and CSS
**Files:**
- `src/app/(site)/layout.tsx`: Instrument Sans through `next/font/google` (axes `wdth` and `wght`), the inline head script from the prototype (`js`/`lite`/`fine`/`no-guide`), the SVG symbol defs component, and `site.css`.
- `src/styles/site.css`: the prototype's CSS in order (base, Stage 4, revision 3, logos).
- `src/components/site/symbols.tsx`: Ember's head, scarf and tail.

**Steps:**
- [ ] Commit once `/` renders the fonts and background.

#### Task 2.2: Home sections as server components
**Files** (in `src/components/site/`):
- `nav.tsx`
- `hero.tsx` (featured logos with `data-depth`, the ledge, the tour bubble)
- `featured.tsx` (feature blocks with `rev` on even items; stage, screens, stores, video chip)
- `rows.tsx`
- `open-source.tsx`
- `about.tsx` (portrait, path, details)
- `writing.tsx` (renders `null` with no posts)
- `contact.tsx`
- `footer.tsx`
- `tour.tsx`
- `ember.tsx` (the rig markup)
- `video-dialog.tsx`

Each landing point is a `<span class="land …">` carrying its `data-say` text from `mascot`. A section renders only when its `site.sections` switch is on, so a hidden section also drops its landing point and Ember skips it.

**Steps:**
- [ ] Run `tests/e2e/parity.py` (Playwright): screenshots of `/` and the prototype at 1440×900 and 390×844 (dpr 2), compared side by side; no horizontal overflow at 360/390; no console errors; with JS off, every section's heading and text is present.
- [ ] Commit.

### Phase 3: Interactions
#### Task 3.1: The playground client module
**Files:**
- `src/lib/playground.ts`: `init(): () => void`. A typed port of `interactive.js` that returns a cleanup function and adds no new behaviour.
- `src/components/site/playground.tsx`: a `'use client'` component that calls `init` in an effect.

**Steps:**
- [ ] Run `tests/e2e/interactions.py`:
  - no `AudioContext` before a click, and the state is `running` after the Sound toggle;
  - the tour opens and closes with the keyboard;
  - Ember's pose is `point`/`point`/`sit`/`read`/`wave` at the landing points;
  - reduced motion → no jump animation;
  - the video modal creates the iframe only after the click and removes it on close.
- [ ] Commit.

### Phase 4: Pages
Phases 4 and 5 can run in parallel; they touch separate files.

#### Task 4.1: `/work/[slug]`
**Files:** `src/app/(site)/work/[slug]/page.tsx`, reusing the feature block, the video chip and a Markdoc body.
- [ ] `generateStaticParams` comes from `getProjects()`.
- [ ] Commit.

#### Task 4.2: Blog
**Files:**
- `src/app/(site)/blog/page.tsx`
- `src/app/(site)/blog/[slug]/page.tsx`
- `src/lib/markdoc.tsx`: `renderBody(node)`, with Shiki for `fence`, `next/image` for images, and a video tag that uses the video chip.
- `src/styles/article.css`

**Steps:**
- [ ] Add one fixture post with a code block, an image and a video under `tests/fixtures`. Build against the fixtures and check: Shiki classes are present, the column is ≤ 68ch, and Ember shows after the article only.
- [ ] Commit.

#### Task 4.3: Real YouTube playback
- [ ] Run `tests/e2e/video.py` against `next start` in headed Chromium. For both videos, check that `player.getPlayerState` reaches 1 (playing) after the click, and that the blocked-host fallback works.
- [ ] Commit.

### Phase 5: SEO
**Files:**
- `src/app/robots.ts`
- `src/app/sitemap.ts`
- `src/app/llms.txt/route.ts`
- `src/app/blog/feed.xml/route.ts`
- `src/app/opengraph-image.tsx`
- `src/lib/seo.ts`: `jsonLd.person()`, `.profilePage()`, `.blogPosting(post)`, `.software(project)`, `.video(video)`; `crawlerRules(allowAiTraining: boolean)`.

**Steps:**
- [ ] Tests in `tests/seo.test.ts`:
  - `crawlerRules(false)` disallows GPTBot and ClaudeBot and allows OAI-SearchBot and Claude-SearchBot;
  - `crawlerRules(true)` allows GPTBot;
  - with drafts present, the sitemap has no draft URLs.
- [ ] Build, then `curl` robots, sitemap, llms.txt and the feed. Validate the JSON-LD with `schema.org` types through the Rich Results Test (manual URL list in the report).
- [ ] Commit.

### Phase 6: Verification and cleanup
#### Task 6.1: Checks
- [ ] Run `tests/e2e/a11y.py`: axe-core (injected from jsDelivr) on `/`, `/blog/<fixture>` and `/work/fitlens-ai`, with 0 serious issues.
- [ ] Run `tests/e2e/perf.py`: CDP 4× CPU slowdown plus Fast 3G, measuring LCP and CLS on `/` for mobile. Targets: LCP < 2.5 s, CLS < 0.05, no long task > 200 ms.
- [ ] Security sweep:
  - `git grep -nE 'SECRET|CLIENT_SECRET|token'` finds no values;
  - draft URLs return 404 (`drafts.py`);
  - the admin has noindex;
  - the headers are present.
- [ ] Run the `ui-ux-pro-max` review against the screenshots, then fix only regressions from the prototype.

#### Task 6.2: Remove the old site
- [ ] Delete `src/components/**` (old), `src/content/*.json`, `src/types/content.ts`, Tailwind and PostCSS config, and `components.json`.
- [ ] `npm uninstall` the unused packages, after `git grep` finds no imports.
- [ ] Run `npm test`, `next build` and all the e2e checks again.
- [ ] Commit, then write the report. No push.
