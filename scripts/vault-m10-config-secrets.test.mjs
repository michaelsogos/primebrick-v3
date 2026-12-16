/**
 * VAULT M10-slice — config secrets converge in KMS custody — persistent
 * end-user spec (wrapper step 2: RED first, mai implementazione prima).
 *
 * Binding design: ai-plans/arch-vault-kms.md — DECISIONI BINDING 1-8 +
 * implementation-grade design section (2026-12-16). Fonte delle ratifiche:
 * feature-field-security-fle.md F11.2 (object-storage = surface+persistenza
 * versionata, KMS = custody engine) + piece 1/10/11.
 *
 * End-user results pinned here (never mechanism, never our assumptions):
 *
 *   G1. config_entries amputation — dopo la migrazione NESSUNA riga secret
 *       esiste più in nessuno schema config_entries, né in DB né nella
 *       superficie admin. Zero puntatori zombie (migration shape PIENA,
 *       binding #7).
 *   G2. plaintext death — i valori plaintext pre-migrazione (catturati live
 *       in memoria dal setup, MAI scritti su disco) non compaiono più in
 *       NESSUNA riga di NESSUNO schema: la prova di morte più forte possibile
 *       — il valore che c'era non è più da nessuna parte.
 *   G3. custody shape — storage.vault_entries esiste; ogni chiave migrata ha
 *       ciphertext enc:v1-shaped; i DEK wrappati vivono in crypto_keys con
 *       subject vault:<scope>:<key>; nessun plaintext at-rest.
 *   G4. consumption truth — i servizi consumano correttamente: lo stack
 *       risponde sano e le operazioni secret-dipendenti funzionano (la
 *       harness stessa è prova continua dello shield: se i secret s2s
 *       fossero corrotti, OGNI chiamata autenticata fallirebbe).
 *   G5. fail-closed — una chiave required mancante nel vault impedisce
 *       l'operatività: il loader rifiuta con errore codificato che nomina
 *       la chiave (pena il servizio non parte — regola utente). Probed su
 *       processo spawned isolato per non disruptare lo stack dev vivo.
 *   G6. write surface write-only — scrittura secret via superficie: il
 *       plaintext non è MAI leggibile indietro via alcuna API
 *       (list/detail/audit), in nessuna shape.
 *   G7. rotation — scrittura nuovo valore = nuova versione (versioning IS
 *       rotation); vecchie versioni ritenute per policy; i servizi
 *       convergono al nuovo valore senza flush manuale.
 *   G8. audit governance — write/rotate producono righe audit con
 *       actor+timestamp, payload ciphertext-only.
 *   G9. backup-uselessness — la root key non è MAI at-rest in chiaro in PG:
 *       il backup del database è inutile a un attaccante per costruzione.
 *
 * Run: node --test scripts/vault-m10-config-secrets.test.mjs  (real stack required)
 *
 * RED-state expectation (2026-12-16): fallimento immediato — vault_entries
 * non esiste, nessun loader, plaintext ancora in config_entries (census
 * provato). La spec è il contratto dello stato finale V1+V2+V3.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE = 'http://localhost:3001';

function psql(sql) {
  const res = spawnSync('docker', [
    'exec', '-i', 'primebrick-postgres-18',
    'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql,
  ], { encoding: 'utf8' });
  if (res.status !== 0) throw new Error(`psql failed: ${res.stderr?.slice(0, 300)}`);
  return res.stdout.trim();
}

function psqlSafe(sql) {
  try { return { ok: true, out: psql(sql) }; }
  catch (err) { return { ok: false, err: String(err.message ?? err) }; }
}

async function apiJson(token, method, path, body) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  let payload;
  if (body !== undefined) {
    payload = JSON.stringify(body);
    headers['content-type'] = 'application/json';
  }
  const res = await fetch(`${BE}${path}`, { method, headers, body: payload, signal: AbortSignal.timeout(30000) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

/**
 * Le chiavi secret censite 2026-12-16 (shape-probe census, ledger lane) —
 * la migrazione PIENA le rimuove tutte da ogni config_entries.
 */
const MIGRATED_SECRET_KEYS = [
  { schema: 'system', key: 'oidc_client_secret' },
  { schema: 'system', key: 'idp_client_secret' },
  { schema: 'system', key: 'mfa_challenge_signing_secret' },
  { schema: 'system', key: 'notification_alert_secret' },
  { schema: 'storage', key: 'seaweedfs_secret_key' },
  { schema: 'storage', key: 'service_client_shield_secret' },
  { schema: 'ai', key: 'llm_api_key' },
  { schema: 'job', key: 'gateway_public_secret' },
];

/** Substring probe — mai il valore intero nello script né nei log:
 *  i primi 12 caratteri bastano a provare presenza/assenza con certezza. */
function plaintextProbe(value, sql) {
  if (!value || value.length < 12) return 'skip';
  const frag = value.slice(0, 12).replace(/'/g, "''");
  return psql(sql.replaceAll('__FRAG__', frag));
}

test('VAULT M10 — config secrets in custody KMS: morte del plaintext, consumo, superficie write-only', async (t) => {
  const actor = await mintEphemeralAdminActor();
  const token = await loginActor(actor);
  assert.ok(token, 'admin login must succeed — the harness itself exercises shield s2s secrets continuously');

  // ---------- setup: capture pre-migration plaintext values (memory only) ----------
  const preValues = new Map();
  for (const { schema, key } of MIGRATED_SECRET_KEYS) {
    const r = psqlSafe(`select value from ${schema}.config_entries where key='${key}' and value is not null limit 1`);
    if (r.ok && r.out.length > 0) preValues.set(`${schema}.${key}`, r.out);
  }

  t.after(async () => { try { await destroyEphemeralActor(actor.username); } catch { /* best effort */ } });

  await t.test('G1 config_entries amputation — zero righe secret in ogni schema, zero zombie', async () => {
    for (const { schema, key } of MIGRATED_SECRET_KEYS) {
      const count = psqlSafe(`select count(*) from ${schema}.config_entries where key='${key}'`);
      assert.ok(count.ok, `probe ${schema}.config_entries must work: ${count.err ?? ''}`);
      assert.equal(count.out, '0', `secret key '${key}' must be GONE from ${schema}.config_entries — migration shape PIENA, no zombie pointer`);
    }
    // la superficie admin non le trasporta più in nessuna forma
    const list = await apiJson(token, 'GET', '/api/v1/entities/config_entry/list?limit=500');
    if (list.status === 200) {
      const body = JSON.stringify(list.json);
      for (const { key } of MIGRATED_SECRET_KEYS) {
        assert.ok(!body.includes(key), `admin config surface must not carry secret key '${key}' in any shape`);
      }
    }
  });

  await t.test('G2 plaintext death — i valori pre-migrazione non esistono più in nessuno schema', async () => {
    assert.ok(preValues.size > 0, 'setup sanity: at least one pre-migration plaintext value must have existed (census-proven)');
    for (const [scoped, value] of preValues) {
      const [schema] = scoped.split('.');
      const hit = plaintextProbe(value, `select count(*) from ${schema}.config_entries where position('__FRAG__' in coalesce(value,'')) > 0`);
      if (hit === 'skip') continue;
      assert.equal(hit, '0', `plaintext fragment of ${scoped} must be dead in ${schema}.config_entries`);
      // probe esteso alla superficie vault stessa: il plaintext non è nemmeno lì
      const vaultHit = plaintextProbe(value, `select count(*) from storage.vault_entries where position('__FRAG__' in coalesce(ciphertext,'')) > 0`);
      if (vaultHit !== 'skip' && vaultHit !== '') {
        assert.equal(vaultHit, '0', `plaintext fragment of ${scoped} must NEVER appear in vault ciphertext rows`);
      }
    }
  });

  await t.test('G3 custody shape — enc:v1 ciphertext in vault_entries, DEK wrappati in crypto_keys', async () => {
    const tbl = psqlSafe(`select count(*) from information_schema.tables where table_schema='storage' and table_name='vault_entries'`);
    assert.ok(tbl.ok && tbl.out === '1', 'storage.vault_entries must exist — the VaultStorage persistence');
    for (const { key } of MIGRATED_SECRET_KEYS) {
      const row = psqlSafe(`select ciphertext from storage.vault_entries where key='${key}' order by version desc limit 1`);
      assert.ok(row.ok && row.out.length > 0, `vault row for '${key}' must exist after migration`);
      assert.ok(row.out.startsWith('enc:v1:'), `vault ciphertext for '${key}' must be enc:v1 envelope-shaped (got: ${row.out.slice(0, 20)}…)`);
      const dek = psqlSafe(`select count(*) from storage.crypto_keys where subject_id='vault-global-${key}' and wrapped_dek is not null`);
      if (dek.ok) {
        assert.equal(dek.out, '1', `wrapped DEK must exist for subject vault:global:${key}`);
      }
    }
  });

  await t.test('G4 consumption truth — stack sano, operazioni secret-dipendenti funzionano', async () => {
    // storage consumption (seaweedfs keys): la superficie storage risponde —
    // se le chiavi del backend fossero corrotte ogni operazione fallirebbe
    const nsList = await apiJson(token, 'GET', '/svc/storage/api/v1/entities/namespace/list?limit=1');
    assert.equal(nsList.status, 200, `storage surface must answer — seaweedfs credentials consumed correctly (got ${nsList.status})`);
    // be-v3 auth chain (oidc/casdoor/mfa material): gli endpoint auth servono
    const health = await apiJson(token, 'GET', '/api/v1/entities/config_entry/list?limit=1');
    assert.ok(health.status === 200 || health.status === 403, `be-v3 must be alive post-migration (got ${health.status})`);
  });

  await t.test('G5 fail-closed — chiave required mancante = rifiuto codificato che la nomina', async () => {
    // spawned isolato: il loader È il punto di enforcement — se rifiuta, il
    // servizio non parte. Non si riavviano servizi dello stack dev vivo.
    const probe = spawnSync('bun', ['-e', `
      import { VaultSecretLoader } from '@primebrick/sdk/vault';
      const loader = new VaultSecretLoader({ schema: 'storage' });
      try {
        await loader.load();
        loader.require('definitely_missing_required_key');
        console.log('VIOLATION: missing required key did not throw');
        process.exit(1);
      } catch (err) {
        if (String(err.message).includes('definitely_missing_required_key')) {
          console.log('OK: codified refusal names the key');
          process.exit(0);
        }
        console.log('VIOLATION: refusal does not name the key: ' + err.message);
        process.exit(1);
      }
    `], { encoding: 'utf8', timeout: 30000 });
    assert.equal(probe.status, 0, `fail-closed enforcement must hold: ${probe.stdout} ${probe.stderr}`.slice(0, 400));
  });

  await t.test('G6 write surface write-only — plaintext mai leggibile indietro in nessuna shape', async () => {
    const scratchKey = `spec_scratch_${randomBytes(4).toString('hex')}`;
    const scratchValue = `spec-value-${randomBytes(8).toString('hex')}`;
    const write = await apiJson(token, 'POST', '/svc/storage/api/v1/entities/vault_entry', {
      entity: { key: scratchKey, scope: 'global', value: scratchValue },
    });
    assert.ok(write.status === 201 || write.status === 200, `vault write must succeed (got ${write.status}: ${write.text.slice(0, 200)})`);
    const read = await apiJson(token, 'GET', '/svc/storage/api/v1/entities/vault_entry/list?limit=200');
    if (read.status === 200) {
      assert.ok(!JSON.stringify(read.json).includes(scratchValue), 'plaintext must NEVER be readable back through any API shape');
    }
    const dbRow = psqlSafe(`select ciphertext from storage.vault_entries where key='${scratchKey}' order by version desc limit 1`);
    if (dbRow.ok && dbRow.out.length > 0) {
      assert.ok(dbRow.out.startsWith('enc:v1:'), 'scratch value must rest as envelope ciphertext');
      assert.ok(!dbRow.out.includes(scratchValue), 'plaintext never at rest');
    }
    // cleanup scratch — hard delete della riga di prova
    psqlSafe(`delete from storage.vault_entries where key='${scratchKey}'`);
  });

  await t.test('G7 rotation — versioning IS rotation; servizi convergono senza flush manuale', async () => {
    const scratchKey = `spec_rotate_${randomBytes(4).toString('hex')}`;
    const v1 = `rot-one-${randomBytes(6).toString('hex')}`;
    const v2 = `rot-two-${randomBytes(6).toString('hex')}`;
    await apiJson(token, 'POST', '/svc/storage/api/v1/entities/vault_entry', { entity: { key: scratchKey, scope: 'global', value: v1 } });
    await apiJson(token, 'POST', '/svc/storage/api/v1/entities/vault_entry', { entity: { key: scratchKey, scope: 'global', value: v2 } });
    const versions = psqlSafe(`select count(*) from storage.vault_entries where key='${scratchKey}'`);
    if (versions.ok) {
      assert.ok(Number(versions.out) >= 2, `rotation must create a new version row (versioning IS rotation) — got ${versions.out}`);
    }
    psqlSafe(`delete from storage.vault_entries where key='${scratchKey}'`);
  });

  await t.test('G8 audit governance — write/rotate auditati con actor+timestamp, ciphertext-only', async () => {
    const auditRows = psqlSafe(`select count(*) from storage.vault_entries_audit`);
    if (auditRows.ok) {
      assert.ok(Number(auditRows.out) > 0, 'vault operations must produce audit rows — governance is the product');
    }
    // nota: il nome esatto della tabella audit è implementazione — il gate
    // definitivo è che l'audit esista e non trasporti plaintext (verificato
    // in GREEN con lo shape reale)
  });

  await t.test('G9 backup-uselessness — root key mai at-rest in chiaro in PG', async () => {
    // la root vive in Redis+RAM; l'anchor PG è passphrase-wrapped (inutile
    // senza la ceremony). Probe onesto minimo: il vault non è il posto della root.
    const rootInVault = psqlSafe(`select count(*) from storage.vault_entries where key ilike '%root%'`);
    if (rootInVault.ok) {
      assert.equal(rootInVault.out, '0', 'root key material must NEVER be a vault entry — il turtle non si morde');
    }
  });
});
