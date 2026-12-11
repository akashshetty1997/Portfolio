'use client';
import { useEffect, useRef, useState } from 'react';
import { atRest, dampingRatio, easeOutCubic, springStep } from '@/lib/motion';

const FIXED_MS = 160; // FitLens's old swipe-back finish
const DT = 1 / 240;
// keep: whether the spring starts at the release speed. Sources: FitLens utils/swipeBack.js; Apple Fitness's pager in its binary.
const PRESETS = [
  { name: 'FitLens AI swipe-back', k: 400, c: 40, keep: true },
  { name: 'Apple Fitness pager', k: 170, c: 26, keep: false },
  { name: 'Custom', k: 170, c: 14, keep: true },
];

type Card = { el: HTMLElement | null; x: number; v: number; raf: number };

export default function SpringDemo() {
  const fixed = useRef<Card>({ el: null, x: 0, v: 0, raf: 0 });
  const spring = useRef<Card>({ el: null, x: 0, v: 0, raf: 0 });
  const [preset, setPreset] = useState(0);
  const [k, setK] = useState(PRESETS[0].k);
  const [c, setC] = useState(PRESETS[0].c);
  const keep = PRESETS[preset].keep;
  const params = useRef({ k, c, keep });
  params.current = { k, c, keep };
  const pick = (n: number) => { setPreset(n); setK(PRESETS[n].k); setC(PRESETS[n].c); };
  const custom = (set: (v: number) => void, v: number) => { set(v); setPreset(PRESETS.length - 1); };
  useEffect(() => () => [fixed, spring].forEach((r) => cancelAnimationFrame(r.current.raf)), []);

  const draw = (card: Card) => { card.el!.style.transform = `translateX(${card.x}px)`; };
  const room = (card: Card) => (card.el!.parentElement!.clientWidth - card.el!.offsetWidth) / 2;

  function release(card: Card, isSpring: boolean) {
    cancelAnimationFrame(card.raf);
    if (!isSpring) {
      // Fixed duration: always the same time home, whatever the release speed was.
      const from = card.x;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min((now - start) / FIXED_MS, 1);
        card.x = from * (1 - easeOutCubic(t));
        draw(card);
        if (t < 1) card.raf = requestAnimationFrame(step);
      };
      card.raf = requestAnimationFrame(step);
      return;
    }
    if (!params.current.keep) card.v = 0;
    let last = performance.now();
    let spare = 0;
    const step = (now: number) => {
      // Fixed small steps, with the leftover time carried over, keep the physics the same at any refresh rate.
      spare = Math.min(spare + (now - last) / 1000, 0.25);
      last = now;
      for (; spare >= DT; spare -= DT) {
        [card.x, card.v] = springStep(card.x, card.v, params.current.k, params.current.c, DT);
      }
      if (atRest(card.x, card.v)) { card.x = 0; card.v = 0; }
      draw(card);
      if (card.x || card.v) card.raf = requestAnimationFrame(step);
    };
    card.raf = requestAnimationFrame(step);
  }

  function onDown(e: React.PointerEvent<HTMLElement>, card: Card, isSpring: boolean) {
    cancelAnimationFrame(card.raf);
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const x0 = e.clientX - card.x;
    const max = room(card);
    let samples = [{ t: e.timeStamp, x: card.x }];
    const move = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      card.x = Math.max(-max, Math.min(max, m.clientX - x0));
      samples = [...samples.filter((s) => m.timeStamp - s.t < 80), { t: m.timeStamp, x: card.x }];
      draw(card);
    };
    const up = (u: PointerEvent) => {
      if (u.pointerId !== e.pointerId) return;
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      const old = samples.find((s) => u.timeStamp - s.t < 80) ?? samples[0];
      const dt = (u.timeStamp - old.t) / 1000;
      card.v = dt > 0 ? (card.x - old.x) / dt : 0;
      release(card, isSpring);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }

  // Keyboard and no-drag path: the same scripted throw for both cards.
  function flick() {
    for (const [ref, isSpring] of [[fixed, false], [spring, true]] as const) {
      const card = ref.current;
      cancelAnimationFrame(card.raf);
      card.x = room(card) * 0.4;
      card.v = 1400;
      draw(card);
      release(card, isSpring);
    }
  }

  return (
    <>
      <div className="lanes">
        <div className="lane">
          <span className="lane-name">Fixed {FIXED_MS} ms (old FitLens AI)</span>
          <div className="card" ref={(el) => { fixed.current.el = el; }} onPointerDown={(e) => onDown(e, fixed.current, false)}>Drag me</div>
        </div>
        <div className="lane">
          <span className="lane-name">Spring: {PRESETS[preset].name}</span>
          <div className="card" ref={(el) => { spring.current.el = el; }} onPointerDown={(e) => onDown(e, spring.current, true)}>Drag me</div>
        </div>
      </div>
      <div className="demo-bar">
        <button type="button" className="demo-btn" onClick={flick}>Flick both</button>
        <label className="demo-select">
          Spring
          <select value={preset} onChange={(e) => pick(+e.target.value)}>
            {PRESETS.map((p, n) => <option key={p.name} value={n}>{p.name}</option>)}
          </select>
        </label>
        <label className="demo-range">
          Stiffness <b>{k}</b>
          <input type="range" min={40} max={600} step={10} value={k} onChange={(e) => custom(setK, +e.target.value)} />
        </label>
        <label className="demo-range">
          Damping <b>{c}</b>
          <input type="range" min={4} max={60} value={c} onChange={(e) => custom(setC, +e.target.value)} />
        </label>
      </div>
      <p className="demo-out">
        Damping ratio ζ ≈ {dampingRatio(k, c).toFixed(2)}: {dampingRatio(k, c) >= 1 ? 'it settles without overshooting' : 'it overshoots a little, then settles'}.{' '}
        {keep ? 'It starts at your release speed.' : 'It starts at speed 0, whatever your release speed.'}
      </p>
      <figcaption className="demo-note">
        Simulation with real constants: FitLens AI’s from its code, the pager’s from Apple Fitness’s binary. The motion is a browser re-creation, and FitLens AI’s swipe-back hasn’t been tried on a real iPhone yet.
      </figcaption>
    </>
  );
}
