'use client';
import { useState } from 'react';
import type { BoardId } from '@/lib/library';
import { Check, Plus, Spin } from './button-demo';
import { Slider } from './slider';
import { BasicDemo, hasBasicDemo } from './basic-demos';

// The live component on a vocabulary board. `hl` is the one term in focus: a part to outline, or a state to show.
export function Specimen({ slug, board, hl }: { slug: string; board: BoardId; hl: string }) {
  if (hasBasicDemo(slug)) return <div className="lib-stage"><BasicDemo c={slug} hl={board === 'anatomy' ? hl : undefined} state={board === 'states' ? hl : undefined} behavior={board === 'behavior' ? hl : undefined} /></div>;
  if (slug === 'button') return board === 'anatomy' ? <ButtonAnatomy hl={hl} /> : <ButtonState state={hl} />;
  if (board === 'anatomy') return <div className="lib-stage sd"><div className="sd-w"><Slider big variant="discrete" label="always" hl={hl} name="Volume" /></div></div>;
  if (board === 'states') return <div className="lib-stage sd"><div className="sd-w"><Slider big force={SLIDER_FORCE[hl]} name="Volume" /></div></div>;
  return <SliderBehavior key={hl} hl={hl} />;
}

const SLIDER_FORCE: Record<string, 'hover' | 'focus' | 'dragged' | 'disabled' | undefined> = { hover: 'hover', focus: 'focus', dragged: 'dragged', 'disabled-state': 'disabled' };
const on = (a: string, b: string) => (a === b ? ' is-hl' : '');

function ButtonAnatomy({ hl }: { hl: string }) {
  return (
    <div className="lib-stage">
      <span className={`vb-hitbox${on(hl, 'hit-area')}`} data-part="hit-area">
        <button type="button" data-part="container"
          className={`b b--solid b--xl${on(hl, 'container')}${hl === 'state-layer' ? ' is-sl' : ''}${hl === 'focus-indicator' ? ' is-focused' : ''}${hl === 'padding' ? ' show-pad' : ''}${hl === 'corner-radius' ? ' show-rad' : ''}`}>
          <i className="vb-pad l" data-part="padding" /><i className="vb-pad r" data-part="padding" />
          <i className="vb-rad" data-part="corner-radius" />
          <span className={`vb-ic${on(hl, 'leading-icon')}`} data-part="leading-icon"><Plus /></span>
          <span className={`vb-lb${on(hl, 'label')}`} data-part="label">New project</span>
        </button>
      </span>
    </div>
  );
}

const FORCED: Record<string, string> = { hover: ' is-hovered', focus: ' is-focused', pressed: ' is-pressed', 'disabled-state': ' is-disabled', 'success-state': ' is-ok' };

/** A button held in one state. Also drives the flow player. */
export function ButtonState({ state, onClick, busy }: { state: string; onClick?: () => void; busy?: boolean }) {
  const label = state === 'loading-state' ? <><Spin /><span>Saving…</span></> : state === 'success-state' ? <><Check /><span>Saved</span></> : <span>Save changes</span>;
  return (
    <div className="lib-stage">
      <button type="button" className={`b b--solid b--xl${FORCED[state] ?? ''}`} aria-disabled={state === 'disabled-state' || state === 'loading-state' || busy || undefined} onClick={onClick}>
        <span className="b-in" aria-live="polite">{label}</span>
      </button>
    </div>
  );
}

function SliderBehavior({ hl }: { hl: string }) {
  const [live, setLive] = useState(0);
  const [saved, setSaved] = useState(0);
  const hint: Record<string, React.ReactNode> = {
    dragging: 'Drag the thumb, or tap anywhere on the track.',
    snapping: 'Drag: the thumb jumps between steps of 10.',
    'keyboard-increments': <>Click the thumb, then press <kbd>←</kbd> <kbd>→</kbd> <kbd>Page Up</kbd> <kbd>Home</kbd> <kbd>End</kbd></>,
    'commit-on-release': <>Live updates <b>{live}</b> · Saves on release <b>{saved}</b></>,
  };
  return (
    <div className="lib-stage sd">
      <div className="sd-w">
        <Slider big name="Volume" variant={hl === 'snapping' ? 'discrete' : 'continuous'} label={hl === 'snapping' ? 'always' : 'drag'}
          onInput={() => setLive((n) => n + 1)} onCommit={() => setSaved((n) => n + 1)} />
      </div>
      <p className="vb-hint" aria-live="polite">{hint[hl]}</p>
    </div>
  );
}
