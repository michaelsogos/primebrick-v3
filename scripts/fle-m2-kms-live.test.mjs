/**
 * FLE M2 — end-user live proof of the KMS microservice on the real dev
 * stack (RED spec, pre-implementation).
 *
 * The result as the platform operator sees it, never the mechanism:
 *   1. boot the real KMS service against the dev substrate (PG 18, Redis,
 *      NATS) — auto-genesis happens by itself: the mesh carries a root,
 *      no anchor exists yet;
 *   2. pre-anchor: a consumer-side wrap attempt is REFUSED with the
 *      codified RFC7807 custody error — never a silent degenerate path;
 *   3. the anchor ceremony completes through the real HTTP API
 *      (initiate → VL1 → VL2×2 — codes observed via the dev mail channel);
 *   4. post-commit: wrap/unwrap respond — roundtrip real key material;
 *   5. total restart of the KMS process: the mesh still carries the root —
 *      ops never depended on the service being alive (piece 1 economics).
 *
 * Pattern: object-storage-contract.test.mjs precedent — node:test + live
 * substrate. Requires dev docker stack running; spawns the real service
 * process like boot-orchestration fixtures do.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { join } from 'node:path';

const WORKSPACE_ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const KMS_DIR = join(WORKSPACE_ROOT, '..', 'primebrick-us-v3', 'kms');
const KMS_PORT = 3100; // fixture port — never the prod range

const api = async (path, opts = {}) => {
  const res = await fetch(`http://127.0.0.1:${KMS_PORT}${path}`, {
    ...opts,
    headers: { 'content-type': 'application/json', ...(opts.headers ?? {}) },
  });
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, body, text };
};

test('FLE M2 end-to-end — genesis, fail-closed custody, ceremony, mesh survival', async (t) => {
  // boot the real service process
  const proc = spawn('bun', ['src/index.ts'], {
    cwd: KMS_DIR,
    env: { ...process.env, PORT: String(KMS_PORT), KMS_FIXTURE: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let bootLog = '';
  proc.stdout.on('data', (d) => { bootLog += d; });
  proc.stderr.on('data', (d) => { bootLog += d; });
  t.after(() => { try { proc.kill('SIGTERM'); } catch { /* already down */ } });

  // wait for health — the service is up when it says so, never on a timer guess
  let up = false;
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${KMS_PORT}/health`);
      if (res.ok) { up = true; break; }
    } catch { /* not yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  assert.ok(up, `KMS service never became healthy — boot log tail: ${bootLog.slice(-400)}`);

  await t.test('auto-genesis: mesh populated on first boot, anchor NOT sealed', async () => {
    const status = await api('/api/v1/actions/kms-status');
    assert.equal(status.status, 200, `status endpoint responds — got ${status.status}: ${status.text.slice(0, 200)}`);
    assert.equal(status.body.mesh_root_present, true, 'auto-genesis populated the mesh');
    assert.equal(status.body.anchor_sealed, false, 'pre-ceremony: no anchor — vacuous durability window');
    assert.equal(status.body.generation, 1, 'genesis generation is 1');
  });

  await t.test('FAIL-CLOSED pre-anchor: wrap refused with codified RFC7807 error', async () => {
    const res = await api('/api/v1/actions/kms-wrap-probe', { method: 'POST', body: '{}' });
    assert.equal(res.status, 400, 'refused — never a silent degenerate path');
    assert.match(res.text, /application\/problem\+json|FLE_CUSTODY_UNSEALED/, 'codified custody error shape');
  });

  let ceremonyCodes;
  await t.test('ceremony completes via real API: initiate → VL1 → VL2×2 → committed', async () => {
    const init = await api('/api/v1/actions/kms-ceremony-initiate', {
      method: 'POST',
      body: JSON.stringify({ recipients: ['a@x.test', 'b@x.test', 'c@x.test'] }),
    });
    assert.equal(init.status, 200, `initiate responds — got ${init.status}: ${init.text.slice(0, 200)}`);
    // dev fixture channel: the KMS_FIXTURE mode exposes confirmation codes
    // through the fixture-out endpoint standing in for the mailbox — in
    // production these ONLY exist inside the emails.
    const out = await api('/api/v1/actions/kms-fixture-outbox');
    assert.equal(out.status, 200);
    ceremonyCodes = out.body.codes;
    assert.equal(ceremonyCodes.length, 3, 'three shares distributed');

    const vl1 = await api('/api/v1/actions/kms-ceremony-vl1-ack', { method: 'POST', body: '{}' });
    assert.equal(vl1.status, 200);

    for (const [index, code] of [[1, ceremonyCodes[0]], [2, ceremonyCodes[1]]]) {
      const vl2 = await api('/api/v1/actions/kms-ceremony-vl2-confirm', {
        method: 'POST',
        body: JSON.stringify({ share_index: index, code }),
      });
      assert.equal(vl2.status, 200, `VL2 confirm ${index} accepted`);
    }

    const status = await api('/api/v1/actions/kms-status');
    assert.equal(status.body.anchor_sealed, true, 'K=2 threshold committed the anchor');
  });

  let wrappedBlob;
  await t.test('post-commit: wrap/unwrap respond — real key material roundtrip', async () => {
    const wrap = await api('/api/v1/actions/kms-wrap-probe', { method: 'POST', body: '{}' });
    assert.equal(wrap.status, 200, 'wrap now responds');
    assert.match(wrap.body.wrapped, /^wrapped:v1:1:/, 'self-describing blob, current generation');
    wrappedBlob = wrap.body.wrapped;
    const unwrap = await api('/api/v1/actions/kms-unwrap-probe', {
      method: 'POST',
      body: JSON.stringify({ wrapped: wrappedBlob }),
    });
    assert.equal(unwrap.status, 200);
    assert.equal(unwrap.body.roundtrip_ok, true, 'material lossless');
  });

  await t.test('mesh survival: KMS process death does not stop custody ops (piece 1 economics)', async () => {
    proc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 1500));
    // the mesh check is direct: a consumer-side probe against the mesh
    // rendezvous still finds the root — the service being down is irrelevant
    // to steady-state custody. Verified via Redis rendezvous key presence.
    const redis = spawnSync('docker', ['exec', 'primebrick-redis', 'redis-cli', '--scan', '--pattern', 'kms:mesh:*'], {
      encoding: 'utf8', timeout: 10000,
    });
    assert.ok((redis.stdout ?? '').trim().length > 0, 'mesh rendezvous survives service death');
  });
});
