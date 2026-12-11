'use client';
import { useEffect, useRef, useState } from 'react';
import { easeOutCubic } from '@/lib/motion';

const MS = 1000; // FitLens draws a ring in 1 s
const RINGS = [
  { id: 'calories', label: 'Calories', r: 50 },
  { id: 'protein', label: 'Protein', r: 37 },
  { id: 'water', label: 'Water', r: 24 },
];
const START = { calories: 0.62, protein: 0.45, water: 0.25 };
type Values = typeof START;

// One ring. On mount it starts from 0 (replay) or from what it last showed (remember), as FitLens's useRingStroke does since de06777.
function Ring({ id, r, value, remember, seen, onFrame }: {
  id: string; r: number; value: number; remember: boolean; seen: Map<string, number>; onFrame: () => void;
}) {
  const el = useRef<SVGCircleElement>(null);
  const shown = useRef<number | null>(null);
  const len = 2 * Math.PI * r;

  useEffect(() => {
    const from = shown.current ?? (remember ? seen.get(id) ?? 0 : 0);
    const paint = (p: number) => { shown.current = p; el.current!.style.strokeDashoffset = String(len * (1 - p)); };
    paint(from);
    let raf = 0;
    // Reduce Motion jumps straight to the value, as FitLens does.
    if (from !== value && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - t0) / MS, 1);
        paint(from + (value - from) * easeOutCubic(t));
        onFrame();
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    } else paint(value);
    return () => { cancelAnimationFrame(raf); seen.set(id, shown.current!); };
    // remember is read once per mount: the mode applies from the next visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <g className={`rg rg-${id}`}>
      <circle className="rg-track" cx="60" cy="60" r={r} />
      <circle ref={el} className="rg-fill" cx="60" cy="60" r={r} strokeDasharray={len} strokeDashoffset={len} />
    </g>
  );
}

export default function RingsDemo() {
  const seen = useRef(new Map<string, number>()).current;
  const [remember, setRemember] = useState(false);
  const [tab, setTab] = useState<'home' | 'profile'>('home');
  const [visit, setVisit] = useState(1);
  const [values, setValues] = useState<Values>(START);
  const [said, setSaid] = useState('');
  const count = useRef(0);
  const out = useRef<HTMLElement>(null);
  const settle = useRef(0);

  const onFrame = () => {
    count.current++;
    out.current!.textContent = String(count.current);
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => setSaid(`The rings drew ${count.current} frames.`), 150);
  };
  const reset = () => { count.current = 0; out.current!.textContent = '0'; setSaid('The rings drew 0 frames.'); };

  const goHome = () => { if (tab === 'home') return; reset(); setVisit(visit + 1); setTab('home'); };
  const logWater = () => { reset(); setValues({ ...values, water: Math.min(1, values.water + 0.125) }); };

  return (
    <>
      <div className="rm">
        <div className="rm-phone">
          <div className="rm-screen">
            {tab === 'home' ? (
              <div key={visit} className="rm-home">
                <svg viewBox="0 0 120 120" className="rm-rings" role="img" aria-label={RINGS.map((g) => `${g.label} ${Math.round(values[g.id as keyof Values] * 100)}%`).join(', ')}>
                  {RINGS.map((g) => <Ring key={g.id} {...g} value={values[g.id as keyof Values]} remember={remember} seen={seen} onFrame={onFrame} />)}
                </svg>
                <button type="button" className="demo-btn ghost rm-log" onClick={logWater}>+ 250 ml water</button>
              </div>
            ) : (
              <p className="rm-profile">Profile</p>
            )}
          </div>
          <div className="rm-tabs" role="group" aria-label="Tabs">
            <button type="button" aria-pressed={tab === 'home'} onClick={goHome}>Home</button>
            <button type="button" aria-pressed={tab === 'profile'} onClick={() => setTab('profile')}>Profile</button>
          </div>
        </div>
        <fieldset className="rm-mode">
          <legend>When Home mounts again</legend>
          <label className="demo-check"><input type="radio" name="rm-mode" checked={!remember} onChange={() => setRemember(false)} /> Replay every ring from 0 (before)</label>
          <label className="demo-check"><input type="radio" name="rm-mode" checked={remember} onChange={() => setRemember(true)} /> Start from the last value shown (after)</label>
          <p className="rm-count">Frames animated on this visit: <b ref={out}>0</b></p>
          <p className="sr-only" aria-live="polite">{said}</p>
        </fieldset>
      </div>
      <p className="demo-out">Switch to Profile and back to Home. Each switch remounts the tab, as FitLens AI’s tabs do.</p>
      <figcaption className="demo-note">
        Simulation of FitLens AI’s ring logic in your browser; nothing here is measured. The real change shipped with no measurable effect on the emulator. It removes work; it doesn’t prove a speed-up.
      </figcaption>
    </>
  );
}
