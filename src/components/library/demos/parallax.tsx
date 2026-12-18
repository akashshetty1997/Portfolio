'use client';
import { useRef, useState } from 'react';
import { useForceMotion } from '../lazy-demo';

const LAYERS = [['sun', 0.04], ['far', 0.1], ['mid', 0.2], ['near', 0.32]] as const;

// A contained scroll area: the page never scroll-jacks; only this box drives the layers.
export default function Parallax() {
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [scrolled, setScrolled] = useState(false);
  const { force, button, allowed } = useForceMotion();
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    if (!scrolled && y > 8) setScrolled(true);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => wrap.current?.style.setProperty('--y', allowed() ? String(y) : '0'));
  };
  return (
    <div ref={wrap} className="px" data-force={force || undefined}>
      <div className="px-scene" aria-hidden="true">
        {LAYERS.map(([k, f]) => <div key={k} className={`px-l px-${k}`} style={{ '--f': f } as React.CSSProperties} />)}
      </div>
      <div className="px-scroll" tabIndex={0} role="region" aria-label="Parallax demo. Scroll inside this box." onScroll={onScroll}>
        <div className="px-content">
          <p className="px-card">Far hills move at 10% of your scroll</p>
          <p className="px-card">Near hills move at 32%</p>
          <p className="px-card">This text moves at 100%</p>
        </div>
      </div>
      {!scrolled && <span className="lib-hint">Scroll inside ↓</span>}
      {button}
    </div>
  );
}
