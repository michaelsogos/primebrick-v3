// blaise-p5-gdpr-registry-content.test.mjs — P5 spec: il registro GDPR
// contiene la verità federata della piattaforma, mai righe scritte a mano.
//
// RISULTATO END-USER misurato: un operatore richiede il registro SENZA
// fornire alcuna riga di inventario; il PDF prodotto porta il censimento
// reale dei trattamenti — le entità della flotta che detengono dati
// personali dichiarati (endpoints.fieldsecurity dei servizi registrati),
// la struttura art. 30 e i fatti del titolare. Il documento è la prova:
// testo estratto dal PDF vero depositato in avalon (pdftotext ermetico in
// container usa-e-getta — mai parsing inventato, mai il meccanismo).
//
// RED atteso prima dell'implementazione: il template scheletro rende lo
// stato vuoto "Nessuna attività di trattamento registrata" perché il
// chiamante non passa rows — la federazione non esiste.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';

const MARKER = `p5spec-${Date.now()}`;

function psql(sql) {
  const flat = sql.replace(/\s+/g, ' ').trim();
  return execSync(
    `docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${flat.replace(/"/g, '\\"')}"`,
    { encoding: 'utf8' },
  ).trim();
}

function fabricPublish(subject, payload) {
  const res = spawnSync(
    'docker',
    ['exec', '-i', 'primebrick-blaise-dev', 'bun', 'scripts/fabric-publish.mjs', subject, 'durable', JSON.stringify(payload)],
    { encoding: 'utf8', timeout: 60000 },
  );
  if (res.status !== 0) throw new Error(`fabric publish failed: ${(res.stderr || res.stdout).slice(0, 300)}`);
}

async function waitFor(desc, fn, timeoutMs = 90000, intervalMs = 1500) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > timeoutMs) throw new Error(`timeout waiting for ${desc}`);
    await new Promise((r) => setTimeout(r, intervalMs));
  }
}

/** Machine-download the object bytes inside the blaise container (the same
 *  bytepath the worker itself uses — mesh interno, mai gateway) via the
 *  repo harness script machine-download.mjs. */
function machineDownloadBytes(objectUuid) {
  const dl = spawnSync(
    'docker',
    ['exec', '-i', 'primebrick-blaise-dev', 'bun', 'scripts/machine-download.mjs', objectUuid],
    { encoding: 'utf8', timeout: 90000, maxBuffer: 32 * 1024 * 1024 },
  );
  if (dl.status !== 0) throw new Error(`machine download failed: ${(dl.stderr || dl.stdout || '').slice(0, 300)}`);
  const bytes = Buffer.from(dl.stdout.trim(), 'base64');
  if (bytes.length < 1000) throw new Error(`suspicious pdf size ${bytes.length}`);
  return bytes;
}

/** pdftotext in a throwaway poppler container — stdin PDF, stdout text.
 *  Hermetic: nothing persists, nothing installed anywhere. */
function pdfToText(pdfBytes) {
  const xt = spawnSync(
    'docker',
    ['run', '--rm', '-i', 'alpine:3.20', 'sh', '-c', 'apk add --no-cache poppler-utils >/dev/null 2>&1; pdftotext -layout - -'],
    { input: pdfBytes, encoding: 'utf8', timeout: 120000, maxBuffer: 16 * 1024 * 1024 },
  );
  if (xt.status !== 0 && !xt.stdout) throw new Error(`pdftotext failed: ${(xt.stderr || '').slice(0, 300)}`);
  return xt.stdout || '';
}

let requestUuid = null;
let logRow = null;
let pdfText = null;

before(async () => {
  // L'operatore richiede il registro: nessuna riga inventario nel payload —
  // la federazione deve produrle. requester assente → staging brick: la prova
  // è il contenuto del documento, non la consegna (già provata in T7).
  fabricPublish('blaise.generate.document', {
    template_code: 'gdpr-registry',
    payload: { tenant_name: 'Spec Tenant P5', generated_by: MARKER },
  });
  logRow = await waitFor('generation done', () => {
    const row = psql(
      `SELECT gl.status || '|' || coalesce(gl.output_object_uuid::text,'') || '|' || gl.request_uuid
       FROM blaise.generation_logs gl
       JOIN blaise.generation_requests gr ON gr.uuid = gl.request_uuid
       WHERE gr.payload::text LIKE '%${MARKER}%'
       ORDER BY gl.created_at DESC LIMIT 1`,
    );
    if (!row) return null;
    const [status, objectUuid, reqUuid] = row.split('|');
    requestUuid = reqUuid;
    if (status === 'done') return { status, object_uuid: objectUuid };
    if (status === 'failed') {
      const err = psql(`SELECT coalesce(error,'') FROM blaise.generation_logs WHERE request_uuid = '${reqUuid}' ORDER BY created_at DESC LIMIT 1`);
      throw new Error(`generation failed: ${err.slice(0, 200)}`);
    }
    return null;
  });
  const pdfBytes = machineDownloadBytes(logRow.object_uuid);
  pdfText = pdfToText(pdfBytes);
});

after(() => {
  if (requestUuid) {
    try {
      psql(`DELETE FROM blaise.generation_logs WHERE request_uuid = '${requestUuid}'`);
      psql(`DELETE FROM blaise.generation_requests WHERE uuid = '${requestUuid}'`);
    } catch { /* cleanup best-effort */ }
  }
});

test('P5-A1 — il documento NON rende lo stato vuoto: la federazione ha prodotto l inventario', () => {
  assert.ok(pdfText.length > 200, 'testo pdf estratto');
  assert.ok(
    !pdfText.includes('Nessuna attività di trattamento registrata'),
    'lo stato vuoto dello scheletro non deve apparire — la federazione produce le righe',
  );
});

test('P5-A2 — l inventario porta i trattamenti reali dichiarati nella flotta (crm: customer, indirizzi, contatti)', () => {
  // Verità live letta nel test stesso dal service_registry — mai hardcoded:
  // la spec verifica che il documento rifletta ciò che la piattaforma dichiara ORA.
  const raw = psql(
    `SELECT string_agg(distinct entry->>'entity', ',' ORDER BY entry->>'entity')
     FROM public.service_registry sr,
     LATERAL jsonb_array_elements(sr.endpoints::jsonb -> 'fieldsecurity' -> 'entities') entry
     WHERE sr.is_enabled AND sr.code = 'crm'`,
  );
  assert.ok(raw.length > 0, 'crm dichiara entità secured nel registry — substrato censito presente');
  for (const entity of raw.split(',')) {
    assert.ok(
      pdfText.toLowerCase().includes(entity.toLowerCase()),
      `il documento deve portare il trattamento dell'entità "${entity}" — manca nel testo estratto`,
    );
  }
});

test('P5-A3 — le categorie di dati personali compaiono col loro nome reale di colonna', () => {
  // Campionamento dalla stessa fonte viva: prime due colonne secured del customer.
  const cols = psql(
    `SELECT string_agg(c, ',') FROM (
       SELECT jsonb_array_elements_text(entry->'secured_columns') AS c
       FROM public.service_registry sr,
       LATERAL jsonb_array_elements(sr.endpoints::jsonb -> 'fieldsecurity' -> 'entities') entry
       WHERE sr.is_enabled AND sr.code = 'crm' AND entry->>'entity' = 'customer'
       LIMIT 2
     ) sample`,
  );
  assert.ok(cols.length > 0, 'colonne secured customer censite');
  for (const col of cols.split(',')) {
    assert.ok(
      pdfText.includes(col),
      `la categoria dato "${col}" deve comparire nel registro`,
    );
  }
});

test('P5-A4 — la struttura art. 30 e i fatti del titolare sono presenti', () => {
  assert.ok(pdfText.includes('Art. 30') || pdfText.includes('art. 30'), 'riferimento art. 30');
  assert.ok(/Titolare/i.test(pdfText), 'sezione titolare del trattamento');
  assert.ok(pdfText.includes('Spec Tenant P5'), 'il tenant del richiedente interpolato');
});
