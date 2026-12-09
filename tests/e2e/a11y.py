"""axe-core scan: 0 serious or critical issues per page, desktop and mobile.

usage: python3 -I tests/e2e/a11y.py BASE_URL PATH [PATH ...]
axe-core is loaded from jsDelivr (needs network); only axe's code enters the page, nothing is sent out.
"""
import sys
from playwright.sync_api import sync_playwright

AXE = 'https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js'
base, paths = sys.argv[1], sys.argv[2:]
fails = []

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, size in {'desktop': (1440, 900), 'mobile': (390, 844)}.items():
        for path in paths:
            pg = b.new_page(viewport={'width': size[0], 'height': size[1]}, reduced_motion='reduce')
            pg.goto(base + path, wait_until='networkidle')
            pg.add_script_tag(url=AXE)
            res = pg.evaluate("axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })")
            bad = [v for v in res['violations'] if v['impact'] in ('serious', 'critical')]
            minor = [v['id'] for v in res['violations'] if v not in bad]
            print(('PASS ' if not bad else 'FAIL ') + f'{name} {path}: {len(bad)} serious/critical' + (f' (minor: {", ".join(minor)})' if minor else ''))
            for v in bad:
                print(f"    {v['impact']} {v['id']}: {v['help']}")
                for n in v['nodes'][:4]:
                    print('      ', n['target'], '|', n['failureSummary'].replace('\n', ' ')[:200])
                fails.append(f'{name} {path} {v["id"]}')
            pg.close()
    b.close()

print('FAILS:', fails or 'none')
sys.exit(1 if fails else 0)
