const PUB = 'http://localhost:4433', ADMIN = 'http://localhost:4434/admin';
const j = { Accept: 'application/json' }, pj = { 'Content-Type': 'application/json', Accept: 'application/json' };

// what does the aal2-requested flow creation itself return?
const f = await fetch(`${PUB}/self-service/login/api?aal=aal2`, { headers: j });
const fb = await f.json().catch(() => null);
console.log('### flow creation ?aal=aal2\nstatus', f.status, '\n', JSON.stringify(fb, null, 1).slice(0, 900));

// raw password submit against it
if (fb?.id) {
  const r = await fetch(`${PUB}/self-service/login?flow=${fb.id}`, { method: 'POST', headers: pj, body: JSON.stringify({ method: 'password', identifier: 'x@example.com', password: 'y' }) });
  const rb = await r.json().catch(() => null);
  console.log('\n### raw password submit\nstatus', r.status, '\n', JSON.stringify(rb, null, 1).slice(0, 1200));
}
