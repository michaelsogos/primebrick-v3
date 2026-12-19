/**
 * Cross-lane verification spec — authenticated proxy completion for ephemeral actors.
 *
 * Origin: ai-module-vertical-stream lane anomalia #3 — the remote console mount
 * regression appeared after the storage-lane proxy commits (d85143f/abbd026)
 * whose runtime verification was explicitly pending. Their hypothesis: org
 * resolution for freshly-minted actors (possibly without org match) hangs or
 * 401s a mount-init call, leaving mountPage's promise unsettled forever.
 *
 * End-user result pinned here (never mechanism): every authenticated call a
 * freshly-minted ephemeral actor makes through the BE proxy — module discovery,
 * service openapi, module-assets chunk manifest, entity list, POST round-trip —
 * COMPLETES within a hard time bound with a definitive HTTP status. A hang or
 * an infinite pending state is the bug signature this spec exists to catch.
 *
 * Statically proven in TIC (plan receipts): the org-resolution block cannot
 * throw out of its try/catch and a miss yields null-continue — but static
 * reading is not evidence. This spec is the empirical verdict, and stays as
 * the permanent regression net for the proxy hop.
 *
 * Run: node --test scripts/proxy-authenticated-completion.test.mjs  (real stack required)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync } from 'node:child_process';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE = 'http://localhost:3001';
const HARD_BOUND_MS = 10000; // any single call exceeding 10s is a hang signature
const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();

/** Timed proxied call — resolves with {status, ms, hung} and NEVER itself hangs. */
async function timedCall(token, method, path, body) {
  const started = Date.now();
  const headers = { cookie: `access_token=${token}` };
  let payload;
  if (body !== undefined) {
    payload = JSON.stringify(body);
    headers['content-type'] = 'application/json';
  }
  try {
    const res = await fetch(`${BE}${path}`, { method, headers, body: payload, signal: AbortSignal.timeout(HARD_BOUND_MS) });
    await res.arrayBuffer(); // consume fully — a truncated/stalled body leg is part of the measurement
    return { status: res.status, ms: Date.now() - started, hung: false };
  } catch (err) {
    return { status: 0, ms: Date.now() - started, hung: true, error: String(err).slice(0, 120) };
  }
}

test('authenticated proxy completion: every call of a fresh ephemeral actor completes bounded', async () => {
  const actor = await mintEphemeralAdminActor();
  const token = await loginActor(actor);
  assert.ok(token, 'ephemeral actor login must succeed');

  // G1 — document which org path the actor exercises (match vs miss) — evidence, not assumption
  const jwtPayload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
  const ownerOrg = jwtPayload.owner ?? null;
  assert.ok(ownerOrg, 'JWT must carry the owner claim');
  const orgRow = psql(`select count(*) from public.organizations where idp_name='${ownerOrg}'`);
  console.log(`[evidence] actor org '${ownerOrg}' — organizations match rows: ${orgRow} (${orgRow === '0' ? 'MISS' : 'MATCH'} path exercised)`);

  // G2 — module discovery (the FE shell call that starts the mount chain)
  const modules = await timedCall(token, 'GET', '/api/v1/modules');
  assert.equal(modules.hung, false, `modules discovery must not hang (${modules.ms}ms${modules.error ? ' — ' + modules.error : ''})`);
  assert.equal(modules.status, 200, `modules must be 200 for admin actor, got ${modules.status} in ${modules.ms}ms`);

  // G3 — service openapi through the proxy for both lane-relevant services
  for (const svc of ['ai', 'storage']) {
    const r = await timedCall(token, 'GET', `/svc/${svc}/api/v1/openapi.json`);
    assert.equal(r.hung, false, `/svc/${svc} openapi must not hang (${r.ms}ms)`);
    assert.equal(r.status, 200, `/svc/${svc} openapi must be 200, got ${r.status} in ${r.ms}ms`);
  }

  // G4 — module-assets chunk manifest leg (the exact remote-mount resource family)
  const sha = await timedCall(token, 'GET', '/svc/ai/api/v1/module-assets/ai-pages.sha256');
  assert.equal(sha.hung, false, `module-assets sha256 must not hang (${sha.ms}ms)`);
  assert.equal(sha.status, 200, `module-assets sha256 must be 200, got ${sha.status} in ${sha.ms}ms`);
  const chunk = await timedCall(token, 'GET', '/svc/ai/api/v1/module-assets/ai-pages.js');
  assert.equal(chunk.hung, false, `module-assets chunk js must not hang (${chunk.ms}ms)`);
  assert.equal(chunk.status, 200, `module-assets chunk js must be 200, got ${chunk.status} in ${chunk.ms}ms`);

  // G5 — entity list round-trip through the proxy (exercises org-resolution + serialization on a data route)
  const list = await timedCall(token, 'GET', '/svc/storage/api/v1/entities/namespace/list');
  assert.equal(list.hung, false, `entity list must not hang (${list.ms}ms)`);
  assert.ok([200, 403].includes(list.status), `entity list must yield a definitive status, got ${list.status} in ${list.ms}ms`);

  // G6 — POST through the proxy (exercises the byte-transparency body leg)
  const post = await timedCall(token, 'POST', '/svc/storage/api/v1/entities/namespace/list', { filters: [], page_size: 1 });
  assert.equal(post.hung, false, `POST entity list must not hang (${post.ms}ms)`);
  assert.ok(post.status !== 0, `POST must produce a definitive status, got ${post.status}`);

  // G7 — repetition stability: the same call fired 3× must never degrade into a stall
  for (let i = 0; i < 3; i++) {
    const r = await timedCall(token, 'GET', '/api/v1/modules');
    assert.equal(r.hung, false, `repetition ${i + 1} of modules must not hang (${r.ms}ms)`);
    assert.ok(r.ms < HARD_BOUND_MS, `repetition ${i + 1} must stay bounded (${r.ms}ms)`);
  }

  await destroyEphemeralActor(actor).catch(() => {});
});
