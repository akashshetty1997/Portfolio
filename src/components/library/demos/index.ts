'use client';
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

// One code-split chunk per demo; LazyDemo mounts it only when its card nears the viewport.
export const DEMOS: Record<string, ComponentType> = {
  toast: dynamic(() => import('./toast'), { ssr: false }),
  'bottom-sheet': dynamic(() => import('./bottom-sheet'), { ssr: false }),
  parallax: dynamic(() => import('./parallax'), { ssr: false }),
  'magnetic-button': dynamic(() => import('./magnetic-button'), { ssr: false }),
  'scroll-reveal': dynamic(() => import('./motion').then((m) => m.ScrollReveal), { ssr: false }),
  'sticky-scroll': dynamic(() => import('./motion').then((m) => m.StickyScroll), { ssr: false }),
  'scroll-progress': dynamic(() => import('./motion').then((m) => m.ScrollProgress), { ssr: false }),
  'tilt': dynamic(() => import('./motion').then((m) => m.Tilt), { ssr: false }),
  'hover-lift': dynamic(() => import('./motion').then((m) => m.HoverLift), { ssr: false }),
  'underline-slide': dynamic(() => import('./motion').then((m) => m.UnderlineSlide), { ssr: false }),
  'stagger': dynamic(() => import('./motion').then((m) => m.Stagger), { ssr: false }),
  'count-up': dynamic(() => import('./motion').then((m) => m.CountUp), { ssr: false }),
  'typewriter': dynamic(() => import('./motion').then((m) => m.Typewriter), { ssr: false }),
  'marquee': dynamic(() => import('./motion').then((m) => m.Marquee), { ssr: false }),
  glassmorphism: dynamic(() => import('./glassmorphism'), { ssr: false }),
};
