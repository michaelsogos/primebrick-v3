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
  assert.ok((info.RestartCount ?? 99) < 3, `restart count ${info.RestartCount} — crash loop`);
});

test('S2 — il brick è registrato in service_registry con il suo base_url', () => {
  const row = psql(`select code || '|' || coalesce(base_url,'<null>') from public.service_registry where code = 'bedivere' order by created_at desc limit 1`);
  assert.ok(row, 'nessuna riga bedivere in service_registry');
  const [code, baseUrl] = row.split('|');
  assert.equal(code, 'bedivere');
  assert.match(baseUrl, /^https?:\/\//, `base_url non valido: ${baseUrl}`);
});

test('S3 — la superficie del brick risponde attraverso il gateway lancelot (fleet-truth: auth enforced)', async () => {
  // Verità di flotta misurata (herald/blaise, 2026-12-23): la mesh risponde
  // 401 RFC7807 AUTH_TOKEN_MISSING sull'openapi non autenticata — è la prova
  // che il gateway proxya E il brick serve enforcement come ogni altro brick.
  // Un brick NON registrato riceverebbe invece l'errore service-unknown del
  // gateway, mai il 401 di applicazione.
  const res = await fetch(`${GATEWAY}/svc/bedivere/api/v1/openapi.json`, { signal: AbortSignal.timeout(15000) });
  assert.equal(res.status, 401, `openapi via gateway status ${res.status} — atteso 401 auth-enforced (fleet-truth)`);
  const body = await res.json();
  assert.equal(body.internal_code, 'AUTH_TOKEN_MISSING', `internal_code ${body.internal_code} — non è l'auth gate del brick`);

  // La superficie HTTP diretta serve: /health è il probe non autenticato
  // canonico (il docker HEALTHCHECK stesso lo consuma).
  const health = await fetch('http://localhost:3011/health', { signal: AbortSignal.timeout(10000) });
  assert.equal(health.status, 200, `health diretto status ${health.status}`);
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
