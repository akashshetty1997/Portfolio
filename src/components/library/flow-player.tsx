'use client';
import { useEffect, useRef, useState } from 'react';
import { CopyButton } from '@/components/site/copy-button';
import { findFamily, findTerm, termOn } from '@/lib/library';
import { Check } from './button-demo';
import { ButtonState } from './specimens';
import { TermPanel } from './vocab-board';

const HOLD = [500, 350, 1400, 1200, 2800]; // ms each step is shown while playing

// A practical sequence (default → pressed → loading → success → toast), played or stepped through.
// The step in focus is the one term being taught; its panel matches the boards'.
export function FlowPlayer({ slug }: { slug: string }) {
  const f = findFamily(slug)!;
  const flow = f.flow!;
  const ids = flow.steps.map((s) => s.term);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timers = useRef<number[]>([]);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setPlaying(false); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const play = () => {
    if (playing) return;
    stop(); setPlaying(true);
    let t = 0;
    ids.forEach((_, k) => { timers.current.push(window.setTimeout(() => setI(k), t)); t += HOLD[k]; });
    timers.current.push(window.setTimeout(() => { setI(0); setPlaying(false); }, t));
  };
  const go = (k: number) => { stop(); setI(k); };
  const step = ids[i];
  const button = step === 'toast' ? 'success-state' : step;
  const prompt = termOn(f, step)?.prompt ?? findTerm(step)!.prompt!;

  return (
    <div className="fp">
      <div className="fp-h">
        <h3 className="lib-group-h">{flow.name} <span>{flow.summary}</span></h3>
        <div className="lib-act">
          <button type="button" className="copy lib-copy ghost" onClick={play} aria-disabled={playing || undefined}>{playing ? 'Playing…' : '▶ Play the flow'}</button>
          <CopyButton text={flow.prompt} label="Copy the whole flow" className="copy lib-copy" />
        </div>
      </div>
      <ol className="fp-steps" aria-label={`${flow.name} steps`}>
        {flow.steps.map((s, k) => (
          <li key={s.term}><button type="button" aria-current={k === i ? 'step' : undefined} onClick={() => go(k)}>{s.label}</button></li>
        ))}
      </ol>
      <div className="vb fp-body">
        <div className="lib-demo vb-stage" role="group" aria-label={`${flow.name}: live demo`}>
          <ButtonState state={button} busy={playing} onClick={play} />
          {step === 'toast' && <div className="ts-region"><div className="ts" role="status"><Check /><span>Changes saved</span></div></div>}
        </div>
        <TermPanel key={step} id={step} prompt={prompt} family={f} here={ids} onPick={(id) => go(ids.indexOf(id))} />
      </div>
    </div>
  );
}
