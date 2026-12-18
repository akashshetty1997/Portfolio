# UI Library: design (revision 6)

## Revision 6: the user's 10 categories, built in reviewed batches

- Sidebar categories are exactly the user's list: Basic, Form & Input, Navigation, Layout, Data Display, Feedback, Overlay, Advanced, Marketing, Application Patterns. Empty ones stay hidden.
- Families use the user's names and singular slugs: `button`, `slider` ("Slider / Range"). Button's "group" variant became its own family, Button Group.
- About 10 components per batch, each reviewed before the next. Batch 1 = the rest of Basic Components: Icon Button, Button Group, Badge, Avatar, Avatar Group, Tooltip, Separator / Divider, Chip / Tag, Typography, Icon. Each has an anatomy board, styles kept separate from variants, and states or behavior boards where they matter.
- New Interaction & UX group: Screen readers (Accessible name).
- Batch 2 = Motion (user asked for it ahead of Form): Scroll Reveal, Sticky Scroll, Scroll Progress Bar, 3D Tilt, Hover Lift, Underline Slide, Stagger, Count-up Number, Typewriter Text, Marquee (new Ambient group). Shared timing terms Easing, Duration, Spring under Interaction & UX › Motion & timing, each with a playable before/after; pattern pages link them ("Words to know") and terms link back ("See it in"). Demo movement uses element.animate() so "Show motion" works even when the OS reduced-motion rule kills CSS transitions. "Not the same as" links only to built pages (liveHref).
- Batch 3 = Form & Input: Text Input, Textarea, Checkbox, Radio Button, Switch / Toggle, Range Slider (split out of Slider / Range), Select, Multi-select, Combobox, Autocomplete. One listbox engine (form-demos.tsx `Pick`) drives the four pickers: ARIA combobox/listbox, arrow keys, type-ahead, filtering, multi-pick, create option, inline completion, and a debounce counter. New shared terms include Error state, Inline validation, Arrow-key navigation, Instant apply and Debounce (Interaction & UX). A term can name a `home` family for search (Track, Thumb → Slider). Plain-English rule enforced by a unit test (no code words, sentences ≤ 24 words).
- Open for later: Loading/Success State live as Interaction & UX terms though the list puts them under Feedback.

## Revision 5: visual vocabulary prototype (Buttons + Sliders only)

Why: the audience doesn't know design terms. The library teaches the right words (e.g. "hit area") so people can tell an AI agent what they mean. Beautiful components are secondary.

- **Sections**: Components, Motion, Visual Styles, **Interaction & UX** (new). The sidebar, global search and design system are unchanged.
- **Terms** (`src/lib/library-vocab.ts`): one shared definition per term: a professional name, a beginner explanation, optional detail, everyday-language problems (for search), related terms, and sourced aliases only. Shared terms (hit area, focus indicator, state layer, loading state, disabled state, snapping, update on release) have their own page under Interaction & UX, with a prompt for each component plus a generic one.
- **Family pages** show one tab at a time: Anatomy · Styles (visual) · Variants (functional) · States · Behavior & motion. A tab appears only if the family has content for it, and a family with a single tab shows none. `?tab=` and `?term=` deep-link.
- **Vocabulary boards**: a live component plus a list of its terms. Exactly one term is in focus at a time. Pick it by click, tap, arrow keys or a short hover (160ms) in the list, or press that part of the demo. Hovering the demo previews a part. The panel shows the name, a plain explanation, "Tell your AI" (a family-specific prompt) and Copy. "Before & after" and "More detail" open on request. Related terms select in place or link onward.
- **Before & after** demos: hit area (same thumb, 20px vs 48px hit area, with a missed-grab counter), focus indicator, state layer, loading state, snapping, update on release.
- **Flow**: the Buttons save flow (Default → Pressed → Loading → Success → Toast). Play it or step through it; each step teaches its term. Copy the whole flow as one prompt.
- **Sliders**: styles Standard / Thick track / Bar thumb; variants Continuous / Discrete / Range slider. Anatomy: track, active track, thumb, value label, tick marks, hit area. States: enabled, hover, focus, dragged, disabled. Behaviour: dragging, snapping, keyboard increments, update on release.
- **Verified names**: thumb and track/rail (W3C APG), tick marks, steps and range slider (Android), touch target 48dp (Google), target 24/44px (WCAG), focus indicator (WCAG). Material pages couldn't be read, so no Material-only aliases are claimed; "state layer" is cited to M3 without machine verification.
- **Not expanded** beyond Buttons and Sliders until the prototype is reviewed. Toast and Bottom Sheet keep their simple pages.


## Revision 4: sidebar layout (supersedes Rev 3 layout; Rev 3 IA still holds)

Why: the Rev 3 directory read as a text-heavy list. Visitors should see real UI first.

- **One layout for every library page**: the hero, search and section tabs stay as they were. Below them, a sticky left sidebar (232px, scrolls on its own) and a main area. Components, Motion and Visual Styles all use it.
- **Routes**: `/library` shows Buttons. `/library/components/<family>` and `/library/<motion|styles>/<pattern>` show that item in the same layout. Section tabs link to `/library` and to the first Motion or Styles pattern.
- **Sidebar**: categories collapse; only the active one starts open; the current item is highlighted (white pill). Only built families and patterns appear; empty categories are hidden.
- **Main area (family)**: name, one-line summary, "Not the same as" (collapsed), then filters **All · Styles · Variants · Shapes · States · Effects** (only those the family has; hidden if just one), with the Preview Light/Dark toggle on the right. `?d=<filter>` deep-links a filter. "All" groups cards under light subheadings. Cards have no border or background: a demo tile, then name, aliases, summary, cross-refs, **Copy prompt** and optional View prompt.
- **Main area (pattern)**: name, summary, one large live demo, Copy prompt, about text, "Used in" links.
- **Search** results replace the layout while a query is typed (`?q=`); clearing brings it back.
- **Mobile (≤860px)**: the sidebar becomes a collapsed selector button showing the current item; the grid is one column.
- **New dimension: Shapes** (Pill, Rounded, Sharp). States are now cards too (each shown on solid, outline and ghost). Dimension labels: Styles, Variants, Shapes, States, Effects.
- **Removed**: the Combine panel, the states matrix, the on-this-page bar and the planned-family list (unfinished families stay hidden).


Date: 2026-12-17 · Status: rev 2 approved (6-pattern slice built); **rev 3 supersedes rev 2's information architecture**. Everything in rev 2 that rev 3 doesn't change still holds.

## Rev 3: information architecture

**Three independent sections**, cross-referenced:
- **Components:** Category → Family → Variation.
- **Motion:** pattern pages (as in rev 2).
- **Visual Styles:** pattern pages (as in rev 2).

**Component categories** (terms from Material Design 3 and The Component Gallery, kept framework-independent and valid for web and mobile):
Actions · Containment · Navigation · Text Inputs · Selection · Communication & Feedback · Data Display.

**A family** (e.g. Buttons, Textarea, Cards) has one page holding all its variations. Each variation belongs to exactly one **dimension**:

| Dimension | Question it answers | Buttons examples |
|---|---|---|
| Visual style | How does it look? | Solid, Tonal, Outline, Ghost, Elevated, Gradient, Glass, 3D |
| Functional variant | What does it contain or do? | Icon + label, Loading, Toggle, Split, Full-width, Button group |
| Interaction state | How does it respond? | Enabled, Hovered, Focused, Pressed, Disabled (M3 terms) |
| Animation | How does it move? | Press, Ripple, Hover lift, Shine, Success morph, Magnetic |

The dimensions are independent: any style × any variant × any animation, and every one needs every state. The family page shows this with a **Combine** panel: pick one of each, see it live, and copy one merged prompt.

**Cross-references:** a variation can point to a Motion or Visual Styles page (Glass → Glassmorphism; Magnetic → Magnetic Button). Pattern pages list where they are used ("Used in Buttons → Glass"). A reference to a page that isn't built yet shows as plain text.

**Routes:** `/library` (directory) · `/library/components/<family>` · `/library/motion/<slug>` · `/library/styles/<slug>`.

**Directory page:**
- The Components tab lists the 7 categories with their families.
- Built families link and show how many variations they have.
- Planned families show as muted names with no link and no "coming soon" label, so the structure can be reviewed. Whether to keep them visible at launch is still open.
- Motion and Visual Styles keep the card grid.
- Search covers families, variations and patterns, and returns rows that link straight to the variation (e.g. `/library/components/buttons#gradient`).

**Family page layout:**
- Breadcrumb, then the name, summary, "Also called" and "Not the same as".
- "On this page" chips and the demo theme toggle.
- The Combine panel.
- Visual styles (cards), then Functional variants (cards).
- Interaction states: a style × state matrix with a short explanation of each state, built on M3 "state layers".
- Animations (cards), then sources and the other families in the same category.

**This step:** the library navigation and a full Buttons family page. Toast and Bottom Sheet become one-variation families. The old Solid Button pattern becomes Buttons → Solid. Everything else in the catalog stays planned.

---

# Revision 2 (kept for reference)


## What it is
A **visual dictionary for UI design and motion**, for non-designers and vibe coders. Each entry shows a pattern working live and gives its real name, its verified aliases, a short description, and a prompt that works in any AI tool. People stop describing "that thing where the card floats up" and start saying "scroll reveal, fade-up, 400ms ease-out".

## Goals
- Browse or search, see the pattern live, learn its name, copy a prompt.
- Prompts are framework-independent: they state the look, the behaviour, the timing/easing and the accessibility notes, and they name no library.
- About **48 polished patterns** at launch.
- Lives inside the portfolio and brings visitors to it.

## Non-goals (v1)
Accounts, submissions, likes · framework code export · an admin panel for patterns · new dependencies · any redesign of the existing portfolio.

## Anti-goals
- A dashboard look (sidebars, dense tables, chrome). It must feel like the rest of the site: paper, ink, big type, calm.
- Wrong or invented names. Every name and alias is checked against a source (see Sources).
- Treating related patterns as aliases. Toast ≠ Alert.
- "Coming soon" filler.
- Demos that keep animating off-screen.

## Approaches considered
1. A standalone site: rejected, because Akash wants it in the portfolio.
2. A standalone site with a Keystatic admin: demos need code anyway, so the admin adds little.
3. **Chosen: a section of the portfolio** (`Portfolio-stage5`, Next 16).

## What the existing design system gives us (inspected)
| Need | Already in the repo | Use |
|---|---|---|
| Colour & type | `site.css` tokens: `--paper --paper-2 --ink --mut --line --rust`, Instrument Sans with condensed `.d` display | Page chrome and cards use these only |
| Page frame | `Shell` (nav, footer, motion module) | `/library` and `/library/[slug]` render inside `Shell` |
| Heading pattern | `.eyebrow` + `h1.d.sm` (blog index) | Library header |
| Tabs / chips | `.qd-seg` pill buttons with `aria-pressed` (article.css) | Section and category tabs; promote the rule to `site.css` |
| Copy action | `CopyButton`: copies the `<pre>` inside its `<details>` | Reused **unchanged**: the prompt sits in a `<details>` with a `<pre>` |
| Disclosure | Global `details/summary` styles | "View prompt" |
| Reduced motion | `html.lite` class (reduced-motion OR weak device OR user toggle), set before paint; global reduced-motion rule | Demos animate only when `html:not(.lite)` |
| Focus ring | `:focus-visible` rust outline | Inherited |
| Breakpoints | 860px and 560px | Same two |
| Sitemap / SEO | `sitemap.ts` → `sitemapEntries`, `generateMetadata` pattern | Add library URLs |

**Gap: the portfolio has no dark mode.** Building one would be a redesign. See "Dark mode" below.

## Information architecture
Three sections. Categories with no finished patterns are **hidden** and appear once they have entries.

| Section | Categories at launch (count) | Hidden until filled |
|---|---|---|
| **Components** | Actions (6) · Fields (6) · Feedback (6) · Overlays (6) | Navigation · Display |
| **Motion** | Scroll (6) · Hover (6) | Load · Ambient · Feel |
| **Visual Styles** | Surfaces & aesthetics (12): glassmorphism, neumorphism, neo-brutalism, flat, skeuomorphism, claymorphism, material elevation, bento grid, gradient mesh, grain/noise, minimalism, aurora glow | n/a |

Total: 48. Exact pattern names in each category are chosen during planning and checked against sources.

## Page layout

### `/library`, desktop (≥ 860px)
```
┌─ nav (existing) ─────────────────────────────── Work  Projects  Blog  Library  Resume ↗ ┐
│                                                                                         │
│  — LIBRARY                                                                              │
│  The words for what                                                     (h1.d.sm)       │
│  you're picturing.                                                                      │
│  Find a pattern, learn its name, copy a prompt for any AI tool.          (.sub, mut)    │
│                                                                                         │
│  ┌ 🔍  Describe it: "popup that slides up from the bottom" ───────────────────────┐     │
│  └────────────────────────────────────────────────────────────────────────────────┘     │
│  ( Components )  ( Motion )  ( Visual Styles )                ← section pills (.qd-seg) │
│  Actions · Fields · Feedback · Overlays                        ← category chips, smaller │
│  ─────────────────────────────────────────────────────────────── 1.5px ink rule ──────  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐                       │
│  │                  │  │                  │  │                  │  preview: paper-2 bg  │
│  │   LIVE  DEMO     │  │   LIVE  DEMO     │  │   LIVE  DEMO     │  4:3, centred, 24 r   │
│  │                  │  │                  │  │                  │                       │
│  ├──────────────────┤  ├──────────────────┤  ├──────────────────┤                       │
│  │ Toast            │  │ Modal            │  │ Drawer           │  name (600, 20px)     │
│  │ aka Snackbar     │  │ aka Dialog       │  │ aka Sheet, Tray  │  aliases (mut, 14px)  │
│  │ Brief message    │  │ Window that      │  │ Panel sliding in │  1 line description   │
│  │ that auto-hides. │  │ blocks the page. │  │ from an edge.    │                       │
│  │ [Copy prompt] ↗  │  │ [Copy prompt] ↗  │  │ [Copy prompt] ↗  │  ↗ = pattern page     │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘                       │
│  … 3 columns (auto-fill, min 300px)                                                     │
│                                                       Preview: ( Light )( Dark )        │
└─ footer (existing) ─────────────────────────────────────────────────────────────────────┘
```
- The grid is preview-first: the demo takes about two-thirds of each card. Cards are white, with a `--line` border and 24px radius, matching `.tcard` and `.row`.
- The URL follows state with no reload: `/library?s=motion&c=scroll&q=…`, so tabs and searches can be shared.

### `/library`, mobile (< 560px)
```
— LIBRARY
The words for what you're picturing.
┌ 🔍 Describe it… ───────────┐
( Components )( Motion )( Visual… )  ← horizontal scroll row
Actions · Fields · Feedback · …     ← horizontal scroll row
┌───────────────────────────┐
│        LIVE DEMO          │  one column, demo 16:10
├───────────────────────────┤
│ Toast · aka Snackbar      │
│ Brief message, auto-hides │
│ [Copy prompt]          ↗  │  tap targets ≥ 44px
└───────────────────────────┘
```

### `/library/[slug]`: individual pattern page (the deep link)
```
← Library / Components / Feedback
— FEEDBACK
Toast                                        (h1.d)
Also called: Snackbar                        ← true aliases only
Not the same as: Alert, Banner               ← related patterns, linked
┌──────────────────────────────────────────┐
│               LIVE DEMO (large)          │  [Replay]  Preview: (Light)(Dark)
└──────────────────────────────────────────┘
What it is: 2–3 sentences. When to use / when not to.
▸ View prompt                                 ← <details><pre> + CopyButton
Related patterns: [card] [card] [card]
```
- One static page per pattern (`generateStaticParams`, already used by blog and projects), each with its own title, description and OG image, so a shared link previews as "Toast (aka Snackbar)". In-grid deep links (`/library#toast`) also scroll to and highlight the card.

## Card and prompt rules
- **Canonical name:** the most common name across sources.
- **Aliases:** different names for *the same thing* only (Toast = Snackbar; Drawer = Sheet = Tray). Each needs a source.
- **Related:** similar but different patterns (Toast ↔ Alert, Banner). Shown as "Not the same as", never as aliases.
- **Description:** one line on the card; 2–3 sentences on the pattern page.
- **Prompt template** (framework-free):
  `Add a [name] (also called [alias]). Look: … Behaviour: … Timing: … Accessibility: … Keep it consistent with my existing styles.`

## Search
- Client-side, with no dependency. It matches the query's words against name, aliases, curated `keywords` (plain-language phrases like "popup", "slides up", "notification", "floating card") and the description. Ranking: name/alias match > keyword > description.
- It searches all sections at once. Results show their section as a small label. If nothing matches: "No match. Try describing what it does," plus three suggested patterns.

## Data and code structure (metadata separate from demos)
```
src/lib/library.ts                  pattern metadata only: slug, section, category, name,
                                    aliases[], related[], keywords[], summary, about, prompt, sources[]
src/components/library/demos/*.tsx  one demo per slug, no metadata inside
src/components/library/demos/index.ts   slug → demo map
src/components/library/*.tsx        grid, card, search, tabs, in-view hook
src/styles/library.css              library chrome + demo styles, all scoped under .lib
src/app/(site)/library/page.tsx, [slug]/page.tsx
```
A test checks that every metadata slug has a demo and every demo has metadata, that aliases and related never overlap, that each pattern has at least one source, and that the launch total is 48.

## Motion, accessibility, dark mode
- **Off-screen:** one shared `IntersectionObserver` sets `data-in` on demos in view. CSS runs looping animations only on `.lib-demo[data-in]` (otherwise `animation-play-state: paused`). JS demos (parallax, magnetic) stop their listeners when out of view.
- **Reduced motion / `html.lite`:** demos show a meaningful still frame plus a **Replay** button that plays the motion once, on request.
- **Keyboard:** tabs are real buttons with `aria-pressed`; search is a labelled `input type=search`; every interactive demo is reachable and usable by keyboard (overlays trap focus and close on Esc, using native `<dialog>` where it fits); hover demos also trigger on `:focus-visible`.
- **Dark mode (Claude's proposal):** site chrome stays light, since adding dark mode to the portfolio would be a redesign. **Demos are theme-aware:** each runs on CSS variables, and a "Preview: Light / Dark" toggle flips only the demo surfaces. It defaults to the visitor's `prefers-color-scheme` and is remembered in `localStorage`. This shows people how each pattern looks in both themes, which a vibe coder needs.
- **Mobile:** 3 → 2 → 1 columns at the existing breakpoints; hover demos have a tap equivalent.

## Left to the builder
- The exact 48 pattern names (checked against sources) and every prompt's wording.
- Demo internals, within the rules above.

## Sources
- https://component.gallery/components/ (60 components with aliases)
- https://ui.shadcn.com/docs/components (73 components)
- Material Design 3 (failed to load during research; retry during planning to check aliases)

## Batch 4 — Navbar, Header, Footer (2026-12-18)
Picked ahead of the category order because almost every site needs them; other components wait.
- Data: `src/lib/library-site.ts` (Navbar + Header → Navigation, Footer → Marketing). 14 new plain-English terms; ux pages for breakpoint, skip-link, sticky-header, hide-on-scroll.
- Demos: `src/components/library/nav-demos.tsx`, a tiny fake site ("Acme"), zoomed to fit small cards. Real dropdown/mega/mobile menus (Escape, click outside, focus return), a width slider for the breakpoint, scroll boxes for sticky and hide-on-scroll, a working skip link, newsletter footer.
- Next important: Hero Section, Card, Modal/Dialog, Tabs, Dropdown Menu, Breadcrumb.
