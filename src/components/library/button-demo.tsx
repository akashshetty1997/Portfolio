'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';

export const Plus = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
const Heart = ({ on }: { on: boolean }) => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16.5s-6-3.5-6-8a3.3 3.3 0 0 1 6-1.9 3.3 3.3 0 0 1 6 1.9c0 4.5-6 8-6 8z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>;
const Chevron = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 8 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const Check = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 10.5 3.2 3.2L15 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const Spin = () => <span className="b-spin" aria-hidden="true" />;

type Props = { look?: string; variant?: string; anim?: string; shape?: string };
type Busy = 'idle' | 'busy' | 'done';
const lite = () => document.documentElement.classList.contains('lite');

// One renderer for every button style, variant, shape and effect.
export function ButtonDemo({ look = 'solid', variant = 'label', anim, shape }: Props) {
  const btn = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const dragging = useRef(false);
  const [busy, setBusy] = useState<Busy>('idle');
  const [on, setOn] = useState(false);
  const [menu, setMenu] = useState(false);
  const [near, setNear] = useState(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));

  // Split-button menu: outside press closes it.
  useEffect(() => {
    if (!menu) return;
    const close = (e: globalThis.PointerEvent) => { if (!stage.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('pointerdown', close);
    stage.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus();
    return () => document.removeEventListener('pointerdown', close);
  }, [menu]);

  const morph = anim === 'success';
  const working = morph || variant === 'loading';
  const run = () => {
    if (!working || busy !== 'idle') return;
    const b = btn.current!;
    b.style.width = `${b.offsetWidth}px`; // no layout jump while the label swaps
    setBusy('busy');
    later(900, () => { setBusy('done'); if (morph) b.style.width = `${b.offsetHeight}px`; });
    later(morph ? 2400 : 2000, () => { setBusy('idle'); b.style.width = ''; });
  };

  const ripple = (e: PointerEvent<HTMLButtonElement>) => {
    if (anim !== 'ripple') return;
    const b = e.currentTarget, r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement('span');
    s.className = 'b-rip';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.append(s);
    setTimeout(() => s.remove(), 700);
  };

  const pull = (e: PointerEvent) => {
    if (anim !== 'magnetic' || lite() || (e.pointerType !== 'mouse' && !dragging.current)) return;
    const r = stage.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) > 110 && !dragging.current) return release();
    const c = (v: number) => Math.max(-22, Math.min(22, v * 0.38));
    setNear(true);
    if (btn.current) btn.current.style.translate = `${c(dx)}px ${c(dy)}px`;
  };
  const release = () => { setNear(false); if (btn.current) btn.current.style.translate = ''; };

  const cls = (lk = look, extra = '') =>
    `b b--${lk}${shape ? ` s--${shape}` : ''}${anim ? ` a--${anim}` : ''}${busy === 'done' && morph ? ' is-done' : ''}${near ? ' is-near' : ''}${extra}`;
  const press = {
    ref: btn,
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      ripple(e);
      if (anim === 'magnetic' && e.pointerType !== 'mouse') { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
    },
    onPointerUp: () => { if (dragging.current) { dragging.current = false; release(); } },
    onPointerCancel: () => { dragging.current = false; release(); },
  };

  const label = (idle: React.ReactNode) =>
    busy === 'busy' ? <><Spin /><span>{morph ? 'Sending…' : 'Saving…'}</span></>
      : busy === 'done' ? (morph ? <><Check /><span className="sr">Sent</span></> : <><Check /><span>Saved</span></>)
      : idle;

  let body: React.ReactNode;
  if (shape) {
    body = (
      <div className="b-row">
        <button type="button" {...press} className={cls('solid')}>Get started</button>
        <button type="button" className={cls('outline')}>Learn more</button>
      </div>
    );
  } else if (variant === 'toggle') {
    // Off is outlined, on takes the chosen style (an outlined pick turns quieter when off).
    const offLook = look === 'outline' ? 'ghost' : 'outline';
    body = (
      <button type="button" {...press} className={cls(on ? look : offLook)} aria-pressed={on} onClick={() => setOn((x) => !x)}>
        <Heart on={on} /><span>{on ? 'Saved' : 'Save'}</span>
      </button>
    );
  } else if (variant === 'split') {
    body = (
      <div className="b-split">
        <button type="button" {...press} className={cls(look, ' b-main')} onClick={run}>{label(<span>Save</span>)}</button>
        <button type="button" className={cls(look, ' b-chev')} aria-label="More save options" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}><Chevron /></button>
        {menu && (
          <ul className="b-menu" role="menu" aria-label="Save options" onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setMenu(false); stage.current?.querySelector<HTMLElement>('.b-chev')?.focus(); } }}>
            {['Save as…', 'Save a copy'].map((t) => <li key={t} role="none"><button type="button" role="menuitem" onClick={() => { setMenu(false); stage.current?.querySelector<HTMLElement>('.b-chev')?.focus(); }}>{t}</button></li>)}
          </ul>
        )}
      </div>
    );
  } else if (variant === 'group') {
    body = (
      <div className="b-group" role="group" aria-label="Edit">
        {['Cut', 'Copy', 'Paste'].map((t, i) => <button key={t} type="button" {...(i === 0 ? press : {})} className={cls()}>{t}</button>)}
      </div>
    );
  } else {
    const idle = variant === 'icon' ? <><Plus /><span>New project</span></> : <span>{morph ? 'Send' : variant === 'loading' ? 'Save changes' : 'Get started'}</span>;
    body = (
      <button type="button" {...press} className={cls(look, variant === 'full' ? ' b-full' : '')} aria-disabled={busy === 'busy' || undefined} onClick={run}>
        <span className="b-in" aria-live={working ? 'polite' : undefined}>{label(idle)}</span>
      </button>
    );
  }

  return (
    <div ref={stage} className={`lib-stage bd${look === 'glass' ? ' on-glass' : ''}${variant === 'full' ? ' wide' : ''}`} onPointerMove={pull} onPointerLeave={(e) => { if (e.pointerType === 'mouse') release(); }}>
      {body}
    </div>
  );
}
