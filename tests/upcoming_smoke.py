"""Local HTTP checks; the Odoo stand-in contains no real events or database."""
import datetime as dt
import base64
import json
import os
import sys
import threading
import urllib.request
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit
from zoneinfo import ZoneInfo

site = 'http://127.0.0.1:13001'
state = {'mode': 'multiple', 'languages': []}


def item(event_id, start, name, published=True):
    return {
        'id': event_id, 'name': name, 'location': 'Budapest teszthelyszín',
        'event_start': start, 'event_end': start, 'description': None,
        'poster_url': f'/web/image/rawr.event/{event_id}/poster',
        'promo_images': ['/web/image/rawr.event.promo.image/31/image', '/web/image/rawr.event.promo.image/32/image'] if event_id == 3 else [],
        'event_images': ['/web/image/rawr.event.image/41/image', '/web/image/rawr.event.image/42/image'] if event_id == 3 else [],
        'competitors': [],
        'published': published,
    }


class MockOdoo(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urlsplit(self.path)
        if parsed.path == '/web/image/rawr.event/3/poster' and not os.environ.get('UPCOMING_BROKEN_IMAGE'):
            data = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=')
            self.send_response(200)
            self.send_header('Content-Type', 'image/png')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if parsed.path not in ('/api/events', '/api/events/3'):
            self.send_response(404)
            self.end_headers()
            return
        language = parse_qs(parsed.query).get('lang', ['hu'])[0]
        state['languages'].append(language)
        if state['mode'] == 'error':
            self.send_response(503)
            self.end_headers()
            return
        now = dt.datetime.now(dt.timezone.utc)
        if state['mode'] == 'date-only':
            today = now.astimezone(ZoneInfo('Europe/Budapest')).date()
            events = [item(7, (today + dt.timedelta(days=2)).isoformat(), 'Későbbi dátum'),
                      item(8, today.isoformat(), 'Mai dátum'),
                      item(9, (today - dt.timedelta(days=1)).isoformat(), 'Tegnapi dátum')]
        elif state['mode'] == 'empty':
            events = [item(1, (now - dt.timedelta(days=1)).isoformat(), 'Régi esemény')]
        else:
            events = [
                item(1, (now + dt.timedelta(days=4)).isoformat(), 'Későbbi esemény'),
                item(2, (now - dt.timedelta(hours=1)).isoformat(), 'Már elkezdődött'),
                item(4, (now + dt.timedelta(minutes=1)).isoformat(), 'Nem publikus esemény', False),
                item(3, (now + dt.timedelta(minutes=30)).isoformat(), 'Közeli esemény' if language == 'hu' else 'Nearest event'),
            ]
        result = []
        for event in events:
            if not event.pop('published'):
                continue  # Mirrors Odoo's published-only domain.
            event.update({'name_language': language, 'description_language': language,
                          'content_language': language, 'available_languages': ['hu', 'en']})
            result.append(event)
        if parsed.path == '/api/events/3':
            match = next((event for event in result if event['id'] == 3), None)
            if not match:
                self.send_response(404)
                self.end_headers()
                return
            result = match
        payload = json.dumps(result, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, fmt, *args):
        pass


class Visible(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hidden = False
        self.text = ''
        self.links = []
        self.times = []
        self.images = []
        self.cta_text = []
        self._cta = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('script', 'style'):
            self.hidden = True
        elif tag == 'a':
            self.links.append(attrs.get('href'))
            self._cta = 'upcoming-event__cta' in attrs.get('class', '').split()
            if self._cta:
                self.cta_text.append('')
        elif tag == 'time':
            self.times.append(attrs.get('datetime'))
        elif tag == 'img':
            self.images.append(attrs.get('src'))

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.hidden = False
        if tag == 'a':
            self._cta = False

    def handle_data(self, data):
        if not self.hidden:
            self.text += data
            if self._cta:
                self.cta_text[-1] += data


def page(path):
    with urllib.request.urlopen(urllib.request.Request(site + path, headers={'User-Agent': 'Googlebot'}), timeout=30) as response:
        assert response.status == 200
        html = response.read().decode()
    parsed = Visible()
    parsed.feed(html)
    return parsed


server = ThreadingHTTPServer(('127.0.0.1', 19071), MockOdoo)
if sys.argv[1:] == ['--serve']:
    server.serve_forever()
    raise SystemExit
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    hu = page('/hu')
    assert 'Közeli esemény' in hu.text and '/hu/esemenyek/3' in hu.links
    assert {'/media/promo/31', '/media/promo/32'} <= set(hu.images)
    assert '/media/gallery/41' not in hu.images
    assert any('ESEMÉNY RÉSZLETEI' in text for text in hu.cta_text)
    assert dt.datetime.fromisoformat(hu.times[0].replace('Z', '+00:00')).astimezone(ZoneInfo('Europe/Budapest')).strftime('%H:%M') in hu.text
    assert 'Későbbi esemény' not in hu.text and 'Már elkezdődött' not in hu.text and 'Nem publikus esemény' not in hu.text
    en = page('/en')
    assert 'Nearest event' in en.text and '/en/events/3' in en.links
    assert any('EVENT DETAILS' in text for text in en.cta_text)
    assert all('EXPLORE EVENTS' not in text for text in en.cta_text)
    assert 'hu' in state['languages'] and 'en' in state['languages']

    state['mode'] = 'date-only'
    hu = page('/hu')
    assert 'Mai dátum' in hu.text and '/hu/esemenyek/8' in hu.links
    assert len(hu.times) == 1 and len(hu.times[0]) == 10

    state['mode'] = 'empty'
    hu = page('/hu')
    assert 'Jelenleg nincs meghirdetett közelgő esemény' in hu.text and '/hu/esemenyek' in hu.links
    state['mode'] = 'error'
    en = page('/en')
    assert 'Events are temporarily unavailable' in en.text
    assert 'There are no upcoming events announced' not in en.text
    assert 'Community. Style. Events.' in en.text and '/en/events' in en.links
    print('Upcoming selection, published-only API contract, dates, languages, empty and error states OK')
finally:
    server.shutdown()
    server.server_close()
