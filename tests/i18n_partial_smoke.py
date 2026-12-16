"""Check English-only and mixed event fallback against the local fixture."""
import sys
import re
import urllib.request
import xml.etree.ElementTree as ET

mode = sys.argv[1]
assert mode in ('en-only', 'mixed')
site = 'http://127.0.0.1:13001'


def get(path):
    with urllib.request.urlopen(urllib.request.Request(site + path, headers={'User-Agent': 'Googlebot'}), timeout=30) as response:
        return response.read().decode()


hu = get('/hu/esemenyek/1')
en = get('/en/events/1')
urls = [node.text for node in ET.fromstring(get('/sitemap.xml')).findall('{*}url/{*}loc')]
if mode == 'en-only':
    assert 'Test event' in hu and 'Az esemény egyes adatai jelenleg csak angolul érhetők el.' in hu
    assert '<meta name="robots" content="noindex' in hu
    assert 'https://example.com/hu/esemenyek/1' not in urls
    assert 'https://example.com/en/events/1' in urls
else:
    assert 'Test event' in en and 'Magyar leírás' in en
    assert 'Some event information is currently available in Hungarian only.' in en
    assert '<meta name="robots" content="noindex' in en
    assert 'https://example.com/hu/esemenyek/1' in urls
    assert 'https://example.com/en/events/1' not in urls
assert not re.search(r'<link[^>]+hreflang=', hu, re.I)
assert not re.search(r'<link[^>]+hreflang=', en, re.I)
print(f'{mode}: per-field fallback and SEO OK')
