/**
 * drive-s4-quota-retention.test.mjs — END-USER spec of slice S-QUOTA+RETENTION
 * (feature-drive-file-explorer — ratifiche utente verbatim 2026-12-20, BINDING):
 *
 *  QUOTA (F4 + D1=A): hard quota per DISCO — default globale per i dischi
 *  personali + override per singolo disco; avvisi al 10%/5%/1% rimanenti
 *  (soglie configurabili), poi BLOCCO mai disattivabile. Enforcement al mint
 *  del ticket upload — il solo cancello dove i bytes entrano. Accounting
 *  live-query, mai contatore.
 *
 *  RETENTION (verbatim + D2=C): forme OFF(con warning)/BY-COUNT(default 3
 *  storiche)/BY-DATE(1d|1mo|1y). La retention riguarda SOLO le versioni
 *  STORICHE — la current non e' mai contata ne' epurita, reminder verbatim
 *  utente binding. Override per-file sopra il default globale — una sola
 *  policy vince. Esecuzione = chancellor maintenance-plan (callable avalon
 *  materializzato via jobs.ctl.triggers), mai timer in-process. Purge =
 *  bytes fisici cancellati + riga soft-deleted. Convergenza: la quota e'
 *  live-query → epurare libera spazio automaticamente.
 *
 * The user truth after the slice (measured end-to-end through the real
 * gateway + real NATS + real DB, one ephemeral actor):
 *
 *  Q1  files_usage RPC — exact used bytes with live/history split after
 *      known uploads
 *  Q2  quota BLOCK — with a tiny namespace override, the upload that exceeds
 *      the cap is REFUSED with a clear quota error and no object row is born
 *  Q3  non-vacuous headroom — an upload that fits under the cap still lands
 *  Q4  the blocked upload never moved the usage counter
 *  Q5  warn surface — usage percent + warn level reflect the thresholds
 *  R1  BY-COUNT sweep — with the default keep-3: the file carrying 4 historic
 *      versions keeps exactly the 3 NEWEST, the oldest is gone (download of
 *      the purged version 404), the current version byte-exact untouched
 *  R2  maintenance-plan integration — the chancellor job_trigger for the
 *      avalon retention sweep EXISTS (materialized, cron-governed)
 *  R3  per-file override — the file with keep-1 override loses exactly down
 *      to 1 historic while the default file keeps 3 — SAME sweep run
 *  R4  BY-DATE sweep — with global by_date(1 day): the artificially aged
 *      historic version is purged, the fresh historic ones survive
 *  R5  OFF — with global off nothing is ever purged, however over-count
 *  R6  THE CURRENT VERSION IS NEVER PURGED — even artificially aged beyond
 *      any date window (the binding verbatim reminder, the strongest gate)
 *  R7  convergence — purging frees quota: usage drops exactly by the purged
 *      bytes, no counter sync involved
 *
 * The sweep trigger in the spec is the honest wire: a NATS publish on the
 * callable subject — exactly what the chancellor due-forwarder produces when
 * the cron fires (no timer is ever waited out in a spec).
 *
 * Run: node scripts/drive-s4-quota-retention.test.mjs  (host; stack up —
 * never in parallel with other heavyweight specs)
 */
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const SWEEP_SUBJECT = 'avalon.jobs.retention_sweep';

function psql(sql) {
  const r = spawnSync('docker', ['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', 'primebrick', '-tAc', sql], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr.slice(0, 300)}`);
  return r.stdout.trim();
}

async function rpc(token, action, body) {
  const res = await fetch(`${BE_BASE}/svc/avalon/api/v1/actions/${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    body: JSON.stringify(body ?? {}),
    signal: AbortSignal.timeout(15_000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* raw */ }
  return { status: res.status, json, text };
}

async function uploadBytes(token, prefix, name, content) {
  const bytes = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
  const init = await rpc(token, 'files_upload_init', { prefix, name, mime: 'text/plain', size_bytes: bytes.length });
  return { init, bytes };
}

async function landBytes(token, initResult, bytes) {
  assert.equal(initResult.init.status, 200, `upload init must succeed: ${initResult.init.text.slice(0, 160)}`);
  const up = await fetch(`${BE_BASE}${initResult.init.json.upload_url}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
    body: bytes,
    signal: AbortSignal.timeout(15_000),
  });
  const upText = await up.text();
  let upJson = null;
  try { upJson = JSON.parse(upText); } catch { /* raw */ }
  assert.equal(up.status, 200, `byte leg must land: ${upText.slice(0, 160)}`);
  return upJson.object_uuid;
}

/** Upload a NEW VERSION of an existing object through the generic surface. */
async function uploadNewVersion(token, namespaceUuid, key, content) {
  const bytes = Buffer.from(content, 'utf8');
  const init = await rpc(token, 'create_presigned_upload_url', { namespace_uuid: namespaceUuid, key, mime: 'text/plain', size_bytes: bytes.length });
  assert.equal(init.status, 200, `version upload init must succeed: ${init.text.slice(0, 160)}`);
  const up = await fetch(`${BE_BASE}${init.json.upload_url ?? `/svc/avalon/api/v1/actions/upload_object?ticket=${init.json.ticket}`}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
    body: bytes,
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(up.status, 200, 'version byte leg must land');
}

/** The sweep trigger rides the REAL production wiring — never a bare host-side
 * NATS publish: the wire is sealed-envelope by construction (arch-vault-kms)
 * and plaintext is rejected before reaching any handler. What an admin's
 * maintenance plan does in production is exactly this: a trigger row in
 * chancellor → due-forwarder → sealed trampoline → the durable callable.
 * The one-shot `@at` spec fires once, seconds ahead. */
async function fireSweep(token) {
  const fireAt = new Date(Date.now() + 9000).toISOString();
  const name = `drive-s4-sweep-${randomBytes(3).toString('hex')}`;
  const res = await fetch(`${BE_BASE}/svc/chancellor/api/v1/entities/job_trigger`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    body: JSON.stringify({
      entity: {
        name,
        schedule_spec: `@at ${fireAt}`,
        target_subject: SWEEP_SUBJECT,
        run_as: 'system',
      },
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const text = await res.text();
  assert.ok(res.status === 200 || res.status === 201, `one-shot sweep trigger write must succeed — got ${res.status}: ${text.slice(0, 250)}`);
  let json = null;
  try { json = JSON.parse(text); } catch { /* raw */ }
  return json?.uuid ?? json?.entity?.uuid ?? json?.row?.uuid ?? null;
}

async function waitFor(desc, probe, timeoutMs = 15000) {
  const start = Date.now();
  for (;;) {
    const v = await probe();
    if (v) return v;
    if (Date.now() - start > timeoutMs) throw new Error(`timeout waiting for ${desc}`);
    await new Promise((r) => setTimeout(r, 400));
  }
}

const ACTOR = 'drive_q_e';
let token;
let userUuid;
let nsUuid;
const fixtures = {};
let failures = 0;
const results = [];

async function gate(name, fn) {
  try {
    await fn();
    results.push(`ok   ${name}`);
  } catch (err) {
    failures += 1;
    results.push(`FAIL ${name} — ${String(err.message ?? err).slice(0, 280)}`);
  }
}

console.log('setup — minting actor + login');
try { await destroyEphemeralActor(ACTOR); } catch { /* leftovers */ }
const actor = await mintEphemeralAdminActor(ACTOR);
token = await loginActor({ username: ACTOR, password: actor.password });
userUuid = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username = '${ACTOR}'`);
assert.ok(userUuid, 'user profile must exist');

try {
  // ── fixtures: files with version chains, distinct roles per test ──────────
  // ra = default by-count subject (5 versions: current + 4 historic)
  // rb = per-file override subject (5 versions, override keep 1)
  // rc = current-version-protection subject (2 versions)
  fixtures.ra = await landBytes(token, await uploadBytes(token, '', 'ra.txt', 'ra-v1-content-aaaa'), Buffer.from('ra-v1-content-aaaa'));
  nsUuid = psql(`SELECT namespace_uuid FROM avalon.objects WHERE uuid = '${fixtures.ra}'`);
  fixtures.rb = await landBytes(token, await uploadBytes(token, '', 'rb.txt', 'rb-v1-content-bbbb'), Buffer.from('rb-v1-content-bbbb'));
  fixtures.rc = await landBytes(token, await uploadBytes(token, '', 'rc.txt', 'rc-v1-content-cccc'), Buffer.from('rc-v1-content-cccc'));
  for (let i = 2; i <= 5; i++) {
    await uploadNewVersion(token, nsUuid, 'ra.txt', `ra-v${i}-content-xxxx`);
    await uploadNewVersion(token, nsUuid, 'rb.txt', `rb-v${i}-content-yyyy`);
  }
  await uploadNewVersion(token, nsUuid, 'rc.txt', 'rc-v2-content-zzzz');
  console.log('setup complete — version chains built');

  // ── Q1 usage RPC shape ────────────────────────────────────────────────────
  await gate('Q1 files_usage reports exact bytes with live/history split', async () => {
    const r = await rpc(token, 'files_usage', {});
    assert.equal(r.status, 200, `files_usage must answer — got ${r.status}: ${r.text.slice(0, 160)}`);
    const u = r.json;
    assert.ok(typeof u.used_bytes === 'number', 'used_bytes must be a number');
    assert.ok(typeof u.live_bytes === 'number' && typeof u.history_bytes === 'number', 'live/history split must exist');
    assert.equal(u.used_bytes, u.live_bytes + u.history_bytes, 'split must add up');
    assert.ok(u.used_bytes > 0, 'usage must reflect the fixtures');
    assert.ok(u.history_bytes > 0, 'history must reflect the version chains');
    assert.ok(typeof u.cap_bytes === 'number' && u.cap_bytes > 0, 'a resolved cap must be reported');
    assert.ok(typeof u.percent_used === 'number', 'percent_used must exist');
  });

  // ── R2 maintenance-plan integration ───────────────────────────────────────
  await gate('R2 chancellor job_trigger for the retention sweep exists (materialized)', async () => {
    const row = psql(`SELECT target_subject || '|' || coalesce(schedule_spec,'') FROM chancellor.job_triggers WHERE target_subject = '${SWEEP_SUBJECT}' AND deleted_at IS NULL`);
    assert.ok(row.includes(SWEEP_SUBJECT), `the maintenance plan must exist — got '${row}'`);
    assert.ok(row.split('|')[1].length > 0, 'the plan must carry a schedule');
  });

  // ── phase 1: default global by_count(3) + per-file override on rb ─────────
  await gate('R1+R3+R7 by-count sweep: default file keeps 3 newest, override file 1, usage drops, current intact', async () => {
    // per-file override: rb keeps exactly 1 historic
    psql(`INSERT INTO avalon.retention_policies (uuid, object_uuid, shape, keep_versions, created_by, updated_by, version) VALUES ('${crypto.randomUUID()}', '${fixtures.rb}', 'by_count', 1, 'spec:s4', 'spec:s4', 1) ON CONFLICT DO NOTHING`);
    const usageBefore = Number(psql(`SELECT coalesce(sum(ov.size_bytes),0) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.namespace_uuid = '${nsUuid}' AND ov.deleted_at IS NULL AND o.deleted_at IS NULL`));
    await fireSweep(token);
    await waitFor('sweep effect on ra', async () => {
      const n = Number(psql(`SELECT count(*) FROM avalon.object_versions WHERE object_uuid = '${fixtures.ra}' AND deleted_at IS NULL`));
      return n === 4 ? true : false; // current + 3 historic
    }, 120000);
    // R1 — ra: exactly current + 3 newest historic; the oldest (seq 1) purged
    const raRows = psql(`SELECT string_agg(version_seq::text, ',' ORDER BY version_seq) FROM avalon.object_versions WHERE object_uuid = '${fixtures.ra}' AND deleted_at IS NULL`);
    assert.equal(raRows, '2,3,4,5', `ra must keep seq 2..5 (current + 3 newest historic) — got ${raRows}`);
    const purgedSeq1 = psql(`SELECT count(*) FROM avalon.object_versions WHERE object_uuid = '${fixtures.ra}' AND version_seq = 1 AND deleted_at IS NOT NULL`);
    assert.equal(Number(purgedSeq1), 1, 'the oldest version row must be soft-deleted by the sweep');
    // download of the purged version is gone for the user
    const deadVer = psql(`SELECT uuid FROM avalon.object_versions WHERE object_uuid = '${fixtures.ra}' AND version_seq = 1`);
    const dl = await rpc(token, 'files_download_version', { version_uuid: deadVer });
    assert.notEqual(dl.status, 200, 'the purged version must never be served again');
    // the current is byte-exact untouched
    const cur = await rpc(token, 'files_download_init', { object_uuid: fixtures.ra });
    assert.equal(cur.status, 200, 'current download must mint');
    const curDl = await fetch(`${BE_BASE}${cur.json.download_url}`, { headers: { cookie: `access_token=${token}` }, signal: AbortSignal.timeout(10_000) });
    assert.equal(Buffer.from(await curDl.arrayBuffer()).toString('utf8'), 'ra-v5-content-xxxx', 'current bytes must be v5 exact');
    // R3 — rb with override keep-1: exactly current + 1 historic (seq 5 current, seq 4 the only survivor)
    const rbRows = psql(`SELECT string_agg(version_seq::text, ',' ORDER BY version_seq) FROM avalon.object_versions WHERE object_uuid = '${fixtures.rb}' AND deleted_at IS NULL`);
    assert.equal(rbRows, '4,5', `rb override must keep exactly current + 1 historic — got ${rbRows}`);
    // R7 — usage dropped exactly by the purged bytes
    const usageAfter = Number(psql(`SELECT coalesce(sum(ov.size_bytes),0) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.namespace_uuid = '${nsUuid}' AND ov.deleted_at IS NULL AND o.deleted_at IS NULL`));
    assert.ok(usageAfter < usageBefore, `usage must drop after purge — before ${usageBefore} after ${usageAfter}`);
    const purgedBytes = Number(psql(`SELECT coalesce(sum(size_bytes),0) FROM avalon.object_versions WHERE object_uuid in ('${fixtures.ra}','${fixtures.rb}') AND deleted_at IS NOT NULL`));
    assert.equal(usageBefore - usageAfter, purgedBytes, 'the drop must equal exactly the purged bytes — live-query convergence, no counters');
  });

  // ── phase 2: global OFF — nothing ever purged ─────────────────────────────
  await gate('R5 retention OFF purges nothing however over-count', async () => {
    psql(`UPDATE avalon.retention_policies SET shape = 'off', keep_versions = NULL WHERE object_uuid IS NULL AND deleted_at IS NULL`);
    await uploadNewVersion(token, nsUuid, 'rc.txt', 'rc-v3-content-more!');
    await uploadNewVersion(token, nsUuid, 'rc.txt', 'rc-v4-content-evenmore');
    const before = Number(psql(`SELECT count(*) FROM avalon.object_versions WHERE object_uuid = '${fixtures.rc}' AND deleted_at IS NULL`));
    const trig = await fireSweep(token);
    // a negative proof is only sound when the sweep is PROVEN to have run:
    // the terminal row in chancellor.job_runs is that evidence — the exact
    // observability the maintenance plan gives an admin in production.
    await waitFor('terminal job_run of the off-phase sweep', async () => {
      const st = psql(`SELECT coalesce((SELECT status FROM chancellor.job_runs WHERE trigger_uuid = '${trig}' AND status IN ('succeeded','failed') ORDER BY created_at DESC LIMIT 1), '')`);
      return st ? true : false;
    }, 120000);
    const after = Number(psql(`SELECT count(*) FROM avalon.object_versions WHERE object_uuid = '${fixtures.rc}' AND deleted_at IS NULL`));
    assert.equal(after, before, `with retention OFF nothing must ever be purged — before ${before} after ${after}`);
  });

  // ── phase 3: global BY-DATE — aged historic purged, current NEVER ─────────
  await gate('R4+R6 by-date sweep: aged historic purged, aged current NEVER', async () => {
    psql(`UPDATE avalon.retention_policies SET shape = 'by_date', keep_interval = '1 day' WHERE object_uuid IS NULL AND deleted_at IS NULL`);
    // age ALL historic versions of rc 2 days back — and the CURRENT too (the binding test)
    psql(`UPDATE avalon.object_versions SET created_at = now() - interval '2 days' WHERE object_uuid = '${fixtures.rc}'`);
    const curUuidBefore = psql(`SELECT current_version_uuid FROM avalon.objects WHERE uuid = '${fixtures.rc}'`);
    await fireSweep(token);
    await waitFor('by-date purge of aged historic', async () => {
      const n = Number(psql(`SELECT count(*) FROM avalon.object_versions WHERE object_uuid = '${fixtures.rc}' AND deleted_at IS NULL`));
      return n === 1 ? true : false; // only the current survives
    }, 120000);
    const aliveRows = psql(`SELECT count(*) FROM avalon.object_versions WHERE object_uuid = '${fixtures.rc}' AND deleted_at IS NULL`);
    assert.equal(Number(aliveRows), 1, 'every aged historic must be purged — only the current survives');
    const curUuidAfter = psql(`SELECT current_version_uuid FROM avalon.objects WHERE uuid = '${fixtures.rc}'`);
    assert.equal(curUuidAfter, curUuidBefore, 'the current pointer must never move in a sweep');
    const curAlive = psql(`SELECT count(*) FROM avalon.object_versions WHERE uuid = '${curUuidBefore}' AND deleted_at IS NULL`);
    assert.equal(Number(curAlive), 1, 'THE CURRENT VERSION IS NEVER PURGED — even aged beyond the window (verbatim binding)');
    const cur = await rpc(token, 'files_download_init', { object_uuid: fixtures.rc });
    assert.equal(cur.status, 200, 'the current must still serve byte-exact');
  });

  // ── phase 4: quota — tiny override, block, headroom, counter, warnings ────
  await gate('Q2+Q3+Q4 quota block: exceeding upload refused 507-shaped, fitting upload lands, counter unmoved by the refusal', async () => {
    // deterministic construction: a filler object brings usage to EXACTLY
    // 4096 bytes, then the cap is 4180 — every assertion downstream becomes
    // exact arithmetic, never magnitude-dependent guesswork. The filler rides
    // the real upload path like every other byte of the proof.
    const usageZero = Number(psql(`SELECT coalesce(sum(ov.size_bytes),0) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.namespace_uuid = '${nsUuid}' AND ov.deleted_at IS NULL AND o.deleted_at IS NULL`));
    const fillerSize = 4096 - usageZero;
    assert.ok(fillerSize > 0, `pre-quota usage must be below 4096 for the deterministic construction — got ${usageZero}`);
    const filler = await uploadBytes(token, '', 'filler.bin', 'f'.repeat(fillerSize));
    assert.equal(filler.init.status, 200, 'filler init must mint pre-cap');
    await landBytes(token, filler, Buffer.from('f'.repeat(fillerSize)));
    const usageNow = Number(psql(`SELECT coalesce(sum(ov.size_bytes),0) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.namespace_uuid = '${nsUuid}' AND ov.deleted_at IS NULL AND o.deleted_at IS NULL`));
    assert.equal(usageNow, 4096, `filler must bring usage to exactly 4096 — got ${usageNow}`);
    // cap 4180: after the 20-byte fitting file lands, remaining is exactly
    // 64 bytes = 1.53% — deep inside the warning band (<=5%), safely above
    // critical (<=1%). Exact arithmetic, no band guessing.
    psql(`INSERT INTO avalon.quota_policies (uuid, namespace_uuid, cap_bytes, created_by, updated_by, version) VALUES ('${crypto.randomUUID()}', '${nsUuid}', 4180, 'spec:s4', 'spec:s4', 1) ON CONFLICT DO NOTHING`);
    // Q3 — a 20-byte file fits the headroom
    const small = await uploadBytes(token, '', 'small-fit.txt', '01234567890123456789');
    assert.equal(small.init.status, 200, `the fitting upload must still mint — got ${small.init.status}: ${small.init.text.slice(0, 160)}`);
    const smallUuid = await landBytes(token, small, Buffer.from('01234567890123456789'));
    assert.ok(smallUuid, 'the fitting upload must land');
    // Q2 — a 500-byte file exceeds: refused with a clear quota error
    const big = await uploadBytes(token, '', 'too-big.txt', 'x'.repeat(500));
    assert.notEqual(big.init.status, 200, 'the exceeding upload must be refused');
    assert.ok(big.init.text.includes('QUOTA_EXCEEDED') || big.init.text.includes('quota'), `the refusal must name quota — got ${big.init.text.slice(0, 200)}`);
    // Q4 — usage unmoved by the refusal
    const usageAfter = Number(psql(`SELECT coalesce(sum(ov.size_bytes),0) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.namespace_uuid = '${nsUuid}' AND ov.deleted_at IS NULL AND o.deleted_at IS NULL`));
    assert.equal(usageAfter, usageNow + 20, `the blocked upload must never move usage — expected ${usageNow + 20} got ${usageAfter}`);
    const bigExists = psql(`SELECT count(*) FROM avalon.objects WHERE namespace_uuid = '${nsUuid}' AND key = 'too-big.txt'`);
    assert.equal(Number(bigExists), 0, 'no object row must be born from the refused upload');
  });

  await gate('Q6 authoritative byte gate: underselling the declared size never bypasses the cap', async () => {
    // the init-time check trusts the DECLARED size — a malicious client can
    // declare 10 bytes and PUT 200. The ingest core is the single funnel both
    // surfaces ride, and it re-checks the REAL byte count: the refusal must
    // land there, with zero usage movement and zero object rows.
    const declared = 10;
    const realBytes = Buffer.from('x'.repeat(200), 'utf8');
    const init = await rpc(token, 'files_upload_init', { prefix: '', name: 'undersell.txt', mime: 'text/plain', size_bytes: declared });
    assert.equal(init.status, 200, `the small DECLARED size passes init honestly — got ${init.status}: ${init.text.slice(0, 160)}`);
    const usageBefore = Number(psql(`SELECT coalesce(sum(ov.size_bytes),0) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.namespace_uuid = '${nsUuid}' AND ov.deleted_at IS NULL AND o.deleted_at IS NULL`));
    const up = await fetch(`${BE_BASE}${init.json.upload_url}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
      body: realBytes,
      signal: AbortSignal.timeout(15_000),
    });
    const upText = await up.text();
    assert.notEqual(up.status, 200, `the byte leg must refuse the real-size overflow — got ${up.status}: ${upText.slice(0, 200)}`);
    assert.ok(upText.includes('QUOTA_EXCEEDED') || upText.includes('quota'), `the refusal must name quota — got ${upText.slice(0, 200)}`);
    const usageAfter = Number(psql(`SELECT coalesce(sum(ov.size_bytes),0) FROM avalon.object_versions ov JOIN avalon.objects o ON o.uuid = ov.object_uuid WHERE o.namespace_uuid = '${nsUuid}' AND ov.deleted_at IS NULL AND o.deleted_at IS NULL`));
    assert.equal(usageAfter, usageBefore, 'the undersell attempt must never move usage');
    const objExists = psql(`SELECT count(*) FROM avalon.objects WHERE namespace_uuid = '${nsUuid}' AND key = 'undersell.txt'`);
    assert.equal(Number(objExists), 0, 'no object row must be born from the undersold upload');
  });

  await gate('Q5 warn surface: percent + warn level reflect the thresholds at a nearly-full disk', async () => {
    const r = await rpc(token, 'files_usage', {});
    assert.equal(r.status, 200, 'usage must answer');
    const u = r.json;
    // exact construction arithmetic: usage 4116 / cap 4180 = 98.469…% used,
    // remaining 64 bytes = 1.53% — warning band, deterministically.
    assert.ok(u.percent_used > 98 && u.percent_used < 99, `percent must be the exact construction value ~98.47 — got ${u.percent_used}`);
    assert.equal(u.warn_level, 'warning', `a 1.53%-remaining disk must be exactly 'warning' — got ${u.warn_level}`);
  });
} finally {
  try { psql(`DELETE FROM avalon.retention_policies WHERE created_by = 'spec:s4'`);
    psql(`UPDATE chancellor.job_triggers SET deleted_at = now(), deleted_by = 'spec:s4' WHERE name LIKE 'drive-s4-sweep-%' AND deleted_at IS NULL`); } catch { /* best effort */ }
  try { psql(`DELETE FROM avalon.quota_policies WHERE created_by = 'spec:s4'`); } catch { /* best effort */ }
  try { psql(`UPDATE avalon.retention_policies SET shape = 'by_count', keep_versions = 3, keep_interval = NULL WHERE object_uuid IS NULL AND deleted_at IS NULL`); } catch { /* restore default */ }
  try { await destroyEphemeralActor(ACTOR); } catch { /* best effort */ }
}

console.log('\n═══ S-QUOTA+RETENTION spec results ═══');
for (const line of results) console.log(line);
console.log(failures === 0 ? '\nGREEN — all gates pass' : `\nRED — ${failures} gate(s) failing`);
process.exit(failures === 0 ? 0 : 1);
