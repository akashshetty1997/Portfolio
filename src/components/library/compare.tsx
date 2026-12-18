'use client';
import { useEffect, useRef, useState } from 'react';
import { findTerm } from '@/lib/library';
import { Check, Spin } from './button-demo';
import { Slider } from './slider';

// Before and after: the same component with and without the term, so the difference is felt, not described.
export function Compare({ id }: { id: string }) {
  const c = findTerm(id)!.compare!;
  const [show, setShow] = useState(false);
  const [tick, setTick] = useState(0);
  const moving = id in MOVES;
  return (
    <div className="vb-cmp">
      <p className="vb-cmp-how">{c.how}</p>
      {id === 'hit-area' && (
        <label className="vb-check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show the hit area</label>
      )}
      {moving && <button type="button" className="lib-copy ghost" onClick={() => setTick((x) => x + 1)}>▶ Play both</button>}
      <div className="vb-cmp-g">
        {[false, true].map((after) => (
          <figure key={String(after)}>
            <figcaption><b>{after ? 'After' : 'Before'}</b> {after ? c.after : c.before}</figcaption>
            <div className="lib-demo vb-cmp-d">{moving ? <MovePane move={MOVES[id][after ? 1 : 0]} tick={tick} /> : <Pane id={id} after={after} show={show} />}</div>
          </figure>
        ))}
      </div>
    </div>
  );
}

// [duration ms, easing] before / after. Played with element.animate(), so it runs on request even when reduced motion is on.
const MOVES: Record<string, [[number, string], [number, string]]> = {
  easing: [[800, 'linear'], [800, 'cubic-bezier(.2,.7,.2,1)']],
  duration: [[900, 'cubic-bezier(.2,.7,.2,1)'], [250, 'cubic-bezier(.2,.7,.2,1)']],
  spring: [[500, 'cubic-bezier(.2,.7,.2,1)'], [500, 'cubic-bezier(.34,1.56,.64,1)']],
};
function MovePane({ move: [ms, ease], tick }: { move: [number, string]; tick: number }) {
  const dot = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!tick || !dot.current) return;
    const [a, b] = tick % 2 ? ['0%', '100%'] : ['100%', '0%'];
    dot.current.getAnimations().forEach((x) => x.cancel()); // don't keep finished runs alive
    dot.current.animate([{ left: a, translate: `-${a} 0` }, { left: b, translate: `-${b} 0` }], { duration: ms, easing: ease, fill: 'forwards' });
  }, [tick, ms, ease]);
  return (
    <div className="lib-stage"><div className="mv-track"><span ref={dot} className="mv-dot" /></div>
      <p className="vb-hint">{ms}ms · {ease}</p></div>
  );
}

function Pane({ id, after, show }: { id: string; after: boolean; show: boolean }) {
  const [n, setN] = useState(0);
  const count = () => setN((x) => x + 1);
  if (id === 'hit-area') return (
    <div className="lib-stage sd"><div className="sd-w sm">
      <Slider hit={after ? 48 : 20} trackTap={false} showHit={show} onMiss={count} name={after ? 'Volume, large hit area' : 'Volume, small hit area'} />
    </div><p className="vb-hint">Missed grabs <b>{n}</b></p></div>
  );
  if (id === 'snapping') return <div className="lib-stage sd"><div className="sd-w sm"><Slider variant={after ? 'discrete' : 'continuous'} label="always" name={after ? 'Stepped volume' : 'Volume'} /></div></div>;
  if (id === 'commit-on-release') return (
    <div className="lib-stage sd"><div className="sd-w sm">
      <Slider name={after ? 'Brightness, saved on release' : 'Brightness, saved on every move'} onInput={after ? undefined : count} onCommit={after ? count : undefined} />
    </div><p className="vb-hint">Saves <b>{n}</b></p></div>
  );
  if (id === 'focus-indicator') return (
    <div className={`lib-stage${after ? '' : ' no-ring'}`}>
      <div className="b-row">{['Cut', 'Copy', 'Paste'].map((t) => <button key={t} type="button" className="b b--outline">{t}</button>)}</div>
    </div>
  );
  if (id === 'state-layer') return <div className={`lib-stage${after ? '' : ' no-sl'}`}><button type="button" className="b b--solid">Get started</button></div>;
  if (id === 'loading-state') return <LoadPane spinner={after} />;
  return null;
}

function LoadPane({ spinner }: { spinner: boolean }) {
  const [phase, setPhase] = useState<'idle' | 'busy' | 'done'>('idle');
  const [presses, setPresses] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const press = () => {
    setPresses((x) => x + 1);
    if (phase !== 'idle') return;
    setPhase('busy');
    timers.current.push(window.setTimeout(() => setPhase('done'), 1800), window.setTimeout(() => setPhase('idle'), 3200));
  };
  const busy = spinner && phase === 'busy';
  return (
    <div className="lib-stage">
      <button type="button" className="b b--solid" aria-disabled={busy || undefined} onClick={press}>
        <span className="b-in" aria-live="polite">{busy ? <><Spin /><span>Saving…</span></> : phase === 'done' ? <><Check /><span>Saved</span></> : <span>Save</span>}</span>
      </button>
      <p className="vb-hint">Presses <b>{presses}</b></p>
    </div>
  );
}
