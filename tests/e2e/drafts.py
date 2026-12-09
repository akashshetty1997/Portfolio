"""Drafts, hidden entries and their media stay unreachable; published ones render.

usage: build with CONTENT_ROOT=tests/fixtures/ok, then `next start`, then
       python3 -I tests/e2e/drafts.py BASE_URL
"""
import sys, urllib.error, urllib.request

base = sys.argv[1]
fails = []


def status(path):
    try:
        with urllib.request.urlopen(base + path) as r:
            return r.status, r.headers, r.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, e.headers, ''


def check(ok, msg):
    print(('PASS ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


for path in ['/blog/draft-post', '/media/posts/draft-post/cover.png', '/work/gamma', '/media/projects/gamma/logo.png',
             '/media/../content/posts/draft-post.mdoc', '/media/%2e%2e/posts/draft-post.mdoc', '/work/no-such-project']:
    check(status(path)[0] == 404, f'404 {path}')
for path in ['/blog/published-one', '/blog/published-two', '/media/posts/published-one/inline.png', '/work/alpha']:
    check(status(path)[0] == 200, f'200 {path}')

for path in ['/sitemap.xml', '/blog/feed.xml', '/llms.txt', '/blog', '/']:
    s, _, body = status(path)
    check('draft-post' not in body and 'Draft post' not in body and '/work/gamma' not in body, f'no draft or hidden entry in {path}')

s, h, _ = status('/media/projects/alpha/logo.png')
check("default-src 'none'" in (h.get('content-security-policy') or ''), 'media responses carry a locked-down CSP')
for path in ['/keystatic', '/api/keystatic/tree']:
    s, h, _ = status(path)
    check('noindex' in (h.get('x-robots-tag') or ''), f'noindex header on {path}')
s, h, _ = status('/')
check(h.get('x-content-type-options') == 'nosniff' and h.get('referrer-policy') == 'strict-origin-when-cross-origin', 'security headers on /')

print('FAILS:', fails or 'none')
sys.exit(1 if fails else 0)
