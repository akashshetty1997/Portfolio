'use client';
import { useEffect, useRef, useState } from 'react';

type Note = { frame: number; text: string };
type Props = {
  title: string; before: string[]; after: string[];
  beforeLabel?: string; afterLabel?: string; interval?: number; notes?: Note[]; caption?: string; tag?: string;
};

const SPEEDS = [0.5, 1, 2];

// Two runs of real captures, side by side, stepped together frame by frame. Nothing plays until asked.
export function Frames({ title, before, after, beforeLabel = 'Before', afterLabel = 'After', interval = 600, notes = [], caption = '', tag = 'Real captures · not a simulation' }: Props) {
  const count = Math.min(before.length, after.length);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const t = useRef(0);

  useEffect(() => {
    if (!playing) return;
    if (i >= count - 1) { setPlaying(false); return; }
    t.current = window.setTimeout(() => setI(i + 1), interval / speed);
    return () => clearTimeout(t.current);
  }, [playing, i, count, interval, speed]);

  const play = () => { if (i >= count - 1) setI(0); setPlaying(true); };
  const go = (n: number) => { setPlaying(false); setI(Math.max(0, Math.min(count - 1, n))); };
  const note = notes.find((n) => n.frame === i + 1)?.text;
  const secs = ((i * interval) / 1000).toFixed(1);

  const phone = (srcs: string[], label: string) => (
    <div className="fp-col">
      <p className="fp-label">{label}</p>
      <div className="fp-phone">
        {srcs.slice(0, count).map((src, n) => (
          <img key={src} src={src} alt={n === i ? `${label}, frame ${n + 1} of ${count}` : ''} aria-hidden={n !== i} className={n === i ? 'on' : undefined} loading="lazy" decoding="async" />
        ))}
      </div>
    </div>
  );

  return (
    <figure className="frames" aria-label={title}>
      <p className="demo-tag real">{tag}</p>
      <p className="fp-title">{title}</p>
      <div className="fp-pair">{phone(before, beforeLabel)}{phone(after, afterLabel)}</div>
      <p className="fp-note" aria-live="polite">{note ?? `Frame ${i + 1} of ${count}`}</p>
      <div className="demo-bar">
        <button type="button" className="demo-btn" onClick={playing ? () => setPlaying(false) : play}>
          {playing ? 'Pause' : i >= count - 1 ? 'Replay' : 'Play'}
        </button>
        <button type="button" className="demo-btn ghost" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous frame">←</button>
        <button type="button" className="demo-btn ghost" onClick={() => go(i + 1)} disabled={i >= count - 1} aria-label="Next frame">→</button>
        <label className="demo-range fp-scrub">
          <span>Frame <b>{i + 1}</b>/{count} · ≈{secs} s</span>
          <input type="range" min={1} max={count} value={i + 1} onChange={(e) => go(+e.target.value - 1)} />
        </label>
        <label className="demo-select">
          Speed
          <select value={speed} onChange={(e) => setSpeed(+e.target.value)}>
            {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
          </select>
        </label>
      </div>
      {caption && <figcaption className="demo-note">{caption}</figcaption>}
    </figure>
  );
}
