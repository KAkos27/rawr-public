"""Local-only HTTP regression checks. See README for the required Next build/start.

Starts a fake Odoo server on 127.0.0.1:19069; never calls or changes a real database.
"""

import base64
import json
import sys
import threading
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

if len(sys.argv) != 2 or sys.argv[1] not in ('staging', 'production'):
    raise SystemExit('Usage: python3 tests/seo_smoke.py staging|production')

production = sys.argv[1] == 'production'
site = 'http://127.0.0.1:13000'
origin = 'https://example.com'  # Reserved example domain, never a deployment setting.
state = {'mode': 'published'}
png = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=')
event = {
    'id': 1,
    'name': 'Vintage </script><script>alert("x")</script> piac',
    'location': 'Budapest, teszt helyszín',
    'event_start': '2026-12-24T22:00:00',
    'event_end': '2026-12-25T02:00:00',
    'description': '<p>Valódi tesztleírás.</p>',
    'poster_url': '/web/image/rawr.event/1/poster',
    'promo_images': ['/web/image/rawr.event.promo.image/11/image'],
    'event_images': ['/web/image/rawr.event.image/12/image'],
    'competitors': [
        {'id': 5, 'name': 'Teszt versenyző', 'images': ['/web/image/event.competitor.image/13/image']},
    ],
}


class MockOdoo(BaseHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if state['mode'] == 'fail' or (state['mode'] == 'detailfail' and path == '/api/events/1'):
            self.send_response(503)
            self.end_headers()
            return
        if path == '/redirect-target':
            state['redirect_followed'] = True
            self.send_response(200)
            self.end_headers()
            return
        if path == '/web/image/rawr.event/1/poster' and state['mode'] == 'image_redirect':
            self.send_response(302)
            self.send_header('Location', 'http://127.0.0.1:19069/redirect-target')
            self.end_headers()
            return
        current = dict(event)
        if state['mode'] == 'edited':
            current['name'] = 'Frissített esemény'
        if state['mode'] == 'malformed':
            current['event_start'] = 'not-a-date'
        if path == '/api/events':
            return self.json_response([current] if state['mode'] in ('published', 'edited', 'detailfail', 'malformed') else [])
        if path == '/api/events/1' and state['mode'] in ('published', 'edited', 'malformed'):
            return self.json_response(current)
        image_paths = (
            '/web/image/rawr.event/1/poster',
            '/web/image/rawr.event.promo.image/11/image',
            '/web/image/rawr.event.image/12/image',
            '/web/image/event.competitor.image/13/image',
        )
        if path in image_paths and state['mode'] in ('published', 'edited'):
            state['image_query'] = urlsplit(self.path).query
            self.send_response(200)
            self.send_header('Content-Type', 'image/png')
            self.send_header('Content-Length', str(len(png)))
            self.end_headers()
            self.wfile.write(png)
            return
        self.send_response(404)
        self.end_headers()

    def json_response(self, value):
        payload = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, fmt, *args):
        pass


class Html(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.links = []
        self.anchors = []
        self.titles = []
        self.structured_data = []
        self._title = False
        self._json = False
        self._buffer = ''

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'meta':
            key = attrs.get('name') or attrs.get('property')
            if key:
                self.meta.setdefault(key, []).append(attrs.get('content', ''))
        if tag == 'link':
            self.links.append(attrs)
        if tag == 'a':
            self.anchors.append(attrs)
        if tag == 'title':
            self._title = True
        if tag == 'script' and attrs.get('type') == 'application/ld+json':
            self._json = True
            self._buffer = ''

    def handle_data(self, data):
        if self._title:
            self.titles.append(data)
        if self._json:
            self._buffer += data

    def handle_endtag(self, tag):
        if tag == 'title':
            self._title = False
        if tag == 'script' and self._json:
            self.structured_data.append(json.loads(self._buffer))
            self._json = False


def get(path, headers=None):
    request = urllib.request.Request(site + path, headers=headers or {})
    try:
        response = urllib.request.urlopen(request, timeout=30)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, response.read()


def page(path):
    status, headers, body = get(path, {'User-Agent': 'Googlebot'})
    text = body.decode()
    html = Html()
    html.feed(text)
    return status, headers, text, html


def sitemap_urls():
    status, _, body = get('/sitemap.xml')
    assert status == 200, status
    return [node.text for node in ET.fromstring(body).findall('{*}url/{*}loc')]


def run_checks():
    social_urls = {
        'https://www.instagram.com/rawr_market_/',
        'https://www.facebook.com/RawrMarket?locale=hu_HU',
    }
    static_urls = {origin + path for path in ('/hu', '/en', '/hu/gyik', '/en/faq', '/hu/kapcsolat', '/en/contact')}
    event_lists = {origin + '/hu/esemenyek', origin + '/en/events'}
    titles = []
    descriptions = []
    for path in ('/hu', '/hu/esemenyek', '/hu/esemenyek/1', '/hu/gyik', '/hu/kapcsolat'):
        status, headers, text, html = page(path)
        assert status == 200 and html.titles and html.meta.get('description'), path
        titles.append(''.join(html.titles))
        descriptions.append(html.meta['description'][0])
        head = text.split('</head>', 1)[0]
        assert '<title>' in head and 'name="description"' in head, path
        assert '127.0.0.1:19069' not in text, path
        hrefs = {link.get('href') for link in html.anchors}
        assert {'/hu', '/hu/esemenyek', '/hu/gyik', '/hu/kapcsolat', '/hu/jogi-informaciok'} | social_urls <= hrefs, (path, hrefs)
        assert 'mailto:rawrmarket24@gmail.com' in hrefs, path
        for link in html.anchors:
            if link.get('target') == '_blank':
                assert {'noopener', 'noreferrer'} <= set(link.get('rel', '').split()), link
        canonical = [link.get('href') for link in html.links if link.get('rel') == 'canonical']
        if production:
            assert all('noindex' not in value for value in html.meta.get('robots', [])), path
            assert 'noindex' not in headers.get('X-Robots-Tag', ''), path
            assert canonical == [origin + (path if path != '/' else '')], (path, canonical)
            assert 'rel="canonical"' in head and html.meta.get('og:title') and html.meta.get('twitter:title'), path
        else:
            assert any('noindex' in value for value in html.meta.get('robots', [])), path
            assert 'noindex' in headers.get('X-Robots-Tag', ''), path
            assert not canonical, (path, canonical)
        if path == '/hu/esemenyek/1':
            assert 'Valódi tesztleírás' in text and 'Budapest, teszt helyszín' in text
            assert '/media/poster/1' in text and '<script>alert("x")</script>' not in text
            assert '/hu/esemenyek/1/szavazas/5' not in text, 'older API without voting state must not show a vote button'
            assert all(path in text for path in ('/media/promo/11', '/media/gallery/12', '/media/competitor/13'))
            if production:
                assert html.structured_data[0]['@type'] == 'BreadcrumbList'
                assert html.structured_data[0]['itemListElement'][-1]['name'].startswith('Vintage </script>')
                assert origin + '/media/poster/1' in html.meta.get('og:image', [])
                assert not any(item.get('@type') == 'Event' for item in html.structured_data)
        if path == '/hu' and production:
            assert html.structured_data[0]['@graph'][0]['@type'] == 'WebSite'
            organization = html.structured_data[0]['@graph'][1]
            assert organization['@type'] == 'Organization' and set(organization['sameAs']) == social_urls
            assert organization['email'] == 'rawrmarket24@gmail.com'
        if path == '/hu/gyik':
            assert 'Mi az a RawR Market?' in text and 'Hol találom az eseményeket?' in text
        if path == '/hu/kapcsolat':
            assert 'Instagram' in text and 'Facebook' in text and 'rawrmarket24@gmail.com' in text
        print('OK', path)

    assert len(set(titles)) == len(titles), titles
    assert len(set(descriptions)) == len(descriptions), descriptions
    status, _, robots = get('/robots.txt')
    assert status == 200 and b'Allow: /' in robots
    assert (b'Sitemap: https://example.com/sitemap.xml' in robots) == production
    assert set(sitemap_urls()) == (static_urls | event_lists | {origin + '/hu/esemenyek/1'} if production else set())
    status, _, text, legal = page('/hu/jogi-informaciok')
    assert status == 200 and 'részletes jogi dokumentumok jelenleg nem állnak rendelkezésre' in text
    assert any('noindex' in value for value in legal.meta.get('robots', []))
    assert origin + '/hu/jogi-informaciok' not in sitemap_urls()
    for path in ('/hu/esemenyek/2', '/hu/esemenyek/0', '/hu/esemenyek/001', '/hu/esemenyek/not-an-id', '/hu/definitely-missing'):
        status, headers, _, html = page(path)
        assert status == 404, (path, status)
        assert 'noindex' in headers.get('X-Robots-Tag', '') or any('noindex' in x for x in html.meta.get('robots', []))

    status, headers, body = get('/media/poster/1')
    assert status == 200 and headers.get('Content-Type') == 'image/png' and body.startswith(b'\x89PNG')
    assert headers.get('Cache-Control') == 'no-store'
    assert state.get('image_query') == 'download=true'
    for path in ('/media/promo/11', '/media/gallery/12', '/media/competitor/13'):
        assert get(path)[0] == 200, path
    if not production:
        assert 'noindex' in headers.get('X-Robots-Tag', '')
        assert 'noindex' in get('/rawr-logo.png')[1].get('X-Robots-Tag', '')
    for path in ('/media/poster/2', '/media/invalid/1', '/media/poster/0', '/_next/image?url=http%3A%2F%2F127.0.0.1%3A19069%2Fweb%2Fimage%2Frawr.event%2F1%2Fposter&w=640&q=75'):
        assert get(path)[0] in (400, 404), path

    state['mode'] = 'image_redirect'
    assert get('/media/poster/1')[0] in (502, 503)
    assert not state.get('redirect_followed'), 'image proxy followed an upstream redirect'

    state['mode'] = 'edited'
    status, _, text, html = page('/hu/esemenyek/1')
    assert status == 200 and 'Frissített esemény' in text and any('Frissített esemény' in x for x in html.titles)
    assert 'Frissített esemény' in page('/hu/esemenyek')[2]
    state['mode'] = 'unpublished'
    assert get('/hu/esemenyek/1')[0] == 404 and origin + '/hu/esemenyek/1' not in sitemap_urls()
    assert get('/media/poster/1')[0] == 404
    if production:
        state['mode'] = 'detailfail'
        assert set(sitemap_urls()) == static_urls | event_lists and get('/hu/esemenyek/1')[0] == 503
    state['mode'] = 'malformed'
    assert get('/hu/esemenyek/1')[0] == 503 and get('/hu/esemenyek')[0] == 503
    assert set(sitemap_urls()) == (static_urls if production else set())
    state['mode'] = 'fail'
    assert get('/hu/esemenyek/1')[0] == 503 and get('/hu/esemenyek')[0] == 503
    assert set(sitemap_urls()) == (static_urls if production else set())
    assert get('/media/poster/1')[0] in (502, 503)
    print('OK robots, sitemap, 404, image restrictions, freshness and backend outage')


server = ThreadingHTTPServer(('127.0.0.1', 19069), MockOdoo)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
try:
    run_checks()
finally:
    server.shutdown()
    server.server_close()
