'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { keepPlace } from './library-nav';

const KEEP_Y = 'lib-keep-y';
import { firstItem, search, visibleSections, type Section } from '@/lib/library';

const KIND = { family: 'Component', variation: 'Variation', pattern: 'Pattern', term: 'Term' } as const;
const SUGGEST = ['slider hard to drag on my phone', 'button with a spinner', 'frosted'];

// Search + section tabs above the sidebar layout. While searching, results take the place of the layout.
export function LibraryFrame({ section, children }: { section: Section; children: React.ReactNode }) {
  const [q, setQ] = useState('');
  useEffect(() => {
    setQ(new URLSearchParams(location.search).get('q') ?? '');
    // Back from a search result: land where the reader was (capped at the library area), unless a #card will scroll itself.
    const y = sessionStorage.getItem(KEEP_Y);
    sessionStorage.removeItem(KEEP_Y);
    const wrap = document.querySelector<HTMLElement>('.lib-wrap');
    if (y && wrap && !location.hash) scrollTo({ top: Math.min(Number(y), wrap.getBoundingClientRect().top + scrollY - 16), behavior: 'instant' });
  }, []);
  // The URL follows typing only. Changing it from an effect would undo a navigation that clears the box.
  const type = (v: string) => {
    setQ(v);
    const u = new URL(location.href);
    if (v.trim()) u.searchParams.set('q', v.trim());
    else u.searchParams.delete('q');
    history.replaceState(history.state, '', u);
  };
  const results = q.trim() ? search(q) : null;
  const go = () => { setQ(''); keepPlace(); };

  return (
    <>
      <div className="lib-search">
        <label className="sr" htmlFor="lib-q">Search components, motion and styles by name or description</label>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <input id="lib-q" type="search" autoComplete="off" placeholder="Describe it: “button with a spinner” or “popup from the bottom”" value={q} onChange={(e) => type(e.target.value)} />
      </div>
      <nav className="lib-tabs" aria-label="Library sections">
        {visibleSections().map((s) => (
          <Link key={s.id} href={s.id === 'components' ? '/library' : firstItem(s.id).href} scroll={false} onClick={go} aria-current={!results && s.id === section ? 'page' : undefined}>{s.label}</Link>
        ))}
      </nav>
      {results ? (
        <div className="lib-results">
          <p className="lib-count" aria-live="polite">{results.length} {results.length === 1 ? 'match' : 'matches'} across the library</p>
          {results.length ? (
            <ul className="lib-hits">
              {results.map((h) => (
                <li key={h.href}><a href={h.href} onClick={() => sessionStorage.setItem(KEEP_Y, String(scrollY))}><span className="lib-hit-k">{KIND[h.kind]}</span><b>{h.title}</b><span className="lib-hit-c">{h.context}</span></a></li>
              ))}
            </ul>
          ) : (
            <div className="lib-empty">
              <p>No match. Try describing what it does or how it looks.</p>
              <p className="lib-try">Try:{' '}{SUGGEST.map((s) => <button key={s} type="button" className="ul" onClick={() => type(s)}>“{s}”</button>)}</p>
            </div>
          )}
        </div>
      ) : children}
    </>
  );
}
