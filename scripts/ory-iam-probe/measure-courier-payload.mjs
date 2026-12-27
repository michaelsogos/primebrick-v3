// M2 — courier HTTP payload capture. Kratos (v26, delivery_strategy http) POSTs
// every security email to our capture endpoint; we trigger a USER-INITIATED
// recovery flow (case (b) of the census — the pipe where the courier is the
// ONLY extraction channel) and record exactly what arrives. This is the byte
// shape herald will consume.
import http from 'node:http';
const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 1400)}`);

const captured = [];
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => body += c);
  req.on('end', () => {
    captured.push({ headers: req.headers, body: body ? JSON.parse(body) : null });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end('{}');
  });
});
await new Promise((res) => server.listen(4499, '0.0.0.0', res));
console.log('capture server on :4499');

// user-initiated recovery: identity exists, user clicks "forgot password"
const email = `courier-${Date.now()}@example.com`, password = 'Probe-Password-123!';
await fetch(`${ADMIN}/identities`, { method: 'POST', headers: pj, body: JSON.stringify({ schema_id: 'default', traits: { email }, credentials: { password: { config: { password } } } }) });

// the self-service recovery flow — API variant, user-initiated
const rf = await (await fetch(`${PUB}/self-service/recovery/api`, { headers: j })).json();
const csrf = rf?.ui?.nodes?.find(n => n.attributes?.name === 'csrf_token')?.attributes?.value;
const sub = await fetch(`${PUB}/self-service/recovery?flow=${rf.id}`, {
  method: 'POST', headers: pj,
  body: JSON.stringify({ method: 'code', email, csrf_token: csrf }),
});
const subBody = await sub.json().catch(() => null);
out('1. recovery submitted (user-initiated, method=code)', { status: sub.status, state: subBody?.state, msg: subBody?.ui?.messages?.[0]?.text ?? null });

// courier is async — poll for the capture
let hit = null;
for (let i = 0; i < 30; i++) {
  if (captured.length) { hit = captured[0]; break; }
  await new Promise((r) => setTimeout(r, 500));
}
if (hit) {
  out('2. courier HTTP POST captured — headers', {
    'content-type': hit.headers['content-type'], 'x-probe-courier': hit.headers['x-probe-courier'] ?? null, 'user-agent': hit.headers['user-agent'],
  });
  out('3. courier payload — the exact byte shape herald consumes', hit.body);
} else {
  out('2. NO capture within 15s — ANOMALY', { hint: 'check kratos courier logs' });
}
server.close();
