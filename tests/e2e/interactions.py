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

    # Load: Ember arrives asleep, wakes, greets; the tour bubble waits for the greeting.
    wp = b.new_page(viewport={'width': 1440, 'height': 900})
    wp.goto(base, wait_until='domcontentloaded'); wp.wait_for_selector('#ember.in', timeout=4000)
    check(wp.evaluate("document.querySelector('#ember').classList.contains('sleep')"), 'Ember arrives asleep')
    greeting = wp.evaluate("document.querySelector('#ember').dataset.greeting")
    wp.wait_for_function("g => { const e = document.querySelector('#ember'); return e.classList.contains('talk') && e.querySelector('.say-b').textContent === g; }", arg=greeting, timeout=4000)
    check(not wp.evaluate("document.querySelector('#ember').classList.contains('sleep')"), f'Ember wakes up and says "{greeting}"')
    check(not wp.evaluate("document.querySelector('.bubble').classList.contains('up')"), 'tour bubble waits for the greeting')
    # Fast scroll: Ember drops in where you stop, dizzy, and is on screen.
    wp.wait_for_selector('.bubble.up', timeout=6000)
    wp.evaluate("scrollTo(0, document.documentElement.scrollHeight)")
    wp.wait_for_selector('#ember.dizzy', timeout=3000)
    vis = wp.evaluate("(() => { const r = document.querySelector('#ember').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })()")
    check(vis, 'fast scroll: Ember drops in dizzy and stays visible')
    wp.close()

    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    ctx.add_init_script(COUNT_AUDIO)
    pg = ctx.new_page(); errors = []
    # Third-party embed noise (e.g. YouTube's compute-pressure probe) is not our error.
    pg.on('console', lambda m: m.type == 'error' and 'youtube' not in m.location.get('url', '') and errors.append(f"{m.text[:120]} @ {m.location.get('url', '')[:60]}"))
    pg.on('pageerror', lambda e: errors.append(str(e)[:160]))
    pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(2000)

    check(pg.evaluate('window.__ac.length') == 0, 'no AudioContext before a click')
    pg.click('.snd'); pg.wait_for_timeout(300)
    check(pg.evaluate("window.__ac.length === 1 && window.__ac[0].state === 'running'"), 'AudioContext running after the Sound toggle')
    check(pg.get_attribute('.snd', 'aria-pressed') == 'true', 'Sound toggle reports aria-pressed=true')
    pg.click('.snd')

    check(pg.evaluate("document.querySelector('#ember').classList.contains('in')"), 'Ember entered')
    pg.wait_for_selector('.bubble.up', timeout=6000)
    check(pg.evaluate("document.querySelector('.bubble').classList.contains('up')"), 'tour bubble popped')
    pg.focus('.bubble'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    check(pg.evaluate("document.querySelector('#tour').matches(':popover-open')"), 'tour opens with the keyboard')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check(not pg.evaluate("document.querySelector('#tour').matches(':popover-open')"), 'tour closes with Escape')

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

    pg.evaluate("document.querySelector('.feat:nth-of-type(2) .vid, .feat.rev .vid').click()"); pg.wait_for_timeout(300)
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

print('FAIL' if fails else 'PASS')
sys.exit(1 if fails else 0)
