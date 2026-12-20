"""Local HTTP checks for real server-rendered poster filtering; no database used.

Run against Next on 13001 with BACKEND_URL=http://127.0.0.1:19072.
"""
import datetime as dt
import json
import re
import sys
import threading
import urllib.request
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlencode, urlsplit
from zoneinfo import ZoneInfo

SITE = 'http://127.0.0.1:13001'
now = dt.datetime.now(dt.timezone.utc)
state = {'date_only': False}


def event(event_id, name, location, start, end, published=True):
    return {
        'id': event_id, 'name': name, 'location': location,
        'event_start': start.isoformat(), 'event_end': end.isoformat(),
        'poster_url': f'/web/image/rawr.event/{event_id}/poster',
        'description': None, 'promo_images': [], 'event_images': [],
        'competitors': [], 'is_voting_open': False, '_published': published,
    }


events = [
    event(1, 'Óbudai archív', 'Óbuda Bay', now - dt.timedelta(days=2), now - dt.timedelta(days=1)),
    event(2, 'Y2K Sunday', 'Budapest Park', now + dt.timedelta(days=7), now + dt.timedelta(days=7, hours=4)),
    event(3, 'Éjszakai Ruhák', 'Óbuda Bay', now + dt.timedelta(days=2), now + dt.timedelta(days=2, hours=4)),
    event(4, 'Mai market', 'Turbina', now - dt.timedelta(hours=1), now + dt.timedelta(hours=1)),
    event(5, 'Nem publikus esemény', 'Óbuda Bay', now + dt.timedelta(days=9), now + dt.timedelta(days=10), False),
]


class MockOdoo(BaseHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path != '/api/events':
            self.send_response(404)
            self.end_headers()
            return
        data = [{key: value for key, value in item.items() if key != '_published'} for item in events if item['_published']]
        if state['date_only']:
            today = now.astimezone(ZoneInfo('Europe/Budapest')).date()
            data.append({**event(6, 'Dátumos esemény', 'Budapest', today, today), '_published': True})
        payload = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, fmt, *args):
        pass


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.inputs = {}
        self.selected = {}
        self.form = None
        self.links = []
        self._select = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'form' and 'poster-filter' in attrs.get('class', '').split():
            self.form = attrs
        # Cache Components can stream card contents separately from their outer
        # article. Match the actual poster links, not serialized nesting order.
        if tag == 'a' and 'poster-card__poster' in attrs.get('class', '').split():
            match = re.search(r'/(?:events|esemenyek)/(\d+)', attrs.get('href', ''))
            if match:
                self.ids.append(int(match[1]))
        if tag == 'input' and attrs.get('name'):
            self.inputs[attrs['name']] = attrs.get('value', '')
        if tag == 'select':
            self._select = attrs.get('name')
        if tag == 'option' and 'selected' in attrs:
            self.selected[self._select] = attrs.get('value')
        if tag == 'link':
            self.links.append(attrs)

    def handle_endtag(self, tag):
        if tag == 'select':
            self._select = None


def get(params=None, locale='hu'):
    path = '/hu/esemenyek' if locale == 'hu' else '/en/events'
    url = SITE + path + ('?' + urlencode(params, doseq=True) if params else '')
    with urllib.request.urlopen(url, timeout=30) as response:
        assert response.status == 200
        html = response.read().decode()
    parsed = Page()
    parsed.feed(html)
    assert parsed.form and parsed.form.get('method', '').lower() == 'get'
    assert parsed.form['action'] == path
    assert 'MISSING_MESSAGE' not in html
    if '--production' in sys.argv:
        assert any(link.get('rel') == 'canonical' and link.get('href') == 'https://example.com' + path for link in parsed.links)
    return parsed, html


server = ThreadingHTTPServer(('127.0.0.1', 19072), MockOdoo)
if sys.argv[1:] == ['--serve']:
    server.serve_forever()
    raise SystemExit
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    assert get()[0].ids == [2, 3, 4, 1]
    assert get({'sort': 'oldest'})[0].ids == [1, 4, 3, 2]
    current, _ = get({'period': 'upcoming'})
    assert current.ids == [2, 3, 4], (current.ids, current.selected)
    assert get({'period': 'past'})[0].ids == [1]
    assert get({'q': 'OBUDA'})[0].ids == [3, 1]
    assert get({'q': 'ejszakai ruhak obuda'})[0].ids == [3]
    assert get({'q': '  Óbuda  ', 'period': 'past', 'sort': 'oldest'})[0].ids == [1]
    page, html = get({'q': 'none'} )
    assert page.ids == [] and 'Nincs a feltételeknek megfelelő esemény' in html
    page, _ = get({'q': 'Éjszakai', 'period': 'upcoming', 'sort': 'oldest'}, locale='en')
    assert page.ids == [3] and page.inputs['q'] == 'Éjszakai'
    assert page.selected == {'period': 'upcoming', 'sort': 'oldest'}
    assert get({'period': 'invalid', 'sort': 'invalid'})[0].ids == [2, 3, 4, 1]
    assert get({'q': ['Óbuda', 'unused']})[0].ids == [3, 1]
    page, html = get({'q': '"><script>alert(1)</script>'})
    assert page.ids == [] and '<script>alert(1)</script>' not in html
    state['date_only'] = True
    assert get({'q': 'Dátumos', 'period': 'upcoming'})[0].ids == [6]
    assert get({'q': 'Dátumos', 'period': 'past'})[0].ids == []
    print('Poster search, accents, periods, ongoing/date-only events, sorting, URL fields, locales and escaping OK')
finally:
    server.shutdown()
    server.server_close()
