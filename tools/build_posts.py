"""Write a plain HTML page and a link-preview image for every post. Needs playwright. Run after adding or editing a post.

    python3 tools/build_posts.py

post.html does the rendering, so a built page looks the same as the preview. Without this, search engines and
link previews that skip JavaScript only see an empty template.
"""
import functools, html, http.server, json, re, threading
from datetime import datetime
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent.parent
SITE = 'https://djiang.xyz'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

# Title card for link previews.
CARD = '''title => {
  document.body.innerHTML = '<div style="height:420px;padding:48px 56px;display:flex;flex-direction:column;justify-content:space-between">'
    + '<h1 style="font-size:54px;line-height:1.1;margin:0"></h1>'
    + '<div style="display:flex;align-items:center;gap:16px;font-size:24px"><img src="/favicon.svg" width="56" height="56" alt=""><span><b>David Jiang</b><br>djiang.xyz</span></div></div>';
  document.querySelector('h1').textContent = title;
}'''

def describe(text, limit=160):
    """The first whole sentences that fit; if even one doesn't, cut at a word."""
    out = ''
    for s in re.split(r'(?<=[.!?])\s+', ' '.join(text.split())):
        if len(out) + len(s) + 1 > limit: break
        out = f'{out} {s}'.strip()
    return out or text[:limit].rsplit(' ', 1)[0] + '…'

def head(slug, title, desc, date):
    e = functools.partial(html.escape, quote=True)
    url, img = f'{SITE}/posts/{slug}.html', f'{SITE}/img/og/{slug}.png'
    ld = {'@context': 'https://schema.org', '@type': 'BlogPosting', 'headline': title, 'description': desc, 'url': url, 'image': img,
          'author': {'@type': 'Person', 'name': 'David Jiang', 'url': SITE}}
    if date: ld['datePublished'] = datetime.strptime(date, '%B %d, %Y').date().isoformat()
    return f'''<base href="/">
<title>{e(title)} | David Jiang</title>
<link rel="canonical" href="{url}">
<meta name="description" content="{e(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{img}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld).replace('<', chr(92) + 'u003c')}</script>
'''

def page(template, slug, title, desc, date, body):
    start, end = template.index('<title>'), template.index('<link rel="icon"')
    out = template[:start] + head(slug, title, desc, date) + template[end:]
    out = re.sub(r'<script src="https://cdn[^\n]*\n', '', out)          # already rendered
    if 'class="katex"' not in body: out = re.sub(r'<link[^\n]*katex[^\n]*\n', '', out)
    out = out.replace('<article class="prose" id="article"></article>', f'<article class="prose" id="article">{body}</article>')
    cut = out.index('<script src="data.js">')
    return out[:cut] + f'''<script src="site.js"></script>
<script>mountSubscribe(document.getElementById('subscribe'), 'post:{slug}');</script>
</body>
</html>
'''

def main():
    template = (ROOT / 'post.html').read_text()
    (ROOT / 'img/og').mkdir(exist_ok=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    slugs = sorted(p.stem for p in (ROOT / 'posts').glob('*.md'))
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for slug in slugs:
                tab = browser.new_page(viewport={'width': 800, 'height': 420}, device_scale_factor=1.5)
                tab.route('**/analytics.js', lambda r: r.abort())
                tab.goto(f'http://127.0.0.1:{srv.server_port}/post.html?slug={slug}', wait_until='networkidle')
                tab.wait_for_selector('#article h1')
                title = tab.inner_text('#article h1')
                body = tab.inner_html('#article')
                assert title != 'Post not found' and '$$' not in tab.inner_text('#article'), f'{slug} did not render'
                first = tab.evaluate("[...document.querySelectorAll('#article > p:not(.soft)')].find(p => !p.querySelector('img')).innerText")
                md = (ROOT / f'posts/{slug}.md').read_text()
                date = (re.search(r'^\*\*Date:\*\*\s*(.+)$', md, re.M) or [None, ''])[1].strip()
                (ROOT / f'posts/{slug}.html').write_text(page(template, slug, title, describe(first), date, body))
                tab.evaluate(CARD, title)
                tab.wait_for_function('document.images[0].complete')
                tab.screenshot(path=ROOT / f'img/og/{slug}.png')
                tab.close()
                print(f'posts/{slug}.html: {describe(first)}')
            browser.close()
    finally:
        srv.shutdown()
    # Keep the sitemap's posts in step.
    sitemap = ROOT / 'sitemap.xml'
    rest = re.sub(r'  <url><loc>[^<]*/post(?:s/|\.html)[^\n]*\n', '', sitemap.read_text())
    sitemap.write_text(rest.replace('</urlset>', ''.join(f'  <url><loc>{SITE}/posts/{s}.html</loc></url>\n' for s in slugs) + '</urlset>'))

if __name__ == '__main__':
    main()
