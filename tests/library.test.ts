import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import {
  byDimension, COMPONENT_CATEGORIES, liveHref, DIMENSIONS, FAMILIES, findFamily, findTerm, firstItem, navTree, PATTERNS, search, sectionOf, termHref, termUses, TERMS, usedIn, visibleSections,
} from '../src/lib/library.ts';
import { sitemapEntries } from '../src/lib/seo.ts';
import { contentAt } from '../src/lib/content.ts';

const demos = new URL('../src/components/library/demos/', import.meta.url);
const lower = (s: string) => s.toLowerCase();
const allVariations = FAMILIES.flatMap((f) => f.variations.map((v) => ({ f, v })));
const buttons = findFamily('button')!;

test('taxonomy: the ten component categories, in order', () => {
  assert.deepEqual(COMPONENT_CATEGORIES.map((c) => c.label), ['Basic Components', 'Form & Input Components', 'Navigation Components', 'Layout Components', 'Data Display Components', 'Feedback Components', 'Overlay Components', 'Advanced Components', 'Marketing Components', 'Application Patterns']);
  for (const f of FAMILIES) assert.ok(COMPONENT_CATEGORIES.some((c) => c.id === f.category), f.slug);
});

test('nav: only built items, no empty groups; Buttons is the default component', () => {
  const comps = navTree('components');
  assert.deepEqual(comps.flatMap((g) => g.items.map((i) => i.slug)).sort(), FAMILIES.map((f) => f.slug).sort());
  for (const s of ['components', 'motion', 'styles'] as const) assert.ok(navTree(s).every((g) => g.items.length > 0), s);
  assert.equal(firstItem('components').slug, 'button');
  assert.equal(firstItem('motion').href, '/library/motion/parallax');
  assert.equal(firstItem('styles').href, '/library/styles/glassmorphism');
});

test('buttons: styles, variants, shapes and effects all have variations; states live on the board', () => {
  assert.deepEqual(DIMENSIONS.map((d) => d.label), ['Styles', 'Variants', 'Shapes', 'Effects']);
  for (const d of DIMENSIONS) assert.ok(byDimension(buttons, d.id).length > 0, d.id);
  assert.deepEqual(byDimension(buttons, 'shape').map((v) => v.name), ['Pill', 'Rounded', 'Sharp']);
  assert.deepEqual(byDimension(buttons, 'style').map((v) => v.name), ['Solid', 'Tonal', 'Outline', 'Ghost', 'Elevated', 'Gradient', 'Glass', '3D']);
  assert.deepEqual(buttons.boards!.states!.map((e) => e.term), ['enabled', 'hover', 'focus', 'pressed', 'disabled-state', 'loading-state', 'success-state']);
});

test('variations: ids unique within a family; each has a prompt', () => {
  for (const f of FAMILIES) {
    assert.equal(new Set(f.variations.map((v) => v.id)).size, f.variations.length, f.slug);
    for (const v of f.variations) assert.ok(v.prompt.length > 150, `${f.slug}/${v.id} prompt`);
  }
});

test('names: every alias has a source and is never also a confused pattern', () => {
  const items = [...FAMILIES, ...PATTERNS, ...allVariations.map(({ v }) => v), ...TERMS.map((t) => ({ name: t.name, aliases: t.aka ?? [], confused: [] as { name: string }[] }))];
  for (const it of items) {
    assert.ok(it.aliases.every((a) => a.source.startsWith('https://')), it.name);
    const confused = new Set(('confused' in it ? it.confused : []).map((c) => lower(c.name)));
    for (const a of it.aliases) assert.ok(!confused.has(lower(a.name)), `${it.name}: ${a.name}`);
  }
  // Rev 3 rule: these are not universal aliases.
  assert.ok(!findFamily('toast')!.aliases.some((a) => lower(a.name) === 'snackbar'));
  assert.ok(!findFamily('bottom-sheet')!.aliases.some((a) => /sheet|drawer/i.test(a.name)));
});

test('cross-references: a ref with a slug points at a real pattern in that section, and shows up in its "Used in"', () => {
  for (const { f, v } of allVariations) {
    for (const r of v.refs ?? []) {
      if (!r.slug) continue;
      const p = PATTERNS.find((x) => x.slug === r.slug);
      assert.ok(p && sectionOf(p) === r.section, `${f.slug}/${v.id} → ${r.section}/${r.slug}`);
      assert.ok(usedIn(p!).some((u) => u.variation.id === v.id), `${r.slug} used in ${v.id}`);
    }
  }
  assert.deepEqual(usedIn(PATTERNS.find((p) => p.slug === 'glassmorphism')!).map((u) => u.variation.name), ['Glass']);
});

test('demos: every lazy demo exists and every demo file is used', () => {
  const used = new Set([...PATTERNS.map((p) => p.slug), ...allVariations.flatMap(({ v }) => ('lazy' in v.demo ? [v.demo.lazy] : []))]);
  const index = readFileSync(new URL('index.ts', demos), 'utf8');
  const registered = [...index.matchAll(/^\s+'?([\w-]+)'?: dynamic\(\(\) => import\('\.\/([\w-]+)'\)/gm)];
  assert.deepEqual(registered.map((m) => m[1]).sort(), [...used].sort(), 'every demo registered once, nothing unused');
  for (const [, , file] of registered) assert.ok(existsSync(new URL(`${file}.tsx`, demos)), file);
  const files = readdirSync(demos).filter((f) => f.endsWith('.tsx')).map((f) => f.replace('.tsx', ''));
  assert.deepEqual(files.sort(), [...new Set(registered.map((m) => m[2]))].sort(), 'every demo file is used');
});

test('prompts name no framework', () => {
  const vocab = [...TERMS.flatMap((t) => (t.prompt ? [t.prompt] : [])), ...FAMILIES.flatMap((f) => [...Object.values(f.boards ?? {}).flat().map((e) => e.prompt), ...(f.flow ? [f.flow.prompt] : [])])];
  for (const t of [...PATTERNS.map((p) => p.prompt), ...allVariations.map(({ v }) => v.prompt), ...vocab]) {
    assert.doesNotMatch(t, /\b(react|vue|svelte|angular|tailwind|swiftui|flutter|jsx)\b/i, t.slice(0, 40));
  }
});

test('sections: all four visible', () => {
  assert.deepEqual(visibleSections().map((s) => s.id), ['components', 'motion', 'styles', 'interaction']);
});

test('search: families, variations and patterns, by name, keyword or plain description', () => {
  const top = (q: string) => search(q)[0]?.href;
  assert.equal(top('button'), '/library/components/button');
  assert.equal(top('ghost'), '/library/components/button#ghost');
  assert.equal(top('Text button'), '/library/components/button#ghost'); // M3 alias
  assert.equal(top('button with a spinner'), '/library/interaction/loading-state'); // the term outranks the one card
  assert.equal(top('popup that slides up from the bottom'), '/library/components/bottom-sheet');
  assert.equal(top('snackbar'), '/library/components/toast');
  assert.equal(top('frosted'), '/library/styles/glassmorphism');
  assert.equal(top('background moves slower'), '/library/motion/parallax');
  for (const w of ['button', 'snackbar', 'avatar', 'divider']) { const h = search(w).map((x) => x.href); assert.equal(new Set(h).size, h.length, `${w}: one hit per page`); }
  assert.deepEqual(search(''), []);
  assert.deepEqual(search('zzzz qqqq'), []);
});

test('sitemap: the library, each family and each pattern page', async () => {
  const urls = (await sitemapEntries(contentAt(new URL('./fixtures/ok', import.meta.url).pathname))).map((e) => e.url);
  assert.ok(urls.includes('https://www.iamakashshetty.com/library'));
  for (const f of FAMILIES) assert.ok(urls.includes(`https://www.iamakashshetty.com/library/components/${f.slug}`), f.slug);
  for (const p of PATTERNS) assert.ok(urls.includes(`https://www.iamakashshetty.com/library/${sectionOf(p)}/${p.slug}`), p.slug);
  assert.ok(urls.includes('https://www.iamakashshetty.com/library/interaction/hit-area'));
});

/* ---------- vocabulary ---------- */
const sliders = findFamily('slider')!;

test('vocab: term ids unique; every board, flow and related term exists and leads somewhere', () => {
  assert.equal(new Set(TERMS.map((t) => t.id)).size, TERMS.length);
  for (const f of FAMILIES) {
    for (const [b, list] of Object.entries(f.boards ?? {})) for (const e of list) assert.ok(findTerm(e.term), `${f.slug}/${b}/${e.term}`);
    for (const s of f.flow?.steps ?? []) assert.ok(findTerm(s.term), `${f.slug} flow ${s.term}`);
  }
  for (const t of TERMS) for (const r of t.related) {
    const rt = findTerm(r);
    assert.ok(rt, `${t.id} → ${r}`);
    assert.notEqual(termHref(rt!), '/library', `${t.id} → ${r} has nowhere to go`);
  }
});

test('vocab: every term has a plain explanation and at least one plain-language problem', () => {
  for (const t of TERMS) {
    assert.ok(t.plain.length > 30 && t.plain.length < 220, `${t.id} plain`);
    assert.ok(t.problems.length > 0, `${t.id} problems`);
  }
});

test('vocab: shared terms keep one definition but get a prompt per component', () => {
  const hit = termUses('hit-area');
  assert.deepEqual(hit.map((u) => u.family.slug), ['button', 'icon-button', 'checkbox', 'radio', 'switch', 'slider', 'range-slider']);
  assert.equal(new Set(hit.map((u) => u.prompt)).size, hit.length);
  for (const t of TERMS.filter((x) => x.ux)) assert.ok(t.prompt && t.sources?.length, `${t.id} needs a generic prompt and sources`);
});

test('vocab: every before-and-after comparison has a demo', () => {
  const src = readFileSync(new URL('../src/components/library/compare.tsx', import.meta.url), 'utf8');
  for (const t of TERMS.filter((x) => x.compare)) assert.ok(src.includes(`id === '${t.id}'`) || src.includes(`\n  ${t.id}: [[`), t.id);
});

test('vocab: flow steps come from the boards (or carry their own prompt)', () => {
  for (const s of buttons.flow!.steps) assert.ok(termUses(s.term).length || findTerm(s.term)!.prompt, s.term);
  assert.deepEqual(buttons.flow!.steps.map((s) => s.label), ['Default', 'Pressed', 'Loading', 'Success', 'Toast']);
});

test('sliders: visual styles and functional variants are separate, plus anatomy, states and behaviour boards', () => {
  assert.deepEqual(byDimension(sliders, 'style').map((v) => v.name), ['Standard', 'Thick track', 'Bar thumb']);
  assert.deepEqual(byDimension(sliders, 'variant').map((v) => v.name), ['Continuous', 'Discrete']); // Range Slider is its own family
  assert.deepEqual(sliders.boards!.anatomy!.map((e) => e.term), ['track', 'active-track', 'thumb', 'value-label', 'tick-marks', 'hit-area']);
  assert.ok(sliders.boards!.states && sliders.boards!.behavior);
});

test('interaction & UX: shared terms grouped in the sidebar; Hit area first', () => {
  assert.deepEqual(navTree('interaction').map((g) => g.label), ['Touch & pointer', 'Keyboard & focus', 'Screen readers', 'Feedback', 'Behavior', 'Motion & timing']);
  assert.equal(firstItem('interaction').href, '/library/interaction/hit-area');
  assert.equal(termHref(findTerm('thumb')!), '/library/components/slider?tab=anatomy&term=thumb');
});

test('search: plain-language problems find the right term', () => {
  const top = (q: string) => search(q)[0]?.href;
  assert.equal(top('make slider easier to drag on mobile'), '/library/interaction/hit-area');
  assert.equal(top('small button hard to tap on my phone'), '/library/interaction/hit-area');
  assert.equal(top('button doesn’t show it’s working'), '/library/interaction/loading-state');
  assert.equal(top('outline when tabbing'), '/library/interaction/focus-indicator');
  assert.equal(top('slider jumps in steps'), '/library/interaction/snapping');
  assert.equal(top('thumb'), '/library/components/slider?tab=anatomy&term=thumb');
  assert.equal(top('slider'), '/library/components/slider');
});

/* ---------- batch 1: basic components ---------- */
import { BASIC } from '../src/lib/library-basic.ts';

test('basic: all eleven Basic Components exist, in the user’s order', () => {
  assert.deepEqual(FAMILIES.filter((f) => f.category === 'basic').map((f) => f.name),
    ['Button', 'Icon Button', 'Button Group', 'Badge', 'Avatar', 'Avatar Group', 'Tooltip', 'Separator / Divider', 'Chip / Tag', 'Typography', 'Icon']);
  assert.ok(!buttons.variations.some((v) => v.id === 'group'), 'button group is its own family now');
});

test('basic: every family has separate styles and variants, an anatomy board, and a demo for each card', () => {
  const src = readFileSync(new URL('../src/components/library/basic-demos.tsx', import.meta.url), 'utf8');
  for (const f of BASIC) {
    assert.ok(byDimension(f, 'style').length >= 2 && byDimension(f, 'variant').length >= 2, f.slug);
    assert.ok(f.boards?.anatomy?.length, `${f.slug} anatomy`);
    assert.ok(src.includes(`'${f.slug}':`) || src.includes(` ${f.slug}:`), `${f.slug} demo`);
    for (const v of f.variations) assert.ok('c' in v.demo && v.demo.c === f.slug, `${f.slug}/${v.id}`);
  }
});

/* ---------- motion batch ---------- */
test('motion: 12 patterns across Scroll, Hover, Entrance & Loading and Ambient', () => {
  assert.deepEqual(navTree('motion').map((g) => [g.label, g.items.length]), [['Scroll', 4], ['Hover', 4], ['Entrance & Loading', 3], ['Ambient', 1]]);
  for (const p of PATTERNS) for (const id of p.terms ?? []) assert.ok(findTerm(id)?.ux === 'motion', `${p.slug} → ${id}`);
  assert.equal(search('fade in on scroll')[0]?.href, '/library/motion/scroll-reveal');
  assert.equal(search('animation feels robotic')[0]?.href, '/library/interaction/easing');
  assert.equal(search('logo ticker')[0]?.href, '/library/motion/marquee');
});

test('motion: “not the same as” links only to built pages', () => {
  for (const p of PATTERNS) for (const c of p.confused) if (c.href) {
    const live = liveHref(c.href);
    if (live) assert.ok(c.href.startsWith('/library/components/') ? findFamily(c.href.split('/')[3].split(/[?#]/)[0]) : PATTERNS.some((x) => c.href!.endsWith(`/${x.slug}`)), c.href);
  }
  assert.equal(liveHref('/library/components/carousel'), undefined);
  assert.equal(liveHref('/library/motion/tilt'), '/library/motion/tilt');
});

/* ---------- plain English: every explanation a person reads ---------- */
const JARGON = /cubic-bezier|\d\s?px\b|\bpx\b|\d\s?ms\b|\bdp\b|aria-|\bCSS\b|\bWCAG\b|\bAPG\b|\bARIA\b|\bDOM\b|opacity|transform|translate|viewport|\bevent\b|\bprop\b|\bstate layer\b|semantic|affordance|\bz-index\b/i;
function explanations() {
  const out: [string, string][] = [];
  const add = (where: string, s?: string) => { if (s) out.push([where, s]); };
  for (const t of TERMS) { add(`${t.id}.plain`, t.plain); add(`${t.id}.detail`, t.detail); add(`${t.id}.how`, t.compare?.how); }
  for (const f of FAMILIES) {
    add(`${f.slug}.summary`, f.summary); add(`${f.slug}.about`, f.about); add(`${f.slug}.flow`, f.flow?.summary);
    for (const c of f.confused) add(`${f.slug}≠${c.name}`, c.note);
    for (const v of f.variations) add(`${f.slug}#${v.id}`, v.summary);
  }
  for (const p of PATTERNS) { add(`${p.slug}.summary`, p.summary); add(`${p.slug}.about`, p.about); for (const c of p.confused) add(`${p.slug}≠${c.name}`, c.note); }
  return out;
}

test('plain English: explanations use no code words and short sentences', () => {
  const bad: string[] = [];
  for (const [where, s] of explanations()) {
    const j = s.match(JARGON);
    if (j) bad.push(`${where}: jargon “${j[0]}”`);
    for (const sentence of s.split(/(?<=[.!?])\s+/)) {
      const n = sentence.split(/\s+/).filter(Boolean).length;
      if (n > 24) bad.push(`${where}: ${n}-word sentence`);
    }
  }
  assert.deepEqual(bad, []);
});

/* ---------- batch 3: form & input ---------- */
test('form: the eleven Form & Input families in the user’s order, each with anatomy, styles, variants and a demo', () => {
  const form = FAMILIES.filter((f) => f.category === 'form');
  assert.deepEqual(form.map((f) => f.name), ['Text Input', 'Textarea', 'Checkbox', 'Radio Button', 'Switch / Toggle', 'Slider / Range', 'Range Slider', 'Select', 'Multi-select', 'Combobox', 'Autocomplete']);
  const src = readFileSync(new URL('../src/components/library/form-demos.tsx', import.meta.url), 'utf8');
  for (const f of form.filter((x) => x.slug !== 'slider')) {
    assert.ok(byDimension(f, 'style').length >= 2 && byDimension(f, 'variant').length >= 2 && f.boards?.anatomy?.length, f.slug);
    assert.ok(src.includes(`'${f.slug}':`) || src.includes(` ${f.slug}:`), `${f.slug} demo`);
  }
  assert.equal(search('toggle')[0]?.href, '/library/components/switch', 'a slash name counts each part as the name');
  assert.equal(search('price range')[0]?.href, '/library/components/range-slider');
  assert.equal(search('searchable dropdown')[0]?.href, '/library/components/combobox');
  assert.equal(search('search on every key')[0]?.href, '/library/interaction/debounce');
  assert.equal(termHref(findTerm('thumb')!), '/library/components/slider?tab=anatomy&term=thumb', 'thumb opens on Slider, its home');
});

test('site: Navbar and Header under Navigation, Footer under Marketing, each with boards and a demo', () => {
  const src = readFileSync(new URL('../src/components/library/nav-demos.tsx', import.meta.url), 'utf8');
  for (const [slug, cat] of [['navbar', 'navigation'], ['header', 'navigation'], ['footer', 'marketing']] as const) {
    const f = findFamily(slug)!;
    assert.equal(f.category, cat, slug);
    assert.ok(byDimension(f, 'style').length >= 2 && byDimension(f, 'variant').length >= 2 && f.boards?.anatomy?.length, slug);
    assert.ok(src.includes(` ${slug}: `), `${slug} demo`);
  }
  const top = (q: string) => search(q)[0]?.href;
  assert.equal(top('hamburger menu'), '/library/components/navbar?tab=anatomy&term=hamburger-menu');
  assert.equal(top('menu stays at top when scrolling'), '/library/interaction/sticky-header');
  assert.equal(top('skip to content'), '/library/interaction/skip-link');
  assert.equal(top('fat footer'), '/library/components/footer');
});
