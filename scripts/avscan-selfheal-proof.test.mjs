/**
 * avscan-selfheal-proof — OPZIONE B (user-ratified 2026-12-30): the scan
 * substrate self-heals when the avscan container is REMOVED mid-life.
 *
 * END-USER TRUTH under test: an uploaded file NEVER strands in scan-pending
 * even if the ephemeral avscan container is pruned while the fleet runs.
 * The waker (only docker.sock holder) recreates it from a byte-hardcoded
 * spec at the wake moment and starts it; the scan proceeds; the download
 * gate opens for clean content.
 *
 * RED at writing (pre-fix fleet): M3 times out — the wake fires, the old
 * waker answers "docker start failed" 404, the object stays pending.
 * GREEN post-fix: M3/M4/M5/M6 pass.
 *
 * Fixture honesty: `docker rm -f avscan` is the controlled destructive act
 * the user ordered protection against — executed on the dev fleet with the
 * backlog drained first; the healing under test is what restores it.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001';
const RUN_ID = Date.now().toString(36);
const ADMIN = `e2e_avsheal_${RUN_ID}`;

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, evidence) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; failures.push(name); console.log(`  FAIL ${name} — ${evidence}`); }
}
const docker = (args, timeout = 20000) => {
  try {
    return execFileSync('docker', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout, windowsHide: true }).trim();
  } catch { return null; }
};
function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql, encoding: 'utf8', timeout: 15000,
  });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr}`);
  return (r.stdout ?? '').trim();
}
async function waitFor(cond, timeoutMs, label) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const v = await cond();
    if (v) return v;
    await new Promise((r) => setTimeout(r, 3000));
  }
  return null;
}

async function main() {
  console.log('avscan-selfheal-proof — mid-life removal self-healing\n');
  const t0 = Date.now();

  // ── M1 preflight ─────────────────────────────────────────────────────────
  console.log('M1 preflight');
  const wakerRunning = docker(['inspect', '-f', '{{.State.Running}}', 'waker']) === 'true';
  check('M1a waker running', wakerRunning, 'waker not running — substrate broken before the test');
  const avscanPre = docker(['inspect', '-f', '{{.State.Status}}', 'avscan']);
  // informational, never a gate: when the container is already missing the
  // incident state is already the fixture — the heal measurement is identical.
  console.log(`  info M1b avscan pre-fixture status: ${avscanPre ?? 'ABSENT (incident state already in place)'}`);
  // drain guard: refuse the destructive fixture while scan work is mid-flight
  // young-pending only: pre-incident stranded corpses (consumed-and-lost in the
  // pre-heal era) are evidence of the bug, never in-flight work to protect
  const pendingPre = Number(psql(`SELECT count(*) FROM avalon.object_versions WHERE scan_state='pending' AND deleted_at IS NULL AND created_at > now() - interval '10 minutes'`) || 0);
  check('M1c scan backlog empty before destructive fixture', pendingPre === 0, `${pendingPre} versions still pending — refusing to remove mid-flight work`);
  if (!wakerRunning || pendingPre !== 0) {
    console.log('preflight failed — aborting before any destructive action');
    process.exit(1);
  }

  // ── M2 controlled destructive fixture: prune-shape removal ───────────────
  if (avscanPre !== null) {
    console.log('M2 destructive fixture: docker rm -f avscan (the prune shape)');
    docker(['rm', '-f', 'avscan']);
  } else {
    console.log('M2 fixture skipped — container already absent (the incident shape is the starting state)');
  }
  const goneAfterRm = docker(['inspect', '-f', '{{.State.Status}}', 'avscan']) === null;
  check('M2 avscan absent at measurement start (fixture applied)', goneAfterRm, 'container still present');
  if (!goneAfterRm) { console.log('fixture failed — aborting'); process.exit(1); }

  // ── M3 end-user act: upload through the real gateway, measure scan ───────
  console.log('M3 upload reale + misura scan (timeout 240s)');
  const adminActor = await mintEphemeralAdminActor(ADMIN);
  const token = await loginActor({ username: adminActor.username, password: adminActor.password });
  const authHeaders = { authorization: `Bearer ${token}` };
  const api = async (method, path, body) => {
    const res = await fetch(`${BE}${path}`, {
      method,
      headers: { 'content-type': 'application/json', ...authHeaders },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* non-json */ }
    return { status: res.status, json, text };
  };

  // the actor's OWN personal drive namespace — the real end-user path (a user
  // uploading to "I Miei File"). Auto-provisioned by the platform at actor
  // creation, resolved by owner. Measured: entity-create of probe namespaces
  // returns 201 but never materializes a row (era-drift of the spec harness —
  // the personal-drive path is the user truth anyway).
  const actorUuid = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username='${adminActor.username}' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`);
  // JIT provisioning trigger: the personal-<user> namespace materializes at
  // the first touch of the files surface (files-browser doctrine) — the raw
  // SQL-minted test actor never fired the user-created event, so the spec
  // performs the same first-touch a real user's first login does.
  await api('POST', '/svc/avalon/api/v1/actions/files_tree', {});
  const namespaceUuid = await waitFor(() => {
    const row = psql(`SELECT uuid FROM avalon.namespaces WHERE owner_user_uuid='${actorUuid}' AND status='active' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`);
    return row.length > 10 ? row : null;
  }, 30000, 'personal namespace provisioning');
  check('M3a personal drive namespace resolved', !!namespaceUuid, `no personal namespace for actor ${actorUuid}`);

  const content = Buffer.from(`selfheal-probe-${RUN_ID}-${'x'.repeat(2200)}`);
  const mint = await api('POST', '/svc/avalon/api/v1/actions/create_presigned_upload_url', {
    namespace_uuid: namespaceUuid,
    key: `selfheal-${RUN_ID}.txt`,
    mime: 'text/plain',
    size_bytes: content.length,
  });
  const ticket = mint.json?.ticket ?? mint.json?.data?.ticket;
  check('M3b upload ticket minted', !!ticket, `status=${mint.status} body=${mint.text.slice(0, 200)}`);

  const up = await fetch(`${BE}/svc/avalon/api/v1/actions/upload_object?ticket=${encodeURIComponent(ticket ?? '')}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', ...authHeaders },
    body: content,
    signal: AbortSignal.timeout(15000),
  });
  const upText = await up.text();
  let upJson = null;
  try { upJson = JSON.parse(upText); } catch { /* non-json */ }
  check('M3c upload accepted', up.status === 200 || up.status === 201, `status=${up.status} body=${upText.slice(0, 200)}`);

  const versionUuid = upJson?.version_uuid ?? upJson?.data?.version_uuid ?? null;
  const objectUuid = upJson?.object_uuid ?? upJson?.data?.object_uuid ?? null;
  console.log('  upload response keys:', upJson ? Object.keys(upJson).join(',') : 'non-json', '— version:', versionUuid);

  let healed = null;
  if (versionUuid) {
    healed = await waitFor(() => {
      const row = psql(`SELECT scan_state FROM avalon.object_versions WHERE uuid='${versionUuid}'`);
      return row === 'clean' || row === 'infected' ? row : null;
    }, 240000, 'scan verdict');
    const stateNow = psql(`SELECT scan_state FROM avalon.object_versions WHERE uuid='${versionUuid}'`);
    check('M3b scan verdict reached after mid-life removal (self-heal worked)', healed !== null,
      `scan_state='${stateNow}' after 240s — the upload stranded in scan-pending`);
  } else {
    check('M3b scan verdict reached after mid-life removal (self-heal worked)', false,
      'no version uuid in upload response — cannot measure the scan path');
  }

  // ── M4 container rebirth + compose adoption ──────────────────────────────
  console.log('M4 rinascita container + adozione compose');
  const rebornStatus = docker(['inspect', '-f', '{{.State.Status}}', 'avscan']);
  check('M4a avscan container exists again', rebornStatus !== null, 'container still missing');
  const project = docker(['inspect', '-f', '{{index .Config.Labels "com.docker.compose.project"}}', 'avscan']);
  check('M4b compose adoption: prime-infra project label present', project === 'prime-infra', `label='${project}' — compose up would conflict on the name`);
  const composePs = docker(['compose', '-f', 'D:/git/primebrick/primebrick-workspace/infra/docker-compose.postgres.yml', 'ps', 'avscan', '--format', '{{.Name}}']);
  check('M4c compose ps sees avscan as its own service', (composePs ?? '').includes('avscan'), `compose ps='${composePs}'`);

  // ── M5 env parity: waker env carries the AVSCAN_* values ────────────────
  console.log('M5 env parity waker');
  const inWaker = docker(['inspect', '-f', '{{range .Config.Env}}{{println .}}{{end}}', 'waker']) ?? '';
  for (const key of ['AVSCAN_DATABASE_URL', 'AVSCAN_SEAWEEDFS_ACCESS_KEY', 'AVSCAN_SEAWEEDFS_SECRET_KEY']) {
    const found = inWaker.split('\n').find((l) => l.startsWith(`${key}=`));
    check(`M5 ${key} present in waker env`, !!found, 'missing — creation would refuse or misconfigure');
  }

  // ── M6 prova del 9 end-user: the download gate opens for clean content ───
  console.log('M6 download gate (prova del 9)');
  if (healed === 'clean' && versionUuid) {
    // ticketed download — same governed bytepath as upload: mint the download
    // ticket, then pull the bytes. The scan gate lives on this path.
    const dlMint = await api('POST', '/svc/avalon/api/v1/actions/create_presigned_download_url', { object_uuid: objectUuid });
    const dlTicket = dlMint.json?.ticket ?? dlMint.json?.data?.ticket;
    if (!dlTicket) {
      check('M6 download serves the scanned file (gate open for clean)', false, `download ticket mint failed: status=${dlMint.status} body=${dlMint.text.slice(0, 150)}`);
    } else {
      const dl = await fetch(`${BE}/svc/avalon/api/v1/actions/download_object?ticket=${encodeURIComponent(dlTicket)}`, {
        headers: authHeaders,
        signal: AbortSignal.timeout(15000),
      });
      const body = await dl.text();
      check('M6 download serves the scanned file (gate open for clean)', dl.status === 200 && body.includes(`selfheal-probe-${RUN_ID}`),
        `status=${dl.status} body-head=${body.slice(0, 120)}`);
    }
  } else {
    check('M6 download serves the scanned file (gate open for clean)', false, `no clean verdict (healed=${healed}) — gate test not applicable`);
  }

  // ── cleanup ──────────────────────────────────────────────────────────────
  try { await destroyEphemeralActor(adminActor); } catch { /* best-effort */ }
  console.log(`\n${pass} passed, ${fail} failed (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  if (failures.length) console.log('failed:', failures.join(' | '));
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error('spec fatal:', e?.message ?? e); process.exit(1); });
