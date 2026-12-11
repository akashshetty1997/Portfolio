'use client';
import { useEffect, useRef, useState } from 'react';
import { easeOutCubic, ringAngles } from '@/lib/motion';

const MS = 1600;
const GOAL = 0.8; // the ring closes at 80 %
const STEPS = 48;
const BUSY_MS = 120; // block the main thread this long, then yield one frame

const at = (t: number) => ringAngles(easeOutCubic(Math.min(t, 1)) * GOAL);
const turn = (deg: number) => `rotate(${deg}deg)`;

function Ring({ halves, label }: { halves: React.RefObject<(HTMLElement | null)[]>; label: string }) {
  return (
    <div className="ring-col">
      <div className="ring" aria-hidden="true">
        <div className="half r"><i ref={(el) => { halves.current[0] = el; }} /></div>
        <div className="half l"><i ref={(el) => { halves.current[1] = el; }} /></div>
      </div>
      <p className="ring-label">{label}</p>
    </div>
  );
}

export default function ThreadDemo() {
  const js = useRef<(HTMLElement | null)[]>([]);
  const ui = useRef<(HTMLElement | null)[]>([]);
  const [busy, setBusy] = useState(true);
  const [running, setRunning] = useState(false);
  const [frames, setFrames] = useState<number | null>(null);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []); // leaving mid-run must not keep painting or blocking the next page

  const set = (els: (HTMLElement | null)[], [r, l]: [number, number]) => {
    els[0]!.style.transform = turn(r);
    els[1]!.style.transform = turn(l);
  };

  function play() {
    setRunning(true);
    setFrames(null);
    set(js.current, [0, 0]);
    set(ui.current, [0, 0]);

    // Compositor ring: transform keyframes, handed to the browser up front, so a busy main thread can't stall it.
    const keys = Array.from({ length: STEPS + 1 }, (_, i) => at(i / STEPS));
    ui.current.forEach((el, h) => el!.animate(keys.map((k) => ({ transform: turn(k[h]) })), { duration: MS, fill: 'forwards' }));

    // Main-thread ring: the same curve, but every frame needs JavaScript to run.
    const start = performance.now();
    let count = 0, raf = 0, timer = 0, dead = false;
    stop.current = () => { dead = true; cancelAnimationFrame(raf); clearTimeout(timer); };
    const tick = (now: number) => {
      count++;
      const t = (now - start) / MS;
      set(js.current, at(t));
      if (t < 1) raf = requestAnimationFrame(tick);
      else { setFrames(count); setRunning(false); }
    };
    raf = requestAnimationFrame(tick);

    if (busy) {
      const loop = () => {
        const until = performance.now() + BUSY_MS;
        while (performance.now() < until) { /* simulated JavaScript work */ }
        if (!dead && performance.now() - start < MS + 100) timer = window.setTimeout(loop, 16);
      };
      timer = window.setTimeout(loop, 0);
    }
  }

  return (
    <>
      <div className="rings">
        <Ring halves={js} label="Driven by JavaScript, frame by frame" />
        <Ring halves={ui} label="Handed to the compositor up front" />
      </div>
      <div className="demo-bar">
        <button type="button" className="demo-btn" onClick={play} disabled={running}>{running ? 'Playing…' : 'Play'}</button>
        <label className="demo-check">
          <input type="checkbox" checked={busy} onChange={(e) => setBusy(e.target.checked)} />
          Keep JavaScript busy while it plays
        </label>
      </div>
      <p className="demo-out" aria-live="polite">
        {frames === null
          ? 'Both rings use the same data, duration and easing.'
          : `The JavaScript ring drew ${frames} frames in ${MS / 1000} s on this device${busy ? ' while JavaScript was busy' : ''}. A 60 Hz screen shows about ${Math.round(MS * 0.06)}.`}
      </p>
      <figcaption className="demo-note">
        Simulation, not a React Native benchmark: your browser’s main thread plays the role of the JS thread and its compositor the role of the UI thread.
      </figcaption>
    </>
  );
}
