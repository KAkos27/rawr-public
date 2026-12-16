"""HTTP checks against a local Next server and voting_smoke.py --serve fixture."""
import json
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

SITE = 'http://127.0.0.1:13001'
ORIGIN = 'https://example.com'
production = '--production' in sys.argv
translated = '--translated' in sys.argv


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


opener = urllib.request.build_opener(NoRedirect)


def get(path, extra_headers=None):
    try:
        response = opener.open(urllib.request.Request(SITE + path, headers={'User-Agent': 'Googlebot', **(extra_headers or {})}), timeout=30)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, response.read().decode()


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.lang = None
        self.links = []
        self.meta = {}
        self.text = ''
        self.hidden = False
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('script', 'style'):
            self.hidden = True
        if tag == 'html':
            self.lang = attrs.get('lang')
        if tag == 'link':
            self.links.append(attrs)
        if tag == 'meta':
            key = attrs.get('name') or attrs.get('property')
            if key:
                self.meta[key] = attrs.get('content', '')

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.hidden = False

    def handle_data(self, data):
        if not self.hidden:
            self.text += data


for source, target in {
    '/': '/hu', '/events': '/hu/esemenyek', '/events/1': '/hu/esemenyek/1',
    '/events/1/vote/5': '/hu/esemenyek/1/szavazas/5', '/gyik': '/hu/gyik',
    '/kapcsolat': '/hu/kapcsolat', '/jogi-informaciok': '/hu/jogi-informaciok',
}.items():
    status, headers, _ = get(source + '?ref=test')
    assert status == 308 and headers['Location'].endswith(target + '?ref=test'), (source, status, headers)
    status, headers, _ = get(source + '?ref=test', {
        'Host': 'rawr-market.example', 'X-Forwarded-Proto': 'https',
    })
    location = headers.get('Location', '')
    assert status == 308 and location == target + '?ref=test', (source, status, location)

for path, locale, text, counterpart in [
    ('/hu', 'hu', 'Közösség. Stílus. Események.', '/en'),
    ('/en', 'en', 'Community. Style. Events.', '/hu'),
    ('/hu/gyik', 'hu', 'Mi az a RawR Market?', '/en/faq'),
    ('/en/faq', 'en', 'What is RawR Market?', '/hu/gyik'),
    ('/hu/kapcsolat', 'hu', 'Írj nekünk', '/en/contact'),
    ('/en/contact', 'en', 'Write to us', '/hu/kapcsolat'),
    ('/hu/esemenyek', 'hu', 'Minden RawR Market esemény', '/en/events'),
    ('/en/events', 'en', 'Test event' if translated else 'Some event information is currently available in Hungarian only.', '/hu/esemenyek'),
]:
    status, headers, html = get(path)
    page = Page(html)
    assert status == 200 and page.lang == locale and text in html, (path, status, page.lang)
    assert 'MISSING_MESSAGE' not in html and 'INTERNAL_ERROR' not in html, path
    if production:
        assert any(link.get('rel') == 'canonical' and link.get('href') == ORIGIN + path for link in page.links), path
        assert any(link.get('hreflang') == ('en' if locale == 'hu' else 'hu') and link.get('href') == ORIGIN + counterpart for link in page.links), path
        assert 'noindex' not in page.meta.get('robots', ''), path
    else:
        assert 'noindex' in page.meta.get('robots', '') and 'noindex' in headers.get('X-Robots-Tag', ''), path

for path, locale in [('/hu/esemenyek/1', 'hu'), ('/en/events/1', 'en')]:
    status, _, html = get(path)
    page = Page(html)
    assert status == 200 and page.lang == locale and ('Test event' if locale == 'en' and translated else 'Teszt esemény') in html
    if production and translated:
        assert {link.get('hreflang') for link in page.links if link.get('hreflang')} == {'hu', 'en'}
    else:
        assert not any(link.get('hreflang') for link in page.links), path
    if locale == 'en':
        if translated:
            assert 'English description' in page.text and 'Some event information is currently available in Hungarian only.' not in page.text
            if production:
                assert 'noindex' not in page.meta.get('robots', '')
        else:
            assert 'noindex' in page.meta['robots'] and 'Some event information is currently available in Hungarian only.' in html
    if production:
        assert any(link.get('rel') == 'canonical' and link.get('href') == ORIGIN + path for link in page.links)
for path in ('/hu/esemenyek/1/szavazas/5', '/en/events/1/vote/5'):
    status, _, html = get(path)
    assert status == 200 and 'noindex' in Page(html).meta['robots'] and 'method="post"' in html
assert get('/en/events/1/vote/999')[0] == 404
assert 'No approved English legal documents' in get('/en/legal-information')[2]

status, _, sitemap = get('/sitemap.xml')
assert status == 200
urls = [node.text for node in ET.fromstring(sitemap).findall('{*}url/{*}loc')]
if production:
    assert ORIGIN + '/hu/esemenyek/1' in urls and (ORIGIN + '/en/events/1' in urls) == translated
    assert ORIGIN + '/hu' in urls and ORIGIN + '/en' in urls
    assert all('/vote/' not in url and '/szavazas/' not in url and 'legal' not in url for url in urls)
else:
    assert not urls

with open('messages/hu.json') as hu, open('messages/en.json') as en:
    hu, en = json.load(hu), json.load(en)
    assert hu.keys() == en.keys()
    for namespace in hu:
        assert hu[namespace].keys() == en[namespace].keys(), namespace
print('Localized routes, redirects, HTML, metadata, fallback, sitemap and message keys OK')
