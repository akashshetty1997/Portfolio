'use client';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

export type SliderProps = {
  look?: string;
  variant?: string;
  step?: number;
  /** Size of the square hit area around each thumb, in px. */
  hit?: number;
  showHit?: boolean;
  /** A press on the track (outside the hit area) moves the nearest thumb there. */
  trackTap?: boolean;
  label?: 'drag' | 'always';
  force?: 'hover' | 'focus' | 'dragged' | 'disabled';
  /** The anatomy part to highlight. */
  hl?: string;
  big?: boolean;
  name?: string;
  onInput?: (v: number) => void;
  onCommit?: (v: number) => void;
  onMiss?: () => void;
};

const clamp = (v: number) => Math.max(0, Math.min(100, v));

// One accessible slider for every demo: drag (mouse, touch, pen), track tap, keyboard, steps, range, forced states.
export function Slider({ look = 'standard', variant = 'continuous', step: stepIn, hit = 44, showHit, trackTap = true, label = 'drag', force, hl, big, name = 'Value', onInput, onCommit, onMiss }: SliderProps) {
  const range = variant === 'range';
  const step = stepIn ?? (variant === 'discrete' ? 10 : 1);
  const [vals, setVals] = useState<number[]>(range ? [25, 70] : [60]);
  const [drag, setDrag] = useState<number | null>(null);
  const cur = useRef(vals);
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const off = force === 'disabled';

  const update = (i: number, raw: number) => {
    const n = [...cur.current];
    let x = clamp(Math.round(raw / step) * step);
    if (range) x = i === 0 ? Math.min(x, n[1]) : Math.max(x, n[0]);
    if (x === n[i]) return;
    n[i] = x;
    cur.current = n;
    setVals(n);
    onInput?.(x);
  };
  const at = (clientX: number) => { const r = track.current!.getBoundingClientRect(); return ((clientX - r.left) / r.width) * 100; };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (off) return;
    const grab = (e.target as HTMLElement).closest('[data-thumb]');
    let i: number;
    if (grab) i = Number(grab.getAttribute('data-thumb'));
    else if (trackTap) {
      const x = at(e.clientX);
      i = range && Math.abs(x - cur.current[1]) < Math.abs(x - cur.current[0]) ? 1 : 0;
      update(i, x);
    } else { onMiss?.(); return; }
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    root.current?.querySelectorAll<HTMLElement>('[role=slider]')[i]?.focus({ preventScroll: true });
    setDrag(i);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => { if (drag !== null) update(drag, at(e.clientX)); };
  const up = () => { if (drag === null) return; onCommit?.(cur.current[drag]); setDrag(null); };

  const key = (i: number) => (e: KeyboardEvent<HTMLSpanElement>) => {
    if (off) return;
    const page = step === 1 ? 10 : step * 2;
    const v = cur.current[i];
    const next = ({ ArrowRight: v + step, ArrowUp: v + step, ArrowLeft: v - step, ArrowDown: v - step, PageUp: v + page, PageDown: v - page, Home: 0, End: 100 } as Record<string, number>)[e.key];
    if (next === undefined) return;
    e.preventDefault();
    update(i, next);
    onCommit?.(cur.current[i]);
  };

  const lo = range ? vals[0] : 0, hi = range ? vals[1] : vals[0];
  const ticks = variant === 'discrete' || (stepIn ?? 0) > 1;
  const is = (part: string) => (hl === part ? ' is-hl' : '');
  const cls = ['sl', `sl--${look}`, big && 'sl--big', force && `is-${force}`, drag !== null && 'is-dragged', label === 'always' && 'show-val', showHit && 'show-hit'].filter(Boolean).join(' ');
  const names = range ? [`Minimum ${name.toLowerCase()}`, `Maximum ${name.toLowerCase()}`] : [name];

  return (
    <div ref={root} className={cls} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div ref={track} className={`sl-track${is('track')}`} data-part="track">
        <div className={`sl-fill${is('active-track')}`} data-part="active-track" style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
        {ticks && (
          <div className={`sl-ticks${is('tick-marks')}`} data-part="tick-marks">
            {Array.from({ length: 100 / step + 1 }, (_, k) => <i key={k} className={k * step >= lo && k * step <= hi ? 'on' : undefined} style={{ left: `${k * step}%` }} />)}
          </div>
        )}
      </div>
      {vals.map((v, i) => (
        <div key={i} className="sl-pos" style={{ left: `${v}%` }}>
          <span className={`sl-hit${is('hit-area')}`} data-thumb={i} data-part="hit-area" style={{ width: hit, height: hit }} />
          <span
            role="slider" tabIndex={off ? -1 : 0} aria-label={names[i]} aria-orientation="horizontal"
            aria-valuemin={range && i === 1 ? vals[0] : 0} aria-valuemax={range && i === 0 ? vals[1] : 100} aria-valuenow={v}
            aria-disabled={off || undefined} className={`sl-thumb${is('thumb')}`} data-thumb={i} data-part="thumb" onKeyDown={key(i)}
          />
          <span className={`sl-val${is('value-label')}`} data-part="value-label" aria-hidden="true">{v}</span>
        </div>
      ))}
    </div>
  );
}

/** A slider inside a variation card's demo tile. */
export function SliderDemo({ look, variant }: { look?: string; variant?: string }) {
  return <div className="lib-stage sd"><div className="sd-w"><Slider look={look} variant={variant} name={variant === 'range' ? 'Price' : 'Volume'} /></div></div>;
}
