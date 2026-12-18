'use client';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useForceMotion } from '../lazy-demo';

// Motion batch demos. Movement uses element.animate() and runs only when allowed(): reduced motion keeps a still,
// complete frame until the visitor presses "Show motion". Nothing loops while the demo is off screen.
const OUT = 'cubic-bezier(.2,.7,.2,1)';
const SPRING = 'cubic-bezier(.34,1.56,.64,1)';

/** Observe children of a scroll box; calls back once per element that enters. */
function useInBox(box: React.RefObject<HTMLElement | null>, sel: string, onIn: (el: HTMLElement) => void, opts: IntersectionObserverInit, key: unknown) {
  useEffect(() => {
    const root = box.current!;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && onIn(e.target as HTMLElement)), { root, ...opts });
    root.querySelectorAll(sel).forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/* ---------- scroll reveal ---------- */
export function ScrollReveal() {
  const box = useRef<HTMLDivElement>(null);
  const { force, button, allowed } = useForceMotion();
  const [run, setRun] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const cards = box.current!.querySelectorAll<HTMLElement>('.sr-card');
    cards.forEach((c) => c.classList.toggle('is-pre', allowed()));
    box.current!.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [force, run]);
  useInBox(box, '.sr-card', (el) => {
    if (!el.classList.contains('is-pre')) return;
    el.classList.remove('is-pre');
    el.animate([{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }], { duration: 500, easing: OUT });
  }, { threshold: 0.15 }, `${force}${run}`);
  return (
    <div className="mo" data-force={force || undefined}>
      <div ref={box} className="mo-scroll" tabIndex={0} role="region" aria-label="Scroll reveal demo. Scroll inside this box." onScroll={() => setScrolled(true)}>
        <div className="sr-list">
          {['Plan your week', 'Share with your team', 'Track progress', 'Celebrate wins', 'Look back', 'Start again'].map((t, i) => (
            <p key={t} className="sr-card"><b>{String(i + 1).padStart(2, '0')}</b>{t}</p>
          ))}
        </div>
      </div>
      {!scrolled && <span className="lib-hint">Scroll inside ↓</span>}
      <button type="button" className="mo-replay" onClick={() => { setRun((x) => x + 1); setScrolled(false); }}>Replay</button>
      {button}
    </div>
  );
}

/* ---------- sticky scroll ---------- */
const STEPS = [['Write', '#E8B04B'], ['Review', '#7FA8D9'], ['Publish', '#7FBF9A'], ['Measure', '#D98A7F']] as const;
export function StickyScroll() {
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const { force, button, allowed } = useForceMotion();
  useInBox(box, '.ss-step', (el) => setStep(Number(el.dataset.i)), { rootMargin: '-45% 0px -45% 0px' }, force);
  useEffect(() => { if (allowed()) panel.current?.animate([{ opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1 }], { duration: 300, easing: OUT }); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mo" data-force={force || undefined}>
      <div ref={box} className="mo-scroll" tabIndex={0} role="region" aria-label="Sticky scroll demo. Scroll inside this box.">
        <div className="ss">
          <div className="ss-steps">
            {STEPS.map(([t], i) => <p key={t} data-i={i} className={`ss-step${i === step ? ' is-on' : ''}`}><b>Step {i + 1}</b>{t} your post</p>)}
          </div>
          <div className="ss-pin">
            <div ref={panel} className="ss-panel" style={{ background: STEPS[step][1] }} role="img" aria-label={`Step ${step + 1}: ${STEPS[step][0]}`}>
              <span>{step + 1}</span><b>{STEPS[step][0]}</b>
            </div>
          </div>
        </div>
      </div>
      {button}
    </div>
  );
}

/* ---------- scroll progress ---------- */
export function ScrollProgress() {
  const [p, setP] = useState(0);
  const frame = useRef(0);
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => setP(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)));
  };
  return (
    <div className="mo">
      <span className="sp-bar" aria-hidden="true" style={{ transform: `scaleX(${p})` }} />
      <span className="sp-pct" aria-hidden="true">{Math.round(p * 100)}% read</span>
      <div className="mo-scroll" tabIndex={0} role="region" aria-label="Scroll progress demo. Scroll this article." onScroll={onScroll}>
        <article className="sp-art">
          <h4>Why short animations feel faster</h4>
          {Array.from({ length: 12 }, (_, i) => <p key={i}>Interfaces feel responsive when they answer within a tenth of a second. Motion that lasts longer than it needs to makes people wait, even when the work behind it is already done.</p>)}
        </article>
      </div>
    </div>
  );
}

/* ---------- 3D tilt ---------- */
export function Tilt() {
  const card = useRef<HTMLDivElement>(null);
  const down = useRef(false);
  const { force, button, allowed } = useForceMotion();
  const move = (e: PointerEvent) => {
    if (!allowed() || (e.pointerType !== 'mouse' && !down.current)) return;
    const r = card.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const c = card.current!;
    c.getAnimations().forEach((a) => a.cancel());
    c.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 16}deg) rotateY(${(x - 0.5) * 16}deg)`;
    c.style.setProperty('--gx', `${x * 100}%`); c.style.setProperty('--gy', `${y * 100}%`);
    c.classList.add('is-on');
  };
  const leave = () => {
    const c = card.current!;
    down.current = false;
    if (!c.style.transform) return;
    c.animate([{ transform: c.style.transform }, { transform: 'perspective(800px)' }], { duration: 450, easing: SPRING });
    c.style.transform = ''; c.classList.remove('is-on');
  };
  return (
    <div className="lib-stage mo" data-force={force || undefined}>
      <div ref={card} className="tl-card" onPointerMove={move} onPointerLeave={(e) => e.pointerType === 'mouse' && leave()}
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); } }}
        onPointerUp={leave} onPointerCancel={leave}>
        <span className="tl-glare" aria-hidden="true" />
        <b>Pro plan</b><span>Everything in Free, plus unlimited projects.</span><em>$12 / month</em>
      </div>
      <span className="lib-hint mo-low"><span className="fine">Move your cursor over the card</span><span className="coarse">Press and drag on the card</span></span>
      {button}
    </div>
  );
}

/* ---------- hover lift ---------- */
export function HoverLift() {
  const { force, button } = useForceMotion();
  return (
    <div className="lib-stage mo" data-force={force || undefined}>
      <div className="hl-row">
        {['Templates', 'Guides', 'Community'].map((t) => (
          <a key={t} href="#hover-lift" className="hl-card" onClick={(e) => e.preventDefault()}><b>{t}</b><span>Browse →</span></a>
        ))}
      </div>
      <span className="lib-hint mo-low"><span className="fine">Point at a card, or Tab to it</span><span className="coarse">Press a card, or Tab to it</span></span>
      {button}
    </div>
  );
}

/* ---------- underline slide ---------- */
export function UnderlineSlide() {
  const { force, button } = useForceMotion();
  return (
    <div className="lib-stage mo" data-force={force || undefined}>
      <nav className="ul-nav" aria-label="Demo navigation">
        {['Home', 'Work', 'About', 'Contact'].map((t, i) => (
          <a key={t} href="#underline-slide" className="ul-a" aria-current={i === 0 ? 'page' : undefined} onClick={(e) => e.preventDefault()}>{t}</a>
        ))}
      </nav>
      <span className="lib-hint mo-low">Point at a link, or Tab to it</span>
      {button}
    </div>
  );
}

/* ---------- stagger ---------- */
export function Stagger() {
  const list = useRef<HTMLUListElement>(null);
  const [run, setRun] = useState(0);
  const { force, button, allowed } = useForceMotion();
  useEffect(() => {
    if (!allowed()) return;
    list.current!.querySelectorAll('li').forEach((li, i) =>
      li.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 350, easing: OUT, delay: Math.min(i * 60, 400), fill: 'backwards' }));
  }, [run, force]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="lib-stage mo" data-force={force || undefined}>
      <ul ref={list} className="sg">
        {['Inbox', 'Drafts', 'Sent', 'Archive', 'Spam'].map((t, i) => <li key={t}><i style={{ '--h': i * 40 } as CSSProperties} />{t}</li>)}
      </ul>
      <button type="button" className="mo-replay" onClick={() => setRun((x) => x + 1)}>Replay</button>
      {button}
    </div>
  );
}

/* ---------- count-up ---------- */
const STATS = [{ v: 12400, pre: '$', suf: '', label: 'raised' }, { v: 98, pre: '', suf: '%', label: 'uptime' }, { v: 250, pre: '', suf: 'k', label: 'downloads' }];
export function CountUp() {
  const [t, setT] = useState(1);
  const [run, setRun] = useState(0);
  const { force, button, allowed } = useForceMotion();
  useEffect(() => {
    if (!allowed()) { setT(1); return; }
    let raf = 0; const start = performance.now();
    const step = (now: number) => { const k = Math.min(1, (now - start) / 1200); setT(1 - (1 - k) ** 3); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, force]); // eslint-disable-line react-hooks/exhaustive-deps
  const fmt = (s: (typeof STATS)[number], k: number) => `${s.pre}${Math.round(s.v * k).toLocaleString('en-US')}${s.suf}`;
  return (
    <div className="lib-stage mo" data-force={force || undefined}>
      <div className="cu">
        {STATS.map((s) => (
          <p key={s.label} className="cu-s"><b><span className="sr">{fmt(s, 1)}</span><span aria-hidden="true">{fmt(s, t)}</span></b><span>{s.label}</span></p>
        ))}
      </div>
      <button type="button" className="mo-replay" onClick={() => setRun((x) => x + 1)}>Replay</button>
      {button}
    </div>
  );
}

/* ---------- typewriter ---------- */
const WORDS = ['design', 'build', 'ship'];
export function Typewriter() {
  const [text, setText] = useState(WORDS[0]);
  const [typing, setTyping] = useState(false);
  const [run, setRun] = useState(0);
  const { force, button, allowed } = useForceMotion();
  useEffect(() => {
    if (!allowed()) { setText(WORDS[0]); setTyping(false); return; }
    // One full cycle: type each word, pause, delete; end on the first word typed again.
    const plan: [string, number][] = [];
    [...WORDS, WORDS[0]].forEach((w, wi, all) => {
      for (let i = 1; i <= w.length; i++) plan.push([w.slice(0, i), 70]);
      if (wi < all.length - 1) { plan.push([w, 1500]); for (let i = w.length - 1; i >= 0; i--) plan.push([w.slice(0, i), 40]); }
    });
    let i = 0, timer = 0;
    setTyping(true); setText('');
    const next = () => { if (i >= plan.length) return setTyping(false); const [s, ms] = plan[i++]; setText(s); timer = window.setTimeout(next, ms); };
    timer = window.setTimeout(next, 300);
    return () => clearTimeout(timer);
  }, [run, force]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="lib-stage mo" data-force={force || undefined}>
      <p className="tw"><span className="sr">We help you design, build and ship.</span>
        <span aria-hidden="true">We help you <span className="tw-w">{text}<i className={`tw-c loop${typing ? ' is-on' : ''}`} /></span></span>
      </p>
      <button type="button" className="mo-replay" onClick={() => setRun((x) => x + 1)}>Replay</button>
      {button}
    </div>
  );
}

/* ---------- marquee ---------- */
const LOGOS = ['Lumen', 'Orbit', 'Fieldwork', 'Kite', 'Basalt', 'Pine & Co', 'Ferro'];
export function Marquee() {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const anim = useRef<Animation | null>(null);
  const [paused, setPaused] = useState(false);
  const [moving, setMoving] = useState(false);
  const { force, button, allowed } = useForceMotion();
  useEffect(() => {
    const ok = allowed();
    setMoving(ok);
    setPaused(false); delete wrap.current!.dataset.hold; // a fresh start is never paused
    if (!ok) return;
    const a = track.current!.animate([{ translate: '0 0' }, { translate: '-50% 0' }], { duration: 20000, iterations: Infinity, easing: 'linear' });
    anim.current = a;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) a.pause(); else if (!wrap.current!.dataset.hold) a.play(); });
    io.observe(wrap.current!);
    return () => { io.disconnect(); a.cancel(); anim.current = null; };
  }, [force]); // eslint-disable-line react-hooks/exhaustive-deps
  const hold = (on: boolean) => { if (paused) return; if (on) anim.current?.pause(); else anim.current?.play(); };
  const toggle = () => { const p = !paused; setPaused(p); wrap.current!.dataset.hold = p ? '1' : ''; if (p) anim.current?.pause(); else anim.current?.play(); };
  const logo = (t: string, k: string, hidden = false) => <span key={k} className="mq-logo" aria-hidden={hidden || undefined}><i />{t}</span>;
  return (
    <div className="lib-stage mo" data-force={force || undefined}>
      <p className="mq-h">Trusted by teams at</p>
      <div ref={wrap} className={`mq${moving ? ' is-moving' : ''}`} onPointerEnter={() => hold(true)} onPointerLeave={() => hold(false)}>
        <div ref={track} className="mq-track">
          {LOGOS.map((t) => logo(t, t))}
          {moving && LOGOS.map((t) => logo(t, `${t}-2`, true))}
        </div>
      </div>
      {moving && <button type="button" className="mo-replay" onClick={toggle}>{paused ? '▶ Play' : '❚❚ Pause'}</button>}
      {button}
    </div>
  );
}
