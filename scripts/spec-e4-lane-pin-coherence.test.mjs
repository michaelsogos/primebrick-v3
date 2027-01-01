// SPEC E4 — coerenza lane nel cammino browser NON pinnato.
// Verita' end-user: il browser dell'utente su localhost:5173 NON manda mai
// x-pb-instance-pin — eppure deve ricevere SEMPRE la meta e le righe della
// lane, mai la forma stantia UAT. Il pin deve essere iniettato dal dev server
// di lane stesso (vite), non dal browser e non da costruzioni di misura.
//
// RED atteso prima della riparazione: la meta servita non ha security type
// badge (stantia o assente) almeno una volta su N richieste consecutive.

const base = 'http://localhost:5173';
let failures = 0;
function check(name, cond, detail) {
  if (cond) console.log(`  PASS ${name}`);
  else { console.log(`  FAIL ${name} — ${detail}`); failures++; }
}

// login reale attraverso il cammino dell'utente (vite → gateway)
const login = await fetch(base + '/api/v1/auth/login', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: 'admin', password: 'admin' }),
});
if (!login.ok) { console.error('login fallita:', login.status); process.exit(1); }
const cookies = typeof login.headers.getSetCookie === 'function' ? login.headers.getSetCookie() : [];
const access = cookies.filter(c => c.startsWith('access_token=')).map(c => c.slice('access_token='.length).split(';')[0]).filter(v => v.length > 0)[0];
if (!access) { console.error('no access_token'); process.exit(1); }
const cookie = `access_token=${access}`;

console.log('SPEC E4 — coerenza lane senza pin nel cammino browser');
console.log('S1: 6 richieste meta consecutive NON pinnate — tutte devono servire la forma lane');
let allBadge = true;
for (let i = 1; i <= 6; i++) {
  const r = await fetch(base + '/svc/avalon/api/v1/entities/file/meta', { headers: { cookie } });
  if (!r.ok) { console.log(`  tentativo ${i}: HTTP ${r.status}`); allBadge = false; continue; }
  const d = await r.json();
  const cols = d.columns ?? d.meta?.columns ?? [];
  const sec = cols.find(c => c.key === 'security');
  const ok = sec?.type === 'badge' && sec?.order === 0 && sec?.header_label_hidden === true && sec?.hideable === false;
  if (!ok) allBadge = false;
  console.log(`  tentativo ${i}: type=${sec?.type ?? 'ASSENTE'} hlh=${sec?.header_label_hidden ?? '-'} hideable=${sec?.hideable ?? '-'} ${ok ? '(lane)' : '(STANTIO)'}`);
}
check('S1 meta sempre forma lane (badge+hlh+hideable:false) senza pin', allBadge, 'almeno una risposta stantia/mista');

console.log('S2: righe files_list coerenti — il mirror security arriva sempre');
const listRes = await fetch(base + '/svc/avalon/api/v1/actions/files_list', {
  method: 'POST', headers: { cookie, 'content-type': 'application/json' },
  body: JSON.stringify({ prefix: '' }),
});
if (!listRes.ok) {
  check('S2 files_list risponde', false, `HTTP ${listRes.status}`);
} else {
  const d = await listRes.json();
  const rows = d.rows ?? d.data ?? [];
  const fileRows = rows.filter(r => r.kind !== 'folder' && r.kind !== 'dir');
  const withSecurity = fileRows.filter(r => typeof r.security === 'string' && r.security.length > 0);
  check('S2 ogni riga file porta security mirror', fileRows.length > 0 && withSecurity.length === fileRows.length,
    `${withSecurity.length}/${fileRows.length} righe con security`);
}

console.log(failures === 0 ? 'E4 GREEN — cammino browser coerente per costruzione' : `E4 RED — ${failures} verita` + ' end-user violate');
process.exit(failures === 0 ? 0 : 1);
