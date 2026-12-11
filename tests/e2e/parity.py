"""Visual parity with the frozen prototype, plus layout and no-JS checks.

usage: python3 -I tests/e2e/parity.py BASE_URL PROTOTYPE_HTML OUT_DIR [--js]
Writes side-by-side PNGs (new | prototype) per viewport; exits 1 on a failed check.
"""
import sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

base, proto, out = sys.argv[1], Path(sys.argv[2]).resolve().as_uri(), Path(sys.argv[3])
js = '--js' in sys.argv
out.mkdir(parents=True, exist_ok=True)
VIEWS = {'desktop': (1440, 900), 'mobile': (390, 844)}
HEADINGS = ['Things I’ve built.', 'Open-source contributions.', 'Say hi']
fails = []

def shot(browser, url, size, path, motion='no-preference'):
    ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=2, java_script_enabled=js, reduced_motion=motion)
    pg = ctx.new_page(); errors = []
    pg.on('console', lambda m: m.type == 'error' and errors.append(m.text[:160]))
    pg.on('pageerror', lambda e: errors.append(str(e)[:160]))
    pg.goto(url, wait_until='networkidle')
    pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')")
    pg.wait_for_timeout(1200)
    pg.screenshot(path=path, full_page=True)
    over = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
    text = pg.evaluate('document.body.innerText')
    ctx.close()
    return errors, over, text

with sync_playwright() as p:
    b = p.chromium.launch()
    if js:  # motion on: viewport shots at each of Ember's stops, after it lands
        STOPS = ['.l-hero', '.l-work', '.l-oss', '.l-about', '.l-contact']
        for name, size in VIEWS.items():
            for url, tag in [(base, 'new'), (proto, 'proto')]:
                ctx = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=1)
                pg = ctx.new_page(); pg.goto(url, wait_until='networkidle'); pg.wait_for_timeout(2200)
                for i, sel in enumerate(STOPS):
                    pg.evaluate("""s => { const l = document.querySelector(s); scrollTo(0, scrollY + l.getBoundingClientRect().top - innerHeight * .55); }""", sel)
                    pg.wait_for_timeout(2600)
                    pg.screenshot(path=out / f'js-{name}-{i}-{tag}.png')
                ctx.close()
            for i in range(len(STOPS)):
                a, c = Image.open(out / f'js-{name}-{i}-new.png'), Image.open(out / f'js-{name}-{i}-proto.png')
                side = Image.new('RGB', (a.width + c.width + 20, a.height), 'white')
                side.paste(a, (0, 0)); side.paste(c, (a.width + 20, 0)); side.save(out / f'js-{name}-{i}-side.png')
        print('JS screenshots written to', out); b.close(); sys.exit(0)
    for name, size in VIEWS.items():
        new_png, old_png = out / f'{name}-new.png', out / f'{name}-proto.png'
        errors, over, text = shot(b, base, size, new_png)
        shot(b, proto, size, old_png)
        if errors: fails.append(f'{name}: console errors {errors[:3]}')
        if over > 0: fails.append(f'{name}: horizontal overflow {over}px')
        for h in HEADINGS:
            if h not in text: fails.append(f'{name}: missing heading {h!r}')
        a, c = Image.open(new_png), Image.open(old_png)
        side = Image.new('RGB', (a.width + c.width + 40, max(a.height, c.height)), 'white')
        side.paste(a, (0, 0)); side.paste(c, (a.width + 40, 0))
        side.save(out / f'{name}-side-by-side.png')
        print(f'{name}: overflow {over}px, errors {len(errors)}, heights new {a.height} / proto {c.height}')
    for w in (360, 390):
        _, over, _ = shot(b, base, (w, 800), out / f'narrow-{w}.png')
        if over > 0: fails.append(f'{w}px: horizontal overflow {over}px')
    _, _, text = shot(b, base, VIEWS['desktop'], out / 'reduced-motion.png', motion='reduce')
    if 'Open-source contributions.' not in text: fails.append('reduced motion: content missing')
    b.close()

print('FAIL\n' + '\n'.join(fails) if fails else 'PASS')
sys.exit(1 if fails else 0)
