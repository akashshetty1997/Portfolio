'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { CopyButton } from '@/components/site/copy-button';
import { BOARD_LABEL, findFamily, findTerm, termHref, type BoardId, type Family } from '@/lib/library';
import { Compare } from './compare';
import { Specimen } from './specimens';

const set = (k: string, v: string) => { if (!location.pathname.startsWith('/library')) return; const u = new URL(location.href); u.searchParams.set(k, v); history.replaceState(null, '', u); };

// A live component with its named parts (or states, or behaviours). Exactly one term is in focus at a time:
// pick it from the list (click, tap, arrow keys, or a short hover) or press that part of the component.
export function VocabBoard({ slug, board, initial }: { slug: string; board: BoardId; initial?: string }) {
  const f = findFamily(slug)!;
  const entries = f.boards![board]!;
  const ids = entries.map((e) => e.term);
  const [sel, setSel] = useState(initial && ids.includes(initial) ? initial : ids[0]);
  const [peek, setPeek] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const dwell = useRef(0);
  useEffect(() => () => clearTimeout(dwell.current), []);

  const pick = (id: string, focus = false) => {
    setSel(id); setPeek(null); set('term', id);
    if (focus) list.current?.querySelectorAll<HTMLElement>('[role=radio]')[ids.indexOf(id)]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const i = ids.indexOf(sel), n = ids.length;
    const j = ({ ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1 + n, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
    if (j === undefined) return;
    e.preventDefault();
    pick(ids[j % n], true);
  };
  const partAt = (e: PointerEvent) => {
    const p = (e.target as HTMLElement).closest('[data-part]')?.getAttribute('data-part');
    return p && ids.includes(p) ? p : null;
  };

  return (
    <div className="vb">
      <div
        className="lib-demo vb-stage" role="group" aria-label={`${f.name}: live demo`}
        onPointerOver={(e) => { if (e.pointerType === 'mouse') setPeek(partAt(e)); }}
        onPointerLeave={() => setPeek(null)}
        onPointerDown={(e) => { const p = partAt(e); if (p) pick(p); }}
      >
        <Specimen slug={slug} board={board} hl={peek ?? sel} />
        {peek && peek !== sel && <span className="vb-peek" aria-hidden="true">{findTerm(peek)!.name}</span>}
      </div>
      <div ref={list} className="vb-list" role="radiogroup" aria-label={`${f.name} ${BOARD_LABEL[board].toLowerCase()}`} onKeyDown={onKey}>
        {ids.map((id) => (
          <button
            key={id} type="button" role="radio" aria-checked={id === sel} tabIndex={id === sel ? 0 : -1}
            onClick={() => pick(id)}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') { clearTimeout(dwell.current); dwell.current = window.setTimeout(() => pick(id), 160); } }}
            onPointerLeave={() => clearTimeout(dwell.current)}
          >{findTerm(id)!.name}</button>
        ))}
      </div>
      <TermPanel key={sel} id={sel} prompt={entries.find((e) => e.term === sel)!.prompt} family={f} here={ids} onPick={(id) => pick(id, true)} />
    </div>
  );
}

/** Name, plain explanation, what to tell your AI. Comparison, detail and related terms one step further. */
export function TermPanel({ id, prompt, family, here, onPick }: { id: string; prompt: string; family: Family; here: string[]; onPick: (id: string) => void }) {
  const x = findTerm(id)!;
  const [open, setOpen] = useState<'' | 'compare' | 'detail'>('');
  const toggle = (k: 'compare' | 'detail') => setOpen((o) => (o === k ? '' : k));
  const related = x.related.map((r) => findTerm(r)!); // every related term resolves somewhere (unit-tested)
  return (
    <div className="vb-panel">
      <h3>{x.name}</h3>
      {x.aka && <p className="lib-aka">Also called {x.aka.map((a, i) => <span key={a.name}>{i > 0 && ', '}<a className="ul" href={a.source}>{a.name}</a></span>)}</p>}
      <p className="vb-plain" aria-live="polite">{x.plain}</p>
      <div className="vb-ask">
        <p className="vb-ask-h">Tell your AI</p>
        <p className="vb-prompt">{prompt}</p>
      </div>
      <div className="lib-act">
        <CopyButton text={prompt} label="Copy prompt" className="copy lib-copy" />
        {x.compare && <button type="button" className="vb-more" aria-expanded={open === 'compare'} onClick={() => toggle('compare')}>Before &amp; after</button>}
        {x.detail && <button type="button" className="vb-more" aria-expanded={open === 'detail'} onClick={() => toggle('detail')}>More detail</button>}
      </div>
      {open === 'compare' && <Compare id={x.id} />}
      {open === 'detail' && <p className="vb-detail">{x.detail}</p>}
      {related.length > 0 && (
        <p className="vb-rel">
          <span>Related</span>
          {related.map((r) => here.includes(r.id)
            ? <button key={r.id} type="button" className="ul" onClick={() => onPick(r.id)}>{r.name}</button>
            : <a key={r.id} className="ul" href={termHref(r, family)}>{r.name}</a>)}
        </p>
      )}
      {x.ux && <a className="ul vb-page" href={termHref(x)}>Everything about {x.name.toLowerCase()} →</a>}
    </div>
  );
}
