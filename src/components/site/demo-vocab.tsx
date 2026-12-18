'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import '@/styles/library.css';
import { Compare } from '@/components/library/compare';
import BottomSheet from '@/components/library/demos/bottom-sheet';
import { VocabBoard } from '@/components/library/vocab-board';
import { findFamily, findTerm, search, termHref } from '@/lib/library';
import { CopyButton } from './copy-button';

// Blog blocks for the UI vocabulary post. Everything live here is the UI Library's own code.

/* ---------- vague prompt vs named prompt ---------- */
type Link = { name: string; href: string; prompt: string };
const term = (id: string): Link => { const t = findTerm(id)!; return { name: t.name, href: termHref(t), prompt: t.prompt! }; };
const family = (slug: string): Link => { const f = findFamily(slug)!; return { name: f.name, href: `/library/components/${slug}`, prompt: f.variations[0].prompt }; };

function Pair({ to, vague, named, word, children }: { to: Link; vague: string; named: string; word: string; children: ReactNode }) {
  const [a, b] = named.split(word);
  return (
    <div className="pp">
      <div className="pp-q">
        <p><span>What I typed</span>“{vague}”</p>
        <p className="named"><span>With the right word</span>“{a}<a href={to.href}>{word}</a>{b}”</p>
      </div>
      {children}
      <div className="pp-foot">
        <CopyButton text={to.prompt} label="Copy the full prompt" className="copy lib-copy" />
        <a className="ul" href={to.href}>{to.name} in the library →</a>
      </div>
    </div>
  );
}

export function TapPair() {
  return (
    <Pair to={term('hit-area')} vague="Make the button easier to tap" named="Increase the hit area without changing its visual size." word="hit area">
      <Compare id="hit-area" />
    </Pair>
  );
}

export function SpringPair() {
  return (
    <Pair to={term('spring')} vague="Make the animation feel more natural" named="Use a spring animation with subtle overshoot." word="spring animation">
      <Compare id="spring" />
    </Pair>
  );
}

// "Popup from the bottom" usually comes back as a centred box that slides in. The named version is the library's bottom sheet.
function Popup() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const was = useRef(false);
  useEffect(() => { if (!open && was.current) btn.current?.focus(); was.current = open; }, [open]);
  return (
    <div className="lib-stage bs-screen">
      <div className="bs-photo" aria-hidden="true" />
      <button ref={btn} type="button" className="ts-trigger" aria-expanded={open} onClick={() => setOpen(true)}>Share photo</button>
      {open && (
        <div className="pp-pop" role="dialog" aria-label="Share photo" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
          <p>Share photo</p>
          <button type="button" autoFocus onClick={() => setOpen(false)}>Close</button>
        </div>
      )}
    </div>
  );
}

export function SheetPair() {
  return (
    <Pair to={family('bottom-sheet')} vague="Make the popup come from the bottom" named="Implement a modal bottom sheet." word="bottom sheet">
      <div className="vb-cmp">
        <p className="vb-cmp-how">Open both. Then try to drag the right one down, or tap above it.</p>
        <div className="vb-cmp-g pp-tall">
          <figure><figcaption><b>Vague</b> A box that slides in</figcaption><div className="lib-demo vb-cmp-d"><Popup /></div></figure>
          <figure><figcaption><b>Named</b> A real bottom sheet</figcaption><div className="lib-demo vb-cmp-d"><BottomSheet /></div></figure>
        </div>
      </div>
    </Pair>
  );
}

/* ---------- the library itself ---------- */
const KIND = { family: 'Component', variation: 'Style', pattern: 'Motion & style', term: 'Word' } as const;
const TRY = ['panel slides up from the bottom', 'menu stays at top when scrolling', 'button hard to tap', 'searchable dropdown'];

export function LibSearch() {
  const [q, setQ] = useState(TRY[0]);
  const hits = search(q).slice(0, 3);
  return (
    <div className="pp-search">
      <label className="lib-search">
        <span className="sr">Search the UI Library</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Describe it in your own words" />
      </label>
      <p className="pp-try"><span>Try</span>{TRY.map((t) => <button key={t} type="button" aria-pressed={q === t} onClick={() => setQ(t)}>{t}</button>)}</p>
      <ul className="lib-hits" aria-live="polite">
        {hits.map((h) => <li key={h.href}><a href={h.href}><span className="lib-hit-k">{KIND[h.kind]}</span><b>{h.title}</b><span className="lib-hit-c">{h.context}</span></a></li>)}
        {!hits.length && q.trim() && <li className="pp-none">Nothing yet. That’s a word I should add.</li>}
      </ul>
    </div>
  );
}

export const LibAnatomy = () => <VocabBoard slug="button" board="anatomy" />;
export const LibBehavior = () => <VocabBoard slug="header" board="behavior" />;
