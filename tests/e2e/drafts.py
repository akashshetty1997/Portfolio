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


for path in ['/blog/draft-post', '/media/posts/draft-post/cover.png', '/projects/gamma', '/media/projects/gamma/logo.png',
             '/media/../content/posts/draft-post.mdoc', '/media/%2e%2e/posts/draft-post.mdoc', '/projects/no-such-project']:
    check(status(path)[0] == 404, f'404 {path}')
for path in ['/blog/published-one', '/blog/published-two', '/media/posts/published-one/inline.png', '/projects/alpha']:
    check(status(path)[0] == 200, f'200 {path}')

for path in ['/sitemap.xml', '/blog/feed.xml', '/llms.txt', '/blog', '/']:
    s, _, body = status(path)
    check('draft-post' not in body and 'Draft post' not in body and '/projects/gamma' not in body, f'no draft or hidden entry in {path}')

s, h, _ = status('/media/projects/alpha/logo.png')
check("default-src 'none'" in (h.get('content-security-policy') or ''), 'media responses carry a locked-down CSP')
for path in ['/keystatic', '/api/keystatic/tree']:
    s, h, _ = status(path)
    check('noindex' in (h.get('x-robots-tag') or ''), f'noindex header on {path}')

# Local storage has no auth: a production build without GitHub storage must not expose the admin.
req = urllib.request.Request(base + '/api/keystatic/tree', headers={'no-cors': '1'})
try:
    with urllib.request.urlopen(req) as r:
        api = r.status
except urllib.error.HTTPError as e:
    api = e.code
check(api == 404, f'admin API is closed on a local-storage production build (got {api})')
check(status('/keystatic')[0] == 404, 'admin page is closed on a local-storage production build')
s, h, _ = status('/keystatic')
check(h.get('x-frame-options') == 'DENY' and "frame-ancestors 'none'" in (h.get('content-security-policy') or ''), 'admin cannot be framed')

s, h, _ = status('/media/site/resume.pdf')
check(s == 200 and 'sandbox' not in (h.get('content-security-policy') or ''), 'résumé PDF is not sandboxed (the PDF viewer must run)')
s, h, _ = status('/media/projects/alpha/logo.png')
check('sandbox' in (h.get('content-security-policy') or ''), 'other media stay sandboxed')

s, _, beta = status('/projects/beta')
check(s == 200 and 'class="stage' not in beta, 'a project page without screens has no empty stage panel')
s, h, _ = status('/')
check(h.get('x-content-type-options') == 'nosniff' and h.get('referrer-policy') == 'strict-origin-when-cross-origin', 'security headers on /')

print('FAILS:', fails or 'none')
sys.exit(1 if fails else 0)
