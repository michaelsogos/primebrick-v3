/**
 * GALAHAD-RENAME — the KMS microservice lives under its arthurian identity:
 * the end-user truths of the T5 migration (feature-field-security-fle —
 * user-ratified naming 2026-12-18: KMS→galahad, the pure knight, sole
 * worthy custodian; inserted before scale-to-zero slice 2 because every
 * further slice would harden the old name in new surfaces).
 *
 * ONE end user: THE OPERATOR (and the platform that serves them):
 *   R1  the service answers through the gateway under the NEW identity —
 *       /svc/galahad/... responds healthy and truthful, same surface as
 *       before, zero operator-visible change except the name.
 *   R2  the OLD identity is dead — /svc/kms/... does not answer. A ghost
 *       identity serving alongside would be a forked custody surface —
 *       the worst outcome a rename can produce.
 *   R3  the custody DATA survived the schema rename: the PG schema is
 *       galahad, the root anchor and the crypto keys are still there —
 *       a rename that loses the custody chain is not a rename, it is a
 *       destruction.
 *   R4  the operator is not denied: an admin actor invoking the custody
 *       surface is not bounced by RBAC — the permission family migrated
 *       (galahad.*) and the grants followed. Behavioral truth, never a
 *       row-count.
 *   R5  the docker-dev posture is continuous: container primebrick-galahad
 *       runs and owns the published port; primebrick-kms does not exist.
 *       The containerized way of working survives the rename.
 *   R6  the service registry carries galahad and no kms row — the
 *       discovery surface the gateway derives from is clean.
 *   R7  construction-level coherence: no wire consumer in the platform
 *       sources still addresses /svc/kms — the FE custody page, the
 *       ceremony dialog, the workspace specs. Static enforcement gate,
 *       labeled as such.
 *
 * RED-state at writing (2026-12-18): everything fails — nothing is
 * renamed yet. The negative gates (R2/R3-absence/R6-absence) are the
 * non-vacuity anchors: they pass trivially pre-migration only for the
 * OLD name and must FLIP — a spec that cannot fail proves nothing.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_galahad_admin';

function docker(args, allowFail = false) {
  const r = spawnSync('docker', args, { encoding: 'utf-8', timeout: 20000 });
  if (r.status !== 0 && !allowFail) throw new Error(`docker ${args.join(' ')} failed: ${r.stderr}`);
  return (r.stdout ?? '').trim();
}
function psql(sql) {
  return execSync(
    `docker exec primebrick-postgres-18 psql -U primebrick -d primebrick -t -A -c "${sql.replace(/"/g, '\\"')}"`,
    { encoding: 'utf-8', timeout: 15000 },
  ).trim();
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let adminToken = '';

before(async () => {
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
});

after(async () => {
  await destroyEphemeralActor(ADMIN).catch(() => {});
});

async function svcAction(serviceCode, action) {
  const res = await fetch(`${BE}/svc/${serviceCode}/api/v1/actions/${action}`, {
    headers: { authorization: `Bearer ${adminToken}`, 'content-type': 'application/json' },
    signal: AbortSignal.timeout(20000),
  }).catch((e) => ({ status: 0, error: e.message }));
  return res;
}

// ── R1 — the new identity answers through the gateway ─────────────────────
test('R1: /svc/galahad custody status answers 200 with the truth shape', async () => {
  // the operator path exactly as the custody dashboard drives it. Boot of a
  // freshly renamed service can lag the migration — the truth includes the
  // platform converging, so the probe tolerates the convergence window.
  const deadline = Date.now() + 120000;
  let last = 0;
  while (Date.now() < deadline) {
    const res = await svcAction('galahad', 'kms-status');
    if (res.status === 200) {
      const body = await res.json().catch(() => null);
      assert.ok(body && typeof body === 'object', 'the status answer must carry the custody truth body');
      return;
    }
    last = res.status;
    await sleep(2500);
  }
  assert.fail(`the renamed service never answered healthy through the gateway — last status ${last}`);
});

// ── R2 — the old identity is dead ─────────────────────────────────────────
test('R2: /svc/kms does not answer — no ghost custody surface', async () => {
  const res = await svcAction('kms', 'kms-status');
  assert.notStrictEqual(res.status, 200,
    'the old kms identity must NOT serve — a ghost alongside galahad forks the custody surface');
});

// ── R3 — the custody data survived ────────────────────────────────────────
test('R3: schema galahad carries the living custody chain, schema kms is gone', () => {
  const schemas = psql("SELECT schema_name FROM information_schema.schemata WHERE schema_name IN ('kms','galahad') ORDER BY 1");
  assert.ok(schemas.split('\n').includes('galahad'), `schema galahad must exist — got: [${schemas}]`);
  assert.ok(!schemas.split('\n').includes('kms'), `schema kms must be GONE — a leftover schema is a ghost custody surface. got: [${schemas}]`);
  // the custody chain is data, not structure: the root anchor born at
  // genesis and the generation keys must still be rows — a migration that
  // recreated empty structure instead of renaming would silently destroy
  // the chain (every sealed field in the platform would be dead ciphertext)
  const anchor = psql('SELECT count(*) FROM galahad.root_anchor');
  assert.ok(Number(anchor) > 0, 'the root anchor must survive the rename — the custody chain is not structure, it is rows');
  // harness repair ledgered 2026-12-18: the original assertion probed
  // galahad.crypto_keys — a wrong assumption, empirically falsified:
  // crypto_keys is a PER-CONSUMER-SERVICE table (crm/storage/herald own
  // theirs), the custody service never had one. The correct survival proof
  // is the data born in the kms era: the ceremony ledger (the forensic
  // chain of every custody ceremony) and the rotation rows (the generation
  // state machine) — measured live in dev: 52 ledger rows, 5 rotations.
  const ledger = psql('SELECT count(*) FROM galahad.ceremony_ledger');
  assert.ok(Number(ledger) > 0, 'the ceremony ledger must survive the rename — the forensic custody chain is rows, not structure');
  const rotations = psql('SELECT count(*) FROM galahad.rotation');
  assert.ok(Number(rotations) > 0, 'the rotation state rows must survive the rename — the generation chain is not recreatable');
});

// ── R4 — the operator is not denied (behavioral RBAC) ─────────────────────
test('R4: an admin actor is not bounced from the custody surface', async () => {
  const res = await svcAction('galahad', 'kms-status');
  assert.ok(res.status !== 401 && res.status !== 403,
    `the permission family migration must not strand the operator — got ${res.status} (RBAC denial means the galahad.* grants did not follow)`);
  assert.strictEqual(res.status, 200, `the behavioral truth is a working surface — got ${res.status}`);
});

// ── R5 — docker-dev continuity ────────────────────────────────────────────
test('R5: container primebrick-galahad runs and owns 3100; primebrick-kms is absent', () => {
  const state = docker(['inspect', '-f', '{{.State.Status}}', 'primebrick-galahad'], true);
  assert.strictEqual(state, 'running', 'the renamed service must run as container primebrick-galahad');
  const ports = docker(['port', 'primebrick-galahad']);
  assert.match(ports, /3100\/tcp\s*->/, `port 3100 must be published by the galahad container — got: ${ports || '(none)'}`);
  const ghost = docker(['inspect', '-f', '{{.State.Status}}', 'primebrick-kms'], true);
  assert.strictEqual(ghost, '', 'container primebrick-kms must not exist anymore — not even stopped');
});

// ── R6 — the registry is clean ────────────────────────────────────────────
test('R6: service_registry carries galahad, no kms row', () => {
  const rows = psql("SELECT code FROM public.service_registry WHERE code IN ('kms','galahad') ORDER BY 1");
  const list = rows ? rows.split('\n') : [];
  assert.ok(list.includes('galahad'), `registry must carry galahad — got: [${rows}]`);
  assert.ok(!list.includes('kms'), `registry must NOT carry the ghost kms row — got: [${rows}]`);
});

// ── R7 — construction-level coherence of wire consumers (static gate) ─────
test('R7: no platform source still addresses the /svc/kms wire path', () => {
  // static enforcement, labeled as such: the behavioral truth is R1/R2 —
  // this gate is the construction-time net that keeps future consumers
  // from re-introducing the dead path.
  const consumers = [
    'D:/git/primebrick/primebrick-fe-v3/src/lib/components/kms-custody/KmsCeremonyDialog.svelte',
    'D:/git/primebrick/primebrick-fe-v3/src/routes/(app)/system/settings/custody/+page.svelte',
  ];
  for (const file of consumers) {
    const src = readFileSync(file, 'utf-8');
    assert.ok(!src.includes('/svc/kms'), `${file} still addresses the dead /svc/kms wire path`);
    assert.ok(src.includes('/svc/galahad'), `${file} must address the galahad wire path`);
  }
});
