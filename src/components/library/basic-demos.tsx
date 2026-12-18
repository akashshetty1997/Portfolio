'use client';
import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { FORM_DEMOS } from './form-demos';
import { SITE_DEMOS } from './nav-demos';

// Live demos for Basic Components. One renderer per family. A variation card passes look/variant;
// a vocabulary board passes the one term in focus: `hl` (a part), `state`, or `behavior`.
type P = { c: string; look?: string; variant?: string; hl?: string; state?: string; behavior?: string };

const is = (hl: string | undefined, p: string) => (hl === p ? ' is-hl' : '');
const FORCE: Record<string, string> = { hover: ' is-hovered', focus: ' is-focused', pressed: ' is-pressed', 'disabled-state': ' is-disabled', selected: ' is-sel' };
const Say = ({ name }: { name: string }) => <span className="vb-say" aria-hidden="true">Screen reader says “{name}”</span>;

const svg = (d: React.ReactNode, fill = false) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const I = {
  trash: () => svg(<><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></>),
  heart: (on: boolean) => svg(<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />, on),
  dots: () => svg(<><circle cx="12" cy="5" r="1.2" fill="currentColor" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /><circle cx="12" cy="19" r="1.2" fill="currentColor" /></>),
  bell: (fill = false) => svg(<><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z" /><path d="M10 20a2 2 0 0 0 4 0" /></>, fill),
  home: (fill = false) => svg(<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />, fill),
  info: () => svg(<><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></>),
  warn: () => svg(<><path d="M12 4 2.5 20h19z" /><path d="M12 10v4M12 17v.5" /></>),
  person: () => svg(<><circle cx="12" cy="9" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>),
  tag: () => svg(<><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.3" /></>),
  x: () => svg(<path d="M7 7l10 10M17 7 7 17" />),
  check: () => svg(<path d="m5 12.5 4.5 4.5L19 7.5" />),
};

export function BasicDemo(p: P) {
  const R = DEMOS[p.c];
  return R ? <R {...p} /> : null;
}

/* ---------- Icon Button ---------- */
const IB_LOOK: Record<string, string> = { standard: 'ghost', filled: 'solid', tonal: 'tonal', outlined: 'outline' };
function IconButton({ look = 'standard', variant, hl, state }: P) {
  const [on, setOn] = useState(false);
  const toggle = variant === 'toggle' || state === 'selected';
  const sel = state === 'selected' || (variant === 'toggle' && on);
  const name = variant === 'overflow' ? 'More options' : toggle ? 'Add to favourites' : 'Delete';
  return (
    <div className="bx-col">
      <span className={`vb-hitbox sm${is(hl, 'hit-area')}`} data-part="hit-area">
        <button
          type="button" data-part="container" aria-label={name}
          aria-pressed={variant === 'toggle' ? sel : undefined} aria-haspopup={variant === 'overflow' ? 'menu' : undefined}
          aria-disabled={state === 'disabled-state' || undefined} onClick={() => variant === 'toggle' && setOn((x) => !x)}
          className={`b ib b--${IB_LOOK[look] ?? 'ghost'}${FORCE[state ?? ''] ?? ''}${sel ? ' is-sel' : ''}${is(hl, 'container')}${hl === 'focus-indicator' ? ' is-focused' : ''}`}
        >
          <span className={`ib-g${is(hl, 'glyph')}`} data-part="glyph">{variant === 'overflow' ? I.dots() : toggle ? I.heart(sel) : I.trash()}</span>
        </button>
      </span>
      {hl === 'accessible-name' && <Say name={name} />}
    </div>
  );
}

/* ---------- Button Group ---------- */
function ButtonGroup({ look = 'attached', variant, hl }: P) {
  const spaced = look === 'spaced' || hl === 'gap';
  return (
    <div role="group" aria-label="Edit" className={`bgp${spaced ? ' bgp--spaced' : ' bgp--attached'}${variant === 'vertical' ? ' is-v' : ''}${is(hl, 'corner-radius')}${hl === 'gap' ? ' hl-gap' : ''}`} data-part={spaced ? 'gap' : 'corner-radius'}>
      {['Cut', 'Copy', 'Paste'].map((t, i) => (
        <Fragment key={t}>
          {i > 0 && !spaced && <i className={`bgp-div${is(hl, 'divider')}`} data-part="divider" />}
          <button type="button" className={`b b--tonal${hl === 'button' && i === 1 ? ' is-hl' : ''}`} data-part="button">{t}</button>
        </Fragment>
      ))}
    </div>
  );
}

/* ---------- Badge ---------- */
function Badge({ look = 'filled', variant, hl }: P) {
  const v = hl === 'overflow-count' ? 'max' : variant ?? 'count';
  const n = v === 'max' ? '99+' : v === 'dot' ? '' : '3';
  const label = v === 'dot' ? 'Notifications, new' : `Notifications, ${n} unread`;
  return (
    <span className={`bdg-a${is(hl, 'anchor')}`} data-part="anchor" role="img" aria-label={label}>
      {I.bell()}
      <span className={`bdg bdg--${look}${v === 'dot' ? ' is-dot' : ''}${is(hl, 'container')}${is(hl, 'placement')}`} data-part="container" aria-hidden="true">
        {n && <span className={`bdg-n${is(hl, 'count')}${is(hl, 'overflow-count')}`} data-part={v === 'max' ? 'overflow-count' : 'count'}>{n}</span>}
      </span>
    </span>
  );
}

/* ---------- Avatar ---------- */
function Face({ kind, look = 'circle', hl, status, name = 'Maya Chen', tint }: { kind: string; look?: string; hl?: string; status?: boolean; name?: string; tint?: string }) {
  const ini = name.split(' ').map((w) => w[0]).join('');
  return (
    <span className={`av av--${look}${is(hl, 'corner-radius')}`} role="img" aria-label={status ? `${name}, online` : name} data-part="corner-radius" style={tint ? { background: tint } : undefined}>
      {kind === 'initials' ? <span className={`av-in${is(hl, 'initials')}`} data-part="initials">{ini}</span>
        : kind === 'icon' ? <span className="av-fb">{I.person()}</span>
        : <span className={`av-img${is(hl, 'image')}`} data-part="image" />}
      {status && <span className={`av-st${is(hl, 'status-indicator')}`} data-part="status-indicator" />}
    </span>
  );
}
function Avatar({ look, variant, hl }: P) {
  if (hl === 'fallback') return (
    <span className="av-chain is-hl" data-part="fallback">
      <Face kind="image" /><span aria-hidden="true">→</span><Face kind="initials" /><span aria-hidden="true">→</span><Face kind="icon" />
    </span>
  );
  const anatomy = hl !== undefined;
  const kind = hl === 'initials' ? 'initials' : variant === 'initials' ? 'initials' : 'image';
  return <span className="av-lg"><Face kind={kind} look={look} hl={hl} status={variant === 'status' || anatomy} /></span>;
}

/* ---------- Avatar Group ---------- */
const PEOPLE = [['Maya Chen', '#E8A888'], ['Leo Park', '#9DB8A3'], ['Ana Ruiz', '#C9B6E4'], ['Sam Ode', '#F2C66D']];
function AvatarGroup({ look = 'overlap', variant, hl }: P) {
  const spread = variant === 'spread';
  return (
    <div role="group" aria-label="7 people" tabIndex={spread ? 0 : undefined}
      className={`avg avg--${look}${spread ? ' is-spread' : ''}${is(hl, 'overlap')}${hl === 'ring' ? ' hl-ring' : ''}`} data-part="overlap">
      {PEOPLE.map(([n, c], i) => <span key={n} className={hl === 'avatar' && i === 0 ? 'avg-i is-hl' : 'avg-i'} data-part={hl === 'ring' ? 'ring' : 'avatar'}><Face kind="initials" name={n} tint={c} /></span>)}
      {!spread && <span className={`av av--circle avg-more${is(hl, 'overflow-count')}`} data-part="overflow-count" role="img" aria-label="3 more people">+3</span>}
    </div>
  );
}

/* ---------- Tooltip ---------- */
const TT_HINT: Record<string, string> = {
  'show-delay': 'Hover the button: the tooltip waits about half a second.',
  'opens-on-focus': 'Press Tab to reach the button: the tooltip opens at once.',
  hoverable: 'Hover the button, then move onto the tooltip: it stays.',
  dismissible: 'Open it, then press Escape.',
  'long-press': 'On a touch screen, press and hold the button.',
};
function Tooltip({ look = 'dark', variant = 'plain', hl, behavior }: P) {
  const id = useId();
  const forced = !behavior; // cards and the anatomy board show it open; the behaviour board makes it live
  const [open, setOpen] = useState(false);
  const t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const later = (ms: number, f: () => void) => { clearTimeout(t.current); t.current = window.setTimeout(f, ms); };
  const show = forced || open;
  const name = variant === 'rich' ? 'About auto-save' : variant === 'shortcut' ? 'Bold' : 'Delete';
  const body = variant === 'rich' ? <><b>Auto-save</b><span>Saves your changes every few seconds.</span></>
    : variant === 'shortcut' ? <>Bold <kbd>⌘B</kbd></> : 'Delete';
  return (
    <div className="bx-col">
      <span className={`tt-wrap${is(hl, 'placement')}`} data-part="placement">
        <button
          type="button" aria-label={name} aria-describedby={variant === 'rich' || variant === 'shortcut' ? id : undefined} data-part="trigger"
          className={`b ib b--ghost${is(hl, 'trigger')}`}
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') later(500, () => setOpen(true)); }}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') later(150, () => setOpen(false)); }}
          onPointerDown={(e) => { if (e.pointerType !== 'mouse') later(500, () => setOpen(true)); }}
          onPointerUp={(e) => { if (e.pointerType !== 'mouse') later(1500, () => setOpen(false)); }}
          onFocus={() => { clearTimeout(t.current); setOpen(true); }}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {variant === 'rich' ? I.info() : variant === 'shortcut' ? <b className="ib-b">B</b> : I.trash()}
        </button>
        <span role="tooltip" id={id} data-part="container"
          className={`tt tt--${look}${variant === 'rich' ? ' tt--rich' : ''}${show ? ' is-open' : ''}${is(hl, 'container')}`}
          onPointerEnter={() => clearTimeout(t.current)} onPointerLeave={() => later(150, () => setOpen(false))}>
          {body}
          <i className={`tt-arrow${is(hl, 'tooltip-arrow')}`} data-part="tooltip-arrow" />
        </span>
      </span>
      {behavior && <p className="vb-hint">{TT_HINT[behavior]}</p>}
    </div>
  );
}

/* ---------- Separator / Divider ---------- */
function Divider({ look = 'solid', variant, hl }: P) {
  const line = (extra = '') => <i className={`dvl dvl--${look}${extra}`} data-part="stroke" />;
  if (variant === 'labelled' || hl === 'label') return (
    <div className="dv-lab">{line()}<span className={is(hl, 'label').trim() || undefined} data-part="label">or</span>{line()}</div>
  );
  if (variant === 'vertical') return (
    <div className="dv-bar"><b>B</b><i>I</i>{line(' is-v')}<span>Link</span><span>Quote</span></div>
  );
  const inset = variant === 'inset' || (hl !== undefined);
  return (
    <ul className={`dv-list${inset ? ' is-inset' : ''}${hl === 'inset' ? ' hl-inset' : ''}${hl === 'margin' ? ' hl-margin' : ''}`}>
      {['Wi-Fi', 'Bluetooth', 'Battery'].map((t, i) => (
        <li key={t}>{i > 0 && line(i === 1 ? is(hl, 'stroke') : '')}<span className="dv-ic" aria-hidden="true" /><span>{t}</span></li>
      ))}
    </ul>
  );
}

/* ---------- Chip / Tag ---------- */
function Chip({ look = 'outlined', variant = 'filter', hl, state }: P) {
  const [sel, setSel] = useState<string[]>(['Open now']);
  const [mails, setMails] = useState(['ana@mail.com', 'leo@mail.com']);
  const [q, setQ] = useState('');
  const cls = (on: boolean, extra = '') => `chip chip--${look}${on ? ' is-sel' : ''}${extra}`;
  if (hl !== undefined || state !== undefined) return (
    <span className={`${cls(state === 'selected')}${FORCE[state ?? ''] ?? ''}${is(hl, 'container')}`} data-part="container" aria-disabled={state === 'disabled-state' || undefined}>
      {state === 'selected' ? <span className="chip-i">{I.check()}</span> : <span className={`chip-i${is(hl, 'leading-icon')}`} data-part="leading-icon">{I.tag()}</span>}
      <span className={is(hl, 'label').trim() || undefined} data-part="label">Design</span>
      {state === undefined && <span className={`chip-x${is(hl, 'remove-button')}`} data-part="remove-button" aria-hidden="true">{I.x()}</span>}
    </span>
  );
  if (variant === 'input') return (
    <div className="chip-row">
      {mails.map((m) => <span key={m} className={cls(false)}>{m}<button type="button" className="chip-x" aria-label={`Remove ${m}`} onClick={() => setMails((x) => x.filter((y) => y !== m))}>{I.x()}</button></span>)}
      {!mails.length && <button type="button" className="ul chip-reset" onClick={() => setMails(['ana@mail.com', 'leo@mail.com'])}>Reset</button>}
    </div>
  );
  if (variant === 'suggestion') return (
    <div className="bx-col"><p className="chip-q" aria-live="polite">Search: <b>{q || '…'}</b></p>
      <div className="chip-row">{['Pizza', 'Sushi', 'Tacos'].map((t) => <button key={t} type="button" className={cls(false)} onClick={() => setQ(t)}>{t}</button>)}</div>
    </div>
  );
  if (variant === 'tag') return <div className="chip-row">{['Design', 'Research'].map((t) => <span key={t} className={cls(false, ' is-static')}>{t}</span>)}</div>;
  return (
    <div className="chip-row" role="group" aria-label="Filters">
      {['Open now', 'Free delivery'].map((t) => {
        const on = sel.includes(t);
        return <button key={t} type="button" aria-pressed={on} className={cls(on)} onClick={() => setSel((x) => (on ? x.filter((y) => y !== t) : [...x, t]))}>{on && <span className="chip-i">{I.check()}</span>}{t}</button>;
      })}
    </div>
  );
}

/* ---------- Typography ---------- */
const TY_NOTE: Record<string, string> = { 'font-weight': 'Bold · 700', 'letter-spacing': 'Tight · −1.5%', 'line-height': 'Line height · 1.5', 'line-length': '≈ 65 characters' };
function Typography({ look = 'sans', variant, hl }: P) {
  const cls = (part: string, base: string) => `${base}${hl === part || (part === 'heading' && (hl === 'font-weight' || hl === 'letter-spacing')) ? ' is-hl' : ''}`;
  if (variant === 'display') return <div className={`ty ty--${look}`}><p className="ty-display">Make it yours.</p></div>;
  if (variant === 'caption') return <div className={`ty ty--${look}`}><span className="ty-pic" aria-hidden="true" /><p className="ty-cap">Basil, three weeks after planting.</p></div>;
  return (
    <div className={`ty ty--${look}${hl ? ` hl-${hl}` : ''}`}>
      {(variant === 'eyebrow' || !variant) && <p className="ty-eyebrow">Gardening</p>}
      <p className={cls('heading', 'ty-h')} data-part="heading">Grow herbs in a month</p>
      {variant !== 'eyebrow' && <p className={cls('body-text', 'ty-body')} data-part="body-text">Start with basil and mint: they forgive mistakes, grow fast and taste better than anything from a shop.</p>}
      {hl && TY_NOTE[hl] && <span className="ty-note" aria-hidden="true">{TY_NOTE[hl]}</span>}
    </div>
  );
}

/* ---------- Icon ---------- */
function Icon({ look = 'outlined', variant, hl }: P) {
  if (hl !== undefined) {
    if (hl === 'decorative') return <div className="bx-col"><span className="ic-row is-hl" data-part="decorative"><span className="ic-sm">{I.bell()}</span>Notifications</span><span className="vb-say" aria-hidden="true">Screen reader says “Notifications” (the icon is skipped)</span></div>;
    if (hl === 'accessible-name') return <div className="bx-col"><span className="ic-sm ic-warn" role="img" aria-label="Warning">{I.warn()}</span><Say name="Warning" /></div>;
    return (
      <span className={`ic-big${hl === 'bounding-box' ? ' hl-box' : ''}${hl === 'stroke' ? ' hl-stroke' : ''}`} data-part="bounding-box">
        <span className={is(hl, 'glyph').trim() || undefined} data-part="glyph">{I.bell()}</span>
      </span>
    );
  }
  if (variant === 'decorative') return <span className="ic-row"><span className="ic-sm">{I.bell()}</span>Notifications</span>;
  if (variant === 'meaningful') return <span className="ic-sm ic-warn" role="img" aria-label="Warning">{I.warn()}</span>;
  const fill = look === 'filled';
  return (
    <div className={`ic-set ic-set--${look}`} aria-hidden="true">
      {[I.home(fill), I.bell(fill), I.heart(fill), I.person()].map((g, i) => <span key={i}>{g}</span>)}
    </div>
  );
}

const DEMOS: Record<string, (p: P) => React.ReactNode> = {
  'icon-button': IconButton, 'button-group': ButtonGroup, badge: Badge, avatar: Avatar, 'avatar-group': AvatarGroup,
  tooltip: Tooltip, divider: Divider, chip: Chip, typography: Typography, icon: Icon,
  ...FORM_DEMOS, ...SITE_DEMOS,
};
export const hasBasicDemo = (c: string) => c in DEMOS;
