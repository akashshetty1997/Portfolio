'use client';
import { useCallback, useEffect, useId, useRef, useState, type MouseEvent, type RefObject } from 'react';

// Live demos for Navbar, Header and Footer: each one is a tiny fake website ("Acme").
// Same contract as basic-demos: a card passes look/variant; a board passes `hl` (a part) or `behavior`.
type P = { c: string; look?: string; variant?: string; hl?: string; state?: string; behavior?: string };

const is = (hl: string | undefined, p: string) => (hl === p ? ' is-hl' : '');
const stop = (e: MouseEvent) => e.preventDefault();
const svg = (d: React.ReactNode) => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const I = {
  chevron: () => svg(<path d="m6 9 6 6 6-6" />),
  burger: () => svg(<path d="M4 7h16M4 12h16M4 17h16" />),
  x: () => svg(<path d="M6 6l12 12M18 6 6 18" />),
  search: () => svg(<><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>),
  camera: () => svg(<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></>),
  play: () => svg(<><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></>),
  work: () => svg(<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5h8v2" /></>),
};

const LINKS = ['Product', 'Pricing', 'Blog', 'About'];
const SUB = ['Features', 'Integrations', 'Changelog'];
const MEGA = [
  { h: 'Build', items: [['Editor', 'Write and design'], ['Templates', 'Start faster']] },
  { h: 'Run', items: [['Analytics', 'See what works'], ['Payments', 'Get paid']] },
  { h: 'Learn', items: [['Guides', 'Step by step'], ['Community', 'Ask questions']] },
];

const Logo = ({ hl }: { hl?: string }) => <a href="#home" onClick={stop} className={`ms-logo${is(hl, 'logo')}`} data-part="logo"><i aria-hidden="true" />Acme</a>;
const Page = ({ short }: { short?: boolean }) => (
  <div className="ms-page" aria-hidden="true"><b /><span /><span />{!short && <><span /><span className="w" /></>}</div>
);

// Close an open menu on Escape (focus goes back to its button) or on a click outside it.
function useDismiss(open: boolean, close: () => void, root: RefObject<HTMLElement | null>, btn: RefObject<HTMLButtonElement | null>) {
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); btn.current?.focus(); } };
    const down = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close(); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', down);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', down); };
  }, [open, close, root, btn]);
}

/* ---------- the links row, shared by Navbar and Header ---------- */
function Nav({ look = 'underline', variant = 'simple', hl, narrow, name }: { look?: string; variant?: string; hl?: string; narrow?: boolean; name: string }) {
  const id = useId();
  const [cur, setCur] = useState(1);
  const [open, setOpen] = useState(hl === 'submenu');
  const root = useRef<HTMLElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, root, btn);
  const go = (i: number) => (e: MouseEvent) => { e.preventDefault(); setCur(i); setOpen(false); };
  const link = (l: string, i: number) => (
    <a href={`#${l.toLowerCase()}`} onClick={go(i)} aria-current={i === cur ? 'page' : undefined}
      className={`ms-a${i === cur ? ' is-cur' + is(hl, 'current-page') : ''}${i === 2 ? is(hl, 'nav-link') : ''}${i === 2 && hl === 'focus-indicator' ? ' is-focused is-hl' : ''}`}
      data-part={i === cur ? 'current-page' : i === 2 ? (hl === 'focus-indicator' ? 'focus-indicator' : 'nav-link') : undefined}>{l}</a>
  );

  if (narrow) return (
    <nav ref={root} className="ms-nav is-narrow" aria-label={name}>
      <button ref={btn} type="button" className={`ms-burger${is(hl, 'hamburger-menu')}`} data-part="hamburger-menu"
        aria-label="Menu" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>{open ? I.x() : I.burger()}</button>
      {open && <ul id={id} className="ms-sheet">{LINKS.map((l, i) => <li key={l}>{link(l, i)}</li>)}</ul>}
    </nav>
  );

  const menu = variant === 'dropdown' || variant === 'mega' || hl === 'submenu';
  return (
    <nav ref={root} className={`ms-nav ms-nav--${look}`} aria-label={name}>
      <ul className="ms-links">
        {LINKS.map((l, i) => i === 0 && menu ? (
          <li key={l} className={variant === 'mega' ? undefined : 'ms-has'}>
            <button ref={btn} type="button" className={`ms-a ms-dd${cur === 0 ? ' is-cur' : ''}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
              {l}{I.chevron()}
            </button>
            {open && (variant === 'mega'
              ? <div id={id} className="ms-mega">{MEGA.map((c) => (
                <div key={c.h}><p className="ms-mh">{c.h}</p>
                  <ul>{c.items.map(([t, d]) => <li key={t}><a href="#product" onClick={go(0)}>{t}<span>{d}</span></a></li>)}</ul>
                </div>
              ))}</div>
              : <ul id={id} className={`ms-sub${is(hl, 'submenu')}`} data-part="submenu">{SUB.map((t) => <li key={t}><a href="#product" onClick={go(0)}>{t}</a></li>)}</ul>)}
          </li>
        ) : <li key={l}>{link(l, i)}</li>)}
      </ul>
    </nav>
  );
}

/* ---------- Navbar ---------- */
function Navbar({ look, variant, hl, behavior }: P) {
  const [w, setW] = useState(640);
  const bp = behavior === 'breakpoint';
  const narrow = variant === 'mobile' || hl === 'hamburger-menu' || (bp && w < 520);
  const name = `Example menu: ${hl ?? behavior ?? `${look ?? 'underline'} ${variant ?? 'simple'}`}`;
  return (
    <div className="ms-wrap">
      <div className={`ms${narrow ? ' is-narrow' : ''}`} style={bp ? { width: w } : undefined}>
        <div className="ms-bar"><Logo /><Nav look={look} variant={variant} hl={hl} narrow={narrow} name={name} /></div>
        <Page short />
      </div>
      {bp && (
        <label className="ms-range">Screen width <b>{w}px</b>
          <input type="range" min={320} max={720} step={10} value={w} onChange={(e) => setW(+e.target.value)} />
        </label>
      )}
      {bp && <p className="vb-hint">Drag below 520px and the links fold into a menu button.</p>}
      {behavior === 'dismissible' && <p className="vb-hint">Open Product, then press Escape or click outside.</p>}
    </div>
  );
}

/* ---------- Header ---------- */
function Header({ look = 'solid', variant = 'standard', hl, behavior }: P) {
  const main = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const last = useRef(0);
  const scroller = behavior === 'sticky-header' || behavior === 'hide-on-scroll';
  const narrow = hl === 'hamburger-menu';
  const name = `Example menu: ${hl ?? behavior ?? `${look} ${variant}`}`;
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    setScrolled(y > 4);
    if (behavior === 'hide-on-scroll' && Math.abs(y - last.current) > 4) { setHidden(y > last.current && y > 40); last.current = y; }
  };
  const header = (
    <header className={`ms-hd ms-hd--${look} ms-hd--${variant}${scroller ? ' is-sticky' : ''}${scrolled ? ' is-scrolled' : ''}${hidden ? ' is-hidden' : ''}`}>
      <a href="#content" className={`ms-skip${hl === 'skip-link' ? ' is-shown is-hl' : ''}`} data-part="skip-link"
        onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to content</a>
      <Logo hl={hl} />
      <div className={`ms-hn${is(hl, 'navbar')}`} data-part="navbar"><Nav look="underline" hl={hl} narrow={narrow} name={name} /></div>
      {variant === 'search' && (
        <label className="ms-search">{I.search()}<span className="sr-only">Search</span><input type="search" placeholder="Search" /><kbd aria-hidden="true">/</kbd></label>
      )}
      <a href="#signup" onClick={stop} className={`ms-cta${is(hl, 'call-to-action')}`} data-part="call-to-action">Sign up</a>
    </header>
  );
  const over = look === 'transparent' || look === 'glass';
  return (
    <div className="ms-wrap">
      <div className={`ms${over ? ' is-over' : ''}`}>
        {scroller ? (
          <div className="ms-scroll" tabIndex={0} role="region" aria-label="Sample page, scroll inside it" onScroll={onScroll}>
            {header}
            <div ref={main} tabIndex={-1} className="ms-main">{[0, 1, 2, 3].map((i) => <Page key={i} />)}</div>
          </div>
        ) : <>
          {header}
          <div ref={main} tabIndex={-1} className={`ms-main${over ? ` ms-hero ms-hero--${look}` : ''}`}><Page short /></div>
        </>}
      </div>
      {scroller && <p className="vb-hint">{behavior === 'sticky-header' ? 'Scroll inside the page. The header stays at the top.' : 'Scroll down and it hides. Scroll up a little and it comes back.'}</p>}
      {hl === 'skip-link' && <p className="vb-hint">Normally hidden. It shows when you press <kbd>Tab</kbd> on a page.</p>}
    </div>
  );
}

/* ---------- Footer ---------- */
const COLS = [['Product', ['Features', 'Pricing', 'Changelog']], ['Company', ['About', 'Careers', 'Contact']], ['Help', ['Guides', 'Support', 'Status']]] as const;
function Footer({ look = 'light', variant = 'columns', hl }: P) {
  const [sent, setSent] = useState(false);
  const id = useId();
  const social = (
    <ul className={`ms-social${is(hl, 'social-links')}`} data-part="social-links">
      {([['Instagram', I.camera], ['YouTube', I.play], ['LinkedIn', I.work]] as const).map(([n, g]) => <li key={n}><a href={`#${n}`} onClick={stop} aria-label={n}>{g()}</a></li>)}
    </ul>
  );
  const legal = (
    <div className={`ms-legal${is(hl, 'legal-links')}`} data-part="legal-links">
      <span>© 2026 Acme</span><a href="#privacy" onClick={stop}>Privacy</a><a href="#terms" onClick={stop}>Terms</a>
    </div>
  );
  const cols = (
    <div className={`ms-cols${is(hl, 'link-columns')}`} data-part="link-columns">
      {COLS.map(([h, ls]) => <div key={h}><p className="ms-mh">{h}</p><ul>{ls.map((l) => <li key={l}><a href={`#${l}`} onClick={stop}>{l}</a></li>)}</ul></div>)}
    </div>
  );
  const body = variant === 'simple' ? <div className="ms-ft-row"><Logo hl={hl} />{legal}{social}</div>
    : variant === 'centered' ? <>
      <Logo hl={hl} />
      <ul className="ms-ft-links">{['Product', 'Pricing', 'Blog', 'About', 'Contact'].map((l) => <li key={l}><a href={`#${l}`} onClick={stop}>{l}</a></li>)}</ul>
      {social}{legal}
    </>
    : <>
      {variant === 'cta' && (
        <div className="ms-ft-cta"><p>Ready to start?<span>Free for 14 days. No card needed.</span></p><a href="#signup" onClick={stop} className="ms-cta">Start free</a></div>
      )}
      <div className="ms-ft-top">
        <div className="ms-ft-brand"><Logo hl={hl} /><p>Tools for small teams.</p></div>
        {variant === 'newsletter' ? (
          <form className="ms-news" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <label htmlFor={id}>Get the monthly update</label>
            {sent ? <p role="status">Thanks! Check your inbox.</p> : <div><input id={id} type="email" required placeholder="name@example.com" /><button type="submit">Subscribe</button></div>}
          </form>
        ) : cols}
      </div>
      <div className="ms-ft-row">{legal}{social}</div>
      {variant === 'wordmark' && <p className="ms-ft-word" data-word="Acme" aria-hidden="true" />}
    </>;
  return (
    <div className="ms-wrap">
      <div className={`ms is-foot is-foot--${look}`}>
        <Page short />
        <footer className={`ms-ft ms-ft--${look} ms-ft--${variant}`}>
          {/* the glossy look needs colour behind the glass to show through */}
          {look === 'glossy' && <i className="ms-ft-blobs" aria-hidden="true" />}
          <div className="ms-ft-in">{body}</div>
        </footer>
      </div>
    </div>
  );
}

export const SITE_DEMOS: Record<string, (p: P) => React.ReactNode> = { navbar: Navbar, header: Header, footer: Footer };
