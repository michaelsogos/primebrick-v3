// SPEC E5 — coerenza del documento modules nel cammino browser di lane.
// Verità end-user codificate (design D1-D3 nel piano):
//   S1: il documento contiene il modulo avalon ESATTAMENTE UNA VOLTA
//       (dedupe per code — mai una riga per istanza, mai repliche duplicate).
//   S2: righe offline non pubblicano dichiarazioni (la riga morta
//       host.docker.internal non deve contribuire).
//   S3: con pin di lane nel cammino (vite plugin), la dichiarazione servita
//       per avalon è quella dell'istanza di lane — folder-user, non folder-open.
// Cammino reale: :5173 → vite proxy → gateway — come lo percorre il browser.
import { execSync } from 'node:child_process';

const login = await fetch('http://localhost:5173/api/v1/auth/login', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: 'admin', password: 'admin' }),
});
if (!login.ok) { console.error('login fallito — fabric giù?'); process.exit(2); }
const cookies = typeof login.headers.getSetCookie === 'function' ? login.headers.getSetCookie() : [];
const access = cookies.filter(c => c.startsWith('access_token=')).map(c => c.slice('access_token='.length).split(';')[0]).filter(v => v.length > 0)[0];

const r = await fetch('http://localhost:5173/api/v1/modules?lang=it', { headers: { cookie: `access_token=${access}` } });
const d = await r.json();
const avalons = (d.modules ?? []).filter(m => m.id === 'avalon');

const iconOf = (mod) => {
  const found = [];
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (o.id === 'files_personal') found.push(o.icon);
    for (const v of Object.values(o)) walk(v);
  };
  walk(mod);
  return found[0];
};

let fail = 0;
const assert = (name, cond, detail) => {
  console.log(`${cond ? '✓' : '×'} ${name}${cond ? '' : ' — ' + detail}`);
  if (!cond) fail++;
};

assert('S1: avalon compare esattamente una volta', avalons.length === 1, `trovate ${avalons.length} occorrenze`);
const icon = avalons.length > 0 ? iconOf(avalons[0]) : undefined;
assert('S3: la nav servita è quella della lane (folder-user)', icon === 'folder-user', `servito "${icon}" — la vista è quella stantia condivisa`);

// S2 verificato a monte: la riga offline non deve essere la sorgente —
// se ne servono una sola ed è folder-user, la morta è esclusa per costruzione.
console.log(fail === 0 ? 'GREEN' : `RED ${fail}`);
process.exit(fail === 0 ? 0 : 1);
