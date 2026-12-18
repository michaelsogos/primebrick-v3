/**
 * storage-scan-writeback — S4-T1 spec: the scan verdict writeback returns
 * inside the governed write path, and avscan becomes a pure scanner.
 *
 * End-user truths under test:
 *   T1 — avscan purity + enforcement wiring: zero pg/raw-SQL in avscan/src,
 *        predev check-standards wired, .devin config present. A scanner that
 *        cannot write the storage schema by construction.
 *   T2 — infected upload, real bytepath: EICAR bytes through the ticketed
 *        upload surface → object_version scan_state=infected, evidence rows
 *        in scan_events, open row in quarantine_cases — AND the transition
 *        carries the governed-write marker: version INCREMENTED (the raw
 *        writeback never incremented; the dal optimistic concurrency does).
 *   T3 — the automatic entity event: ENTITY_EVENTS stream carries
 *        events.storage.object_version.<uuid> (singular entity grammar) as a
 *        FLE-sealed envelope — the notification substrate exists because the
 *        write is governed. IMPOSSIBLE in the raw-write world: this is the
 *        discriminating truth.
 *   T4 — clean regression: clean bytes reach scan_state=clean through the
 *        same path, evidence written, no quarantine case.
 *
 * RED at writing (2026-12-18): T1 fails (pg/pool.query all over avscan/src),
 * T3 fails (raw writes fire no events), T2 version-increment fails (raw
 * update leaves version=1). T2/T4 scan flow may already pass through the
 * OLD raw-write image — they are regression guards for the rework.
 *
 * Harness notes: scan_l3_clamav_enabled is flipped true for the window and
 * restored after; the probe namespace/objects/actors are destroyed in after().
 * psql fixtures use ON_ERROR_STOP=1 — silent fixture failure is noise.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
// unique per run — soft-deleted rows still occupy unique keys, so fixed
// names collide across repeated spec executions
const RUN_ID = Date.now().toString(36);
const ADMIN = `e2e_scanwb_${RUN_ID}`;
const NS_CODE = `scanwb${RUN_ID}`;
// EICAR — the standard antivirus test string: NOT malware, an industry
// canary every engine must detect (68 bytes, comma-free safe literal).
const EICAR = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';

let actor = null;
let authHeaders = null;
let namespaceUuid = null;
let infectedVersionUuid = null;
let priorL3 = null;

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

before(async () => {
  // environment preconditions — loud failures, never hangs
  const seaweed = spawnSync('docker', ['ps', '--filter', 'name=seaweed', '--format', '{{.Names}} {{.Status}}'], { encoding: 'utf8' }).stdout;
  assert.ok(/seaweed/i.test(seaweed) && /up/i.test(seaweed), `seaweedfs must be running — got: ${seaweed || '(none)'}`);

  priorL3 = psql(`SELECT value FROM storage.config_entries WHERE key='scan_l3_clamav_enabled'`);
  if (priorL3) psql(`UPDATE storage.config_entries SET value='true', updated_by='scanwb-spec' WHERE key='scan_l3_clamav_enabled'`);
  else psql(`INSERT INTO storage.config_entries (key, type, value, reserved) VALUES ('scan_l3_clamav_enabled', 'boolean', 'true', false)`);

  actor = await mintEphemeralAdminActor(ADMIN);
  const token = await loginActor({ username: actor.username, password: actor.password });
  assert.ok(token, 'admin token must mint');
  authHeaders = { authorization: `Bearer ${token}` };

  // probe namespace — private visibility, the specimen jar. Entity create
  // bodies wrap in {entity} (wire contract); uuid readback deterministic via sql.
  const ns = await api('POST', '/svc/storage/api/v1/entities/namespace', {
    entity: { code: NS_CODE, display_name: 'scanwb probe', visibility: 'private', description: 'scan writeback spec' },
  });
  assert.equal(ns.status, 201, `namespace create must succeed — got ${ns.status}: ${ns.text.slice(0, 200)}`);
  namespaceUuid = psql(`SELECT uuid FROM storage.namespaces WHERE code='${NS_CODE}' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`);
  assert.ok(namespaceUuid, 'namespace uuid readback must resolve');
});

after(async () => {
  try { if (priorL3) psql(`UPDATE storage.config_entries SET value='${priorL3}' WHERE key='scan_l3_clamav_enabled'`);
        else psql(`DELETE FROM storage.config_entries WHERE key='scan_l3_clamav_enabled'`); } catch { /* restore best-effort */ }
  try { if (namespaceUuid) await api('DELETE', `/svc/storage/api/v1/entities/namespace/${namespaceUuid}`); } catch { /* best-effort */ }
  try { if (actor) await destroyEphemeralActor(ADMIN); } catch { /* best-effort */ }
});

// ── T1 — avscan purity + enforcement wiring ──────────────────────────────────
test('T1: avscan/src carries zero pg/raw-SQL, predev wired, .devin config present', () => {
  const base = 'D:/git/primebrick/primebrick-us-v3/avscan';
  const srcFiles = readdirSync(`${base}/src`).filter((f) => f.endsWith('.ts'));
  assert.ok(srcFiles.length > 0, 'avscan/src must contain sources');
  assert.ok(!srcFiles.includes('store.ts'), 'store.ts must not exist — the direct-write module is dead');
  for (const f of srcFiles) {
    const text = readFileSync(`${base}/src/${f}`, 'utf8');
    // statement shapes, not bare keywords — crypto hash .update() is not SQL
    assert.ok(!/\bINSERT\s+INTO\b|\bUPDATE\s+\w+\s+SET\b|\bDELETE\s+FROM\b/i.test(text), `${f}: write SQL forbidden — the scanner publishes facts, never writes rows`);
    assert.ok(!/storage\.\w/.test(text), `${f}: storage-schema references forbidden — the scanner never reads the domain schema`);
    if (f !== 'index.ts') {
      assert.ok(!/from\s+["']pg["']|require\(["']pg["']\)/.test(text), `${f}: pg import forbidden outside the boot seam`);
      assert.ok(!/\bpool\b/i.test(text), `${f}: pool references forbidden outside the boot seam`);
    } else {
      // index.ts carries the SANCTIONED crypto seam only: the fabric vault
      // reader needs a pool for key material — it must never touch domain SQL.
      assert.ok(!/SELECT\s+.*\bstorage\.|INSERT\s+INTO|UPDATE\s+\w+\s+SET/i.test(text), 'index.ts crypto seam must never carry domain SQL');
    }
  }
  const pkg = JSON.parse(readFileSync(`${base}/package.json`, 'utf8'));
  assert.ok(pkg.scripts?.predev?.includes('check:standards'), `avscan predev must wire check:standards — got: ${pkg.scripts?.predev ?? '(none)'}`);
  assert.ok(existsSync(`${base}/.devin/check-standards.json`), 'avscan/.devin/check-standards.json must exist — birth coverage is enforcement, not memory');
});

// ── shared upload driver ─────────────────────────────────────────────────────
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
    // the gateway walls unauthenticated /svc/ traffic before proxying — the
    // real client is always signed in when uploading; the ticket stays the
    // bytepath capability regardless
    headers: { 'content-type': 'application/octet-stream', ...authHeaders },
    body: bytes,
    signal: AbortSignal.timeout(15000),
  });
  const upText = await up.text();
  let upJson = null;
  try { upJson = JSON.parse(upText); } catch { /* */ }
  assert.ok(up.status === 200 || up.status === 201, `upload failed ${up.status}: ${upText.slice(0, 200)}`);
  const versionUuid = upJson?.version_uuid ?? upJson?.data?.version_uuid;
  assert.ok(versionUuid, `version_uuid missing: ${upText.slice(0, 200)}`);
  return versionUuid;
}

// ── T2 — infected upload: governed transition markers ────────────────────────
test('T2: EICAR upload → infected scan_state, evidence, quarantine case, version INCREMENTED', async () => {
  infectedVersionUuid = await uploadBytes(`eicar-${Date.now()}.com`, Buffer.from(EICAR));

  const row = await waitFor(async () => {
    const r = psql(`SELECT scan_state || '|' || version || '|' || coalesce(updated_by,'') FROM storage.object_versions WHERE uuid='${infectedVersionUuid}'`);
    return r.startsWith('infected|') ? r : null;
  }, 120000, 'scan_state=infected on the real pipeline (waker → container → clamd → writeback)');

  const [, version, updatedBy] = row.split('|');
  assert.ok(Number(version) > 1, `version must be INCREMENTED by the governed write path (dal optimistic concurrency) — got version=${version}: the raw writeback never increments, this is the write-path fingerprint`);
  assert.ok(updatedBy.length > 0, 'updated_by must be populated');

  const evidence = psql(`SELECT count(*) FROM storage.scan_events WHERE object_version_uuid='${infectedVersionUuid}'`);
  assert.ok(Number(evidence) >= 1, `scan_events evidence rows must exist — got ${evidence}`);

  const qc = psql(`SELECT status || '|' || case_type FROM storage.quarantine_cases WHERE object_version_uuid='${infectedVersionUuid}' ORDER BY created_at DESC LIMIT 1`);
  assert.ok(qc.startsWith('open|'), `quarantine case must be open — got: ${qc || '(none)'}`);
});

// ── T3 — the automatic entity event on the wire ──────────────────────────────
test('T3: ENTITY_EVENTS carries events.storage.object_version.<uuid> sealed — impossible in the raw-write world', async () => {
  assert.ok(infectedVersionUuid, 'T2 must have produced the version');
  const req = createRequire('D:/git/primebrick/primebrick-be-v3/package.json');
  const { connect } = req('@nats-io/transport-node');
  const { jetstreamManager } = req('@nats-io/jetstream');
  const nc = await connect({ servers: process.env.E2E_NATS_URL ?? 'nats://127.0.0.1:4222', timeout: 5000 });
  try {
    const jsm = await jetstreamManager(nc);
    // wire grammar: events.<service>.<entity>.<uuid> — entity name SINGULAR
    // (the entity declaration), never the table name (entity-events.mdx).
    const subject = `events.storage.object_version.${infectedVersionUuid}`;
    let msg = null;
    try {
      msg = await jsm.streams.getMessage('ENTITY_EVENTS', { last_by_subj: subject });
    } catch { /* not found yet */ }
    assert.ok(msg, `no entity event for ${subject} — the governed write path emits automatically; raw SQL never does`);
    // ENTITY_EVENTS is FLE-sealed at rest — verified empirically across the
    // stream: every payload is the {enc,gen,iv,data} envelope, because events
    // carry before/after snapshots (potentially personal data). The plaintext
    // delta contract is what chancellor decrypts as the sanctioned consumer —
    // the end-to-end plaintext proof lands with the quarantine notification
    // trigger in the S4 wiring slice. Here the discriminating truths are:
    //   1. the event EXISTS at the exact per-uuid subject (raw writes fire nothing)
    //   2. the payload is the sealed envelope — the write rode the governed
    //      path with encryption, never around it
    const payload = JSON.parse(new TextDecoder().decode(msg.data));
    for (const k of ['enc', 'gen', 'iv', 'data']) {
      assert.ok(k in payload, `sealed envelope must carry ${k} — got keys: ${Object.keys(payload).join(',')}`);
    }
  } finally {
    await nc.drain().catch(() => {});
  }
});

// ── T4 — clean regression ────────────────────────────────────────────────────
test('T4: clean bytes reach scan_state=clean through the same pipeline — no quarantine case', async () => {
  const cleanUuid = await uploadBytes(`clean-${Date.now()}.txt`, Buffer.from(`primebrick scan writeback clean probe ${Date.now()}\n`));
  await waitFor(() => {
    const r = psql(`SELECT scan_state FROM storage.object_versions WHERE uuid='${cleanUuid}'`);
    return r === 'clean' ? r : null;
  }, 120000, 'scan_state=clean on the real pipeline');
  const qc = psql(`SELECT count(*) FROM storage.quarantine_cases WHERE object_version_uuid='${cleanUuid}'`);
  assert.equal(qc, '0', 'clean files never open quarantine cases');
});
