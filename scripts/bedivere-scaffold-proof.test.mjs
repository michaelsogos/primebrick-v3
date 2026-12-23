/**
 * bedivere-scaffold-proof — la definizione eseguibile di "il brick security
 * bedivere è nato come cittadino della piattaforma" (task 11 del piano
 * arch-security-detection-alerting-breach-response, R-D11).
 *
 * END-USER TRUTH under test (mai meccanismo):
 *   S1 — il container del brick esiste, è running e non crash-loopa.
 *   S2 — il brick si è registrato nella service_registry della piattaforma:
 *        un operatore vede bedivere tra i servizi con il suo base_url.
 *   S3 — la superficie HTTP del brick risponde attraverso il gateway lancelot
 *        come ogni altro brick: /svc/bedivere/api/v1/openapi.json serve il
 *        documento OpenAPI del brick.
 *   S4 — le migration proprie del brick sono atterrate: lo schema bedivere
 *        esiste nel database e porta la tabella config_entries.
 *   S5 — il boot è pulito: nessun errore fatale nei log del container.
 *
 * NON-VACUITY: la corsa RED cattura l'assenza — zero righe bedivere nella
 * registry, nessun container, nessuno schema. Una prova che non può fallire
 * non prova niente.
 *
 * Run: node --test scripts/bedivere-scaffold-proof.test.mjs  (real stack required)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync } from 'node:child_process';

const GATEWAY = 'http://localhost:3001';

const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();

function dockerInspect(container) {
  try {
    return JSON.parse(execSync(`docker inspect ${container}`, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }))[0];
  } catch {
    return null;
  }
}

test('N0 non-vacuity witness — la corsa documenta lo stato bedivere nella registry', () => {
  const rows = psql(`select count(*) from public.service_registry where code = 'bedivere'`);
  // witness-only: il valore è stampato nel log del test — la corsa RED mostra 0, la GREEN 1.
  // Non assertiamo qui: la non-vacuity è documentata dal diff tra le due corse.
  console.log(`service_registry bedivere rows: ${rows}`);
});

test('S1 — il container primebrick-bedivere-dev esiste ed è running stabile', () => {
  const info = dockerInspect('primebrick-bedivere-dev');
  assert.ok(info, 'il container primebrick-bedivere-dev non esiste');
  assert.equal(info.State.Status, 'running', `container status ${info.State.Status}, atteso running`);
  assert.ok(info.State.RestartCount < 3, `restart count ${info.State.RestartCount} — crash loop`);
});

test('S2 — il brick è registrato in service_registry con il suo base_url', () => {
  const row = psql(`select code || '|' || coalesce(base_url,'<null>') from public.service_registry where code = 'bedivere' order by created_at desc limit 1`);
  assert.ok(row, 'nessuna riga bedivere in service_registry');
  const [code, baseUrl] = row.split('|');
  assert.equal(code, 'bedivere');
  assert.match(baseUrl, /^https?:\/\//, `base_url non valido: ${baseUrl}`);
});

test('S3 — la superficie openapi del brick risponde attraverso il gateway lancelot', async () => {
  const res = await fetch(`${GATEWAY}/svc/bedivere/api/v1/openapi.json`, { signal: AbortSignal.timeout(15000) });
  assert.equal(res.status, 200, `openapi via gateway status ${res.status}`);
  const doc = await res.json();
  assert.ok(doc?.info?.title, 'openapi senza info.title');
  assert.match(JSON.stringify(doc).toLowerCase(), /bedivere/, 'il documento openapi non menziona bedivere');
});

test('S4 — lo schema bedivere esiste con la tabella config_entries (migration atterrate)', () => {
  const row = psql(`select count(*) from information_schema.tables where table_schema = 'bedivere' and table_name = 'config_entries'`);
  assert.equal(row, '1', `config_entries in schema bedivere: count ${row}, attesa 1 — le migration del brick non sono atterrate`);
});

test('S5 — boot pulito: nessun errore fatale nei log del container', () => {
  const logs = execSync('docker logs primebrick-bedivere-dev --tail 200 2>&1', { encoding: 'utf8' });
  const fatal = logs.split('\n').filter((l) => /fatal|panic|unhandled|ENETUNREACH|EADDRINUSE/i.test(l) && !/recovered|graceful/i.test(l));
  assert.deepEqual(fatal, [], `errori fatali nel boot log:\n${fatal.join('\n').slice(0, 400)}`);
});
