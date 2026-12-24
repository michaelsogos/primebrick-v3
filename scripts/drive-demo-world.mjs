// drive-demo-world — mints one persistent demo actor + realistic fixture world
// for HUMAN visual review. Prints credentials; actor intentionally NOT destroyed
// (cleanup is a separate deliberate step — dev world only).
import { mintEphemeralAdminActor, loginActor, grantFieldsecurity } from './test-auth-actor.mjs';
import { spawnSync } from 'node:child_process';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-qAt'], { input: sql, encoding: 'utf8', timeout: 15000 });
  return (r.stdout ?? '').trim();
}
async function rpc(token, action, body) {
  const res = await fetch(`${BE_BASE}/svc/avalon/api/v1/actions/${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}
async function uploadFixture(token, bytesLen, filename, mime, prefix = '') {
  const bytes = Buffer.alloc(bytesLen, 65);
  const init = await rpc(token, 'files_upload_init', { prefix, name: filename, mime, size_bytes: bytesLen });
  if (init.status !== 200) throw new Error(`upload init ${filename}: ${init.status} ${init.text.slice(0, 200)}`);
  const up = await fetch(`${BE_BASE}${init.json.upload_url}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
    body: bytes,
    signal: AbortSignal.timeout(20_000),
  });
  if (up.status >= 300) throw new Error(`byte leg ${filename}: ${up.status}`);
}

const owner = await mintEphemeralAdminActor('demo');
await grantFieldsecurity(owner.username, ['access.avalon.*']);
const token = await loginActor({ username: owner.username, password: owner.password });

await uploadFixture(token, 238000, 'Contratto-cliente-alfa.pdf', 'application/pdf');
await uploadFixture(token, 45200, 'logo-primebrick.png', 'image/png');
await uploadFixture(token, 1200, 'note.txt', 'text/plain');
await uploadFixture(token, 890000, 'fattura-2026-001.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
await rpc(token, 'files_create_folder', { prefix: '', name: 'Documenti' });
await rpc(token, 'files_create_folder', { prefix: 'Documenti/', name: 'Contratti' });
await rpc(token, 'files_create_folder', { prefix: 'Documenti/', name: 'Fatture' });
await uploadFixture(token, 156000, 'contratto-quadro.pdf', 'application/pdf', 'Documenti/Contratti/');
await uploadFixture(token, 98000, 'fattura-acme-dicembre.pdf', 'application/pdf', 'Documenti/Fatture/');
await uploadFixture(token, 67000, 'report-annuale.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Documenti/');
// Foto vacanze — deliberately EMPTY: the A1 zero-state demo surface
await rpc(token, 'files_create_folder', { prefix: '', name: 'Foto vacanze' });
await rpc(token, 'files_create_folder', { prefix: '', name: 'Archivio' });
await rpc(token, 'files_create_folder', { prefix: 'Archivio/', name: '2024' });
await rpc(token, 'files_create_folder', { prefix: 'Archivio/2024/', name: 'Gennaio' });
await uploadFixture(token, 34000, 'estratto-conto-gennaio.pdf', 'application/pdf', 'Archivio/2024/Gennaio/');

console.log(JSON.stringify({ username: owner.username, password: owner.password }));
