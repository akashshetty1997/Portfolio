// Port of the frozen Stage 4 prototype (interactive.js): parallax, Ember, object play, video modal, optional sound.
// No libraries, native scroll only. init() wires everything and returns a cleanup.

type El = HTMLElement;

export function init(): () => void {
  const H = document.documentElement;
  const $ = <T extends Element = El>(q: string, r: ParentNode = document) => r.querySelector<T>(q);
  const $$ = <T extends Element = El>(q: string, r: ParentNode = document) => [...r.querySelectorAll<T>(q)];
  const lite = () => H.classList.contains('lite');
  const fine = () => H.classList.contains('fine');
  const store = (k: string, v?: string) => { try { if (v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch {} };
  const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

  const ac = new AbortController();
  const signal = ac.signal;
  const on = <K extends keyof WindowEventMap>(t: EventTarget, type: K | string, fn: (e: never) => void, opts: AddEventListenerOptions = {}) =>
    t.addEventListener(type, fn as EventListener, { ...opts, signal });
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const observers: IntersectionObserver[] = [];

  /* ---------- Sound: synthesised with Web Audio, off by default, starts only from a click ---------- */
  const Sound = (() => {
    const SCALE = [0, 2, 4, 7, 9, 12], hz = (st: number) => 196 * 2 ** (st / 12); // G major pentatonic
    let ctx: AudioContext | undefined, master: GainNode, pad: BiquadFilterNode, timer: number | undefined;
    let enabled = false, music = false, held = false, wasMusic = false;
    function setup() {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const c = (ctx = new AC());
      master = c.createGain(); master.gain.value = 0; master.connect(c.destination);
      pad = c.createBiquadFilter(); pad.type = 'lowpass'; pad.frequency.value = 900;
      const padVol = c.createGain(); padVol.gain.value = 0.16; pad.connect(padVol).connect(master);
      const lfo = c.createOscillator(), depth = c.createGain();
      lfo.frequency.value = 0.08; depth.gain.value = 500; lfo.connect(depth).connect(pad.frequency); lfo.start();
    }
    function blip(f: number, len = 0.12, vol = 0.2, type: OscillatorType = 'sine', at = 0) {
      if (!enabled || !ctx || held) return;
      const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
    }
    function padNote() { // one slow detuned chord tone plus, sometimes, a soft music-box note
      if (!ctx) return;
      const t = ctx.currentTime, len = 9, f = hz(SCALE[(Math.random() * SCALE.length) | 0] - 12);
      const env = ctx.createGain(); env.connect(pad);
      env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(0.3, t + 3); env.gain.linearRampToValueAtTime(0, t + len);
      for (const [type, cents] of [['sawtooth', -8], ['triangle', 0], ['sawtooth', 8]] as const) {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = cents;
        o.connect(env); o.start(t); o.stop(t + len);
      }
      if (Math.random() < 0.7) blip(hz(SCALE[(Math.random() * SCALE.length) | 0] + 12), 1.8, 0.035, 'sine', 1.2);
    }
    function fade(to: number, sec = 0.6) {
      if (!ctx) return;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(to, t + sec);
    }
    function sweep(f1: number, f2: number, len: number, vol: number, type: OscillatorType = 'sine') {
      if (!enabled || !ctx || held) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
    }
    function setMusic(v: boolean) { music = v && enabled; clearInterval(timer); if (music) { padNote(); timer = window.setInterval(padNote, 4500); } }
    function hold(v: boolean) { // silence everything while a video plays, restore after
      if (v === held) return; held = v;
      if (!ctx || !enabled) return;
      if (v) { wasMusic = music; setMusic(false); fade(0, 0.3); } else { fade(0.8); if (wasMusic) setMusic(true); }
    }
    function set(v: boolean) { // click handlers only
      enabled = v;
      if (v) { if (!ctx) setup(); ctx!.resume(); fade(0.8); }
      else if (ctx) { setMusic(false); fade(0, 0.4); later(() => { if (!enabled) ctx?.suspend(); }, 450); }
    }
    on(document, 'visibilitychange', () => {
      if (!ctx || !enabled) return;
      if (document.hidden) { clearInterval(timer); ctx.suspend(); }
      else { ctx.resume(); if (music) timer = window.setInterval(padNote, 4500); }
    });
    return {
      set, setMusic, hold,
      close: () => { clearInterval(timer); ctx?.close(); },
      get on() { return enabled; }, get music() { return music; },
      jump: () => sweep(260, 640, 0.22, 0.06, 'triangle'),
      land: () => { sweep(190, 70, 0.16, 0.16); blip(hz(19), 0.05, 0.03, 'triangle', 0.02); },
      tap: (n = 0) => blip(hz(12 + n), 0.16, 0.16, 'triangle'),
      hover: (n = 0) => blip(hz(24 + n), 0.06, 0.035),
      chirp: () => { blip(hz(26), 0.07, 0.1); blip(hz(31), 0.1, 0.1, 'sine', 0.07); },
      chime: () => [0, 4, 7, 12].forEach((s, i) => blip(hz(s + 12), 0.9, 0.1, 'sine', i * 0.09)),
    };
  })();

  const snd = $('.snd'), mus = $('.mus');
  function paintSound() {
    if (!snd || !mus) return;
    snd.setAttribute('aria-pressed', String(Sound.on)); snd.lastElementChild!.textContent = Sound.on ? 'Sound on' : 'Sound off';
    mus.hidden = !Sound.on; mus.setAttribute('aria-pressed', String(Sound.music)); mus.lastElementChild!.textContent = Sound.music ? 'Music on' : 'Music off';
  }
  if (snd && mus) {
    on(snd, 'click', () => { Sound.set(!Sound.on); store('sound', Sound.on ? 'on' : 'off'); if (!Sound.on) store('music', 'off'); paintSound(); Sound.chime(); });
    on(mus, 'click', () => { Sound.setMusic(!Sound.music); store('music', Sound.music ? 'on' : 'off'); paintSound(); });
    if (read('sound') === 'on') { // a remembered choice resumes on the first click anywhere (audio needs a gesture)
      snd.lastElementChild!.textContent = 'Sound on';
      on(window, 'pointerdown', (e: PointerEvent) => {
        if ((e.target as Element).closest('.snd')) return;
        Sound.set(true); if (read('music') === 'on') Sound.setMusic(true); paintSound();
      }, { once: true, capture: true });
    }
  }

  /* ---------- Parallax: one rAF per frame, transforms only, via the independent `translate` property ---------- */
  const layers = $$('[data-depth]'), bigring = $('.bigring');
  let tops: number[] = [], mx = 0, my = 0, queued = false, heroOn = true, raf = 0;
  function measure() {
    layers.forEach((e) => (e.style.translate = ''));
    tops = layers.map((e) => { const r = e.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
    queue();
  }
  function frame() {
    queued = false;
    if (lite()) { layers.forEach((e) => (e.style.translate = '')); if (bigring) bigring.style.rotate = ''; return; }
    const y = scrollY, vh = innerHeight, k = innerWidth < 860 ? 0.5 : 1;
    layers.forEach((e, i) => {
      const c = tops[i] - y - vh / 2;
      if (Math.abs(c) > vh * 1.6) return;
      const m = 'm' in e.dataset && heroOn, d = +(e.dataset.depth ?? 0);
      e.style.translate = `${m ? (mx * d * 14).toFixed(1) : 0}px ${(-c * d * 0.1 * k + (m ? my * d * 12 : 0)).toFixed(1)}px`;
    });
    if (bigring) { const r = (bigring.parentNode as El).getBoundingClientRect(); bigring.style.rotate = `${((r.top - vh / 2) * -0.06).toFixed(2)}deg`; }
    if (fine() && heroOn) eyesFollow();
  }
  const queue = () => { if (!queued) { queued = true; raf = requestAnimationFrame(frame); } };
  on(window, 'scroll', queue, { passive: true });
  on(window, 'resize', measure);
  on(window, 'load', measure);
  measure();

  /* ---------- Pointer: hero depth, Ember's eyes, object tilt (fine pointers only) ---------- */
  let px = 0, py = 0;
  const embers = $$('.ember');
  function eyesFollow() {
    for (const s of embers) {
      const r = s.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * 0.4), d = Math.hypot(dx, dy) || 1, n = Math.min(1, d / 300);
      s.style.setProperty('--ex', ((dx / d) * 2.6 * n).toFixed(2) + 'px'); s.style.setProperty('--ey', ((dy / d) * 2 * n).toFixed(2) + 'px');
    }
  }
  on(window, 'pointermove', (e: PointerEvent) => {
    if (!fine()) return;
    px = e.clientX; py = e.clientY; mx = px / innerWidth - 0.5; my = py / innerHeight - 0.5;
    queue(); if (!heroOn) requestAnimationFrame(eyesFollow); wake();
  }, { passive: true });

  $$('.obj').forEach((o) => {
    let r: DOMRect | undefined;
    on(o, 'pointerenter', () => { r = o.getBoundingClientRect(); if (fine()) Sound.hover(+(o.dataset.tone ?? 0)); });
    on(o, 'pointermove', (e: PointerEvent) => {
      if (!fine() || lite() || !r) return;
      o.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 18 + 'deg');
      o.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -18 + 'deg');
      o.style.setProperty('--gx', (((e.clientX - r.left) / r.width) * 100).toFixed(0) + '%'); o.style.setProperty('--gy', (((e.clientY - r.top) / r.height) * 100).toFixed(0) + '%');
    });
    on(o, 'pointerleave', () => { o.style.removeProperty('--rx'); o.style.removeProperty('--ry'); });
    on(o, 'click', () => { Sound.tap(+(o.dataset.tone ?? 0)); o.classList.remove('pop'); void o.offsetWidth; o.classList.add('pop'); });
  });
  $$('.btn,.row,.ul,.mail').forEach((b) => on(b, 'click', () => Sound.tap(2)));
  const details = $('details');
  if (details) on(details, 'toggle', () => Sound.tap(5));

  // magnetic primary buttons (fine pointer, motion allowed)
  $$('.btn').forEach((b) => {
    let r: DOMRect | undefined;
    on(b, 'pointerenter', () => (r = b.getBoundingClientRect()));
    on(b, 'pointermove', (e: PointerEvent) => { if (!fine() || lite() || !r) return; b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`; });
    on(b, 'pointerleave', () => (b.style.translate = ''));
  });

  /* ---------- Ember: one character that travels between landing points (absent when the guide is off) ---------- */
  const E = $('#ember'), bubble = $('.bubble'), tour = $('#tour');
  const ES = E ? $<SVGSVGElement>('svg', E)! : null, EB = E ? $('.say-b', E)! : null;
  const lands = $$('.land');
  const said = new WeakSet<El>();
  const secrets: string[] = E?.dataset.facts ? JSON.parse(E.dataset.facts) : [];
  let cur: El | null = null, busy = false, want: El | null = null, idleT = 0, sleepT = 0, lookT = 0, talkT = 0, secretN = 0;

  function spot(l: El) { // Ember's feet on the landing point, kept inside the page width
    const r = l.getBoundingClientRect(), w = E!.offsetWidth, x = r.left + scrollX - w / 2;
    return { x: Math.max(4, Math.min(x, H.clientWidth - w - 4)), y: r.top + scrollY - E!.offsetHeight };
  }
  function place(l: El) { const p = spot(l); E!.style.left = p.x + 'px'; E!.style.top = p.y + 'px'; }
  function say(text: string | undefined, ms = 3200) {
    if (!text || !E || !EB) return;
    EB.textContent = text; E.classList.add('talk');
    clearTimeout(talkT); talkT = later(() => E.classList.remove('talk'), ms);
  }
  function rest() { // after landing: look around, then doze off
    clearTimeout(idleT); clearTimeout(sleepT); clearInterval(lookT); E!.classList.remove('sleep');
    if (lite()) return;
    idleT = later(() => { let k = 0; lookT = window.setInterval(() => ES!.style.setProperty('--ex', [-2.6, 2.6, 0][k++ % 3] + 'px'), 1300); }, 4000);
    sleepT = later(() => { clearInterval(lookT); ES!.style.setProperty('--ex', '0px'); E!.classList.add('sleep'); }, 14000);
  }
  function wake() { if (E && cur && !busy) rest(); }
  function land(l: El) {
    cur = l; E!.dataset.pose = l.dataset.pose; E!.dataset.face = l.dataset.face || 'right'; E!.dataset.bub = l.dataset.bub || 'left';
    place(l);
    E!.classList.add('happy'); later(() => E!.classList.remove('happy'), 450);
    if (!said.has(l)) { said.add(l); say(l.dataset.say); }
    rest();
  }
  function dropIn(l: El, dizzy: boolean) { // drop in from the top of the screen; after a very fast scroll, wobble and say so
    busy = true; place(l);
    const fall = -(spot(l).y - scrollY + E!.offsetHeight);
    E!.dataset.pose = 'jump';
    E!.animate([{ transform: `translateY(${fall}px)` }, { transform: 'translateY(0) scale(1.18,.8)', offset: 0.8 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.5,0,.7,1)' }).onfinish = () => {
      Sound.land(); busy = false; land(l);
      if (dizzy) { E!.classList.add('dizzy'); say(E!.dataset.dizzy, 1800); later(() => E!.classList.remove('dizzy'), 1300); }
      const w = want; want = null; if (w && w !== l) later(() => jumpTo(w), 300);
    };
  }
  function jumpTo(l: El | null, fast = false) {
    if (!E || !l || !cur) return;
    if (busy) { want = l; return; }
    if (l === cur && !fast) return;
    E.classList.remove('talk', 'sleep', 'dizzy');
    if (lite()) { land(l); return; } // no travel in lite or reduced-motion mode
    const top = cur.getBoundingClientRect().top;
    if (fast || top < -E.offsetHeight || top > innerHeight + E.offsetHeight) { dropIn(l, fast); return; } // an arc from off screen would be invisible
    busy = true;
    const a = spot(cur), b = spot(l), dx = a.x - b.x, dy = a.y - b.y, dist = Math.hypot(dx, dy);
    const dur = Math.min(1300, 640 + dist * 0.22), lift = Math.min(240, 80 + dist * 0.1);
    place(l); E.dataset.face = dx > 0 ? 'left' : 'right';
    const kf: Keyframe[] = [
      { offset: 0, transform: `translate(${dx}px,${dy}px)` },
      { offset: 0.14, transform: `translate(${dx}px,${dy}px) scale(1.14,.84)` }, // anticipation
    ];
    for (let i = 1; i <= 8; i++) { // the arc
      const t = i / 8;
      kf.push({ offset: 0.2 + t * 0.66, transform: `translate(${(dx * (1 - t)).toFixed(1)}px,${(dy * (1 - t) - lift * 4 * t * (1 - t)).toFixed(1)}px) ${t < 0.5 ? 'scale(.9,1.12)' : 'scale(.97,1.04)'}` });
    }
    kf.push({ offset: 0.93, transform: 'translate(0,0) scale(1.16,.82)' }, { offset: 1, transform: 'translate(0,0)' }); // soft landing
    E.dataset.pose = 'jump'; Sound.jump();
    later(() => Sound.land(), dur * 0.86);
    E.animate(kf, { duration: dur, easing: 'linear' }).onfinish = () => {
      busy = false; land(l);
      const w = want; want = null; if (w && w !== l) later(() => jumpTo(w), 300);
    };
  }
  // the landing point nearest the middle of the screen, once scrolling settles
  function pick() {
    const vh = innerHeight; let best: El | null = null, bd = Infinity;
    for (const l of lands) {
      const y = l.getBoundingClientRect().top;
      if (y < vh * 0.18 || y > vh * 0.95) continue;
      const d = Math.abs(y - vh * 0.55); if (d < bd) { bd = d; best = l; }
    }
    return best;
  }

  if (E && ES && lands.length) {
    // one scroll gesture = scroll events until it settles; "fast" = over two screens at > 2.5 px/ms
    let settle = 0, from = scrollY, t0 = 0;
    on(window, 'scroll', () => {
      if (!t0) { t0 = performance.now(); }
      clearTimeout(settle);
      settle = later(() => {
        const d = Math.abs(scrollY - from), ms = Math.max(16, performance.now() - t0 - 180);
        const fast = d > innerHeight * 2 && d / ms > 2.5;
        from = scrollY; t0 = 0; jumpTo(pick(), fast);
      }, 180);
    }, { passive: true });
    on(window, 'resize', () => cur && !busy && place(cur));
    if (details) on(details, 'toggle', () => cur && !busy && place(cur));
    on(window, 'load', () => cur && !busy && place(cur));

    // entrance: Ember peeks up from the ledge asleep, wakes with a hop and greets; then the tour bubble pops
    later(() => {
      land(pick() || lands[0]); E.classList.add('in');
      const hi = E.dataset.greeting, talk = hi ? 1800 : 0;
      if (lite()) { say(hi, talk); later(() => bubble?.classList.add('up'), talk); return; }
      E.classList.add('sleep');
      E.animate([{ transform: 'translateY(34px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.2,1.3,.3,1)' });
      later(() => {
        if (!E.classList.contains('sleep')) { bubble?.classList.add('up'); return; } // already woken by a click or a scroll
        rest(); ES.classList.remove('hop'); void ES.getBoundingClientRect(); ES.classList.add('hop'); Sound.chirp();
        say(hi, talk); later(() => bubble?.classList.add('up'), talk + 200);
      }, 1500);
    }, lite() ? 0 : 600);

    // click Ember: a hop; three quick clicks: a spin and a secret line
    let clicks = 0, last = 0;
    on(ES, 'click', () => {
      const now = Date.now(); clicks = now - last < 700 ? clicks + 1 : 1; last = now; wake();
      ES.classList.remove('hop', 'spin'); void ES.getBoundingClientRect();
      if (clicks >= 3) { clicks = 0; ES.classList.add('spin'); Sound.chime(); say(secrets[secretN++ % Math.max(1, secrets.length)], 2600); }
      else { ES.classList.add('hop'); Sound.chirp(); }
    });
  }

  const hero = $('.hero');
  if (hero) {
    const io = new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; }, { threshold: 0.25 });
    io.observe(hero); observers.push(io);
  }

  /* ---------- Project videos: thumbnail button, player loads only after the click ---------- */
  const dlg = $<HTMLDialogElement>('#vid');
  if (dlg) {
    const vf = $('.vframe', dlg)!;
    const yt = (u: string) => (u.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
    $$('[data-video]').forEach((b) => on(b, 'click', () => {
      const u = b.dataset.video!, id = yt(u), ar = b.dataset.aspect || '16/9', [w, h] = ar.split('/').map(Number);
      dlg.style.setProperty('--ar', ar); dlg.classList.toggle('tall', h > w);
      vf.replaceChildren();
      if (id) {
        const el = document.createElement('iframe');
        el.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
        el.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; el.allowFullscreen = true; el.title = b.dataset.caption || 'Project video';
        vf.append(el);
      } else {
        const el = document.createElement('video');
        el.src = u; el.controls = el.autoplay = el.playsInline = true;
        vf.append(el);
      }
      $('#vid-cap')!.textContent = b.dataset.caption || '';
      const a = $<HTMLAnchorElement>('.vcap a', dlg)!; a.hidden = !id; a.href = u;
      Sound.tap(4); Sound.hold(true); dlg.showModal();
      $('.x', dlg)!.focus(); // the YouTube frame would take focus and swallow Escape
    }));
    on(dlg, 'close', () => { vf.replaceChildren(); Sound.hold(false); });
    on($('.x', dlg)!, 'click', () => dlg.close());
    on(dlg, 'click', (e: MouseEvent) => { if (e.target === dlg) dlg.close(); });
  }

  // tour: open sounds, links close it, guide can be hidden and restored
  if (tour) {
    on(tour, 'toggle', (e: ToggleEvent) => { if (e.newState === 'open') Sound.chime(); });
    $$('a', tour).forEach((a) => on(a, 'click', () => tour.hidePopover()));
    on($('.hide', tour)!, 'click', () => { tour.hidePopover(); H.classList.add('no-guide'); store('guide', 'off'); });
    const showg = $('.showg');
    if (showg) on(showg, 'click', () => { H.classList.remove('no-guide'); store('guide'); bubble?.classList.add('up'); tour.showPopover(); });
  }

  /* ---------- Reveals (JS adds the hiding class, so no-JS shows everything) ---------- */
  const rv = $$('section .eyebrow, section h2, .feat > div:first-child, .rows, .more, .about > div:last-child, .path, details, .mail, .contact .cta, .osrow, .post, .allp');
  rv.forEach((el) => { el.classList.add('rv'); el.style.setProperty('--i', el.matches('h2, .stage') ? '1' : el.matches('.eyebrow') ? '0' : '2'); });
  $$('.path li').forEach((li, i) => li.style.setProperty('--i', String(i)));
  const revealIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  rv.forEach((el) => revealIO.observe(el)); observers.push(revealIO);

  /* ---------- Lite mode toggle ---------- */
  const lt = $('.litet');
  const paintLite = () => { if (!lt) return; lt.setAttribute('aria-pressed', String(lite())); lt.textContent = 'Lite mode: ' + (lite() ? 'on' : 'off'); };
  if (lt) on(lt, 'click', () => { H.classList.toggle('lite'); store('lite', lite() ? '1' : '0'); paintLite(); measure(); });
  paintLite(); paintSound(); if (read('sound') === 'on' && snd) snd.lastElementChild!.textContent = 'Sound on';

  return () => {
    ac.abort();
    timers.forEach(clearTimeout); clearInterval(lookT); cancelAnimationFrame(raf);
    observers.forEach((o) => o.disconnect());
    E?.getAnimations().forEach((a) => a.cancel());
    Sound.close();
  };
}
