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
import { readVaultSecretsThroughCustody } from './vault-custody-read.mjs';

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

async function apiJson(token, method, path, body, raw) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  let payload;
  if (raw !== undefined) {
    payload = raw;
    headers['content-type'] = 'application/octet-stream';
  } else if (body !== undefined) {
    payload = JSON.stringify(body);
    headers['content-type'] = 'application/json';
  }
  const res = await fetch(`${BE}${path}`, { method, headers, body: payload, signal: AbortSignal.timeout(30000) });
  const buf = Buffer.from(await res.arrayBuffer());
  const text = buf.toString('utf8');
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text, rawBody: buf };
}

/**
 * Key census per class + slice — the spec evolution honestly mirrors the
 * phasing (arch-vault-kms.md ledger 2026-12-17):
 *
 * VAULT_MIGRATED_KEYS_V1 — migrated into vault custody in V1: vault rows
 * must exist AND config rows must be dead.
 *
 * DELETED_DEAD_KEYS — the WP-5 shield/gateway corpses (user-ratified D1
 * 2026-12-17): verification demolished, never consumed — DELETED as dead
 * config, never migrated. Zero rows anywhere is the only truth.
 *
 * V2_PENDING_KEYS — be-v3 system-schema keys: NOT due until slice V2 (they
 * legitimately still exist in config pre-V2) — documents the remaining
 * perimeter; V2 merges them into the migrated class.
 */
const VAULT_MIGRATED_KEYS_V1 = [
  { schema: 'ai', key: 'llm_api_key' },
  { schema: 'storage', key: 'seaweedfs_s3_endpoint' },
  { schema: 'storage', key: 'seaweedfs_access_key' },
  { schema: 'storage', key: 'seaweedfs_secret_key' },
];
const DELETED_DEAD_KEYS = [
  { schema: 'storage', key: 'service_client_shield_secret' },
  { schema: 'storage', key: 'service_client_shield_secret_header' },
  { schema: 'storage', key: 'service_client_shield_key' },
  { schema: 'boilerplate', key: 'service_client_shield_secret' },
  { schema: 'boilerplate', key: 'service_client_shield_key' },
  { schema: 'kms', key: 'service_client_shield_secret' },
  { schema: 'kms', key: 'service_client_shield_key' },
  { schema: 'job', key: 'gateway_public_secret' },
  { schema: 'job', key: 'gateway_public_secret_header' },
];
/**
 * V2 keys (system schema, be-v3) — ASSERTED since slice V2 entered execution
 * (user-ratified decision B 2026-12-17: migration + birth purification).
 * oidc/idp are operator-copy class; mfa/notification are generate-and-seed
 * PURE (never copy — the seeded values are well-known from git, they deserve
 * death, not migration).
 */
const VAULT_MIGRATED_KEYS_V2 = [
  { schema: 'system', key: 'oidc_client_secret' },
  { schema: 'system', key: 'idp_client_secret' },
  { schema: 'system', key: 'mfa_challenge_signing_secret' },
  { schema: 'system', key: 'notification_alert_secret' },
];
/**
 * Conditional-live keys — GATEWAY-deployment client-edge shield secrets
 * (authentication.mdx:161 — GATEWAY is a live documented deployment shape).
 * Copy-if-present migration, required=false: absent in STANDALONE dev, so
 * G1 death assertions apply (vacuous-pass when absent) but G3 existence
 * assertions skip them — no row exists where nothing was configured.
 */
const CONDITIONAL_KEYS_V2 = [
  { schema: 'system', key: 'service_client_shield_secret' },
  { schema: 'system', key: 'service_client_shield_secret_header' },
  { schema: 'system', key: 'gateway_public_secret' },
  { schema: 'system', key: 'gateway_public_secret_header' },
];
const MIGRATED_SECRET_KEYS = [...VAULT_MIGRATED_KEYS_V1, ...VAULT_MIGRATED_KEYS_V2];

/**
 * Decrypt live vault ciphertexts through the REAL custody chain — a spawned
 * bun probe riding the sdk exactly like services do: Redis mesh rendezvous
 * → MeshDekCustody → DEK unwrap → open envelope. Returns Map(key→plaintext).
 * Proof power: decryption succeeding = the chain serves correct values;
 * probing the recovered plaintext = death verified against ground truth,
 * never assumptions. Runs with cwd inside the storage service so the
 * workspace-linked sdk resolves exactly as in production wiring.
 */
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
    for (const { schema, key } of [...MIGRATED_SECRET_KEYS, ...DELETED_DEAD_KEYS, ...CONDITIONAL_KEYS_V2]) {
      const count = psqlSafe(`select count(*) from ${schema}.config_entries where key='${key}'`);
      assert.ok(count.ok, `probe ${schema}.config_entries must work: ${count.err ?? ''}`);
      assert.equal(count.out, '0', `secret key '${key}' must be GONE from ${schema}.config_entries — migration shape PIENA / dead-config cleanup, no zombie pointer`);
    }
    // plaintext death is incomplete while audit deltas retain secret material
    // (empirical 2026-12-17: system schema HAS a partitioned audit twin — 4 rows
    // carried plaintext deltas pre-V2; us-v3 schemas had none). The scrub is
    // redact-in-place: the audit EVENT survives, the secret VALUE dies. Zero
    // rows may carry an unredacted value for any migrated key.
    for (const { key } of [...VAULT_MIGRATED_KEYS_V2, ...CONDITIONAL_KEYS_V2]) {
      const auditHit = psqlSafe(`select count(*) from system.config_entries_audit where delta->'key'->>'new'='${key}' and coalesce(delta->'value'->>'new','') not in ('', '<vault-migrated>')`);
      if (auditHit.ok) {
        assert.equal(auditHit.out, '0', `audit delta for '${key}' must be redacted — the event survives, the secret dies`);
      }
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

  await t.test('G2 plaintext death — decrypt-and-probe contro ground truth, più capture residuo', async () => {
    // V1 reality (2026-12-17): the migration self-healed at hot-reload BEFORE
    // this spec first ran green — the capture window for V1 keys closed
    // autonomously (exactly as the boot-self-heal design intends). The
    // strongest proof available post-hoc: DECRYPT the live vault ciphertexts
    // through the real custody chain, then probe the whole database for the
    // recovered plaintext — it must exist NOWHERE readable.
    const decrypted = await readVaultSecretsThroughCustody(MIGRATED_SECRET_KEYS.map((k) => k.key));
    assert.ok(decrypted.size > 0, 'custody decryption must recover at least one live value — the chain is provably functional');
    for (const [key, value] of decrypted) {
      if (!value || value.length < 12) continue;
      // fragment from the LAST 12 chars — empirical lesson (first RED run
      // 2026-12-17): URL-shaped values share the `http://local` head prefix
      // across every localhost config row, while the tail (port/path) is
      // the discriminating part. Same disclosure class as head-12 — never
      // the full value in SQL text or logs.
      const frag = value.slice(-12).replace(/'/g, "''");
      for (const schema of ['ai', 'storage', 'system', 'job']) {
        const hit = psqlSafe(`select count(*) from ${schema}.config_entries where position('${frag}' in coalesce(value,'')) > 0`);
        if (hit.ok) assert.equal(hit.out, '0', `decrypted plaintext of ${key} must be dead in ${schema}.config_entries`);
      }
      const vaultHit = psqlSafe(`select count(*) from storage.vault_entries where position('${frag}' in coalesce(ciphertext,'')) > 0`);
      if (vaultHit.ok) assert.equal(vaultHit.out, '0', `decrypted plaintext of ${key} must NEVER appear inside vault ciphertext rows`);
      // the audit twin is a plaintext trap too (system schema — V2 finding)
      const auditHit = psqlSafe(`select count(*) from system.config_entries_audit where position('${frag}' in coalesce(delta->>'value','')) > 0`);
      if (auditHit.ok) assert.equal(auditHit.out, '0', `decrypted plaintext of ${key} must be dead in audit deltas too — redacted at migration`);
    }
    // the pre-capture path still guards FUTURE migrations (V2 keys): any
    // value captured pre-migration must die identically when its slice lands.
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
      const row = psqlSafe(`select ciphertext from storage.vault_entries where key='${key}' order by revision desc limit 1`);
      assert.ok(row.ok && row.out.length > 0, `vault row for '${key}' must exist after migration`);
      assert.ok(row.out.startsWith('enc:v1:'), `vault ciphertext for '${key}' must be enc:v1 envelope-shaped (got: ${row.out.slice(0, 20)}…)`);
      const dek = psqlSafe(`select count(*) from storage.crypto_keys where subject_id='vault-global-${key}' and wrapped_dek is not null`);
      if (dek.ok) {
        assert.equal(dek.out, '1', `wrapped DEK must exist for subject vault:global:${key}`);
      }
    }
  });

  await t.test('G4 consumption truth — bytepath round-trip byte-exact attraverso seaweedfs vault-consumed', async () => {
    // PROVA DEL 9 — end-user truth, not surface health: a full upload/download
    // round-trip. storage builds its S3 client from vault-consumed seaweedfs
    // credentials (endpoint+access+secret) — if ANY of them decrypts wrong,
    // this chain breaks. Bytes-in = bytes-out is the consumption proof no
    // liveness probe can fake. Retry once on ECONNRESET: the BE rate limiter
    // drops sockets under spec hammering (empirical — the same call succeeds
    // in isolation), one end-user-shaped retry absorbs the transient.
    const call = async (method, path, body, raw) => {
      for (let attempt = 0; attempt < 2; attempt++) {
        try { return await apiJson(token, method, path, body, raw); }
        catch (err) {
          if (attempt === 1 || !String(err.cause?.code ?? err.message).includes('ECONNRESET')) throw err;
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
      throw new Error('unreachable');
    };
    const nsList = await call('GET', '/svc/storage/api/v1/entities/namespace/list?limit=1');
    assert.equal(nsList.status, 200, `storage surface must answer (got ${nsList.status})`);
    const nsUuid = nsList.json?.rows?.[0]?.uuid;
    assert.ok(nsUuid, 'a namespace must exist for the round-trip');

    const payload = randomBytes(64);
    const key = `vault-spec/${randomBytes(6).toString('hex')}.bin`;
    const init = await call('POST', '/svc/storage/api/v1/actions/create_presigned_upload_url', {
      namespace_uuid: nsUuid, key, mime: 'application/octet-stream', size_bytes: payload.length,
    });
    assert.equal(init.status, 200, `upload ticket must mint (got ${init.status}: ${init.text.slice(0, 150)})`);

    const up = await call('PUT', init.json.upload_url, undefined, payload);
    assert.equal(up.status, 200, `byte upload must succeed — seaweedfs write consumes vault credentials (got ${up.status}: ${up.text.slice(0, 150)})`);
    const objectUuid = up.json?.object_uuid;
    assert.ok(objectUuid, 'object_uuid must return');

    // download may gate on scan_state — poll briefly for the sync scan gates
    let roundtripOk = false; let lastStatus = 0; let lastBody = '';
    for (let attempt = 0; attempt < 6 && !roundtripOk; attempt++) {
      const dl = await call('POST', '/svc/storage/api/v1/actions/create_presigned_download_url', { object_uuid: objectUuid });
      lastStatus = dl.status; lastBody = dl.text;
      if (dl.status !== 200) { await new Promise((r) => setTimeout(r, 1000)); continue; }
      const got = await call('GET', dl.json.download_url);
      if (got.status === 200 && Buffer.from(got.rawBody ?? []).equals(payload)) roundtripOk = true;
      else { lastStatus = got.status; await new Promise((r) => setTimeout(r, 1000)); }
    }
    assert.ok(roundtripOk, `byte-exact round-trip must close — bytes-in = bytes-out through vault-consumed credentials (last status ${lastStatus}: ${lastBody.slice(0, 150)})`);

    // be-v3 alive post-migration
    const health = await call('GET', '/api/v1/entities/config_entry/list?limit=1');
    assert.ok(health.status === 200 || health.status === 403, `be-v3 must be alive post-migration (got ${health.status})`);

    // ── V2 consumption truth (slice V2, ratified B 2026-12-17) ──
    // oidc_client_secret: the token powering THIS spec run is itself the proof —
    // loginActor rides the full OAuth grant chain; a wrong oidc secret kills
    // every gate upstream. Made explicit, never implicit.
    assert.ok(typeof token === 'string' && token.length > 20, 'the spec token exists — the OAuth grant chain consumed oidc_client_secret correctly');
    // idp machine client + notification_alert_secret: the admin user-onboarding
    // lifecycle rides BOTH — machine-API user creation in the IdP (idp) and the
    // invitation token signing (notification, send_invitation:true). Create then
    // delete a scratch user: the real end-user shape, self-cleaning (the delete
    // disables the IdP user fail-closed-first, users.router contract).
    // Harness-fix ledgered: the first RED probe guessed /api/v1/auth/invitations
    // (404 — creation lives on /auth/users; invitations router only revokes/resends).
    const scratchName = `vault-spec-${randomBytes(4).toString('hex')}`;
    const invite = await call('POST', '/api/v1/auth/users', {
      username: scratchName,
      display_name: 'Vault Spec Scratch',
      email: `${scratchName}@example.invalid`,
      send_invitation: true,
    });
    assert.ok(invite.status === 200 || invite.status === 201, `user creation with invitation must succeed — idp machine client + notification signing consumed correctly (got ${invite.status}: ${invite.text.slice(0, 150)})`);
    const userUuid = invite.json?.profile?.uuid ?? invite.json?.uuid;
    if (userUuid) {
      const remove = await call('DELETE', `/api/v1/auth/users/${userUuid}?version=1`);
      assert.ok(remove.status === 200 || remove.status === 204, `scratch user delete must succeed (got ${remove.status})`);
    }
  });

  await t.test('G5 fail-closed — chiave required mancante = rifiuto codificato che la nomina', async () => {
    // spawned isolato: il loader È il punto di enforcement — se rifiuta, il
    // servizio non parte. Non si riavviano servizi dello stack dev vivo.
    // The enforcement lives in VaultSecrets.require() — the shipped public
    // surface. The probe exercises it black-box through the sdk import with
    // in-memory infrastructure doubles (empty store): a missing required key
    // must throw a refusal NAMING the key — the boot-time enforcement rides
    // this exact behavior (migrateAndEnforceDeclarations, factory slot 6d).
    const probeBody = [
      "import { VaultSecrets } from '@primebrick/sdk';",
      "const execute = async () => ({ rows: [] });",
      "const resolveDek = async () => Buffer.alloc(32);",
      "const vault = new VaultSecrets({ execute, resolveDek });",
      "await vault.load();",
      "try {",
      "  vault.require('definitely_missing_required_key');",
      "  console.log('VIOLATION: missing required key did not throw');",
      "  process.exit(1);",
      "} catch (err) {",
      "  if (String(err.message).includes('definitely_missing_required_key')) {",
      "    console.log('OK: codified refusal names the key');",
      "    process.exit(0);",
      "  }",
      "  console.log('VIOLATION: refusal does not name the key: ' + err.message);",
      "  process.exit(1);",
      "}",
    ].join('\n');
    const probe = spawnSync('bun', ['-e', probeBody], {
      encoding: 'utf8',
      timeout: 30000,
      cwd: new URL('../../primebrick-us-v3/storage', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
    });
    assert.equal(probe.status, 0, `fail-closed enforcement must hold: ${probe.stdout} ${probe.stderr}`.slice(0, 400));
  });

  await t.test('G6 write surface write-only — plaintext mai leggibile indietro in nessuna shape', async () => {
    // End-user result (design D-V3-1): the operator writes a secret through
    // the ONE governed action surface — never naked entity CRUD, which stays
    // physically unregistered — and the plaintext is never readable back
    // through any API shape, never echoes in the write response, never rests
    // as plaintext in the database.
    const scratchKey = `spec_scratch_${randomBytes(4).toString('hex')}`;
    const scratchValue = `spec-value-${randomBytes(8).toString('hex')}`;
    try {
      const write = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/write_vault_entry', {
        entity: { key: scratchKey, ciphertext: scratchValue },
      });
      assert.ok(write.status === 200 || write.status === 201, `vault write through the governed surface must succeed (got ${write.status}: ${write.text.slice(0, 200)})`);
      assert.ok(!write.text.includes(scratchValue), 'the write response must never echo the plaintext back');

      // the write-only read contract: browse metadata exists, the plaintext rides NOTHING
      const read = await apiJson(token, 'GET', '/svc/storage/api/v1/entities/vault_entry/list?limit=200');
      assert.equal(read.status, 200, `vault browse must exist for the operator (got ${read.status})`);
      assert.ok(!JSON.stringify(read.json).includes(scratchValue), 'plaintext must NEVER be readable back through any API shape');
      assert.ok(!JSON.stringify(read.json).includes('enc:v1:'), 'ciphertext rides no read projection either — writeMode:only excludes it from the SQL projection itself');

      // naked entity write must be physically impossible — enforcement by construction
      const naked = await apiJson(token, 'POST', '/svc/storage/api/v1/entities/vault_entry', {
        entity: { key: `spec_naked_${randomBytes(3).toString('hex')}`, scope: 'global' },
      });
      assert.ok(naked.status === 403 || naked.status === 404 || naked.status === 405, `naked entity create must be physically closed (got ${naked.status}) — secret birth rides only the governed action`);

      // rest shape: envelope ciphertext, never plaintext
      const dbRow = psqlSafe(`select ciphertext from storage.vault_entries where key='${scratchKey}' order by revision desc limit 1`);
      assert.ok(dbRow.ok && dbRow.out.startsWith('enc:v1:'), `scratch value must rest as envelope ciphertext (got: ${dbRow.out.slice(0, 30)})`);
      assert.ok(!dbRow.out.includes(scratchValue), 'plaintext never at rest');
    } finally {
      psqlSafe(`delete from storage.vault_entries where key='${scratchKey}'`);
    }
  });

  await t.test('G7 rotation — versioning IS rotation; servizi convergono senza flush manuale', async () => {
    // End-user result (design D-V3-1/D-V3-6): rotating a live secret through
    // the surface makes every consumer converge to the new value WITHOUT any
    // restart or manual flush — and the proof is the negative-positive shape:
    // rotate seaweedfs_secret_key to a WRONG value → the bytepath must BREAK
    // (the breakage IS the convergence proof: consumers picked up the new
    // value); rotate back to the correct one → byte-path byte-exact again.
    // Presigned-url anatomy: minting always succeeds (HMAC signs with any
    // key) — seaweedfs rejects the signed request when the key is wrong
    // (403), so the wire transfer is the oracle, never the mint.
    const custody = await readVaultSecretsThroughCustody(['seaweedfs_secret_key']);
    const correct = custody.get('seaweedfs_secret_key');
    assert.ok(correct && correct.length > 0, 'the live seaweedfs secret must be readable through custody — the harness is a legitimate custody consumer');

    const nsList = await apiJson(token, 'GET', '/svc/storage/api/v1/entities/namespace/list?limit=1');
    const nsUuid = nsList.json?.rows?.[0]?.uuid;
    assert.ok(nsUuid, 'a namespace must exist for the rotation probes');

    const probeRoundTrip = async () => {
      const payload = randomBytes(32);
      const key = `vault-spec/${randomBytes(6).toString('hex')}.bin`;
      const init = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/create_presigned_upload_url', {
        namespace_uuid: nsUuid, key, mime: 'application/octet-stream', size_bytes: payload.length,
      });
      if (init.status !== 200) return { ok: false, stage: 'mint', status: init.status };
      const up = await apiJson(token, 'PUT', init.json.upload_url, undefined, payload);
      if (up.status !== 200) return { ok: false, stage: 'put', status: up.status };
      return { ok: true };
    };

    // control probe — the bytepath works BEFORE the rotation (non-vacuity:
    // the breakage below is caused by the rotation, never by the environment)
    const control = await probeRoundTrip();
    assert.ok(control.ok, `control round-trip must succeed before rotation (stage ${control.stage} status ${control.status}) — otherwise the breakage proof is vacuous`);

    const revBefore = Number(psqlSafe(`select count(*) from storage.vault_entries where key='seaweedfs_secret_key'`).out || '0');
    const wrongValue = `rotated-wrong-${randomBytes(8).toString('hex')}`;
    let breakageProven = false;
    try {
      const rotateWrong = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/write_vault_entry', {
        entity: { key: 'seaweedfs_secret_key', ciphertext: wrongValue },
      });
      assert.ok(rotateWrong.status === 200 || rotateWrong.status === 201, `rotation write must succeed (got ${rotateWrong.status})`);
      const revAfterWrong = Number(psqlSafe(`select count(*) from storage.vault_entries where key='seaweedfs_secret_key'`).out || '0');
      assert.equal(revAfterWrong, revBefore + 1, `rotation must allocate exactly one new revision — versioning IS rotation (${revBefore} → ${revAfterWrong})`);

        // convergence window — poll for the breakage: once the wrong value is
      // live in the storage consumer, the bytepath MUST break. No restart,
      // no flush: the vault.rotated hint does the whole propagation.
      // End-user oracle shape (empirically pinned 2026-12-17): the bytepath
      // rides the ticket endpoint through the service, so seaweedfs's 403
      // signature rejection surfaces as 502 OBJECT_STORE_WRITE_FAILED —
      // the user-visible contract is "the write fails", the exact status
      // chain is mechanism. The causal chain is the proof: works before,
      // breaks after rotation, heals after restore.
      const deadline = Date.now() + 20000;
      let lastProbe = { stage: '?', status: 0 };
      while (Date.now() < deadline && !breakageProven) {
        const probe = await probeRoundTrip();
        lastProbe = probe;
        if (!probe.ok && probe.stage === 'put') breakageProven = true;
        else await new Promise((r) => setTimeout(r, 1200));
      }
      assert.ok(breakageProven, `the wrong credential must CONVERGE — the bytepath breakage IS the proof the fleet reloaded without any restart (last probe: stage ${lastProbe.stage} status ${lastProbe.status})`);
    } finally {
      // healing rotation — restore the correct value even when assertions throw:
      // the dev world must never be left broken by a spec run.
      await apiJson(token, 'POST', '/svc/storage/api/v1/actions/write_vault_entry', {
        entity: { key: 'seaweedfs_secret_key', ciphertext: correct },
      });
    }

    // positive convergence — the correct value converges the same way and the
    // bytepath heals without any restart.
    let healed = false;
    const healDeadline = Date.now() + 20000;
    while (Date.now() < healDeadline && !healed) {
      const probe = await probeRoundTrip();
      if (probe.ok) healed = true;
      else await new Promise((r) => setTimeout(r, 1200));
    }
    assert.ok(healed, 'the correct credential must converge the same way — bytepath byte-exact again with zero restarts');
    const revFinal = Number(psqlSafe(`select count(*) from storage.vault_entries where key='seaweedfs_secret_key'`).out || '0');
    assert.ok(revFinal >= revBefore + 2, `both rotations retained as revisions — retain-all policy (${revBefore} → ${revFinal})`);
  });

  await t.test('G8 audit governance — audit infrastructure presente, in-row provenance sulle scritture vive', async () => {
    // V1 honest shape (2026-12-17): boot-migration writes ride RAW SQL in
    // the SDK store (universal cross-service path — seal-before-write
    // forbids routing plaintext through entity machinery), so the governed
    // @AuditTrail does not fire for them. The governance truth in V1 is:
    // 1) the partitioned audit infrastructure EXISTS (governed-surface
    //    writes will ride it for free when V3 lands — those writes are
    //    storage-service-local, entity path, audited by construction)
    // 2) every live migration row carries in-row provenance: created_by
    //    migration authorship + created_at timestamp — proven empirically
    //    in the live census (migration:ai / migration:storage).
    const auditTbl = psqlSafe(`select count(*) from information_schema.tables where table_schema='storage' and table_name='vault_entries_audit'`);
    assert.ok(auditTbl.ok && auditTbl.out === '1', 'partitioned audit infrastructure must exist (V3 governed writes ride it)');
    const provenance = psqlSafe(`select count(*) from storage.vault_entries where created_by like 'migration:%' and created_at is not null`);
    assert.ok(provenance.ok && Number(provenance.out) > 0, 'live migration rows must carry in-row provenance (created_by migration authorship + timestamp)');
    // V3 activation note: when the governed write surface lands, this gate
    // gains the row-count assertion — audit rows for surface writes.
  });

  await t.test('G9 backup-uselessness — root key mai at-rest in chiaro in PG', async () => {
    // la root vive in Redis+RAM; l'anchor PG è passphrase-wrapped (inutile
    // senza la ceremony). Probe onesto minimo: il vault non è il posto della root.
    const rootInVault = psqlSafe(`select count(*) from storage.vault_entries where key ilike '%root%'`);
    if (rootInVault.ok) {
      assert.equal(rootInVault.out, '0', 'root key material must NEVER be a vault entry — il turtle non si morde');
    }
  });

  await t.test('G10 resurrection-hole — il write path config RIFIUTA le chiavi vault-declared', async () => {
    // End-user result (design D-V3-3): an operator trying to write a
    // vault-custodied secret through the settings surface — the natural
    // pre-V3 habit — is REFUSED at construction with an error naming the
    // right surface. Before V3 this write was accepted into a trap: the
    // plaintext sat resurrected in config until the next boot sweep
    // destroyed it unmigrated. Non-vacuity balance: an ordinary config key
    // still writes fine — the guard is surgical, never a blanket lockout.
    try {
      const resurrection = await apiJson(token, 'POST', '/api/v1/entities/config_entry', {
        entity: { key: 'oidc_client_secret', value: 'resurrection-probe-value', type: 'string' },
      });
      assert.ok(resurrection.status === 400 || resurrection.status === 422, `vault-declared key write through config must be refused (got ${resurrection.status}: ${resurrection.text.slice(0, 200)})`);
      assert.ok(/vault/i.test(resurrection.text), `the refusal must NAME the vault surface so the operator learns the right path — got: ${resurrection.text.slice(0, 200)}`);
      const resurrectedRow = psqlSafe(`select count(*) from system.config_entries where key='oidc_client_secret'`);
      assert.equal(resurrectedRow.out, '0', 'no resurrection row may exist after the refusal');
    } finally {
      // RED-state self-cleaning: while the guard does not exist the probe write
      // lands a real resurrection row — exactly the plaintext the vault lane
      // killed; the harness removes it like the boot sweep would.
      psqlSafe(`delete from system.config_entries where key='oidc_client_secret'`);
    }

    // non-vacuity balance — a legitimate config key passes the same surface
    const scratchConfigKey = `spec_cfg_${randomBytes(4).toString('hex')}`;
    const legitimate = await apiJson(token, 'POST', '/api/v1/entities/config_entry', {
      entity: { key: scratchConfigKey, value: 'ordinary-value', type: 'string' },
    });
    assert.ok(legitimate.status === 200 || legitimate.status === 201, `ordinary config writes must keep working — the guard is surgical (got ${legitimate.status}: ${legitimate.text.slice(0, 150)})`);
    psqlSafe(`delete from system.config_entries where key='${scratchConfigKey}'`);
  });

  await t.test('G11 audit governance — le scritture di superficie producono audit fact-of-change, mai materiale', async () => {
    // End-user result (design D-V3-2 + the G8 activation note): writes through
    // the governed surface ride @AuditTrail — an audit row exists carrying
    // WHO/WHEN — but writeMode:"only" semantics mean the delta carries only
    // the fact-of-change: never the plaintext, never even the ciphertext.
    const scratchKey = `spec_audit_${randomBytes(4).toString('hex')}`;
    const scratchValue = `spec-audit-${randomBytes(8).toString('hex')}`;
    try {
      const write = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/write_vault_entry', {
        entity: { key: scratchKey, ciphertext: scratchValue },
      });
      assert.ok(write.status === 200 || write.status === 201, `surface write must succeed (got ${write.status})`);
      // the audit write rides the governed fire-and-forget channel (repository
      // writeAudit is deliberately not on the commit path) — poll briefly.
      let auditCount = 0;
      for (let attempt = 0; attempt < 10 && auditCount === 0; attempt++) {
        const auditRows = psqlSafe(
          `select count(*) from storage.vault_entries_audit a join storage.vault_entries v on a.entity_uuid = v.uuid where v.key='${scratchKey}'`,
        );
        auditCount = Number(auditRows.out ?? '0');
        if (auditCount === 0) await new Promise((r) => setTimeout(r, 500));
      }
      assert.ok(auditCount > 0, 'the surface write must ride the governed audit — rows found: 0 after polling');
      const deltas = psqlSafe(
        `select coalesce(string_agg(a.delta::text, ' '), '') from storage.vault_entries_audit a join storage.vault_entries v on a.entity_uuid = v.uuid where v.key='${scratchKey}'`,
      );
      assert.ok(!deltas.out.includes(scratchValue), 'the audit delta must NEVER carry the plaintext');
      assert.ok(!deltas.out.includes('enc:v1:'), 'the audit delta must never even carry the ciphertext — writeMode:only fact-of-change semantics');
    } finally {
      const uuids = psqlSafe(`select coalesce(string_agg(''''||uuid||'''', ','), 'null') from storage.vault_entries where key='${scratchKey}'`).out;
      psqlSafe(`delete from storage.vault_entries_audit where entity_uuid in (${uuids})`);
      psqlSafe(`delete from storage.vault_entries where key='${scratchKey}'`);
    }
  });

  await t.test('G12 write latency — la rotazione è operator-grade, il publish ack mai in timeout', async () => {
    // RETROACTIVE-HONEST gate (ledger errata 2026-12-17): written AFTER the
    // stream-ensure fix, never TDD — the RED exists as forensic evidence
    // (storage.prev.log 20:10:29/36: TimeoutError on every vault.rotated
    // publish, writes paying 2-5s of inline timeout latency). End-user
    // result: an operator rotating a secret through the surface never waits
    // seconds for the write — the JetStream stream exists, the PubAck is
    // immediate, convergence is the fast path the platform contract promises
    // (nats-client.ts:437-439 — durable-by-construction, ack before return).
    const scratchKey = `spec_latency_${randomBytes(4).toString('hex')}`;
    try {
      const t0 = Date.now();
      const write = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/write_vault_entry', {
        entity: { key: scratchKey, ciphertext: `latency-${randomBytes(4).toString('hex')}` },
      });
      const latencyMs = Date.now() - t0;
      assert.ok(write.status === 200 || write.status === 201, `write must succeed (got ${write.status})`);
      assert.ok(
        latencyMs < 1000,
        `the write must be operator-grade — got ${latencyMs}ms. A multi-second write is the publish-ack timeout signature: the VAULT stream missing, every rotation paying the timeout inline (the pre-fix world)`,
      );
      // second write same key — the rotation path itself, not just the birth
      const t1 = Date.now();
      const rotate = await apiJson(token, 'POST', '/svc/storage/api/v1/actions/write_vault_entry', {
        entity: { key: scratchKey, ciphertext: `latency-rotated-${randomBytes(4).toString('hex')}` },
      });
      const rotateLatencyMs = Date.now() - t1;
      assert.ok(rotate.status === 200 || rotate.status === 201, `rotation write must succeed (got ${rotate.status})`);
      assert.ok(rotateLatencyMs < 1000, `rotation write must be operator-grade too — got ${rotateLatencyMs}ms`);
    } finally {
      const uuids = psqlSafe(`select coalesce(string_agg(||uuid||, ','), 'null') from storage.vault_entries where key='${scratchKey}'`).out;
      psqlSafe(`delete from storage.vault_entries_audit where entity_uuid in (${uuids})`);
      psqlSafe(`delete from storage.vault_entries where key='${scratchKey}'`);
    }
  });

  await t.test('G13 explorer i18n — le label vault risolvono in en-GB e it-IT, mai chiavi raw', async () => {
    // RETROACTIVE-HONEST gate (ledger errata 2026-12-17): written AFTER the
    // translations patches — the RED was the browser proof at 20:05 rendering
    // `storage.nav.vault_entries` raw in the operator's Italian session (no
    // cross-language fallback exists on the translation read path, so en-GB
    // alone can never cover an Italian operator). End-user result: the
    // operator sees words, never wire keys — in BOTH languages the platform
    // ships.
    const keys = [
      'storage.nav.vault_entries',
      'storage.entities.vault_entry.singular',
      'storage.entities.vault_entry.plural',
      'storage.entities.vault_entry.write',
      'storage.entities.vault_entry.fields.scope',
      'storage.entities.vault_entry.fields.key',
      'storage.entities.vault_entry.fields.ciphertext',
      'storage.entities.vault_entry.fields.revision',
    ];
    for (const language of ['en-GB', 'it-IT']) {
      const missing = psqlSafe(
        `select count(*) from (values ${keys.map((k) => `('${k}')`).join(',')}) as wanted(key) where not exists (select 1 from storage.translations t where t.key = wanted.key and t.language = '${language}' and t.deleted_at is null)`,
      );
      assert.equal(missing.out, '0', `every vault explorer label must resolve in ${language} — missing rows mean raw keys in the operator's face`);
    }
    // copy doctrine probe — the ciphertext field label is operator copy,
    // never wire-format jargon: it must not leak the word "ciphertext".
    const cipherLabel = psqlSafe(`select value from storage.translations where key='storage.entities.vault_entry.fields.ciphertext' and language='en-GB'`);
    assert.ok(cipherLabel.out.length > 0 && !/ciphertext/i.test(cipherLabel.out), `the secret-value field label must be operator copy, never wire jargon (got '${cipherLabel.out}')`);
  });
});
