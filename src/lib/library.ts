// UI Library metadata and search. Pure data, no React; demos live in components/library.
// Components: category → family → variation. Motion and Visual Styles: independent pattern pages, cross-referenced.
import { BUTTONS } from './library-buttons.ts';
import { BASIC } from './library-basic.ts';
import { MOTION } from './library-motion.ts';
import { FORM } from './library-form.ts';
import { SITE } from './library-site.ts';
import { findTerm, KEEP, TERM_GROUPS, TERMS, uxTerms, type Term } from './library-vocab.ts';

export const SECTIONS = [
  { id: 'components', label: 'Components' },
  { id: 'motion', label: 'Motion' },
  { id: 'styles', label: 'Visual Styles' },
  { id: 'interaction', label: 'Interaction & UX' },
] as const;
export type Section = (typeof SECTIONS)[number]['id'];
export const sectionLabel = (s: Section) => SECTIONS.find((x) => x.id === s)!.label;

/* ---------- components taxonomy ---------- */
export const COMPONENT_CATEGORIES = [
  { id: 'basic', label: 'Basic Components', blurb: 'The small building blocks used everywhere.' },
  { id: 'form', label: 'Form & Input Components', blurb: 'Controls people type into, pick from or adjust.' },
  { id: 'navigation', label: 'Navigation Components', blurb: 'Ways to move between places in an app or site.' },
  { id: 'layout', label: 'Layout Components', blurb: 'Structures that arrange other content.' },
  { id: 'data-display', label: 'Data Display Components', blurb: 'Ways to present information people read or scan.' },
  { id: 'feedback', label: 'Feedback Components', blurb: 'Messages and signals about what’s happening.' },
  { id: 'overlay', label: 'Overlay Components', blurb: 'Layers that appear above the page.' },
  { id: 'advanced', label: 'Advanced Components', blurb: 'Larger, interactive building blocks.' },
  { id: 'marketing', label: 'Marketing Components', blurb: 'Sections for landing and product pages.' },
  { id: 'patterns', label: 'Application Patterns', blurb: 'Whole screens and flows.' },
] as const;
export type ComponentCategory = (typeof COMPONENT_CATEGORIES)[number]['id'];
export const categoryLabel = (c: ComponentCategory) => COMPONENT_CATEGORIES.find((x) => x.id === c)!.label;

// The filters on a family page, in display order. Each variation belongs to exactly one.
export const DIMENSIONS = [
  { id: 'style', label: 'Styles', blurb: 'How it looks.' },
  { id: 'variant', label: 'Variants', blurb: 'What it holds or does.' },
  { id: 'shape', label: 'Shapes', blurb: 'Its outline and corners.' },
  { id: 'animation', label: 'Effects', blurb: 'How it moves.' },
] as const;
export type Dimension = (typeof DIMENSIONS)[number]['id'];

export type Alias = { name: string; source: string };
export type Confused = { name: string; href?: string; note: string };
/** A pointer from a component variation to a Motion or Visual Styles page; `slug` only when that page exists. */
export type Ref = { section: 'motion' | 'styles'; name: string; slug?: string };
/** How a variation's demo is drawn: the shared button renderer, or a lazily loaded demo component. */
export type Demo = { button: { look?: string; variant?: string; anim?: string; shape?: string } } | { slider: { look?: string; variant?: string } } | { c: string; look?: string; variant?: string } | { lazy: string };

export type Variation = {
  id: string;
  name: string;
  dimension: Dimension;
  aliases: Alias[];
  summary: string;
  prompt: string;
  refs?: Ref[];
  keywords?: string[];
  demo: Demo;
};

export type Family = {
  slug: string;
  name: string;
  category: ComponentCategory;
  aliases: Alias[];
  confused: Confused[];
  keywords: string[];
  summary: string;
  about: string;
  sources: string[];
  variations: Variation[];
  /** Vocabulary boards: each names terms (shared definitions) with a prompt written for this family. */
  boards?: Partial<Record<BoardId, BoardEntry[]>>;
  /** A practical sequence of states, played step by step. Each step is a term on this family's boards. */
  flow?: Flow;
};

export type BoardId = 'anatomy' | 'states' | 'behavior';
export const BOARD_LABEL: Record<BoardId, string> = { anatomy: 'Anatomy', states: 'States', behavior: 'Behavior & motion' };
export type BoardEntry = { term: string; prompt: string };
export type Flow = { name: string; summary: string; steps: { term: string; label: string }[]; prompt: string };


const TOAST: Family = {
  slug: 'toast',
  name: 'Toast',
  category: 'feedback',
  aliases: [],
  confused: [
    { name: 'Snackbar', note: 'often just another name for a toast. On Android, a snackbar can hold a button like Undo, but a toast can’t.' },
    { name: 'Alert', note: 'sits in the page and stays until you deal with it. A toast floats above and vanishes by itself.' },
    { name: 'Push notification', note: 'comes from your phone or computer, even when the app is closed. A toast only shows inside the app.' },
  ],
  keywords: ['popup message', 'small message', 'notification', 'saved message', 'confirmation', 'disappears', 'temporary message', 'pops up at the bottom'],
  summary: 'A small message that pops up after you do something, then goes away by itself.',
  about: 'A toast tells you something worked, like “Draft saved”. It pops up, usually at the bottom, and leaves after a few seconds. Never put something important only in a toast, because people miss it.',
  sources: ['https://component.gallery/components/toast/', 'https://developer.android.com/guide/topics/ui/notifiers/toasts', 'https://developer.android.com/develop/ui/compose/components/snackbar', 'https://www.nngroup.com/articles/indicators-validations-notifications/'],
  variations: [{
    id: 'standard',
    name: 'Standard toast',
    dimension: 'variant',
    aliases: [],
    summary: 'A small icon, one line of text and a close button. It leaves after a few seconds.',
    demo: { lazy: 'toast' },
    prompt: `Add a toast notification: a small, temporary message that appears after an action (for example "Draft saved") and disappears by itself.
Look: compact rounded rectangle, dark background with light text (invert it in dark mode), optional icon on the left, a close (×) button on the right, soft shadow.
Position: bottom-centre on mobile, bottom-right on desktop, 16–24px from the edges, above all other content. New toasts stack above older ones.
Behaviour: slides up and fades in, stays about 4 seconds, pauses while hovered or focused, then slides down and fades out. The × closes it at once. It never blocks the page.
Timing: enter 250ms ease-out, exit 200ms ease-in.
Accessibility: announce the text with a polite live region (role="status"); keep the close button keyboard-reachable; with reduced motion, fade only. Never use a toast for errors the user must act on. ${KEEP}`,
  }],
};

const BOTTOM_SHEET: Family = {
  slug: 'bottom-sheet',
  name: 'Bottom Sheet',
  category: 'overlay',
  aliases: [],
  confused: [
    { name: 'Sheet (Apple)', note: 'Apple’s word for a panel that rises from the bottom, much like a bottom sheet. On a Mac it works differently.' },
    { name: 'Navigation drawer', note: 'slides in from the side with the app’s main pages. A bottom sheet rises from the bottom.' },
    { name: 'Action sheet', note: 'Apple’s short list of choices for one action, like “Delete photo?”. A bottom sheet can hold anything.' },
    { name: 'Dialog', note: 'pops up in the middle and covers the page. A bottom sheet sits at the bottom, so you still see most of the page.' },
  ],
  keywords: ['slides up from bottom', 'popup from bottom', 'share menu', 'panel from bottom', 'swipe down to close', 'mobile menu', 'overlay'],
  summary: 'A panel that slides up from the bottom of the screen with extra choices or details.',
  about: 'A bottom sheet slides up from the bottom, where your thumb can reach it. The page behind goes darker. Swipe it down or tap outside to close it. It suits share menus and filters on phones.',
  sources: ['https://www.nngroup.com/articles/bottom-sheet/', 'https://developer.android.com/develop/ui/compose/components/bottom-sheets', 'https://developer.apple.com/design/human-interface-guidelines/sheets'],
  variations: [{
    id: 'modal',
    name: 'Modal bottom sheet',
    dimension: 'variant',
    aliases: [],
    summary: 'Darkens the page behind it. Swipe it down or tap outside to close.',
    demo: { lazy: 'bottom-sheet' },
    prompt: `Add a bottom sheet: a panel that slides up from the bottom edge of the screen to show extra actions.
Look: full-width panel (max 480px wide, centred on large screens) with rounded top corners (about 20px), a short grey drag handle centred at the top, a title, then the content. The page behind dims with a 35% black overlay.
Behaviour: opens when the trigger is pressed; slides up from just below the screen. It closes when the user swipes or drags it down past about 60px, taps the dimmed area, presses Esc, or picks an action. While dragging, it follows the finger; on release it either closes or springs back.
Timing: open 320ms with a smooth deceleration curve (cubic-bezier(.2,.8,.2,1)); overlay fades in 250ms.
Accessibility: treat it as a dialog with a label; move keyboard focus into it on open, keep Tab inside it, and return focus to the trigger on close; everything works without dragging. With reduced motion, appear without sliding. ${KEEP}`,
  }],
};

export const FAMILIES: Family[] = [BUTTONS, ...BASIC, ...FORM, ...SITE, BOTTOM_SHEET, TOAST];
export const findFamily = (slug: string) => FAMILIES.find((f) => f.slug === slug);
export const familiesIn = (c: ComponentCategory) => FAMILIES.filter((f) => f.category === c);
export const byDimension = (f: Family, d: Dimension) => f.variations.filter((v) => v.dimension === d);

/* ---------- Motion and Visual Styles patterns ---------- */
export const PATTERN_CATEGORIES = {
  scroll: { label: 'Scroll', section: 'motion' },
  hover: { label: 'Hover', section: 'motion' },
  entrance: { label: 'Entrance & Loading', section: 'motion' },
  ambient: { label: 'Ambient', section: 'motion' },
  surfaces: { label: 'Surfaces', section: 'styles' },
} as const satisfies Record<string, { label: string; section: 'motion' | 'styles' }>;
export type PatternCategory = keyof typeof PATTERN_CATEGORIES;

export type Pattern = {
  slug: string;
  name: string;
  category: PatternCategory;
  aliases: Alias[];
  confused: Confused[];
  keywords: string[];
  summary: string;
  about: string;
  prompt: string;
  sources: string[];
  /** Timing words (Interaction & UX terms) this pattern's prompt uses. */
  terms?: string[];
};

export const PATTERNS: Pattern[] = [
  {
    slug: 'parallax',
    name: 'Parallax Scrolling',
    category: 'scroll',
    aliases: [],
    confused: [
      { name: 'Scroll reveal', href: '/library/motion/scroll-reveal', note: 'things fade in once as they come into view. Parallax keeps moving as you scroll.' },
      { name: 'Sticky scroll', href: '/library/motion/sticky-scroll', note: 'one block stays put while the rest scrolls past. In parallax, everything moves, just at different speeds.' },
    ],
    keywords: ['layers move at different speeds', 'background moves slower', 'depth on scroll', '3d scroll', 'scrolling background', 'mountains', 'hero scroll'],
    summary: 'The background moves slower than the front as you scroll, which makes the page feel deep.',
    about: 'Think of looking out a train window. Far hills move slowly and close trees whizz by. Use it lightly, in one section. Too much slows the page and can make some people feel sick.',
    prompt: `Add a parallax scrolling effect to the hero section.
Look: 3–4 stacked full-width layers: a sky or background, far shapes, mid shapes, near shapes; the content sits in front.
Behaviour: as the page scrolls, each layer moves up at a different fraction of the scroll speed: background about 5%, far 10%, mid 20%, near 30%, content 100%. The effect stays inside this section; stop updating once it's off screen. Make the layers tall enough that no gap appears at the bottom.
Performance: move layers with transform (translate3d) only, update once per animation frame, and avoid scroll-jacking: the page must scroll at normal speed.
Accessibility: with reduced motion, keep all layers still and show the same content. Decorative layers are hidden from screen readers. ${KEEP}`,
    sources: ['https://en.wikipedia.org/wiki/Parallax_scrolling', 'https://www.nngroup.com/articles/parallax-usability/', 'https://www.nngroup.com/articles/scroll-animations/'],
  },
  {
    slug: 'magnetic-button',
    name: 'Magnetic Button',
    category: 'hover',
    aliases: [],
    confused: [
      { name: '3D tilt', href: '/library/motion/tilt', note: 'the item tips toward your mouse arrow like a 3D card. A magnetic one slides toward it without tipping.' },
      { name: 'Cursor follower', note: 'a dot or shape that follows your mouse arrow everywhere. A magnetic button only reacts when you are close.' },
      { name: 'Magnetic cursor', note: 'the opposite: your mouse arrow jumps to the button. Both are called “magnetic”, so say which one moves.' },
    ],
    keywords: ['magnetic hover', 'button follows mouse', 'button moves toward cursor', 'sticky cursor', 'pulls toward pointer', 'playful hover', 'attracts'],
    summary: 'A button that drifts toward your mouse arrow when it gets close, then bounces back.',
    about: 'The button moves toward your mouse arrow, as if pulled by a magnet. When you move away, it bounces back. It adds fun to one or two key buttons. On phones, it follows your finger while you press.',
    prompt: `Add a magnetic hover effect to my main call-to-action button.
Behaviour: when the mouse comes within about 100px of the button's centre, the button moves toward the pointer by 30–40% of the distance (cap it at about 20px). When the pointer leaves that radius, the button springs back to its resting place with a slight overshoot.
Touch: phones have no hover, so while the user presses and drags on the button, it follows the finger the same way and springs back on release. A plain tap still just presses it.
Timing: follow 150ms ease-out; spring back 350ms with overshoot (cubic-bezier(.34,1.56,.64,1)).
Performance: use transform only, read the button's resting position once per interaction, and throttle to animation frames.
Accessibility: the button stays clickable and focusable as normal; keyboard focus shows a clear outline (no movement needed); with reduced motion, turn the effect off. Use it on one or two buttons at most. ${KEEP}`,
    sources: ['https://tympanus.net/codrops/2020/08/05/magnetic-buttons/', 'https://tympanus.net/codrops/2019/01/31/custom-cursor-effects/', 'https://micku7zu.github.io/vanilla-tilt.js/'],
  },
  {
    slug: 'glassmorphism',
    name: 'Glassmorphism',
    category: 'surfaces',
    aliases: [],
    confused: [
      { name: 'Liquid Glass', note: 'Apple’s newer glass look. The glass bends the light and reacts as you move. Similar idea, but not the same.' },
      { name: 'Neumorphism', note: 'also called soft UI. Solid shapes that look gently pushed out of the page. Nothing is see-through.' },
    ],
    keywords: ['frosted glass', 'frosted', 'blurry background', 'see-through card', 'transparent card', 'glass card', 'backdrop blur', 'translucent', 'apple style'],
    summary: 'See-through panels that blur whatever is behind them, like frosted glass.',
    about: 'Panels look like frosted glass: see-through and blurry, with a thin light edge. It looks best over bright colours. Make sure the words on it are easy to read.',
    prompt: `Style these cards with glassmorphism (frosted glass).
Look: semi-transparent fill (white at about 20% opacity in light mode, near-black at about 35% in dark mode), a background blur of 12–16px behind the card (backdrop-filter: blur, with the -webkit- prefix too), slightly boosted saturation, a 1px light border at about 40% opacity, rounded corners (16–20px), and a soft shadow.
Background: place the cards over something colourful (soft gradient blobs or a photo) so the frosted effect is visible.
Readability: keep text contrast at least 4.5:1 against the blurred result; add a slightly more opaque fill if needed.
Fallback: if the browser doesn't support backdrop blur, use a solid, more opaque fill so text stays readable.
Accessibility: any moving background behind the glass stops for reduced motion. ${KEEP}`,
    sources: ['https://www.nngroup.com/articles/glassmorphism/', 'https://en.wikipedia.org/wiki/Glassmorphism', 'https://developer.apple.com/design/human-interface-guidelines/materials'],
  },  ...MOTION,
];

export const sectionOf = (p: Pattern) => PATTERN_CATEGORIES[p.category].section;
/** A link to a library page, or undefined if that page isn't built yet (it then shows as plain text). */
export function liveHref(href?: string) {
  const m = href?.match(/^\/library\/(components|motion|styles)\/([^/?#]+)/);
  if (!m) return href;
  const ok = m[1] === 'components' ? !!findFamily(m[2]) : PATTERNS.some((p) => p.slug === m[2] && sectionOf(p) === m[1]);
  return ok ? href : undefined;
}
export const patternsUsing = (term: string) => PATTERNS.filter((p) => p.terms?.includes(term));
export const findPattern = (section: string, slug: string) => PATTERNS.find((p) => p.slug === slug && sectionOf(p) === section);
export const patternsIn = (s: 'motion' | 'styles') => PATTERNS.filter((p) => sectionOf(p) === s);
export const patternCategoriesIn = (s: 'motion' | 'styles') =>
  (Object.keys(PATTERN_CATEGORIES) as PatternCategory[]).filter((c) => PATTERN_CATEGORIES[c].section === s && PATTERNS.some((p) => p.category === c));
// Sections with nothing built stay hidden.
export const visibleSections = () =>
  SECTIONS.filter((s) => (s.id === 'components' ? FAMILIES.length > 0 : s.id === 'interaction' ? uxTerms().length > 0 : patternsIn(s.id).length > 0));

/* ---------- sidebar tree: the same shape for every section ---------- */
export type NavItem = { slug: string; label: string; href: string };
export type NavGroup = { id: string; label: string; items: NavItem[] };
// Only built items appear; a group with nothing built is hidden.
export function navTree(section: Section): NavGroup[] {
  if (section === 'components') {
    return COMPONENT_CATEGORIES.map((c) => ({ id: c.id, label: c.label, items: familiesIn(c.id).map((f) => ({ slug: f.slug, label: f.name, href: familyHref(f) })) })).filter((g) => g.items.length);
  }
  if (section === 'interaction') {
    return TERM_GROUPS.map((g) => ({ id: g.id, label: g.label, items: uxTerms(g.id).map((x) => ({ slug: x.id, label: x.name, href: termHref(x) })) })).filter((g) => g.items.length);
  }
  return patternCategoriesIn(section).map((c) => ({ id: c, label: PATTERN_CATEGORIES[c].label, items: patternsIn(section).filter((p) => p.category === c).map((p) => ({ slug: p.slug, label: p.name, href: patternHref(p) })) }));
}
export const firstItem = (section: Section) => navTree(section)[0].items[0];

/* ---------- links + cross-references ---------- */
export const familyHref = (f: Family, v?: Variation) => `/library/components/${f.slug}${v ? `#${v.id}` : ''}`;
export const patternHref = (p: Pattern) => `/library/${sectionOf(p)}/${p.slug}`;
export const refHref = (r: Ref) => (r.slug ? `/library/${r.section}/${r.slug}` : undefined);
/** Component variations that point at a pattern, for its "Used in" list. */
export const usedIn = (p: Pattern) =>
  FAMILIES.flatMap((f) => f.variations.filter((v) => v.refs?.some((r) => r.slug === p.slug && r.section === sectionOf(p))).map((v) => ({ family: f, variation: v })));

/* ---------- vocabulary links ---------- */
/** Where a term lives on a family: the board that names it, and that board's prompt. */
export const termOn = (f: Family, id: string) =>
  (Object.keys(f.boards ?? {}) as BoardId[]).flatMap((b) => f.boards![b]!.filter((e) => e.term === id).map((e) => ({ board: b, prompt: e.prompt })))[0];
/** Every family that names a term, with its family-specific prompt. */
export const termUses = (id: string) => FAMILIES.flatMap((f) => { const on = termOn(f, id); return on ? [{ family: f, ...on }] : []; });
export const boardHref = (f: Family, b: BoardId, id?: string) => `/library/components/${f.slug}?tab=${b}${id ? `&term=${id}` : ''}`;
/** A shared term has its own page; a family name links to the family; any other term opens the board that names it. */
export function termHref(x: Term, from?: Family): string {
  if (x.ux) return `/library/interaction/${x.id}`;
  if (x.family) return `/library/components/${x.family}`;
  const on = from && termOn(from, x.id);
  if (on) return boardHref(from!, on.board, x.id);
  const uses = termUses(x.id);
  const use = uses.find((u) => u.family.slug === x.home) ?? uses[0];
  return use ? boardHref(use.family, use.board, x.id) : '/library';
}
export { findTerm, TERMS };

/* ---------- search ---------- */
export type Hit = { kind: 'family' | 'variation' | 'pattern' | 'term'; title: string; context: string; href: string };

const STOP = new Set('a an and the that this with from it its of to on in is are when where which thing like my me i you your for what how'.split(' '));
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|es|s)$/, '') : w);
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)).map(stem);
const hits = (q: string, text: string) =>
  words(text).some((w) => w === q || (q.length >= 3 && w.startsWith(q)) || (w.length >= 3 && q.startsWith(w)));

type Doc = Hit & { names: string[]; keys: string; body: string };
const dimLabel = (d: Dimension) => DIMENSIONS.find((x) => x.id === d)!.label.toLowerCase();

function docs(): Doc[] {
  const out: Doc[] = [];
  for (const f of FAMILIES) {
    out.push({ kind: 'family', title: f.name, context: `Components · ${categoryLabel(f.category)}`, href: familyHref(f), names: [f.name, ...(f.name.includes(' / ') ? f.name.split(' / ') : []), ...f.aliases.map((a) => a.name)], keys: f.keywords.join(' '), body: `${f.summary} ${f.about} ${f.confused.map((c) => c.name).join(' ')}` });
    for (const v of f.variations) {
      out.push({ kind: 'variation', title: v.name, context: `${f.name} · ${dimLabel(v.dimension)}`, href: familyHref(f, v), names: [v.name, ...v.aliases.map((a) => a.name)], keys: `${f.name} ${(v.keywords ?? []).join(' ')}`, body: v.summary });
    }
  }
  for (const x of TERMS) {
    const use = termUses(x.id)[0];
    if (!x.ux && !use) continue;
    const context = x.ux ? `Interaction & UX · ${TERM_GROUPS.find((g) => g.id === x.ux)!.label}` : `${use.family.name} · ${BOARD_LABEL[use.board]}`;
    out.push({ kind: 'term', title: x.name, context, href: termHref(x), names: [x.name, ...(x.aka ?? []).map((a) => a.name)], keys: x.problems.join(' '), body: `${x.plain} ${x.detail ?? ''}` });
  }
  for (const p of PATTERNS) {
    out.push({ kind: 'pattern', title: p.name, context: `${sectionLabel(sectionOf(p))} · ${PATTERN_CATEGORIES[p.category].label}`, href: patternHref(p), names: [p.name, ...p.aliases.map((a) => a.name)], keys: p.keywords.join(' '), body: `${p.summary} ${p.about} ${p.confused.map((c) => c.name).join(' ')}` });
  }
  return out;
}

// Each query word scores where it matches: name or alias 3, keyword 2, description or a confused-with name 1.
// A full-name match wins outright; on a tie a family or pattern outranks a variation, as the broader answer.
// Confused names count so "snackbar" still finds Toast, without calling it an alias.
export function search(query: string): Hit[] {
  const q = words(query);
  if (!q.length) return [];
  const phrase = query.trim().toLowerCase();
  return docs()
    .map((d) => {
      const names = d.names.join(' ');
      let score = d.names.some((n) => n.toLowerCase() === phrase) ? 100 : 0;
      for (const w of q) score += hits(w, names) ? 3 : hits(w, d.keys) ? 2 : hits(w, d.body) ? 1 : 0;
      return { d, score: score && score + (d.kind === 'variation' ? 0 : 0.5) };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .filter(({ d }, i, all) => all.findIndex((x) => x.d.href === d.href) === i) // a term can share its family's page: keep the best hit
    .map(({ d }) => ({ kind: d.kind, title: d.title, context: d.context, href: d.href }));
}
