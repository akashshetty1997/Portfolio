'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

const ACTIONS = [['🔗', 'Copy link'], ['💬', 'Message'], ['✉️', 'Email'], ['⬇️', 'Save']] as const;

// Contained in the card (not page-modal): focus moves in, Tab stays inside, Esc / scrim / drag down closes.
export default function BottomSheet() {
  const [open, setOpen] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const start = useRef(0);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) sheet.current?.querySelector<HTMLElement>('.bs-acts button')?.focus();
    else if (wasOpen.current) opener.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const close = () => { setOpen(false); setDrag(null); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...sheet.current!.querySelectorAll<HTMLElement>('button')];
    const i = f.indexOf(document.activeElement as HTMLElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  };
  const down = (e: PointerEvent) => { start.current = e.clientY; setDrag(0); e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (drag !== null) setDrag(Math.max(0, e.clientY - start.current)); };
  const up = () => { if (drag !== null && drag > 60) close(); else setDrag(null); };

  return (
    <div className="lib-stage bs-screen">
      <div className="bs-photo" aria-hidden="true" />
      <button ref={opener} type="button" className="ts-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Share photo</button>
      <div className="bs-scrim" data-open={open || undefined} onClick={close} aria-hidden="true" />
      <div
        ref={sheet}
        className={drag !== null ? 'bs dragging' : 'bs'}
        role="dialog"
        aria-label="Share photo"
        data-open={open || undefined}
        inert={!open}
        style={drag ? ({ '--drag': `${drag}px` } as React.CSSProperties) : undefined}
        onKeyDown={onKey}
      >
        <div className="bs-grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span className="bs-handle" aria-hidden="true" />
          <p className="bs-title">Share photo</p>
        </div>
        <ul className="bs-acts">
          {ACTIONS.map(([icon, label]) => (
            <li key={label}><button type="button" onClick={close}><i aria-hidden="true">{icon}</i>{label}</button></li>
          ))}
        </ul>
        <button type="button" className="bs-close" onClick={close}>Cancel</button>
      </div>
    </div>
  );
}
