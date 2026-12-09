"""Real YouTube playback for every project video, plus the blocked-host fallback.

Usage: python3 -I tests/e2e/video.py http://127.0.0.1:3101
Needs network access to YouTube. Exit code 1 on any failure.
"""
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1]
fails = []


def check(ok, msg):
    print(('PASS ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


def open_video(pg, i):
    pg.goto(BASE + '/', wait_until='networkidle')
    btn = pg.locator('[data-video]').nth(i)
    btn.scroll_into_view_if_needed()
    btn.click()
    return btn.get_attribute('data-video'), btn.get_attribute('data-caption')


with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1440, 'height': 900})
    n = pg.goto(BASE + '/', wait_until='networkidle') and pg.locator('[data-video]').count()
    check(n >= 2, f'{n} project videos on the home page')

    for i in range(n):
        url, cap = open_video(pg, i)
        pg.wait_for_selector('#vid iframe', timeout=5000)
        frame = pg.frame_locator('#vid iframe')
        # The embed shows a play overlay when autoplay is refused; click it like a visitor would.
        try:
            frame.locator('video').wait_for(state='attached', timeout=15000)
        except Exception:
            pass
        played = False
        for _ in range(20):
            t = frame.locator('video').evaluate_all('vs => vs.map(v => [v.paused, v.currentTime])') if frame.locator('video').count() else []
            if any((not paused) and ct > 0.5 for paused, ct in t):
                played = True
                break
            if frame.locator('.ytp-large-play-button').count():
                try:
                    frame.locator('.ytp-large-play-button').click(timeout=1000)
                except Exception:
                    pass
            pg.wait_for_timeout(1000)
        check(played, f'video {i + 1} ({cap or url}) plays inside the modal')
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(300)
        check(pg.locator('#vid iframe').count() == 0, f'video {i + 1} stops and unloads on close')

    # Blocked host: corporate network or ad blocker. The fallback link must still reach the video.
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    ctx.route('**/*youtube*/**', lambda r: r.abort())
    ctx.route('**/*ytimg*/**', lambda r: r.abort())
    pg2 = ctx.new_page()
    url, _ = open_video(pg2, 0)
    link = pg2.locator('#vid .vcap a')
    check(link.is_visible(), 'blocked host: "Watch on YouTube ↗" stays visible')
    check(link.get_attribute('href') == url and link.get_attribute('target') == '_blank', 'blocked host: link opens the video on YouTube')
    b.close()

print('FAILS:', fails or 'none')
sys.exit(1 if fails else 0)
