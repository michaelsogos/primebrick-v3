/**
 * blaise-t3-typst-render — la definizione eseguibile di "Blaise renderizza
 * documenti veri" (T3 della campagna document-generation).
 *
 * END-USER TRUTH under test (mai meccanismo):
 *   A — il brick si sveglia e deposita da solo i suoi template nel proprio
 *       disco: le righe document_templates portano la traccia del file, gli
 *       oggetti in protected-blaise/templates sono scan-clean, e un secondo
 *       boot NON crea versioni nuove (idempotenza — mai endless versions).
 *   B — una richiesta di generazione reale (evento NATS, l'entry point onesto
 *       della produzione) produce un PDF VALIDO dai dati veri, depositato nel
 *       disco del brick: bytes %PDF veri, scan-clean, e due payload diversi
 *       producono documenti diversi. La sorgente renderizzata viene riletta
 *       da avalon a render-time — mai dal build artifact.
 *   C — la proprieta' elegante dell'edit: una nuova versione del sorgente
 *       depositata in avalon diventa la sorgente renderizzata una volta
 *       scan-clean — il documento cambia senza che nessuno riavii niente.
 *
 * Binding evidence: ai-plans/arch-compliance-center-document-generation.md
 * sezione "T3 — CENSUS-CLOSURE" — typst probe ratificato, onReady post-registration,
 * machine write-surface GREEN, queue generation_requests zero-instance per costruzione.
 *
 * Run: node --test scripts/blaise-t3-typst-render.test.mjs  (real stack required)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync, spawnSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';

const AVALON_MESH = 'http://primebrick-avalon-dev:3009';
const BLAISE_CONTAINER = 'primebrick-blaise-dev';
const PROBE = 'scripts/fabric-bytepath-probe.mjs';

const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(label, predicate, budgetMs, pollMs = 3000) {
  const start = Date.now();
  for (;;) {
    const value = await predicate();
    if (value) return value;
    if (Date.now() - start > budgetMs) throw new Error(`TIMEOUT waiting for ${label} after ${budgetMs}ms`);
    await sleep(pollMs);
  }
}

function fabricProbe(ops) {
  const result = spawnSync('docker', ['exec', '-i', BLAISE_CONTAINER, 'bun', PROBE, JSON.stringify({ ops })], {
    encoding: 'utf8',
    timeout: 90000,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw new Error(`fabricProbe spawn failed: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`fabricProbe exit ${result.status}: ${(result.stderr ?? '').slice(0, 300)}`);
  const arr = JSON.parse((result.stdout ?? '').trim());
  return arr.map((r) => {
    let json = null;
    try { json = JSON.parse(r.body); } catch { /* non-json */ }
    return { status: r.status, json, text: r.body };
  });
}

/** Pubblica l'evento di generazione sul bus reale — dentro il container blaise
 *  attraverso fabric-publish.mjs (precedente herald): provenance sealed-envelope
 *  genuina, NatsClient governed, JetStream durable. Mai raw nc.publish. */
function fabricPublish(subject, payload) {
  const result = spawnSync('docker', ['exec', '-i', BLAISE_CONTAINER, 'bun', 'scripts/fabric-publish.mjs', subject, 'durable', JSON.stringify(payload)], {
    encoding: 'utf8',
    timeout: 60000,
  });
  if (result.status !== 0) throw new Error(`fabricPublish failed: ${(result.stderr ?? '').slice(0, 300)} ${(result.stdout ?? '').slice(0, 200)}`);
  return (result.stdout ?? '').trim();
}

const GENERATE_SUBJECT = 'blaise.generate.document';

const sha256hex = (buf) => createHash('sha256').update(buf).digest('hex');

// ── Fase A: boot deposit ────────────────────────────────────────────────────

test('A1 — il boot deposita i template: righe entity con traccia file e hash', async () => {
  execSync(`docker restart ${BLAISE_CONTAINER}`, { encoding: 'utf8', timeout: 60000 });
  const row = await waitFor('document_templates con source_object_uuid', () => {
    const r = psql(`select count(*) from blaise.document_templates where deleted_at is null and source_object_uuid is not null`);
    return Number(r) > 0 ? r : null;
  }, 120000, 4000);
  assert.ok(Number(row) > 0, 'nessun template depositato al boot');
  const hashless = psql(`select count(*) from blaise.document_templates where deleted_at is null and source_object_uuid is not null and (source_sha256 is null or source_sha256 = '')`);
  assert.equal(hashless, '0', 'ogni template depositato deve portare source_sha256 — altrimenti idempotenza impossibile');
});

test('A2 — i sorgenti template vivono scan-clean in protected-blaise/templates', async () => {
  const rows = await waitFor('template objects scan-clean in protected-blaise', () => {
    const r = psql(`select count(*) from avalon.objects o join avalon.namespaces n on n.uuid = o.namespace_uuid join avalon.object_versions v on v.uuid = o.current_version_uuid where n.code = 'protected-blaise' and o.key like 'templates/%' and o.deleted_at is null and v.scan_state = 'clean'`);
    return Number(r) > 0 ? r : null;
  }, 120000, 4000);
  assert.ok(Number(rows) > 0, 'nessun sorgente template scan-clean nel drive del brick');
});

test('A3 — idempotenza: un secondo boot non crea versioni nuove', async () => {
  const before = psql(`select count(*) from avalon.object_versions v join avalon.objects o on o.uuid = v.object_uuid join avalon.namespaces n on n.uuid = o.namespace_uuid where n.code = 'protected-blaise' and o.key like 'templates/%'`);
  const restartAt = new Date().toISOString();
  execSync(`docker restart ${BLAISE_CONTAINER}`, { encoding: 'utf8', timeout: 90000, stdio: 'pipe' });
  // Witness onesto del boot completato: la riga di log del deposito — il
  // registry online NON la prova (l'heartbeat puo' sopravvivere al restart).
  await waitFor('boot deposit completato dopo restart', () => {
    try {
      const logs = execSync(`docker logs ${BLAISE_CONTAINER} --since ${restartAt} 2>&1`, { encoding: 'utf8', timeout: 15000, maxBuffer: 8 * 1024 * 1024 });
      return logs.includes('template boot deposit complete') || logs.includes('template unchanged') ? true : null;
    } catch { return null; }
  }, 150000, 4000);
  const after = psql(`select count(*) from avalon.object_versions v join avalon.objects o on o.uuid = v.object_uuid join avalon.namespaces n on n.uuid = o.namespace_uuid where n.code = 'protected-blaise' and o.key like 'templates/%'`);
  assert.equal(after, before, `boot non idempotente: versioni ${before} → ${after} — endless versions a ogni boot`);
});

// ── Fase B: render machinery ────────────────────────────────────────────────

test('B1 — evento di generazione reale: la request attraversa il ciclo fino a done', async () => {
  const marker = `spec-${randomBytes(4).toString('hex')}`;
  fabricPublish(GENERATE_SUBJECT, {
    template_code: 'gdpr-registry',
    payload: { tenant_name: 'Spec Tenant ' + marker, generated_by: 't3-spec', rows: [{ treatment: 'Gestione contratti', purpose: 'Esecuzione contratto' }] },
  });
  const done = await waitFor('generation_request done', () => {
    const r = psql(`select status from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`);
    return r === 'done' ? r : null;
  }, 180000, 4000);
  assert.equal(done, 'done');
  globalThis.__t3B1RequestUuid = psql(`select uuid from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`).trim();
  assert.ok(globalThis.__t3B1RequestUuid.length > 0, 'request uuid deve essere recuperabile per la verifica del PDF');
});

test('B2 — il PDF è reale, scan-clean, nel disco del brick, e i dati cambiano il documento', async () => {
  const b1Key = `generated/${globalThis.__t3B1RequestUuid}.pdf`;
  const obj = await waitFor('PDF generato in protected-blaise/generated scan-clean', () => {
    const r = psql(`select o.uuid || '|' || v.scan_state from avalon.objects o join avalon.namespaces n on n.uuid = o.namespace_uuid join avalon.object_versions v on v.uuid = o.current_version_uuid where n.code = 'protected-blaise' and o.key = '${b1Key}' and o.deleted_at is null and v.scan_state = 'clean'`);
    return r ? r : null;
  }, 180000, 4000);
  const [objectUuid, scanState] = obj.split('|');
  assert.equal(scanState, 'clean');
  const [init, dl] = fabricProbe([
    { op: 'init-download', service: 'blaise', base: AVALON_MESH, object_uuid: objectUuid },
    { op: 'download', service: 'blaise', base: AVALON_MESH, ticket_from: 0 },
  ]);
  assert.equal(init.status, 200, `init-download ${init.status}: ${init.text.slice(0, 150)}`);
  assert.equal(dl.status, 200, `download ${dl.status}`);
  const pdf = Buffer.from(dl.text, 'base64');
  assert.equal(pdf.subarray(0, 5).toString('latin1'), '%PDF-', 'il documento deve essere un PDF valido');
  assert.ok(pdf.length > 2000, `PDF sospetto troppo piccolo (${pdf.length} bytes) — non è un documento reale`);
  assert.ok(pdf.includes('%%EOF'), 'PDF troncato — manca il marker di chiusura');
  globalThis.__t3FirstPdfHash = sha256hex(pdf);

  const marker2 = `spec-${randomBytes(4).toString('hex')}`;
  fabricPublish(GENERATE_SUBJECT, {
    template_code: 'gdpr-registry',
    payload: { tenant_name: 'Other Tenant ' + marker2, generated_by: 't3-spec', rows: [{ treatment: 'Marketing analytics', purpose: 'Legittimo interesse' }] },
  });
  const req2 = await waitFor('seconda generazione done', () => {
    const r = psql(`select status || '|' || uuid from blaise.generation_requests where payload::text like '%${marker2}%' order by created_at desc limit 1`);
    return r.startsWith('done') ? r : null;
  }, 180000, 4000);
  const req2Uuid = req2.split('|')[1];
  await waitFor('secondo PDF scan-clean', () => {
    const r = psql(`select v.scan_state from avalon.objects o join avalon.namespaces n on n.uuid = o.namespace_uuid join avalon.object_versions v on v.uuid = o.current_version_uuid where n.code = 'protected-blaise' and o.key = 'generated/${req2Uuid}.pdf' and o.deleted_at is null`);
    return r === 'clean' ? r : null;
  }, 180000, 4000);
  const obj2 = psql(`select o.uuid from avalon.objects o join avalon.namespaces n on n.uuid = o.namespace_uuid where n.code = 'protected-blaise' and o.key = 'generated/${req2Uuid}.pdf' and o.deleted_at is null`);
  const [init2, dl2] = fabricProbe([
    { op: 'init-download', service: 'blaise', base: AVALON_MESH, object_uuid: obj2.trim() },
    { op: 'download', service: 'blaise', base: AVALON_MESH, ticket_from: 0 },
  ]);
  assert.equal(dl2.status, 200);
  const pdf2 = Buffer.from(dl2.text, 'base64');
  assert.notEqual(sha256hex(pdf2), globalThis.__t3FirstPdfHash, 'due payload diversi devono produrre documenti diversi — altrimenti interpolazione morta');
});

// ── Fase C: edit-save truth ─────────────────────────────────────────────────

test('C1 — una nuova versione del sorgente in avalon diventa la sorgente renderizzata', async () => {
  const templateRow = psql(`select code || '|' || source_object_uuid from blaise.document_templates where deleted_at is null and source_object_uuid is not null order by created_at limit 1`);
  assert.ok(templateRow.includes('|'), 'nessun template depositato — la fase A deve averlo creato');
  const [code, sourceObjectUuid] = templateRow.split('|');
  const original = psql(`select key from avalon.objects where uuid = '${sourceObjectUuid}'`);
  assert.ok(original.trim().length > 0, 'sorgente template non trovato in avalon');

  const EDIT_MARK = `EDIT-WITNESS-${randomBytes(4).toString('hex')}`;
  const [srcInit, srcDl] = fabricProbe([
    { op: 'init-download', service: 'blaise', base: AVALON_MESH, object_uuid: sourceObjectUuid },
    { op: 'download', service: 'blaise', base: AVALON_MESH, ticket_from: 0 },
  ]);
  assert.equal(srcDl.status, 200, 'il brick deve poter rileggere il proprio sorgente');
  const sourceBytes = Buffer.from(srcDl.text, 'base64');
  const edited = Buffer.concat([sourceBytes, Buffer.from(`\n// ${EDIT_MARK}\n`, 'utf8')]);

  const [upInit, upPut] = fabricProbe([
    { op: 'init-upload', service: 'blaise', base: AVALON_MESH, key: original.trim(), mime: 'text/x-typst', size_bytes: edited.length },
    { op: 'put-bytes', service: 'blaise', base: AVALON_MESH, ticket_from: 0, hex: edited.toString('hex') },
  ]);
  assert.equal(upInit.status, 200, `edit upload init ${upInit.status}: ${upInit.text.slice(0, 150)}`);
  assert.equal(upPut.status, 200, `edit upload put ${upPut.status}: ${upPut.text.slice(0, 150)}`);

  await waitFor('nuova versione sorgente scan-clean', () => {
    const r = psql(`select scan_state from avalon.object_versions where uuid = (select current_version_uuid from avalon.objects where uuid = '${sourceObjectUuid}')`);
    return r === 'clean' ? r : null;
  }, 120000, 4000);

  const versionsBefore = psql(`select count(*) from avalon.object_versions v join avalon.objects o on o.uuid = v.object_uuid join avalon.namespaces n on n.uuid = o.namespace_uuid where n.code = 'protected-blaise' and o.key like 'generated/%'`);
  const marker = `spec-${randomBytes(4).toString('hex')}`;
  fabricPublish(GENERATE_SUBJECT, {
    template_code: code,
    payload: { tenant_name: 'Edit Witness ' + marker, generated_by: 't3-spec', rows: [{ treatment: 'Post-edit', purpose: 'Witness' }] },
  });
  await waitFor('generazione post-edit done', () => {
    const r = psql(`select status from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`);
    return r === 'done' ? r : null;
  }, 180000, 4000);
  const versionsAfter = psql(`select count(*) from avalon.object_versions v join avalon.objects o on o.uuid = v.object_uuid join avalon.namespaces n on n.uuid = o.namespace_uuid where n.code = 'protected-blaise' and o.key like 'generated/%'`);
  assert.ok(Number(versionsAfter) > Number(versionsBefore), 'la generazione post-edit deve produrre un nuovo PDF');

  // La prova forte dell'edit-save truth: la catena di audit registra lo sha
  // dei byte REALMENTE renderizzati — deve essere lo sha della versione
  // EDITATA depositata in avalon, non quello del build artifact del boot.
  const editedSha = sha256hex(edited);
  const postEditLog = await waitFor('generation_log post-edit con sha dei byte editati', () => {
    const r = psql(`select template_sha256 from blaise.generation_logs where output_object_uuid is not null and deleted_at is null order by created_at desc limit 1`);
    return r === editedSha ? r : null;
  }, 60000, 3000);
  assert.equal(postEditLog, editedSha, 'il render post-edit deve witnessare lo sha della sorgente editata in avalon — altrimenti il brick sta renderizzando il build artifact, non la verita avalon');
});
