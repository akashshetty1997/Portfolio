'use client';
import { useEffect, useRef, useState } from 'react';
import { DEMOS } from './demos';

// Mounts the demo once it comes near the viewport; data-in pauses its looping animations while it's off screen.
export function LazyDemo({ slug, name, large = false }: { slug: string; name: string; large?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting) setMounted(true);
    }, { rootMargin: '200px 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  const Demo = DEMOS[slug];
  return (
    <div ref={ref} className={large ? 'lib-demo lg' : 'lib-demo'} data-in={inView || undefined} role="group" aria-label={`${name}: live demo`}>
      {mounted && Demo ? <Demo /> : <span className="lib-ph">Loading demo…</span>}
    </div>
  );
}

// Reduced motion (html.lite) keeps motion demos still until the visitor asks to see the motion.
export function useForceMotion() {
  const [force, setForce] = useState(false);
  const button = (
    <button type="button" className="lib-force" aria-pressed={force} onClick={() => setForce((f) => !f)}>
      {force ? 'Stop motion' : 'Reduced motion is on · Show motion'}
    </button>
  );
  const allowed = () => force || !document.documentElement.classList.contains('lite');
  return { force, button, allowed };
}
