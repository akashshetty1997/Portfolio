'use client';
import { useRef, useState, type PointerEvent } from 'react';
import { useForceMotion } from '../lazy-demo';

const PULL = 0.4;

// Mouse: reacts inside the dashed radius. Touch: press and drag the button itself; release springs it back.
export default function MagneticButton() {
  const btn = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLSpanElement>(null);
  const dragging = useRef(false);
  const [near, setNear] = useState(false);
  const { force, button, allowed } = useForceMotion();

  const reset = () => { setNear(false); if (btn.current) btn.current.style.translate = ''; };
  const move = (e: PointerEvent) => {
    if (!allowed() || (e.pointerType !== 'mouse' && !dragging.current)) return;
    const r = field.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const R = r.width / 2;
    if (Math.hypot(dx, dy) > R && !dragging.current) return reset();
    const cap = R * PULL;
    const clamp = (v: number) => Math.max(-cap, Math.min(cap, v * PULL));
    setNear(true);
    btn.current!.style.translate = `${clamp(dx)}px ${clamp(dy)}px`;
  };
  return (
    <div className="lib-stage mg" data-force={force || undefined} onPointerMove={move} onPointerLeave={(e) => { if (e.pointerType === 'mouse') reset(); }}>
      <span ref={field} className="mg-field" aria-hidden="true" />
      <button
        ref={btn}
        type="button"
        className={near ? 'mg-btn near' : 'mg-btn'}
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); } }}
        onPointerUp={() => { dragging.current = false; reset(); }}
        onPointerCancel={() => { dragging.current = false; reset(); }}
      >
        Get started
      </button>
      <span className="lib-hint mg-hint"><span className="fine">Move your cursor near the button</span><span className="coarse">Press and drag the button</span></span>
      {button}
    </div>
  );
}
