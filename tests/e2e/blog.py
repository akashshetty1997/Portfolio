"""Blog blocks: frame player, notes, prompt copy, ring remount lab, spring presets, rounds explorer, keyboard.

usage: python3 -I tests/e2e/blog.py BASE_URL [POST_PATH]
Exits 1 on a failed check.
"""
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1]
path = sys.argv[2] if len(sys.argv) > 2 else '/blog/fitlens-ui-engineering'
fails = []

def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=base)
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(base + path, wait_until='networkidle')

    fr = pg.locator('figure.frames')
    fr.scroll_into_view_if_needed()
    note = fr.locator('.fp-note')
    check(note.inner_text() == 'Frame 1 of 7', 'frames start on frame 1, nothing autoplays')
    check(fr.get_by_role('button', name='Previous frame').is_disabled(), 'previous disabled on frame 1')
    nxt = fr.get_by_role('button', name='Next frame')
    nxt.focus(); pg.keyboard.press('Enter'); pg.keyboard.press('Enter')
    check('spinner' in note.inner_text().lower(), 'keyboard steps to frame 3 and shows its note')
    check(fr.locator('img.on').count() == 2, 'one visible frame per phone')
    check(all(fr.locator('img.on').nth(k).evaluate('i => i.complete && i.naturalWidth > 0') for k in range(2)), 'current frames load')
    fr.locator('input[type=range]').fill('7')
    check(fr.get_by_role('button', name='Replay').count() == 1, 'scrubber to last frame offers Replay')
    fr.get_by_role('button', name='Replay').click()
    pg.wait_for_timeout(700)
    check(fr.locator('input[type=range]').input_value() != '1' or note.inner_text() != 'Frame 7 of 7', 'replay restarts and plays')

    box = pg.locator('details.more-box').first
    box.locator('summary').focus(); pg.keyboard.press('Enter')
    check(box.evaluate('d => d.open'), 'research prompt opens from the keyboard')
    box.get_by_role('button', name='Copy').click()
    clip = pg.evaluate('navigator.clipboard.readText()')
    check(len(clip) > 100 and clip.strip() == box.locator('pre').inner_text().strip(), 'copy puts the prompt on the clipboard')
    check(box.get_by_text('Copied').count() > 0, 'copy confirms')

    sp = pg.locator('figure.demo-spring')
    sp.scroll_into_view_if_needed(); pg.wait_for_timeout(800)
    sliders = sp.locator('input[type=range]')
    check(sliders.count() == 2, 'spring demo lazy-loads with two sliders')
    check('ζ ≈ 1.00' in sp.locator('.demo-out').inner_text(), 'FitLens swipe-back preset is critically damped')
    sp.locator('select').select_option(label='Apple Fitness pager')
    check('speed 0' in sp.locator('.demo-out').inner_text(), 'pager preset ignores release speed')
    sliders.nth(1).fill('10')
    check(sp.locator('select').input_value() == '2' and 'overshoots' in sp.locator('.demo-out').inner_text(), 'moving a slider switches to Custom')

    th = pg.locator('figure.demo-thread')
    th.scroll_into_view_if_needed(); pg.wait_for_timeout(800)
    check(th.get_by_role('button', name='Play').count() == 1, 'thread demo lazy-loads')
    check(pg.locator('details.more-box').count() == 4 and pg.locator('details.more-box .copy').count() == 1, 'four expandable sections; only the prompts have a copy button')

    rd = pg.locator('figure.rounds')
    rd.scroll_into_view_if_needed()
    check(rd.locator('.rd-row').count() == 2 and 'median 82' in rd.inner_text() and 'median 123' in rd.inner_text(), 'first run shows 82 vs 123')
    rd.get_by_role('button', name='Clean retest').click()
    check(rd.locator('.rd-row').count() == 3 and rd.get_by_role('button', name='Clean retest').get_attribute('aria-pressed') == 'true', 'retest shows three builds')

    check(pg.locator('.hero-phone img').count() == 2 and all(pg.locator('.hero-phone img').nth(k).evaluate('i => i.complete && i.naturalWidth > 0') for k in range(2)), 'hero shows both real screens')
    check(pg.evaluate('[...document.querySelectorAll(".chips a, .hero-cta")].every(a => document.getElementById(a.getAttribute("href").slice(1)))'), 'every hero link lands on a section')
    card = pg.request.get(base + path + '/og.png')
    check(card.ok and card.headers['content-type'] == 'image/png', 'generated share card renders')
    check(pg.locator('link[rel=icon][type="image/svg+xml"]').count() == 1, 'site favicon is linked')
    check(pg.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'no horizontal overflow at 390px')
    check(not errors, f'no page errors {errors}')

    # Ring lab needs motion on: with reduced motion the rings jump and draw 0 frames.
    pg2 = b.new_page(viewport={'width': 1280, 'height': 900})
    pg2.goto(base + path, wait_until='networkidle')
    rm = pg2.locator('figure.demo-rings')
    rm.scroll_into_view_if_needed(); pg2.wait_for_timeout(1600)
    count = lambda: int(rm.locator('.rm-count b').inner_text())
    def revisit():
        rm.get_by_role('button', name='Profile').click()
        rm.get_by_role('button', name='Home').click()
        pg2.wait_for_timeout(1300)
        return count()
    check(revisit() > 30, 'replay mode redraws every ring on remount')
    rm.get_by_label('Start from the last value shown (after)').check()
    revisit()  # the first visit in remember mode still finishes from where replay left off
    check(revisit() == 0, 'remember mode: an unchanged ring runs no frames')
    rm.get_by_role('button', name='+ 250 ml water').click(); pg2.wait_for_timeout(1300)
    check(0 < count() < 100, f'remember mode: only the changed ring animates ({count()} frames)')
    b.close()

sys.exit(1 if fails else 0)
