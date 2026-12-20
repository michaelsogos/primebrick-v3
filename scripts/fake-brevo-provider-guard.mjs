/**
 * fake-brevo provider guard — the anti-clobbering contract for every harness
 * that repoints the herald brevo provider at a fake transport.
 *
 * THE DEFECT THIS KILLS (2026-12-20, user blocked in the prova del 9): every
 * baptism/S-suite wrote `api_key: 'fake'` into the SHARED fleet singleton and
 * restored nothing — the real Brevo key was overwritten with the literal
 * string "fake" and every real email in the fleet died with `unauthorized -
 * Key not found`. The api_key is write-only by design (never travels read
 * paths), so no API-based snapshot can preserve it — but the FLE ciphertext
 * round-trips opaquely: same subject uuid, same DEK chain, zero plaintext
 * exposure. Snapshot BEFORE the first repoint, restore in after() — even on
 * failure paths (after() always runs in node:test).
 *
 * Caveat honestly documented: the guard preserves whatever state exists when
 * it runs — if the fleet is ALREADY clobbered it restores the clobbered
 * state. The fix is forward-looking: once the real key is rewritten, no
 * harness can destroy it again.
 */
import { spawnSync } from 'node:child_process';

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql, encoding: 'utf8', timeout: 15000,
  });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr}`);
  return (r.stdout ?? '').trim();
}

/** Snapshot the live brevo provider row + its sealed key ciphertext.
 *  Returns null when no provider row exists (a fresh fleet — restore then
 *  means deleting the test-created row). */
export function snapshotBrevoProvider() {
  const row = psql(`SELECT uuid || '|' || COALESCE(api_endpoint,'') || '|' || COALESCE(from_email,'') || '|' || COALESCE(from_name,'') || '|' || COALESCE(reply_to,'') FROM herald.providers WHERE provider='brevo' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`);
  if (!row) return null;
  const [uuid, api_endpoint, from_email, from_name, reply_to] = row.split('|');
  const ciphertext = psql(`SELECT api_key FROM herald.providers_pii WHERE entity_uuid='${uuid}' LIMIT 1`);
  return { uuid, api_endpoint, from_email, from_name, reply_to, ciphertext: ciphertext || null };
}

function sqlq(v) { return v.replace(/'/g, "''"); }

/** Restore the snapshot — direct SQL on both halves: the public row (endpoint
 *  and sender identity) and the sealed ciphertext. Never through the entity
 *  write path: writing there would re-seal whatever string it is given,
 *  double-encrypting the opaque ciphertext into permanent garbage. */
export function restoreBrevoProvider(snap) {
  if (!snap) return;
  if (!snap.ciphertext && !snap.uuid) return;
  const exists = psql(`SELECT count(*) FROM herald.providers WHERE uuid='${snap.uuid}'`);
  if (exists === '0') return; // the row the snapshot belongs to is gone — nothing honest to do
  psql(`UPDATE herald.providers SET api_endpoint='${sqlq(snap.api_endpoint)}', from_email='${sqlq(snap.from_email)}', from_name='${sqlq(snap.from_name)}', reply_to='${sqlq(snap.reply_to)}', updated_at=now() WHERE uuid='${snap.uuid}'`);
  if (snap.ciphertext) {
    psql(`UPDATE herald.providers_pii SET api_key='${sqlq(snap.ciphertext)}' WHERE entity_uuid='${snap.uuid}'`);
  }
}
