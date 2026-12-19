/**
 * PRIVACY B1 — migration driver: seal the pre-existing plaintext provider
 * api_keys through the GOVERNED WRITE PATH (expand-migrate-contract, the
 * "migrate" step). Memory-to-memory: plaintext is read from the base column,
 * PUT through the entity API (which seals it into providers_pii via the FLE
 * write path), and never persisted anywhere. No custom sealing — the same
 * machinery production writes use.
 *
 * Run AFTER: entity flip deployed + patch A expand applied.
 * Run BEFORE: patch B contract (drop base api_key column).
 *
 * Proof output: per-row uuid + sha256(plaintext) — matched against the
 * pre-capture hashes by the operator/spec ledger, and the ext ciphertext
 * shape verified row by row. Plaintext is NEVER printed.
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';

const pg = (sql) => {
  const res = spawnSync('docker', [
    'exec', 'primebrick-postgres-18',
    'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql,
  ], { encoding: 'utf8', timeout: 15000 });
  if (res.status !== 0) throw new Error(`psql failed: ${res.stderr?.slice(0, 300)}`);
  return (res.stdout ?? '').trim();
};

const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');

const main = async () => {
  // 1. read plaintext keys (memory only — never logged, never written)
  const raw = pg(`SELECT uuid || '|' || version || '|' || api_key FROM emailsender.providers WHERE api_key IS NOT NULL`);
  const rows = raw.split('\n').filter(Boolean).map((line) => {
    const sep = line.indexOf('|');
    const sep2 = line.indexOf('|', sep + 1);
    return { uuid: line.slice(0, sep), version: Number(line.slice(sep + 1, sep2)), api_key: line.slice(sep2 + 1) };
  });
  console.log(`migration: ${rows.length} plaintext provider keys to seal`);
  if (rows.length === 0) { console.log('nothing to do'); return; }

  // 2. authenticated actor
  const actor = await mintEphemeralAdminActor('b1-migration-actor');
  const token = await loginActor(actor);
  const api = async (path, opts = {}) => {
    const res = await fetch(`${BE_BASE}/svc/emailsender${path}`, {
      ...opts,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}`, ...(opts.headers ?? {}) },
    });
    const text = await res.text();
    return { status: res.status, text };
  };

  try {
    for (const row of rows) {
      const preHash = sha256(row.api_key);
      // 3. PUT the same plaintext through the governed write path — seals into ext
      const res = await api(`/api/v1/entities/provider/${row.uuid}`, {
        method: 'PUT',
        body: JSON.stringify({ entity: { uuid: row.uuid, version: row.version, api_key: row.api_key } }),
      });
      if (!(res.status === 200 || res.status === 204)) {
        throw new Error(`seal PUT failed for ${row.uuid}: ${res.status} ${res.text.slice(0, 200)}`);
      }
      // 4. verify ext ciphertext exists with the right shape
      const ext = pg(`SELECT api_key FROM emailsender.providers_pii WHERE entity_uuid='${row.uuid}'`);
      const ok = ext.startsWith('enc:v1:') && !ext.includes(row.api_key);
      console.log(`${row.uuid} sha256(pre)=${preHash} ext=${ok ? 'SEALED enc:v1' : 'MISSING/BAD: ' + ext.slice(0, 40)}`);
      if (!ok) throw new Error(`ext ciphertext missing or malformed for ${row.uuid}`);
    }
    console.log('migration sealing complete — verify open-fidelity before patch B');
  } finally {
    await destroyEphemeralActor(actor.username).catch(() => {});
  }
};

main().catch((err) => { console.error('MIGRATION FAILED:', err.message); process.exit(1); });
