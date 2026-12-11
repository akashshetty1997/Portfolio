'use client';
import { useState } from 'react';
import { median } from '@/lib/motion';

type Series = { name: string; values: number[] };
type Run = { label: string; note?: string; series: Series[] };
type Props = { title: string; unit: string; sets: Run[]; tag?: string; caption?: string };

// Benchmark runs the reader switches between. One scale for every run, so a noisy run looks as big as it was.
export function Rounds({ title, unit, sets, tag = 'Measured data', caption = '' }: Props) {
  const [i, setI] = useState(0);
  const max = Math.max(1, ...sets.flatMap((s) => s.series.flatMap((r) => r.values)));
  const at = (v: number) => ({ left: `${(v / max) * 100}%` });
  const run = sets[i];

  return (
    <figure className="demo rounds" aria-label={title}>
      <p className="demo-tag real">{tag}</p>
      <p className="fp-title">{title}</p>
      <div className="demo-bar" role="group" aria-label="Run">
        {sets.map((s, n) => (
          <button key={s.label} type="button" className={n === i ? 'demo-btn' : 'demo-btn ghost'} aria-pressed={n === i} onClick={() => setI(n)}>
            {s.label}
          </button>
        ))}
      </div>
      <ul className="rd-rows">
        {run.series.map((r) => {
          const m = median(r.values);
          return (
            <li key={r.name} className="rd-row">
              <span className="rd-name">{r.name}</span>
              <span className="rd-track" aria-hidden="true">
                {r.values.map((v, n) => <i key={n} className="rd-dot" style={at(v)} />)}
                <b className="rd-med" style={at(m)} />
              </span>
              <span className="rd-val">median <b>{m}</b> <small>· rounds {r.values.join(', ')}</small></span>
            </li>
          );
        })}
      </ul>
      <p className="rd-axis">Each dot is one round; the bar is the median. Scale: 0 to {max} {unit}, the same for every run.</p>
      {run.note && <p className="demo-out" aria-live="polite">{run.note}</p>}
      {caption && <figcaption className="demo-note">{caption}</figcaption>}
    </figure>
  );
}
