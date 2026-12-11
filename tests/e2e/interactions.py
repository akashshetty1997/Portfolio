"""Interaction checks for the playground module.

usage: python3 -I tests/e2e/interactions.py BASE_URL
Exits 1 on a failed check.
"""
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1]
fails = []
COUNT_AUDIO = """
(() => { const A = window.AudioContext; window.__ac = [];
  window.AudioContext = class extends A { constructor(...a) { super(...a); window.__ac.push(this); } }; })();
"""

def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)

def land_on(pg, sel):
    pg.evaluate("""s => { const l = document.querySelector(s); const r = l.getBoundingClientRect();
      scrollTo(0, scrollY + r.top - innerHeight * .55); }""", sel)
    pg.wait_for_timeout(2400)
    return pg.evaluate("document.querySelector('#ember').dataset.pose")

with sync_playwright() as p:
    b = p.chromium.launch()

    # The tour bubble must never cover a hero logo or its label (static layout, no motion).
    for w in [861, 1024, 1180, 1366, 1440, 1920]:
        bp = b.new_page(viewport={'width': w, 'height': 900}, reduced_motion='reduce')
        bp.goto(base, wait_until='networkidle')
        hit = bp.evaluate("""() => { const a = document.querySelector('.play .bubble').getBoundingClientRect();
          return [...document.querySelectorAll('.play .obj, .play .obj .tag')].some((el) => { const r = el.getBoundingClientRect();
            return a.left < r.right + 8 && r.left - 8 < a.right && a.top < r.bottom + 8 && r.top - 8 < a.bottom; }); }""")
        check(not hit, f'tour bubble clears every hero logo and label at {w}px')
        bp.close()

    # Loading screen: Ember asleep in the middle, wakes, greets, then jumps to the hero; the tour bubble comes last.
    wp = b.new_page(viewport={'width': 1440, 'height': 900})
    wp.goto(base, wait_until='domcontentloaded'); wp.wait_for_selector('#ember.in', timeout=4000)
    check(wp.evaluate("!!document.querySelector('#boot') && getComputedStyle(document.querySelector('#boot')).display !== 'none'"), 'loading screen shows on load')
    check(wp.evaluate("['booting', 'sleep'].every((c) => document.querySelector('#ember').classList.contains(c))"), 'Ember is asleep on the loading screen')
    greeting = wp.evaluate("document.querySelector('.boot-hi').textContent")
    wp.wait_for_selector('#boot.awake', timeout=3000)
    check(not wp.evaluate("document.querySelector('#ember').classList.contains('sleep')"), f'Ember wakes up and says "{greeting}"')
    check(not wp.evaluate("document.querySelector('.bubble').classList.contains('up')"), 'tour bubble waits for the loading screen')
    wp.wait_for_function("!document.querySelector('#boot')", timeout=4000)
    check(not wp.evaluate("document.querySelector('#ember').classList.contains('booting')"), 'loading screen ends and Ember is back at the hero')
    sk = b.new_page(viewport={'width': 1440, 'height': 900})
    sk.goto(base, wait_until='domcontentloaded'); sk.wait_for_selector('#ember.booting', timeout=4000)
    sk.mouse.click(700, 450); sk.wait_for_timeout(900)
    check(sk.evaluate("!document.querySelector('#boot')"), 'a click skips the loading screen')
    sk.close()
    rm = b.new_page(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
    rm.goto(base, wait_until='networkidle')
    check(rm.evaluate("!document.querySelector('#boot') || getComputedStyle(document.querySelector('#boot')).display === 'none'"), 'reduced motion: no loading screen')
    rm.close()
    # Fast scroll: Ember drops in where you stop, dizzy, and is on screen.
    wp.wait_for_selector('.bubble.up', timeout=6000)
    wp.evaluate("scrollTo(0, document.documentElement.scrollHeight)")
    wp.wait_for_selector('#ember.dizzy', timeout=3000)
    vis = wp.evaluate("(() => { const r = document.querySelector('#ember').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })()")
    check(vis, 'fast scroll: Ember drops in dizzy and stays visible')
    wp.close()

    # Bottom to top, on shorter screens too: Ember must end up on screen at the top.
    on_screen = "(() => { const r = document.querySelector('#ember').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })()"
    for vw, vh in [(1440, 900), (1280, 720), (1366, 650), (390, 700)]:
        up = b.new_page(viewport={'width': vw, 'height': vh})
        # record where each Ember drop-in starts (first keyframe's translateY)
        up.add_init_script("""const a = Element.prototype.animate; window.__drops = [];
          Element.prototype.animate = function (kf, o) { const t = Array.isArray(kf) && kf[0] && kf[0].transform;
            if (this.id === 'ember' && /^translateY\\(/.test(t || '')) __drops.push(parseFloat(t.slice(11))); return a.call(this, kf, o); };""")
        up.goto(base, wait_until='networkidle'); up.wait_for_selector('.bubble.up', timeout=6000)
        up.evaluate("scrollTo(0, document.documentElement.scrollHeight)"); up.wait_for_timeout(2500)
        up.evaluate("__drops = []")
        up.mouse.move(vw / 2, vh / 2)
        for _ in range(40):  # wheel back up like a person would
            up.mouse.wheel(0, -400); up.wait_for_timeout(40)
        up.wait_for_timeout(2500)
        # On phones the hero ledge is below the first screen; there Ember must be back on it (as on load).
        home = up.evaluate("document.querySelector('#ember').dataset.pose") == 'peek'
        check(up.evaluate('scrollY') == 0 and (up.evaluate(on_screen) if vw > 860 else home), f'{vw}x{vh}: Ember is back at the hero after scrolling to the top')
        drops = up.evaluate('__drops')
        check(all(d > 0 for d in drops), f'{vw}x{vh}: scrolling up, Ember comes up from below, never falls from the top {drops}')
        up.close()

    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    ctx.add_init_script(COUNT_AUDIO)
    pg = ctx.new_page(); errors = []
    # Third-party embed noise (e.g. YouTube's compute-pressure probe) is not our error.
    pg.on('console', lambda m: m.type == 'error' and 'youtube' not in m.location.get('url', '') and errors.append(f"{m.text[:120]} @ {m.location.get('url', '')[:60]}"))
    pg.on('pageerror', lambda e: errors.append(str(e)[:160]))
    pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(2000)

    # Sound is on by default, but browsers allow audio only after a gesture: nothing plays before the first click.
    check(pg.evaluate('window.__ac.length') == 0, 'no AudioContext before a click')
    check(pg.get_attribute('.snd', 'aria-pressed') == 'true', 'Sound is on by default')
    check(pg.locator('.mus').count() == 0, 'no music button')
    pg.mouse.click(5, 450); pg.wait_for_timeout(300)  # first click anywhere
    check(pg.evaluate("window.__ac.length === 1 && window.__ac[0].state === 'running'"), 'AudioContext running after the first click anywhere')
    pg.click('.snd'); pg.wait_for_timeout(300)
    check(pg.get_attribute('.snd', 'aria-pressed') == 'false', 'Sound toggle turns sound off')
    pg.reload(wait_until='networkidle')
    check(pg.get_attribute('.snd', 'aria-pressed') == 'false', 'Sound off is remembered after a reload')
    pg.evaluate("localStorage.removeItem('sound')")

    check(pg.evaluate("document.querySelector('#ember').classList.contains('in')"), 'Ember entered')
    pg.wait_for_selector('.bubble.up', timeout=6000)
    check(pg.evaluate("document.querySelector('.bubble').classList.contains('up')"), 'tour bubble popped')
    # Ember's empty svg box once sat on the bubble on desktop and swallowed the click
    hit = pg.evaluate("""() => { const r = document.querySelector('.bubble').getBoundingClientRect();
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).closest('.bubble') !== null; }""")
    check(hit, 'nothing covers the tour bubble')
    pg.click('.bubble'); pg.wait_for_timeout(1500)
    check(pg.is_visible('#tourbar'), 'clicking the bubble starts the guided tour')
    check(not pg.evaluate("document.querySelector('#tour').matches(':popover-open')"), 'guided tour does not open the menu first')
    check('Work' in pg.inner_text('#tourbar'), 'first stop sums up Work')
    check(abs(pg.evaluate("document.querySelector('#work').getBoundingClientRect().top")) < 200, 'tour scrolled to Work')
    pg.wait_for_timeout(1500)
    spoke = pg.evaluate("""() => { const e = document.querySelector('#ember'), b = e.querySelector('.say-b').getBoundingClientRect();
      const l = document.querySelector('.l-jobs').getBoundingClientRect(), r = e.getBoundingClientRect();
      return { talk: e.classList.contains('talk'), text: e.querySelector('.say-b').textContent,
        near: Math.abs(r.bottom - l.top) < 8, inView: b.left >= 0 && b.right <= innerWidth && b.top >= 0 }; }""")
    check(spoke['near'], 'Ember hops to the Work section')
    check(spoke['talk'] and spoke['text'].startswith('Work'), 'Ember says the Work line himself')
    check(spoke['inView'], "Ember's tour bubble stays on screen")
    pg.click('#tourbar .nx'); pg.wait_for_timeout(1500)
    check('Projects' in pg.inner_text('#tourbar'), 'Next goes to Projects')
    pg.mouse.wheel(0, 300); pg.wait_for_timeout(300)
    check(not pg.is_visible('#tourbar'), 'the reader scrolling ends the tour')
    pg.evaluate("scrollTo(0, 0)"); pg.wait_for_timeout(1500)
    pg.focus('.bubble'); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)
    check(pg.is_visible('#tourbar'), 'tour starts with the keyboard')
    for _ in range(6):
        if not pg.is_visible('#tourbar'): break
        pg.click('#tourbar .nx'); pg.wait_for_timeout(900)
    check(pg.evaluate("document.querySelector('#tour').matches(':popover-open')"), 'the last stop opens the menu')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check(not pg.evaluate("document.querySelector('#tour').matches(':popover-open')"), 'menu closes with Escape')

    for sel, pose in [('.l-work', 'point'), ('.l-oss', 'point'), ('.l-about', 'sit'), ('.l-contact', 'wave')]:
        check(land_on(pg, sel) == pose, f'Ember pose at {sel} is {pose}')
    pg.evaluate("scrollTo(0, 0)"); pg.wait_for_timeout(3500)
    check(pg.evaluate("document.querySelector('#ember').dataset.pose") == 'peek', 'Ember returns to the hero peek at the top')
    check(pg.locator('#vid iframe').count() == 0, 'no video iframe before the click')
    pg.locator('.vid').first.click(); pg.wait_for_timeout(500)
    src = pg.evaluate("document.querySelector('#vid iframe')?.src || ''")
    check('youtube-nocookie.com/embed/QGk4jx_cY7c' in src, 'video iframe created after the click (nocookie)')
    check(pg.evaluate("document.querySelector('#vid').classList.contains('tall')"), 'vertical video uses the tall modal')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check(pg.locator('#vid iframe').count() == 0, 'video iframe removed on close')

    if pg.evaluate("!!document.querySelector('.feat.rev .vid')"):  # only while a second (wide) video is shown
        pg.evaluate("document.querySelector('.feat.rev .vid').click()"); pg.wait_for_timeout(300)
        check(not pg.evaluate("document.querySelector('#vid').classList.contains('tall')"), 'horizontal video uses the wide modal')
        pg.click('#vid .x'); pg.wait_for_timeout(200)

    check(not errors, f'no console errors {errors[:3]}')
    ctx.close()

    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
    pg = ctx.new_page(); pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(1200)
    check(pg.evaluate("document.documentElement.classList.contains('lite')"), 'reduced motion turns on lite mode')
    pg.evaluate("""() => { const l = document.querySelector('.l-work'); scrollTo(0, scrollY + l.getBoundingClientRect().top - innerHeight * .55); }""")
    pg.wait_for_timeout(400)
    check(pg.evaluate("document.querySelector('#ember').getAnimations().length === 0"), 'reduced motion: no jump animation')
    check(pg.evaluate("document.querySelector('#ember').dataset.pose") == 'point', 'reduced motion: Ember lands without travel')
    check(pg.evaluate("[...document.querySelectorAll('[data-depth]')].every(e => !e.style.translate)"), 'reduced motion: no parallax')
    ctx.close()

    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    pg = ctx.new_page(); pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(2000)
    land_on(pg, '.l-work')
    check(pg.evaluate("getComputedStyle(document.querySelector('#ember .say-b')).display") == 'none', 'mobile: no speech bubbles')
    check(pg.evaluate("document.querySelector('#ember').offsetWidth") <= 86, 'mobile: Ember at most 86px wide')
    check(pg.evaluate('document.documentElement.scrollWidth - innerWidth') <= 0, 'mobile: no horizontal overflow with Ember')
    ctx.close()
    b.close()

    # Real autoplay rule: a phone tap must leave audio running (a touch's pointerdown alone is not enough).
    b = p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    ctx.add_init_script(COUNT_AUDIO)
    pg = ctx.new_page(); pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(1000)
    pg.tap('h1'); pg.wait_for_timeout(600)
    check(pg.evaluate("window.__ac.length === 1 && window.__ac[0].state === 'running'"), 'mobile: sound on after the first tap')
    check(pg.get_attribute('.snd', 'aria-pressed') == 'true', 'mobile: sound button still says on')
    b.close()

print('FAIL' if fails else 'PASS')
sys.exit(1 if fails else 0)
