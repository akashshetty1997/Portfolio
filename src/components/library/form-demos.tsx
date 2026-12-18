'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Slider } from './slider';

// Live demos for Form & Input Components. Same contract as basic-demos: a card passes look/variant;
// a vocabulary board passes one term in focus as `hl` (a part), `state`, or `behavior`.
type P = { c: string; look?: string; variant?: string; hl?: string; state?: string; behavior?: string };

const is = (hl: string | undefined, p: string) => (hl === p ? ' is-hl' : '');
const FORCE: Record<string, string> = { hover: ' is-hovered', focus: ' is-focused', 'error-state': ' is-error', 'disabled-state': ' is-disabled' };
const force = (s?: string) => FORCE[s ?? ''] ?? '';
const svg = (d: React.ReactNode) => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const I = {
  mail: () => svg(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  search: () => svg(<><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>),
  pin: () => svg(<><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>),
  chevron: () => svg(<path d="m6 9 6 6 6-6" />),
  x: () => svg(<path d="M7 7l10 10M17 7 7 17" />),
  check: () => svg(<path d="m5 12.5 4.5 4.5L19 7.5" />),
  dash: () => svg(<path d="M6 12h12" />),
  warn: () => svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16v.5" /></>),
};

/* ---------- Text Input ---------- */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function TextInput({ look = 'outlined', variant, hl, state, behavior }: P) {
  const id = useId();
  const [v, setV] = useState(state === 'error-state' ? 'ana@mail' : '');
  const [err, setErr] = useState(state === 'error-state');
  const live = behavior === 'inline-validation';
  const check = (x: string) => setErr(!!x && !EMAIL.test(x));
  const icon = variant === 'icon' || hl === 'leading-icon';
  const price = variant === 'affix';
  return (
    <div className={`fx fx--${look}${force(state)}${err ? ' is-error' : ''}${hl === 'focus-indicator' ? ' is-focused' : ''}`}>
      <label htmlFor={id} className={`fx-l${is(hl, 'label')}`} data-part="label">{price ? 'Price' : 'Email address'}</label>
      <div className={`fx-box${is(hl, 'container')}`} data-part="container">
        {icon && <span className={`fx-ic${is(hl, 'leading-icon')}`} data-part="leading-icon">{I.mail()}</span>}
        {price && <span className="fx-affix">$</span>}
        <input id={id} className={is(hl, 'placeholder').trim() || undefined} data-part="placeholder" value={v}
          type={price ? 'text' : 'email'} inputMode={price ? 'decimal' : 'email'} placeholder={price ? '0.00' : 'name@example.com'}
          disabled={state === 'disabled-state'} aria-invalid={err || undefined} aria-describedby={`${id}-h`}
          onChange={(e) => { setV(e.target.value); if (live && err) check(e.target.value); }}
          onBlur={() => live && check(v)} />
        {variant === 'clearable' && v && <button type="button" className="fx-x" aria-label="Clear" onClick={() => setV('')}>{I.x()}</button>}
      </div>
      <p id={`${id}-h`} className={`fx-h${is(hl, 'helper-text')}`} data-part="helper-text" aria-live={live ? 'polite' : undefined}>
        {err ? <>{I.warn()} Enter an email like name@example.com</> : price ? 'In US dollars' : 'We’ll only use this for receipts.'}
      </p>
      {live && <p className="vb-hint">Type “ana@” then press Tab. Fix it and the message goes away.</p>}
    </div>
  );
}

/* ---------- Textarea ---------- */
function Textarea({ look = 'outlined', variant, hl, behavior }: P) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [v, setV] = useState(hl === 'character-count' || variant === 'count' ? 'The checkout button was hard to find on my phone.' : '');
  const grow = variant === 'autogrow' || behavior === 'auto-resize';
  const count = variant === 'count' || hl === 'character-count';
  useEffect(() => {
    const t = ref.current;
    if (!grow || !t) return;
    t.style.height = 'auto';
    t.style.height = `${Math.min(t.scrollHeight + 2, 8 * 22 + 26)}px`;
  }, [v, grow]);
  return (
    <div className={`fx fx--${look} fx--ta`}>
      <label htmlFor={id} className={`fx-l${is(hl, 'label')}`} data-part="label">Your message</label>
      <div className={`fx-box${is(hl, 'container')}`} data-part="container">
        <textarea id={id} ref={ref} rows={grow ? 2 : 3} value={v} onChange={(e) => setV(e.target.value)} maxLength={count ? 280 : undefined}
          className={grow ? 'is-grow' : undefined} placeholder="Tell us what happened" aria-describedby={`${id}-h`} />
        <i className={`fx-grip${is(hl, 'resize-handle')}`} data-part="resize-handle" aria-hidden="true" />
      </div>
      <div className="fx-row">
        <p id={`${id}-h`} className={`fx-h${is(hl, 'helper-text')}`} data-part="helper-text">Tell us what went wrong.</p>
        {count && <p className={`fx-h fx-n${is(hl, 'character-count')}`} data-part="character-count">{v.length} / 280</p>}
      </div>
      {behavior && <p className="vb-hint">Keep typing new lines: the box grows.</p>}
    </div>
  );
}

/* ---------- Checkbox ---------- */
function Box({ checked, mixed, look, hl, onChange, children, disabled, focus, error }: { checked: boolean; mixed?: boolean; look: string; hl?: string; onChange: () => void; children: React.ReactNode; disabled?: boolean; focus?: boolean; error?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = !!mixed; }, [mixed]);
  return (
    <label className={`ck ck--${look}${is(hl, 'hit-area')}${disabled ? ' is-disabled' : ''}${focus ? ' is-focused' : ''}${error ? ' is-error' : ''}`} data-part="hit-area">
      <input ref={ref} type="checkbox" className="ck-in" checked={checked} onChange={onChange} disabled={disabled} aria-invalid={error || undefined} />
      <span className={`ck-box${is(hl, 'container')}${is(hl, 'focus-indicator')}`} data-part="container">
        <span className={`ck-mark${is(hl, 'check-mark')}`} data-part="check-mark">{mixed ? I.dash() : I.check()}</span>
      </span>
      <span className={`ck-t${is(hl, 'label')}`} data-part="label">{children}</span>
    </label>
  );
}
function Checkbox({ look = 'standard', variant, hl, state }: P) {
  const id = useId();
  const items = look === 'card' ? ['Product news', 'Invoices'] : ['Product news', 'Tips and guides', 'Invoices'];
  const [on, setOn] = useState<string[]>(state === 'indeterminate' ? ['Invoices'] : ['Invoices', ...(state === 'selected' || (hl && hl !== 'label') ? ['Remember me'] : [])]);
  const flip = (t: string) => setOn((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));
  const f = { disabled: state === 'disabled-state', focus: state === 'focus' || hl === 'focus-indicator', error: state === 'error-state' };
  if (hl || variant === 'single' || (state && state !== 'indeterminate')) {
    const label = state === 'error-state' ? 'I agree to the Terms' : 'Remember me';
    return (
      <div className="bx-col">
        <Box checked={on.includes(label)} look={look} hl={hl} onChange={() => flip(label)} {...f}>{label}</Box>
        {f.error && <p className="fx-h is-err">{I.warn()} Please accept the Terms to continue.</p>}
      </div>
    );
  }
  const all = on.length === items.length;
  return (
    <fieldset className={`ck-set${look === 'card' ? ' is-cards' : ''}`} aria-labelledby={`${id}-l`}>
      <legend id={`${id}-l`} className="fx-l">Email me about</legend>
      {(variant === 'parent' || state === 'indeterminate') && (
        <Box checked={all} mixed={!all && on.length > 0} look={look} onChange={() => setOn(all ? [] : items)}>Select all</Box>
      )}
      <div className={variant === 'parent' || state === 'indeterminate' ? 'ck-kids' : 'ck-list'}>
        {items.map((t) => <Box key={t} checked={on.includes(t)} look={look} onChange={() => flip(t)}>{t}</Box>)}
      </div>
    </fieldset>
  );
}

/* ---------- Radio Button ---------- */
const SPEEDS = [['Standard', '3–5 days · Free'], ['Express', '1–2 days · $8'], ['Same day', 'Order by noon · $15']];
function Radio({ look = 'standard', variant, hl, state, behavior }: P) {
  const id = useId();
  const [v, setV] = useState(state === 'enabled' ? '' : 'Express');
  const opts = variant === 'horizontal' ? [['Yes', ''], ['No', '']] : look === 'card' ? SPEEDS.slice(0, 2) : SPEEDS;
  const desc = variant === 'description' || look === 'card';
  return (
    <div className="bx-col">
      <fieldset className={`rd-set${variant === 'horizontal' ? ' is-row' : ''}${look === 'card' ? ' is-cards' : ''}`} aria-labelledby={`${id}-l`}>
        <legend id={`${id}-l`} className={`fx-l${is(hl, 'group-label')}`} data-part="group-label">{variant === 'horizontal' ? 'Gift wrap?' : 'Delivery speed'}</legend>
        {opts.map(([t, d], i) => {
          const off = state === 'disabled-state' && i === 2;
          const first = i === 0;
          return (
            <label key={t} className={`rd${off ? ' is-disabled' : ''}${first && state === 'hover' ? ' is-hovered' : ''}${t === v && state === 'focus' ? ' is-focused' : ''}${first ? is(hl, 'hit-area') : ''}`} data-part={first ? 'hit-area' : undefined}>
              <input type="radio" name={id} className="rd-in" value={t} checked={t === v} disabled={off} onChange={() => setV(t)} aria-describedby={desc && d ? `${id}-${i}` : undefined} />
              <span className={`rd-c${t === v ? is(hl, 'container') : ''}`} data-part={t === v ? 'container' : undefined}><span className={`rd-dot${t === v ? is(hl, 'radio-dot') : ''}`} data-part={t === v ? 'radio-dot' : undefined} /></span>
              <span className="rd-t">
                <span className={first ? is(hl, 'label').trim() : undefined} data-part={first ? 'label' : undefined}>{t}</span>
                {desc && d && <span id={`${id}-${i}`} className="rd-d">{d}</span>}
              </span>
            </label>
          );
        })}
      </fieldset>
      {behavior && <p className="vb-hint">Click an option, then press ↑ or ↓.</p>}
    </div>
  );
}

/* ---------- Switch ---------- */
function Toggle({ label, desc, look, hl, state, behavior, start = false }: { label: string; desc?: string; look: string; hl?: string; state?: string; behavior?: string; start?: boolean }) {
  const id = useId();
  const [on, setOn] = useState(state === 'selected' || start);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const flip = () => {
    if (state === 'disabled-state' || busy) return;
    setOn((x) => !x);
    if (behavior === 'instant-apply') { setBusy(true); setMsg('Saving…'); t.current = window.setTimeout(() => { setBusy(false); setMsg('Saved. No Save button needed.'); }, 700); }
  };
  return (
    <div className={`swr${is(hl, 'hit-area')}${force(state)}`} data-part="hit-area">
      <span className="swr-t">
        <span id={`${id}-l`} className={`swr-l${is(hl, 'label')}`} data-part="label">{label}</span>
        {desc && <span id={`${id}-d`} className="rd-d">{desc}</span>}
      </span>
      <button type="button" role="switch" aria-checked={on} aria-labelledby={`${id}-l`} aria-describedby={desc ? `${id}-d` : undefined}
        aria-disabled={state === 'disabled-state' || undefined} onClick={flip}
        className={`sw sw--${look}${is(hl, 'track')}${is(hl, 'focus-indicator')}`} data-part="track">
        <span className={`sw-th${is(hl, 'thumb')}${busy ? ' is-busy' : ''}`} data-part="thumb">{look === 'icon' && (on ? I.check() : I.x())}</span>
      </button>
      {behavior && <p className="swr-msg" aria-live="polite">{msg}</p>}
    </div>
  );
}
function Switch({ look = 'standard', variant, hl, state, behavior }: P) {
  if (variant === 'list') return (
    <div className="sw-list">
      <Toggle label="Wi-Fi" look={look} start />
      <Toggle label="Bluetooth" look={look} />
      <Toggle label="Airplane mode" look={look} />
    </div>
  );
  return (
    <div className="bx-col">
      <Toggle label={behavior ? 'Auto-save' : 'Dark mode'} desc={variant === 'description' || behavior ? 'Saves your work every minute' : undefined} look={look} hl={hl} state={state} behavior={behavior} start={!!hl} />
      {behavior && <p className="vb-hint">Flip it: it saves at once.</p>}
    </div>
  );
}

/* ---------- Range Slider ---------- */
function RangeSlider({ look, variant, hl, behavior }: P) {
  const hint = behavior === 'keyboard-increments' ? 'Click a thumb, then press ← → or Page Up / Page Down. Tab moves to the other thumb.' : behavior ? 'Drag either thumb. They stop when they meet.' : '';
  return (
    <div className="lib-stage sd"><div className="sd-w">
      <Slider look={look} variant="range" step={variant === 'discrete' ? 10 : undefined} hl={hl} label={hl ? 'always' : 'drag'} big={!!hl || !!behavior} name="Price" />
    </div>{hint && <p className="vb-hint">{hint}</p>}</div>
  );
}

/* ---------- Select, Multi-select, Combobox, Autocomplete: one listbox engine ---------- */
type Kind = 'select' | 'multi' | 'combo' | 'auto';
type Opt = { label: string; detail?: string; group?: string };
const COUNTRIES = ['Australia', 'Brazil', 'Canada', 'France', 'Germany', 'India', 'Japan', 'Kenya', 'Mexico', 'Spain'].map((label) => ({ label }));
const GROUPED: Opt[] = [['Europe', ['France', 'Germany', 'Spain']], ['Asia', ['India', 'Japan']], ['Americas', ['Brazil', 'Canada', 'Mexico']]].flatMap(([g, l]) => (l as string[]).map((label) => ({ label, group: g as string })));
const PLANS: Opt[] = [{ label: 'Free', detail: '1 project' }, { label: 'Pro', detail: 'Unlimited projects · $12/mo' }, { label: 'Team', detail: 'Shared workspace · $30/mo' }];
const SKILLS = ['Design', 'Research', 'Writing', 'Coding', 'Marketing', 'Sales', 'Video'].map((label) => ({ label }));
const CITIES = ['Amsterdam', 'Athens', 'Auckland', 'Bangkok', 'Berlin', 'Boston', 'Cairo', 'Chicago', 'Delhi', 'Dubai', 'Lisbon', 'London'].map((label) => ({ label }));
const SEARCHES = ['how to center a div', 'how to make a button', 'how to add dark mode', 'how to use a slider', 'hover effect ideas', 'hero section ideas'].map((label) => ({ label }));
const ADDRESSES: Opt[] = [{ label: '221 Baker Street', detail: 'London NW1 6XE' }, { label: '22 Bank Street', detail: 'Leeds LS1 5AA' }, { label: '2 Bath Road', detail: 'Bristol BS4 3AP' }];
const OPEN_PARTS = ['listbox', 'option', 'active-option', 'match-highlight'];

function Bold({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<b className="pk-m">{text.slice(i, i + q.length)}</b>{text.slice(i + q.length)}</>;
}

function Pick({ kind, look = 'outlined', variant, hl, state, behavior }: P & { kind: Kind }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const typed = useRef({ s: '', t: 0 });
  const deb = useRef(0);
  const forced = OPEN_PARTS.includes(hl ?? '') || state === 'expanded';
  const base: Opt[] = kind === 'select' ? (variant === 'grouped' ? GROUPED : variant === 'custom' || hl ? PLANS : COUNTRIES)
    : kind === 'multi' ? SKILLS : kind === 'combo' ? CITIES : variant === 'address' ? ADDRESSES : SEARCHES;
  const seedQ = hl === 'clear-button' ? 'Berlin' : forced && kind === 'combo' ? 'b' : forced && kind === 'auto' ? (variant === 'address' ? '2' : 'how to') : '';
  const [opts, setOpts] = useState(base);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(seedQ);
  const [shownQ, setShownQ] = useState(seedQ); // what the list is filtered by (lags behind q while debouncing)
  const [keys, setKeys] = useState(0);
  const [runs, setRuns] = useState(0);
  const [val, setVal] = useState<string[]>(kind === 'multi' ? (hl === 'overflow-count' ? ['Design', 'Research', 'Writing', 'Coding', 'Video'] : ['Design', 'Research']) : kind === 'select' && hl ? ['Pro'] : []);
  const [active, setActive] = useState(forced ? 1 : -1);
  const editable = kind === 'combo' || kind === 'auto';
  const off = state === 'disabled-state';
  const isOpen = (forced || open) && !off;
  useEffect(() => () => clearTimeout(deb.current), []);
  useEffect(() => {
    if (!open || forced) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open, forced]);

  const lq = shownQ.trim().toLowerCase();
  let list = editable && lq ? opts.filter((o) => o.label.toLowerCase().includes(lq)) : opts;
  if (kind === 'auto' && !lq && !forced) list = [];
  list = list.slice(0, 6);
  const canCreate = kind === 'combo' && variant === 'create' && lq && !opts.some((o) => o.label.toLowerCase() === lq);
  const rows = canCreate ? [...list, { label: `Create “${shownQ.trim()}”`, detail: 'new' }] : list;
  const ghost = kind === 'auto' && variant === 'inline' && q && list[0]?.label.toLowerCase().startsWith(q.toLowerCase()) ? list[0].label.slice(q.length) : '';

  const pick = (i: number) => {
    const o = rows[i];
    if (!o) return;
    if (o.detail === 'new') { const n = { label: shownQ.trim() }; setOpts((x) => [...x, n]); setQ(n.label); setShownQ(n.label); setOpen(false); return; }
    if (kind === 'multi') { setVal((x) => (x.includes(o.label) ? x.filter((y) => y !== o.label) : [...x, o.label])); return; }
    setVal([o.label]);
    if (editable) { setQ(o.label); setShownQ(o.label); }
    setOpen(false); setActive(-1);
  };
  const type = (s: string) => {
    setQ(s); setOpen(true); setActive(-1); setKeys((n) => n + 1);
    clearTimeout(deb.current);
    if (kind === 'auto') deb.current = window.setTimeout(() => { setShownQ(s); setRuns((n) => n + 1); }, 250);
    else setShownQ(s);
  };
  const onKey = (e: KeyboardEvent) => {
    if (off) return;
    const n = rows.length;
    const move = (d: number) => { e.preventDefault(); if (!isOpen) { setOpen(true); setActive(Math.max(0, rows.findIndex((o) => val.includes(o.label)))); } else setActive((a) => (n ? (a + d + n) % n : -1)); };
    if (e.key === 'ArrowDown') move(1);
    else if (e.key === 'ArrowUp') move(-1);
    else if ((e.key === 'Home' || e.key === 'End') && !editable && isOpen) { e.preventDefault(); setActive(e.key === 'Home' ? 0 : n - 1); }
    else if (e.key === 'Enter' || (e.key === ' ' && !editable)) {
      e.preventDefault();
      if (isOpen && active >= 0) pick(active); else if (!isOpen) { setOpen(true); setActive(0); }
    } else if (e.key === 'Escape') { if (isOpen) { e.preventDefault(); setOpen(false); } else if (editable) type(''); }
    else if ((e.key === 'Tab' || e.key === 'ArrowRight') && ghost) { e.preventDefault(); type(q + ghost); }
    else if (e.key === 'Tab') setOpen(false);
    else if (e.key === 'Backspace' && kind === 'multi' && val.length) setVal((x) => x.slice(0, -1));
    else if (!editable && e.key.length === 1 && /\S/.test(e.key)) {
      const tb = typed.current;
      clearTimeout(tb.t); tb.s += e.key.toLowerCase(); tb.t = window.setTimeout(() => { tb.s = ''; }, 600);
      const i = rows.findIndex((o) => o.label.toLowerCase().startsWith(tb.s));
      if (i >= 0) { setOpen(true); setActive(i); }
    }
  };

  const lid = `${id}-l`, lb = `${id}-lb`;
  const opt = (i: number) => `${id}-o${i}`;
  const multiShow = kind === 'multi' ? (variant === 'summary' ? 'summary' : 'chips') : null;
  const shown = val.slice(0, hl === 'overflow-count' ? 3 : 99);
  const label = kind === 'select' ? (variant === 'custom' || hl ? 'Plan' : 'Country') : kind === 'multi' ? 'Skills' : kind === 'combo' ? 'Time zone city' : variant === 'address' ? 'Address' : 'Search';
  const combo = {
    role: 'combobox', 'aria-controls': lb, 'aria-expanded': isOpen, 'aria-labelledby': lid,
    'aria-activedescendant': isOpen && active >= 0 ? opt(active) : undefined, onKeyDown: onKey,
  } as const;

  if (kind === 'select' && variant === 'native') return (
    <div className={`fx fx--${look} pk`}>
      <label htmlFor={id} className="fx-l">Country</label>
      <div className="fx-box pk-native"><select id={id} defaultValue=""><option value="" disabled>Choose…</option>{COUNTRIES.map((o) => <option key={o.label}>{o.label}</option>)}</select>{I.chevron()}</div>
    </div>
  );

  return (
    <div ref={root} className={`fx fx--${look} pk${force(state)}${isOpen ? ' is-open' : ''}`}>
      <span id={lid} className={`fx-l${is(hl, 'label')}`} data-part="label">{label}</span>
      <div className={`fx-box pk-field${is(hl, 'trigger')}${is(hl, 'text-box')}`} data-part={editable ? 'text-box' : 'trigger'}
        onClick={() => { if (!off && !editable) setOpen((o) => !o); }}>
        {kind === 'auto' && variant !== 'address' && <span className="fx-ic">{I.search()}</span>}
        {multiShow === 'chips' && shown.map((v) => (
          <span key={v} className="pk-chip">{v}
            <button type="button" className={`pk-chip-x${v === shown[0] ? is(hl, 'remove-button') : ''}`} data-part={v === shown[0] ? 'remove-button' : undefined}
              aria-label={`Remove ${v}`} tabIndex={-1} onClick={(e) => { e.stopPropagation(); setVal((x) => x.filter((y) => y !== v)); }}>{I.x()}</button>
          </span>
        ))}
        {hl === 'overflow-count' && <span className="pk-chip pk-more is-hl" data-part="overflow-count">+{val.length - 3}</span>}
        {editable ? (
          <span className="pk-inw">
            <input {...combo} aria-autocomplete={ghost ? 'both' : 'list'} value={q} placeholder={kind === 'auto' ? 'Start typing' : 'Type to filter'}
              disabled={off} onChange={(e) => type(e.target.value)} onFocus={() => kind === 'combo' && setOpen(true)} />
            {ghost && <span className="pk-ghost" aria-hidden="true"><span>{q}</span>{ghost}</span>}
          </span>
        ) : (
          <span {...combo} aria-haspopup="listbox" aria-disabled={off || undefined} tabIndex={off ? -1 : 0} className="pk-val">
            {kind === 'multi' ? (multiShow === 'summary' ? `${val.length} selected` : val.length ? '' : 'Choose skills') : val[0] ?? <span className="pk-ph">Choose…</span>}
          </span>
        )}
        {kind === 'combo' && q && <button type="button" tabIndex={-1} className={`fx-x${is(hl, 'clear-button')}`} data-part="clear-button" aria-label="Clear" onClick={() => type('')}>{I.x()}</button>}
        {kind !== 'auto' && <span className={`pk-chev${is(hl, 'chevron')}`} data-part="chevron" aria-hidden="true">{I.chevron()}</span>}
      </div>
      {state === 'error-state' && <p className="fx-h is-err">{I.warn()} Choose a country.</p>}
      <ul id={lb} role="listbox" aria-labelledby={lid} aria-multiselectable={kind === 'multi' || undefined} hidden={!isOpen || !rows.length}
        className={`pk-lb${is(hl, 'listbox')}`} data-part="listbox">
        {rows.map((o, i) => {
          const sel = val.includes(o.label);
          const head = o.group && o.group !== rows[i - 1]?.group;
          return [
            head && <li key={`g${o.group}`} role="presentation" className="pk-gh">{o.group}</li>,
            <li key={o.label} id={opt(i)} role="option" aria-selected={sel}
              className={`pk-o${i === active ? ' is-active' : ''}${sel ? ' is-sel' : ''}${i === active ? is(hl, 'active-option') : ''}${i === 0 ? is(hl, 'option') : ''}`}
              data-part={i === active ? 'active-option' : i === 0 ? 'option' : undefined}
              onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => pick(i)}>
              {kind === 'multi' && variant !== 'chips' && variant !== 'summary' && <span className={`ck-box sm${sel ? ' on' : ''}`} aria-hidden="true"><span className="ck-mark">{I.check()}</span></span>}
              {kind === 'auto' && variant === 'search' && <span className="fx-ic">{I.search()}</span>}
              {variant === 'address' && <span className="fx-ic">{I.pin()}</span>}
              <span className="pk-ot">
                <span className={i === 1 ? is(hl, 'match-highlight').trim() || undefined : undefined} data-part={i === 1 ? 'match-highlight' : undefined}>
                  {kind === 'auto' && (look === 'highlight' || hl === 'match-highlight' || variant === 'address') ? <Bold text={o.label} q={shownQ} /> : o.label}
                </span>
                {o.detail && o.detail !== 'new' && <span className="pk-od">{o.detail}</span>}
              </span>
              {sel && kind !== 'multi' && <span className="pk-tick">{I.check()}</span>}
            </li>,
          ];
        })}
      </ul>
      {editable && isOpen && <p className="sr" aria-live="polite">{rows.length} {rows.length === 1 ? 'result' : 'results'}</p>}
      {behavior === 'debounce' && <p className="vb-hint">Letters typed <b>{keys}</b> · Searches run <b>{runs}</b></p>}
      {behavior && behavior !== 'debounce' && <p className="vb-hint">{behavior === 'typeahead' ? 'Focus the field and type “G”.' : behavior === 'filtering' ? 'Type a few letters.' : behavior === 'dismissible' ? 'Open it, then press Escape or click outside.' : 'Focus the field and press ↓, then Enter.'}</p>}
    </div>
  );
}

export const FORM_DEMOS: Record<string, (p: P) => React.ReactNode> = {
  'text-input': TextInput, textarea: Textarea, checkbox: Checkbox, radio: Radio, switch: Switch, 'range-slider': RangeSlider,
  select: (p) => <Pick {...p} kind="select" />, 'multi-select': (p) => <Pick {...p} kind="multi" />,
  combobox: (p) => <Pick {...p} kind="combo" />, autocomplete: (p) => <Pick {...p} kind="auto" />,
};
