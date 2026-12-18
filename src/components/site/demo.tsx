'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

// Each demo is its own chunk, fetched only when its box nears the viewport.
const demos = {
  thread: dynamic(() => import('./demo-thread'), { ssr: false }),
  spring: dynamic(() => import('./demo-spring'), { ssr: false }),
  rings: dynamic(() => import('./demo-rings'), { ssr: false }),
  queue: dynamic(() => import('./demo-queue'), { ssr: false }),
  tap: dynamic(() => import('./demo-vocab').then((m) => m.TapPair), { ssr: false }),
  sheet: dynamic(() => import('./demo-vocab').then((m) => m.SheetPair), { ssr: false }),
  'spring-word': dynamic(() => import('./demo-vocab').then((m) => m.SpringPair), { ssr: false }),
  'library-search': dynamic(() => import('./demo-vocab').then((m) => m.LibSearch), { ssr: false }),
  'library-anatomy': dynamic(() => import('./demo-vocab').then((m) => m.LibAnatomy), { ssr: false }),
  'library-behavior': dynamic(() => import('./demo-vocab').then((m) => m.LibBehavior), { ssr: false }),
};
export type DemoKind = keyof typeof demos;

const titles: Record<DemoKind, string> = {
  thread: 'Same ring, two threads',
  spring: 'Fixed duration vs spring',
  rings: 'Replay or remember: ring remount',
  queue: 'One thread, many chats',
  tap: 'Easier to tap vs a bigger hit area',
  sheet: 'Popup from the bottom vs a bottom sheet',
  'spring-word': 'More natural vs a spring',
  'library-search': 'Search the UI Library in your own words',
  'library-anatomy': 'The parts of a button',
  'library-behavior': 'How a header behaves when you scroll',
};
const FROM_LIBRARY = (k: DemoKind) => k === 'tap' || k === 'sheet' || k === 'spring-word' || k.startsWith('library-');

// Library links inside a post open in a new tab, without changing the shared library components the /library page uses.
const toNewTab = (e: React.MouseEvent) => {
  const a = (e.target as Element).closest('a[href]') as HTMLAnchorElement | null;
  if (a && !a.getAttribute('href')!.startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; }
};

export function Demo({ kind }: { kind: DemoKind }) {
  const box = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '300px' });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  const Body = demos[kind];
  return (
    <figure ref={box} id={`demo-${kind}`} className={`demo demo-${kind}`} aria-label={titles[kind]} onClickCapture={FROM_LIBRARY(kind) ? toNewTab : undefined}>
      <p className="demo-tag">{FROM_LIBRARY(kind) ? 'Live from my UI Library · try it' : 'Interactive simulation · runs in your browser'}</p>
      {near && Body ? <Body /> : <div className="demo-wait">Loading demo…</div>}
    </figure>
  );
}
