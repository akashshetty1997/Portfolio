"""Zero published posts: no Writing section, no Blog nav link, /blog and the feed 404, no /blog in the sitemap.

usage: against a build of content with no published posts (today's real content):
       python3 -I tests/e2e/no-posts.py BASE_URL
"""
import sys, urllib.error, urllib.request

base = sys.argv[1]
fails = []


def get(path):
    try:
        with urllib.request.urlopen(base + path) as r:
            return r.status, r.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, ''


def check(ok, msg):
    print(('PASS ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


_, home = get('/')
check('href="/blog"' not in home and 'href="#writing"' not in home, 'no Blog link in the nav')
check('class="blog' not in home, 'no Writing section on the home page')
check('application/rss+xml' not in home, 'no feed link in the head')
check(get('/blog')[0] == 404, '/blog is 404')
check(get('/blog/feed.xml')[0] == 404, '/blog/feed.xml is 404')
check('/blog' not in get('/sitemap.xml')[1], 'sitemap has no /blog')

print('FAILS:', fails or 'none')
sys.exit(1 if fails else 0)
