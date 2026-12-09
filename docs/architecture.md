# Portfolio architecture: single source of truth

Approved Dec 9, 2026. This file replaces the "Portfolio CMS architecture" artifact; where they disagree, this file wins.
Frozen design: the Stage 4 interactive prototype (artifact `6acf67b8…`, version `1796843025-57bc`; source in `artifacts/portfolio-redesign/interactive.{html,js}`).

## 1. Decisions

| Area | Decision |
|---|---|
| CMS | Keystatic inside this Next.js app. Admin at `/keystatic`. Storage is `github` in production and `local` in development (`NEXT_PUBLIC_KEYSTATIC_STORAGE`). |
| Publishing | A Keystatic save commits to `main`. Vercel's Git integration rebuilds the site automatically, so changes are live in about 1–2 minutes. No manual deploy. |
| Rendering | Every public page is statically generated. All content is in the server-rendered semantic HTML; JavaScript only adds motion, sound and Ember. |
| Styling | Plain CSS ported from the approved prototype (`src/styles/site.css`). Tailwind, shadcn and the old effect libraries are removed with the old site. |
| Interactions | One client module (`src/lib/playground.ts`) ports `interactive.js`: parallax, logo objects, sound, tour, Ember and the video modal. Native scroll only. |
| Content access | Components read content only through `src/lib/content.ts`, which returns plain typed objects. Nothing else imports Keystatic. |
| Media | Uploads live in `content/media/**`, never in `public/`. They are served by `src/app/media/[...path]/route.ts`, statically generated only for files that published entries reference. Draft media therefore has no URL. |
| Fallback CMS | Sanity, only if Keystatic fails. It would keep the same content model and the same `lib/content.ts` interface. |

## 2. Compatibility (tested Dec 9, 2026, branch `redesign/stage5`)
- Tested with next 16.1.6, react 19.2.4, `@keystatic/core` 0.6.10 and `@keystatic/next` 5.0.5. No downgrade needed.
- **Local mode in dev:** the admin dashboard renders.
- **GitHub mode in dev:** the admin renders "Log in with GitHub", and `/keystatic/setup` renders. The blank page from issue #1549 does not reproduce on 0.6.10. Next still logs the dev-origin warning, so we set `allowedDevOrigins: ['127.0.0.1']`.
- **GitHub mode in production:** `next build` and `next start` succeed, the admin renders, and `/api/keystatic/github/login` returns a 307 to GitHub OAuth. The build fails without 4 env vars: `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
- **Vercel with a private repo:** deployments come from `vercel[bot]` (Git integration) on a personal account, and the Hobby plan supports private personal repos. Two conditions:
  1. On Hobby, private-repo commits must be authored by the account owner. Keystatic commits as the signed-in GitHub user; we confirm this with the first real CMS edit.
  2. The Vercel GitHub App must keep access to the repo after the visibility change.

## 3. Content model (Keystatic)
Limits are enforced in the schema, and `lib/content.ts` throws at build time when a rule breaks. A failed build keeps the last good deploy live.

| Entry | Fields |
|---|---|
| `site` (singleton) | name; role ≤ 60; location; availability {open, label ≤ 40}; email; résumé PDF; socials[] {label, url}; SEO defaults {title, description, ogImage}; sections {work, openSource, about, writing, guide} on/off; `allowAiTraining` (default **false**) |
| `projects` (collection) | title; slug; **kind: `personal` \| `professional` \| `open-source`**; role (optional; Krue stays empty until confirmed); current; oneLiner ≤ 90; featured (max 3, personal or professional only); order; hidden; logo (required when featured); screens[] ≤ 3 with alt; links {website, appStore, googlePlay, repo}, where a missing link hides its button; video?; body (Markdoc, used for the project page). Open-source extras: organisation, since date, summary ≤ 160, pullRequests[] {title, url}. |
| `video` (object, used on projects and in posts) | source: a YouTube URL or an uploaded file (≤ 25 MB); thumbnail; caption ≤ 80; aspect `16/9` \| `9/16` \| `1/1` \| `4/5` |
| `posts` (collection) | title ≤ 80; slug; excerpt ≤ 160; status `draft` \| `published`; publishedAt; category (from the editable `categories` list); tags[]; cover + alt; SEO {title, description, ogImage}; body (Markdoc: headings, code blocks with a language, images with alt and caption, video). Reading time is computed at build time. |
| `experience`, `education` (collections) | company or school; role or degree; start; end; highlights[] ≤ 4; onPath; pathLabel ≤ 18; order |
| `skills` (singleton) | groups[] {name, items[]} |
| `mascot` (singleton) | greeting ≤ 40; tour stops[] ≤ 4 {label, target}; one line per landing point {hero, work, openSource, about, writing, contact}, each ≤ 40 and allowed to be empty; facts[] ≤ 120 |

Current content, which seeds the migration:
- **Featured:** FitLens AI (personal, Founder), No Bad Days Club (professional, Mobile App Developer, current) and Krue (kind and role pending).
- **Also:** WhereItHurts, Derm Platform, FleetDoc, Memory Machines and Mini Issue Tracker, all personal.
- **Open source:** Open Food Facts, with merged PRs #511, #504 and #414 (openfoodfacts-explorer) and #480 (search-a-licious).
- **Experience and education:** migrated from `src/content/*.json`.

## 4. Routes
- `/`: home. Sections in order: hero, Things I've built, Open-source contributions, About, Things I'm thinking about, Contact.
  - **Writing** shows the latest 3 published posts. The section and the nav "Blog" link are hidden while there are 0 published posts.
- `/work/[slug]`: project page, for published, non-hidden projects only.
- `/blog`: all published posts. Returns 404 when there are none.
- `/blog/[slug]`: article. Reading column of about 68ch, Shiki highlighting at build time, images through `next/image`, videos through the shared modal. Ember appears only after the article.
- `/resume`: 302 to the current résumé. `/documents/akash_shetty_resume.pdf` redirects to `/resume`.
- `/media/[...path]`: static media for published entries only (`dynamicParams = false`).
- `/keystatic` and `/api/keystatic/*`: the admin, protected by GitHub OAuth plus repo write access, and sent with `X-Robots-Tag: noindex`.
- `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/blog/feed.xml`, and the Open Graph images: all generated by Next.js itself, with no SEO packages.

## 5. SEO and AI crawlers
- `generateMetadata` on every route: title, description, a canonical on `https://www.iamakashshetty.com`, Open Graph and Twitter. `metadata.verification` reads the Google and `msvalidate.01` codes from environment variables.
- JSON-LD: `ProfilePage` + `Person` on home; `BlogPosting` on articles; `SoftwareApplication` for apps; `SoftwareSourceCode` for repos; `VideoObject` where a video exists.
- `robots.ts` rules:
  - **Allow:** search engines (Googlebot, Bingbot, DuckDuckBot, Applebot) and AI search agents (OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User).
  - **Disallow** unless `allowAiTraining` is on: training crawlers (GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended, meta-externalagent, Bytespider).
  - **Always disallow:** `/keystatic` and `/api` (a crawler hint only, not security).
- The sitemap, RSS and `llms.txt` include published, visible entries only.

## 6. Security
- Drafts, hidden entries and their media are filtered in `lib/content.ts` before generation, so they get no route, sitemap entry, feed item or media URL.
- No secrets in the repo. The `.env*` files are gitignored, and the Keystatic and verification values live only in Vercel env vars.
- Headers from `next.config.ts`:
  - **Everywhere:** `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
  - **Admin and API only:** `X-Robots-Tag: noindex`.
- YouTube loads only after a click, from `youtube-nocookie.com`.
- The repo goes private only after Akash authorizes it.

## 7. Open items (need Akash)
1. Krue: kind and role.
2. Create the Keystatic GitHub App (through `/keystatic/setup`) and add its 4 env vars in Vercel. This is needed to verify CMS-triggered rebuilds.
3. Authorize the change of repo visibility, push and deploy, each separately.
