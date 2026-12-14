'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

// Each demo is its own chunk, fetched only when its box nears the viewport.
const demos = {
  thread: dynamic(() => import('./demo-thread'), { ssr: false }),
  spring: dynamic(() => import('./demo-spring'), { ssr: false }),
  rings: dynamic(() => import('./demo-rings'), { ssr: false }),
  queue: dynamic(() => import('./demo-queue'), { ssr: false }),
};
export type DemoKind = keyof typeof demos;

const titles: Record<DemoKind, string> = {
  thread: 'Same ring, two threads',
  spring: 'Fixed duration vs spring',
  rings: 'Replay or remember: ring remount',
  queue: 'One thread, many chats',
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
    <figure ref={box} className={`demo demo-${kind}`} aria-label={titles[kind]}>
      <p className="demo-tag">Interactive simulation · runs in your browser</p>
      {near && Body ? <Body /> : <div className="demo-wait">Loading demo…</div>}
    </figure>
  );
}
