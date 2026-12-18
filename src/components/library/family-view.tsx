'use client';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { byDimension, findFamily, type Dimension, type Variation } from '@/lib/library';
import { FlowPlayer } from './flow-player';
import { ThemeToggle } from './theme-toggle';
import { VariationCard } from './variation-card';
import { VocabBoard } from './vocab-board';

const host = (u: string) => new URL(u).hostname.replace(/^www\./, '');
type Tab = 'anatomy' | 'styles' | 'variants' | 'states' | 'behavior';
const TABS: { id: Tab; label: string; intro: string }[] = [
  { id: 'anatomy', label: 'Anatomy', intro: 'The parts, and what each one is called. Point at a part, tap it, or use the arrow keys.' },
  { id: 'styles', label: 'Styles', intro: 'Different looks. They change how it looks, not what it does.' },
  { id: 'variants', label: 'Variants', intro: 'Different jobs. They change what it does, or what it holds.' },
  { id: 'states', label: 'States', intro: 'How it reacts when someone uses it. Pick one to see it.' },
  { id: 'behavior', label: 'Behavior & motion', intro: 'What it does over time, and how it moves.' },
];
const TAB_OF: Record<Dimension, Tab> = { style: 'styles', shape: 'styles', variant: 'variants', animation: 'behavior' };

function Grid({ list, h = 'h3' }: { list: Variation[]; h?: 'h3' | 'h4' }) {
  return <ul className="lib-grid">{list.map((v) => <li key={v.id}><VariationCard v={v} heading={h} /></li>)}</ul>;
}

// A family page: one tab at a time, so nothing competes. Vocabulary boards teach parts, states and behaviour;
// cards show visual styles and functional variants separately.
export function FamilyView({ slug }: { slug: string }) {
  const f = findFamily(slug)!;
  const v = (d: Dimension) => byDimension(f, d);
  const has: Record<Tab, boolean> = {
    anatomy: !!f.boards?.anatomy,
    styles: v('style').length + v('shape').length > 0,
    variants: v('variant').length > 0,
    states: !!f.boards?.states,
    behavior: !!(f.flow || f.boards?.behavior || v('animation').length),
  };
  const tabs = TABS.filter((t) => has[t.id]);
  const [tab, setTab] = useState<Tab>(tabs[0].id);
  const [term, setTerm] = useState<string>();
  const scrollTo = useRef('');
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const u = new URLSearchParams(location.search);
    const want = tabs.find((t) => t.id === u.get('tab'));
    const hv = f.variations.find((x) => x.id === location.hash.slice(1));
    if (hv) { setTab(TAB_OF[hv.dimension]); scrollTo.current = hv.id; } else if (want) setTab(want.id);
    setTerm(u.get('term') ?? undefined);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- read the URL once
  // Runs on mount too, before the #card's tab has rendered: keep the target until the card exists.
  useEffect(() => { const el = scrollTo.current && document.getElementById(scrollTo.current); if (el) { el.scrollIntoView(); scrollTo.current = ''; } }, [tab]);

  const choose = (id: Tab, focus = false) => {
    setTab(id); setTerm(undefined);
    const u = new URL(location.href);
    u.searchParams.set('tab', id); u.searchParams.delete('term'); u.hash = '';
    history.replaceState(null, '', u);
    if (focus) bar.current?.querySelector<HTMLElement>(`#tab-${id}`)?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === tab), n = tabs.length;
    const j = ({ ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
    if (j === undefined) return;
    e.preventDefault();
    choose(tabs[j % n].id, true);
  };
  const intro = TABS.find((t) => t.id === tab)!.intro;
  const sub = (label: string, blurb: string) => <h3 className="lib-group-h">{label} <span>{blurb}</span></h3>;

  return (
    <>
      <header className="lib-main-h">
        <h2>{f.name}</h2>
        <p className="lib-lede">{f.summary}</p>
        {f.confused.length > 0 && (
          <details className="lib-conf">
            <summary>Not the same as {f.confused.map((c) => c.name).join(', ')}</summary>
            <ul>{f.confused.map((c) => <li key={c.name}>{c.href ? <a className="ul" href={c.href}><b>{c.name}</b></a> : <b>{c.name}</b>}: {c.note}</li>)}</ul>
          </details>
        )}
      </header>
      <div className="lib-bar">
        {tabs.length > 1 ? (
          <div ref={bar} className="lib-seg sm" role="tablist" aria-label={`${f.name} sections`} onKeyDown={onKey}>
            {tabs.map((t) => (
              <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={t.id === tab} aria-controls="lib-tabpanel" tabIndex={t.id === tab ? 0 : -1} onClick={() => choose(t.id)}>{t.label}</button>
            ))}
          </div>
        ) : <span />}
        <ThemeToggle />
      </div>
      <div id="lib-tabpanel" role={tabs.length > 1 ? 'tabpanel' : undefined} aria-labelledby={tabs.length > 1 ? `tab-${tab}` : undefined} className="lib-tab">
        {tabs.length > 1 && <p className="lib-intro">{intro}</p>}
        {(tab === 'anatomy' || tab === 'states') && <VocabBoard key={`${tab}-${term}`} slug={f.slug} board={tab} initial={term} />}
        {tab === 'styles' && (v('shape').length ? <>
          <div className="lib-group">{sub('Style', 'Colour, fill, border and shadow.')}<Grid list={v('style')} h="h4" /></div>
          <div className="lib-group">{sub('Shape', 'The outline, and how round the corners are.')}<Grid list={v('shape')} h="h4" /></div>
        </> : <Grid list={v('style')} />)}
        {tab === 'variants' && <Grid list={v('variant')} />}
        {tab === 'behavior' && <>
          {f.flow && <FlowPlayer slug={f.slug} />}
          {f.boards?.behavior && <VocabBoard key={`behavior-${term}`} slug={f.slug} board="behavior" initial={term} />}
          {v('animation').length > 0 && <div className="lib-group">{sub('Effects', 'Extra movement you can add on top.')}<Grid list={v('animation')} h="h4" /></div>}
        </>}
      </div>
      <p className="lib-src">Sources: {f.sources.map((s, i) => <span key={s}>{i > 0 && ' · '}<a className="ul" href={s}>{host(s)}</a></span>)}</p>
    </>
  );
}
