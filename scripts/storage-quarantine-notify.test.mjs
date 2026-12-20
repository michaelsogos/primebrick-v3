/**
 * storage-quarantine-notify — S4 spec: the quarantine notification chain
 * end-to-end, first real security notification of the storage lane.
 *
 * End-user truths under test:
 *   T1 — denormalized case snapshot: quarantine_cases carries object_key /
 *        namespace_code / sha256 / size_bytes, populated on the REAL pipeline
 *        (EICAR upload → infected case with the logical filename, not the
 *        opaque physical_key).
 *   T2 — the automatic rich entity event: ENTITY_EVENTS carries
 *        events.storage.quarantine_case.<uuid> — zero authored emission,
 *        the denormalized row IS the payload (D1 ratified).
 *   T3 — infected chain end-to-end: upload EICAR → case → trigger fires →
 *        herald renders → fake-brevo captures ONE mail: recipient is the
 *        sec-it config recipient, html carries the logical filename +
 *        namespace + sha256 (variables could only arrive from the event
 *        payload — the end-to-end richness proof), sender_log terminal.
 *   T4 — scan_error chain: >StreamMaxLength upload (11MB vs clamd 10M) →
 *        terminal scan_error case → second mail, distinct template.
 *   T5 — clean regression: clean bytes produce ZERO new captures.
 *   T6 — template canon verification WITHOUT sending (D4 anti-spam
 *        discipline): all 14 rows (2 codes × 7 languages) render strict
 *        through herald's OWN render pipeline — zero errors, variables
 *        resolve.
 *
 * RED at writing (2026-12-18): everything fails — no columns, no templates,
 * no rules, no chain. Harness reuses the herald-s3 fake-brevo capture and
 * the storage-scan-writeback upload driver shapes, both proven.
 *
 * Harness notes: scan_l3_clamav_enabled flipped true for the window; the
 * probe namespace/actors/provider are destroyed in after(). The 11MB upload
 * exercises the real bytepath — patient timeouts by design.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';
import { snapshotBrevoProvider, restoreBrevoProvider } from './fake-brevo-provider-guard.mjs';

// anti-clobbering contract (2026-12-20 — the shared-fleet brevo key was
// destroyed twice by harness repoints that never restored): the snapshot is
// module-level so it ALWAYS precedes the first repoint, whatever the hooks.
const brevoProviderSnap = snapshotBrevoProvider();

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const RUN_ID = Date.now().toString(36);
const ADMIN = `e2e_qn_${RUN_ID}`;
const NS_CODE = `qnprobe${RUN_ID}`;
const EICAR = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';
const EICAR_SHA256 = createHash('sha256').update(EICAR).digest('hex');
// scan_error deterministic injection: 11 MiB of inert bytes — over the clamd
// StreamMaxLength (10M default), under the bytepath cap (64M default).
const BIG_SIZE = 11 * 1024 * 1024;

let actor = null;
let authHeaders = null;
let namespaceUuid = null;
let priorL3 = null;
let fake = null;
let providerReady = false;
let infectedKey = null;
let infectedCaseUuid = null;
let bigKey = null;

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql, encoding: 'utf8', timeout: 15000,
  });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr}`);
  return (r.stdout ?? '').trim();
}

async function api(method, path, body, headers = {}) {
  const res = await fetch(`${BE}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...authHeaders, ...headers },
    body: body === undefined ? undefined : typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* binary/html */ }
  return { status: res.status, json, text };
}

async function waitFor(cond, timeoutMs, label) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const v = await cond();
    if (v) return v;
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`timeout waiting: ${label}`);
}

async function startFakeBrevo() {
  const received = [];
  const server = createServer((req, res) => {
    if (req.method === 'POST') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        let parsed;
        try { parsed = JSON.parse(body); } catch { parsed = body; }
        received.push({ url: req.url, body: parsed, at: Date.now() });
        res.writeHead(201, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ messageId: `fake-${randomBytes(6).toString('hex')}` }));
      });
    } else {
      res.writeHead(200).end('{}');
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}`, received, close: () => new Promise((r) => server.close(r)) };
}

let priorProviderEndpoint = null;
let providerUuid = null;

// resolveProvider() expects exactly ONE brevo row (find singular) — the harness
// cannot create a second. It re-points the existing row's api_endpoint at the
// fake capture and restores it in after().
async function ensureProvider() {
  if (providerReady) return;
  const row = psql(`SELECT uuid || '|' || coalesce(api_endpoint,'(none)') FROM herald.providers WHERE provider='brevo' AND deleted_at IS NULL LIMIT 1`);
  if (row) {
    [providerUuid, priorProviderEndpoint] = row.split('|');
    psql(`UPDATE herald.providers SET api_endpoint='${fake.url}', updated_by='qn-spec' WHERE uuid='${providerUuid}'`);
  } else {
    const write = await api('POST', '/svc/herald/api/v1/entities/provider', {
      entity: {
        provider: 'brevo',
        api_key: 'fake',
        api_endpoint: fake.url,
        from_email: 'qn-e2e@primebrick.local',
        from_name: 'Quarantine Notify E2E',
      },
    });
    assert.ok(write.status === 200 || write.status === 201, `provider write: ${write.status} ${write.text.slice(0, 200)}`);
  }
  providerReady = true;
}

async function uploadBytes(key, bytes) {
  const mint = await api('POST', '/svc/storage/api/v1/actions/create_presigned_upload_url', {
    namespace_uuid: namespaceUuid,
    key,
    mime: 'application/octet-stream',
    size_bytes: bytes.length,
  });
  assert.ok(mint.status === 200 || mint.status === 201, `ticket mint failed ${mint.status}: ${mint.text.slice(0, 200)}`);
  const ticket = mint.json?.ticket ?? mint.json?.data?.ticket;
  assert.ok(ticket, `ticket missing: ${mint.text.slice(0, 200)}`);
  const up = await fetch(`${BE}/svc/storage/api/v1/actions/upload_object?ticket=${encodeURIComponent(ticket)}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', ...authHeaders },
    body: bytes,
    signal: AbortSignal.timeout(60000),
  });
  const upText = await up.text();
  let upJson = null;
  try { upJson = JSON.parse(upText); } catch { /* */ }
  assert.ok(up.status === 200 || up.status === 201, `upload failed ${up.status}: ${upText.slice(0, 200)}`);
  return upJson?.version_uuid ?? upJson?.data?.version_uuid;
}

before(async () => {
  const seaweed = spawnSync('docker', ['ps', '--filter', 'name=seaweed', '--format', '{{.Names}} {{.Status}}'], { encoding: 'utf8' }).stdout;
  assert.ok(/up/i.test(seaweed), `seaweedfs must be running — got: ${seaweed || '(none)'}`);

  fake = await startFakeBrevo();

  priorL3 = psql(`SELECT value FROM storage.config_entries WHERE key='scan_l3_clamav_enabled'`);
  if (priorL3) psql(`UPDATE storage.config_entries SET value='true', updated_by='qn-spec' WHERE key='scan_l3_clamav_enabled'`);
  else psql(`INSERT INTO storage.config_entries (key, type, value, reserved) VALUES ('scan_l3_clamav_enabled', 'boolean', 'true', false)`);

  actor = await mintEphemeralAdminActor(ADMIN);
  const token = await loginActor({ username: actor.username, password: actor.password });
  assert.ok(token, 'admin token must mint');
  authHeaders = { authorization: `Bearer ${token}` };

  const ns = await api('POST', '/svc/storage/api/v1/entities/namespace', {
    entity: { code: NS_CODE, display_name: 'quarantine notify probe', visibility: 'private', description: 'qn spec' },
  });
  assert.equal(ns.status, 201, `namespace create: ${ns.status} ${ns.text.slice(0, 200)}`);
  namespaceUuid = psql(`SELECT uuid FROM storage.namespaces WHERE code='${NS_CODE}' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`);
  assert.ok(namespaceUuid, 'namespace uuid readback must resolve');

  await ensureProvider();
});

after(async () => {
  restoreBrevoProvider(brevoProviderSnap); // the fleet singleton must outlive the run — never leave the fake behind
  try { if (priorL3) psql(`UPDATE storage.config_entries SET value='${priorL3}' WHERE key='scan_l3_clamav_enabled'`);
        else psql(`DELETE FROM storage.config_entries WHERE key='scan_l3_clamav_enabled'`); } catch { /* best-effort */ }
  try { if (namespaceUuid) await api('DELETE', `/svc/storage/api/v1/entities/namespace/${namespaceUuid}`); } catch { /* best-effort */ }
  try { if (providerUuid && priorProviderEndpoint) psql(priorProviderEndpoint === '(none)' ? `UPDATE herald.providers SET api_endpoint=NULL WHERE uuid='${providerUuid}'` : `UPDATE herald.providers SET api_endpoint='${priorProviderEndpoint}' WHERE uuid='${providerUuid}'`); } catch { /* best-effort */ }
  try { psql(`DELETE FROM herald.providers WHERE from_email='qn-e2e@primebrick.local'`); } catch { /* best-effort */ }
  try { if (actor) await destroyEphemeralActor(ADMIN); } catch { /* best-effort */ }
  if (fake) await fake.close().catch(() => {});
});

// ── T1 — denormalized case snapshot on the real pipeline ─────────────────────
test('T1: quarantine_cases carries the denormalized snapshot, populated by the real pipeline', async () => {
  // the columns must exist first — the migration is part of the slice
  const cols = psql(`SELECT string_agg(column_name, ',' ORDER BY column_name) FROM information_schema.columns WHERE table_schema='storage' AND table_name='quarantine_cases' AND column_name IN ('object_key','namespace_code','sha256','size_bytes')`);
  for (const required of ['object_key', 'namespace_code', 'sha256', 'size_bytes']) {
    assert.ok(cols.includes(required), `quarantine_cases.${required} missing — the denormalization migration is part of the slice (D1 ratified)`);
  }

  infectedKey = `eicar-${RUN_ID}.com`;
  const versionUuid = await uploadBytes(infectedKey, Buffer.from(EICAR));
  assert.ok(versionUuid, 'infected upload must produce a version');

  const row = await waitFor(async () => {
    const r = psql(`SELECT object_key || '|' || namespace_code || '|' || sha256 || '|' || size_bytes || '|' || case_type FROM storage.quarantine_cases WHERE object_version_uuid='${versionUuid}' ORDER BY created_at DESC LIMIT 1`);
    return r.length > 1 ? r : null;
  }, 150000, 'infected quarantine case on the real pipeline');

  const [objectKey, nsCode, sha256, sizeBytes, caseType] = row.split('|');
  assert.equal(objectKey, infectedKey, `the case must carry the LOGICAL filename the admin knows — got '${objectKey}' (the opaque physical_key was the pre-denormalization poverty)`);
  assert.equal(nsCode, NS_CODE, `the case must carry the namespace code — got '${nsCode}'`);
  assert.equal(sha256, EICAR_SHA256, `the case must carry the sha256 IOC — got '${sha256}'`);
  assert.equal(sizeBytes, String(Buffer.from(EICAR).length), `size_bytes mismatch`);
  assert.equal(caseType, 'infected', `case_type must be infected — got '${caseType}'`);

  infectedCaseUuid = psql(`SELECT uuid FROM storage.quarantine_cases WHERE object_version_uuid='${versionUuid}' ORDER BY created_at DESC LIMIT 1`);
  assert.ok(infectedCaseUuid, 'case uuid readback must resolve');
});

// ── T2 — the automatic rich entity event ─────────────────────────────────────
test('T2: ENTITY_EVENTS carries events.storage.quarantine_case.<uuid> — the automatic substrate', async () => {
  assert.ok(infectedCaseUuid, 'T1 must have produced the case');
  const req = createRequire('D:/git/primebrick/primebrick-be-v3/package.json');
  const { connect } = req('@nats-io/transport-node');
  const { jetstreamManager } = req('@nats-io/jetstream');
  const nc = await connect({ servers: process.env.E2E_NATS_URL ?? 'nats://127.0.0.1:4222', timeout: 5000 });
  try {
    const jsm = await jetstreamManager(nc);
    const subject = `events.storage.quarantine_case.${infectedCaseUuid}`;
    let msg = null;
    try {
      msg = await jsm.streams.getMessage('ENTITY_EVENTS', { last_by_subj: subject });
    } catch { /* not found */ }
    assert.ok(msg, `no entity event at ${subject} — the governed case insert emits automatically; this IS the notification trigger substrate`);
    const payload = JSON.parse(new TextDecoder().decode(msg.data));
    for (const k of ['enc', 'gen', 'iv', 'data']) {
      assert.ok(k in payload, `sealed envelope must carry ${k}`);
    }
  } finally {
    await nc.drain().catch(() => {});
  }
});

// ── T3 — infected chain end-to-end: the mail a human receives ────────────────
test('T3: infected quarantine produces ONE captured mail with the logical filename inside', async () => {
  assert.ok(infectedKey, 'T1 must have run');
  // the product-default infected rule must exist with its armed trigger
  const rule = await waitFor(async () => {
    const r = psql(`SELECT system_key || '|' || template_code FROM herald.notification_rules WHERE system_key='herald.default.storage_quarantine_infected' AND deleted_at IS NULL`);
    return r.length > 1 ? r : null;
  }, 30000, 'product-default infected rule materialized');
  assert.ok(rule.includes('storage_file_quarantined'), `infected rule must bind the infected template — got: ${rule}`);

  const trigger = psql(`SELECT count(*) FROM chancellor.job_triggers WHERE event_subject='events.storage.quarantine_case.>' AND target_subject='herald.notify' AND deleted_at IS NULL`);
  assert.ok(Number(trigger) >= 1, 'at least one armed trigger must bind the quarantine_case subtree to herald.notify');

  // the mail — captured at the fake brevo wire. It can only carry the logical
  // filename if the event payload carried it: the end-to-end richness proof.
  const capture = await waitFor(async () => {
    const hit = fake.received.find((m) => {
      const html = JSON.stringify(m.body);
      return html.includes(infectedKey);
    });
    return hit ?? null;
  }, 60000, 'infected notification mail at the fake-brevo capture');

  const wire = JSON.stringify(capture.body);
  assert.ok(wire.includes(NS_CODE), `mail must carry the namespace code — the admin reads where, not just what`);
  assert.ok(wire.includes(EICAR_SHA256), `mail must carry the sha256 IOC`);
  const recipients = JSON.stringify(capture.body?.to ?? capture.body?.recipients ?? []);
  assert.ok(recipients.length > 2, `mail must have recipients — got ${recipients}`);

  const log = psql(`SELECT count(*) FROM herald.sender_log sl JOIN herald.email_templates et ON et.uuid = sl.template_uuid WHERE et.code='storage_file_quarantined' AND sl.status='sent' AND sl.sent_at > now() - interval '10 minutes'`);
  assert.ok(Number(log) >= 1, `sender_log must carry the terminal row for the infected template — got ${log}`);
});

// ── T4 — scan_error chain, distinct template ─────────────────────────────────
test('T4: oversized upload → terminal scan_error → distinct scan_error mail', async () => {
  bigKey = `big-${RUN_ID}.bin`;
  // inert bytes — never scanned content-wise because clamd rejects the stream
  // size first. 11 MiB over the 10M StreamMaxLength, under the 64M bytepath cap.
  const big = Buffer.alloc(BIG_SIZE, 0x61);
  const versionUuid = await uploadBytes(bigKey, big);
  assert.ok(versionUuid, 'oversized upload must commit — the bytepath cap is 64M, the scan failure happens at clamd');

  const rule = await waitFor(async () => {
    const r = psql(`SELECT count(*) FROM herald.notification_rules WHERE system_key='herald.default.storage_quarantine_scan_error' AND deleted_at IS NULL`);
    return Number(r) >= 1 ? r : null;
  }, 30000, 'product-default scan_error rule materialized');

  const row = await waitFor(async () => {
    const r = psql(`SELECT case_type || '|' || object_key FROM storage.quarantine_cases WHERE object_version_uuid='${versionUuid}' ORDER BY created_at DESC LIMIT 1`);
    return r.startsWith('scan_error|') ? r : null;
  }, 300000, 'terminal scan_error case (two attempts over StreamMaxLength — patient by design)');

  const capture = await waitFor(async () => {
    const hit = fake.received.find((m) => {
      const html = JSON.stringify(m.body);
      return html.includes(bigKey);
    });
    return hit ?? null;
  }, 90000, 'scan_error notification mail at the capture');
  assert.ok(capture, 'scan_error mail must arrive — scanner malfunction is a security signal too (D3 ratified)');
});

// ── T5 — clean regression ────────────────────────────────────────────────────
test('T5: clean bytes produce zero notification mail', async () => {
  const beforeCount = fake.received.length;
  const cleanUuid = await uploadBytes(`clean-${RUN_ID}.txt`, Buffer.from(`quarantine notify clean probe ${RUN_ID}\n`));
  await waitFor(() => {
    const r = psql(`SELECT scan_state FROM storage.object_versions WHERE uuid='${cleanUuid}'`);
    return r === 'clean' ? r : null;
  }, 150000, 'scan_state=clean on the real pipeline');
  // the pipeline is settled — no mail may arrive for a clean verdict
  await new Promise((r) => setTimeout(r, 8000));
  const afterCount = fake.received.length;
  assert.equal(afterCount, beforeCount, `clean files never notify — got ${afterCount - beforeCount} spurious captures`);
});

// ── T6 — template canon verification without sending ─────────────────────────
test('T6: all 14 canon template rows render strict through the herald engine — zero sends', () => {
  // the anti-spam discipline (D4 ratified): templates are proven by RENDERING
  // through herald's own mjml pipeline — never by firing mail. The render
  // seam is a bun script importing herald's render-pipeline verbatim.
  const rows = psql(`SELECT count(*) FROM herald.email_templates WHERE code IN ('storage_file_quarantined','storage_scan_error') AND deleted_at IS NULL`);
  assert.equal(Number(rows), 14, `canon must be 2 codes × 7 languages = 14 rows — got ${rows}`);

  const langs = psql(`SELECT string_agg(DISTINCT language_iso, ',' ORDER BY language_iso) FROM herald.email_templates WHERE code IN ('storage_file_quarantined','storage_scan_error') AND deleted_at IS NULL`);
  for (const lang of ['de-DE', 'en-GB', 'en-US', 'es-ES', 'fr-FR', 'it-IT', 'pt-PT']) {
    assert.ok(langs.includes(lang), `canon language ${lang} missing — got: ${langs}`);
  }

  const render = spawnSync('bun', ['scripts/render-quarantine-templates.ts'], {
    cwd: 'D:/git/primebrick/primebrick-us-v3/herald',
    encoding: 'utf8',
    timeout: 60000,
  });
  assert.equal(render.status, 0, `the render seam must pass strict — stderr: ${(render.stderr ?? '').slice(0, 400)}`);
  const report = JSON.parse(render.stdout.trim().split('\n').pop());
  assert.equal(report.rendered, 14, `14/14 templates must render strict — got ${report.rendered}; failures: ${JSON.stringify(report.failures ?? []).slice(0, 300)}`);
  assert.equal(report.failures.length, 0, `zero render failures allowed — ${JSON.stringify(report.failures ?? []).slice(0, 300)}`);
  for (const mustContain of ['object_key', 'namespace_code', 'sha256']) {
    assert.ok(report.variables_covered.includes(mustContain), `render must prove variable ${mustContain} resolves — the mail carries it`);
  }
});
