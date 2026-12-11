"""Mobile performance under throttling: 4x CPU slowdown + Lighthouse's mobile network
(150 ms RTT, 1.6 Mbps down, 750 kbps up). Targets: LCP < 2.5 s, CLS < 0.05, no long task > 200 ms.

usage: python3 -I tests/e2e/perf.py BASE_URL [PATH] [RUNS]
Run against `next start` (a production build), not `next dev`. Reports the median of RUNS (default 3).
"""
import statistics, sys
from playwright.sync_api import sync_playwright

base = sys.argv[1]
path = sys.argv[2] if len(sys.argv) > 2 else '/'
runs = int(sys.argv[3]) if len(sys.argv) > 3 else 3

OBSERVE = """
window.__perf = { lcp: 0, cls: 0, longest: 0, tasks: [] };
new PerformanceObserver((l) => { for (const e of l.getEntries()) __perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) __perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
new PerformanceObserver((l) => { for (const e of l.getEntries()) { __perf.longest = Math.max(__perf.longest, e.duration); __perf.tasks.push(Math.round(e.duration)); } }).observe({ type: 'longtask', buffered: true });
"""

results = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for _ in range(runs):
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
        ctx.add_init_script(OBSERVE)
        pg = ctx.new_page()
        cdp = ctx.new_cdp_session(pg)
        cdp.send('Network.enable')
        cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
        cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 1.6 * 1024 * 1024 / 8, 'uploadThroughput': 750 * 1024 / 8})
        cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        pg.goto(base + path, wait_until='load', timeout=60000)
        pg.wait_for_timeout(5000)  # let late shifts and hydration tasks land
        r = pg.evaluate('__perf')
        print(f"run: LCP {r['lcp']:.0f} ms, CLS {r['cls']:.3f}, longest task {r['longest']:.0f} ms, tasks {r['tasks']}")
        results.append(r)
        ctx.close()
    b.close()

lcp = statistics.median(r['lcp'] for r in results)
cls = statistics.median(r['cls'] for r in results)
longest = statistics.median(r['longest'] for r in results)
fails = [m for m, ok in [(f'LCP {lcp:.0f} ms ≥ 2500', lcp < 2500), (f'CLS {cls:.3f} ≥ 0.05', cls < 0.05), (f'long task {longest:.0f} ms > 200', longest <= 200)] if not ok]
print(f'median: LCP {lcp:.0f} ms, CLS {cls:.3f}, longest task {longest:.0f} ms')
print('FAILS:', fails or 'none')
sys.exit(1 if fails else 0)
