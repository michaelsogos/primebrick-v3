#!/usr/bin/env python3
"""oo-query — helper riusabile per interrogare OpenObserve senza inferno di quoting.
Uso: python oo-query.py "<sql>" [minuti]
"""
import json, sys, urllib.request, base64, time

sql = sys.argv[1]
minutes = int(sys.argv[2]) if len(sys.argv) > 2 else 20
now = int(time.time() * 1e6)
start = now - minutes * 60 * 1_000_000
body = json.dumps({'query': {'sql': sql, 'start_time': start, 'end_time': now}}).encode()
req = urllib.request.Request(
    'http://100.119.124.7:30580/api/default/_search?type=traces',
    data=body,
    headers={'content-type': 'application/json',
             'Authorization': 'Basic ' + base64.b64encode(b'root@primebrick.local:Observability-banco-2026').decode()},
)
try:
    hits = json.load(urllib.request.urlopen(req, timeout=15)).get('hits', [])
except urllib.error.HTTPError as e:
    print('HTTP', e.code, e.read().decode()[:200])
    sys.exit(1)
print(f'{len(hits)} righe')
for h in hits[:12]:
    print(json.dumps(h, default=str)[:240])
