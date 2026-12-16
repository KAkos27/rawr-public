"""Local-only voting flow checks with an in-memory Odoo stand-in; no email is sent."""

import json
import os
import re
import sys
import threading
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

SITE = 'http://127.0.0.1:13001'
state = {'open': True, 'extra_open': False, 'fail': False, 'votes': {}, 'requests': []}
event = {
    'id': 1, 'name': 'Teszt esemény', 'location': 'Budapest',
    # Voting stays open until the administrator closes it, even for an old event.
    'event_start': '2020-12-24T22:00:00', 'event_end': '2020-12-25T02:00:00',
    'description': None, 'poster_url': '/web/image/rawr.event/1/poster',
    'promo_images': [], 'event_images': [],
    'competitors': [
        {'id': 5, 'name': 'Teszt versenyző', 'images': []},
        {'id': 6, 'name': 'Másik versenyző', 'images': []},
    ],
}


class MockOdoo(BaseHTTPRequestHandler):
    def send_json(self, status, value):
        data = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path in ('/__test__/open', '/__test__/close'):
            state['open'] = path.endswith('/open')
            return self.send_json(200, {'open': state['open']})
        if state['fail']:
            return self.send_json(503, {'error': 'unavailable'})
        current = {**event, 'is_voting_open': state['open']}
        if os.environ.get('RAWR_FIXTURE_TRANSLATED') == '1':
            language = parse_qs(urlsplit(self.path).query).get('lang', ['hu'])[0]
            current.update({
                'available_languages': ['hu', 'en'],
                'content_language': language,
                'name': 'Test event' if language == 'en' else 'Teszt esemény',
                'description': '<p>English description</p>' if language == 'en' else '<p>Magyar leírás</p>',
            })
        elif os.environ.get('RAWR_FIXTURE_TRANSLATED') == 'en-only':
            current.update({
                'available_languages': ['en'], 'content_language': 'en',
                'name_language': 'en', 'description_language': 'en',
                'name': 'Test event', 'description': '<p>English description</p>',
            })
        elif os.environ.get('RAWR_FIXTURE_TRANSLATED') == 'mixed':
            language = parse_qs(urlsplit(self.path).query).get('lang', ['hu'])[0]
            current.update({
                'available_languages': ['hu'],
                'content_language': 'mixed' if language == 'en' else 'hu',
                'name_language': language, 'description_language': 'hu',
                'name': 'Test event' if language == 'en' else 'Teszt esemény',
                'description': '<p>Magyar leírás</p>',
            })
        if path == '/api/events':
            events = [current]
            if state['extra_open']:
                events.append({**current, 'id': 2, 'poster_url': '/web/image/rawr.event/2/poster'})
            return self.send_json(200, events)
        if path == '/api/events/1':
            return self.send_json(200, current)
        return self.send_json(404, {'error': 'missing'})

    def do_POST(self):
        path = urlsplit(self.path).path
        body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        state['requests'].append((path, body))
        if not state['open']:
            return self.send_json(404, {'error_code': 'VOTING_UNAVAILABLE'})
        email = body['email'].lower()
        if path == '/api/events/1/vote-code':
            if email in state['votes']:
                return self.send_json(409, {'error_code': 'CODE_ALREADY_REQUESTED'})
            state['votes'][email] = {'attempts': 0, 'voted': False}
            if email == 'uncertain@example.com':
                # Simulate the action succeeding but the upstream response failing.
                return self.send_json(500, {'error': 'upstream error'})
            return self.send_json(200, {'message': 'sent'})
        if path == '/api/events/1/vote':
            vote = state['votes'].get(email)
            if not vote:
                return self.send_json(400, {'error_code': 'INVALID_CODE'})
            if vote['voted']:
                return self.send_json(409, {'error_code': 'ALREADY_VOTED'})
            if vote['attempts'] >= 5:
                return self.send_json(409, {'error_code': 'TOO_MANY_ATTEMPTS'})
            if body['code'] != '001234':
                vote['attempts'] += 1
                return self.send_json(409 if vote['attempts'] >= 5 else 400, {
                    'error_code': 'TOO_MANY_ATTEMPTS' if vote['attempts'] >= 5 else 'INVALID_CODE',
                })
            if body['competitor_id'] not in (5, 6):
                return self.send_json(400, {'error_code': 'INVALID_COMPETITOR'})
            vote['voted'] = True
            vote['competitor_id'] = body['competitor_id']
            return self.send_json(200, {'message': 'recorded'})
        return self.send_json(404, {'error_code': 'VOTING_UNAVAILABLE'})

    def log_message(self, fmt, *args):
        pass


def get(path):
    try:
        response = urllib.request.urlopen(SITE + path, timeout=30)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, response.read()


def post(path, value, content_type='application/json'):
    data = json.dumps(value).encode()
    request = urllib.request.Request(SITE + path, data=data, headers={'Content-Type': content_type})
    try:
        response = urllib.request.urlopen(request, timeout=30)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, json.loads(response.read())


def run_checks():
    status, headers, body = get('/api/voting-banner')
    assert status == 200 and headers['Cache-Control'] == 'no-store' and json.loads(body)['eventId'] == 1
    hu_page = get('/hu')[2]
    en_page = get('/en')[2]
    assert b'class="voting-banner"' in hu_page and 'Nyitva az outfitverseny szavazása!'.encode() in hu_page
    assert b'class="voting-banner"' in en_page and b'Outfit contest voting is open!' in en_page
    state['extra_open'] = True
    assert json.loads(get('/api/voting-banner')[2])['eventId'] is None, 'ambiguous open votes must not be advertised'
    state['extra_open'] = False
    state['fail'] = True
    assert get('/api/voting-banner')[0] == 503
    assert get('/hu')[0] == 200 and b'class="voting-banner"' not in get('/hu')[2]
    state['fail'] = False
    status, _, page = get('/hu/esemenyek/1')
    assert status == 200 and b'/hu/esemenyek/1/szavazas/5' in page and b'/hu/esemenyek/1/szavazas/6' in page, 'open vote button missing'
    if '--production' in sys.argv:
        robots = re.search(rb'<meta name="robots" content="([^"]+)"', page)
        assert robots and b'noindex' not in robots.group(1), 'public event should remain indexable'
    status, _, page = get('/hu/esemenyek/1/szavazas/5')
    robots = re.search(rb'<meta name="robots" content="([^"]+)"', page)
    assert status == 200 and robots and b'noindex' in robots.group(1) and 'Teszt versenyző'.encode() in page
    assert b'127.0.0.1:19070' not in page
    assert b'method="post"' in page, 'form must not put email or code into a URL without JavaScript'
    assert b'/vote/' not in get('/sitemap.xml')[2], 'voting form must not appear in sitemap'
    assert get('/hu/esemenyek/1/szavazas/999')[0] == 404
    assert get('/hu/esemenyek/2/szavazas/5')[0] == 404

    state['open'] = False
    assert json.loads(get('/api/voting-banner')[2])['eventId'] is None
    assert b'class="voting-banner"' not in get('/hu')[2]
    assert b'/hu/esemenyek/1/szavazas/5' not in get('/hu/esemenyek/1')[2], 'closed vote button visible'
    assert 'Most nem lehet szavazni'.encode() in get('/hu/esemenyek/1/szavazas/5')[2]
    assert post('/api/events/1/vote-code', {'email': 'closed@example.com'})[2]['error_code'] == 'VOTING_UNAVAILABLE'
    state['open'] = True

    before = len(state['requests'])
    assert post('/api/events/1/vote-code', {'email': 'a@example.com'}, 'text/plain')[0] == 400
    assert post('/api/events/1/anything', {'email': 'a@example.com'})[0] == 404
    assert post('/api/events/1/vote-code', {'email': 'x' * 5000})[0] == 400
    assert len(state['requests']) == before, 'invalid input reached Odoo'

    status, _, body = post('/api/events/1/vote-code', {'email': 'uncertain@example.com'})
    assert status == 502 and body['error_code'] == 'OUTCOME_UNKNOWN'
    assert post('/api/events/1/vote-code', {'email': 'uncertain@example.com'})[2]['error_code'] == 'CODE_ALREADY_REQUESTED'
    status, headers, body = post('/api/events/1/vote-code', {'email': '  a@example.com  ', 'extra': 'ignored'})
    assert status == 200 and body == {'ok': True} and headers['Cache-Control'] == 'no-store'
    assert state['requests'][-1][1] == {'email': 'a@example.com'}
    assert post('/api/events/1/vote-code', {'email': 'a@example.com'})[2]['error_code'] == 'CODE_ALREADY_REQUESTED'
    wrong = {'email': 'a@example.com', 'code': '999999', 'competitor_id': 5}
    for _ in range(4):
        assert post('/api/events/1/vote', wrong)[2]['error_code'] == 'INVALID_CODE'
    assert post('/api/events/1/vote', wrong)[2]['error_code'] == 'TOO_MANY_ATTEMPTS'
    assert post('/api/events/1/vote', {**wrong, 'code': '001234'})[2]['error_code'] == 'TOO_MANY_ATTEMPTS'

    assert post('/api/events/1/vote-code', {'email': 'b@example.com'})[0] == 200
    valid = {'email': 'b@example.com', 'code': '001234', 'competitor_id': 5}
    assert post('/api/events/1/vote', {**valid, 'competitor_id': 7})[2]['error_code'] == 'INVALID_COMPETITOR'
    assert post('/api/events/1/vote', valid)[2] == {'ok': True}
    assert state['requests'][-1][1]['code'] == '001234', 'leading zeros lost'
    assert post('/api/events/1/vote', valid)[2]['error_code'] == 'ALREADY_VOTED'
    print('Voting routes, closed state, validation, duplicate handling and leading-zero code OK')


server = ThreadingHTTPServer(('127.0.0.1', 19070), MockOdoo)
if sys.argv[1:] == ['--serve']:
    server.serve_forever()
else:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        run_checks()
    finally:
        server.shutdown()
        server.server_close()
