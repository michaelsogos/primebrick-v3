/**
 * SPEC — vault slice 1: crypto spine end-to-end (feature-user-vault-zeroknowledge,
 * spec ratified by user 2026-12-18 — "team acl only, procedi" / "procedi").
 * Born RED before any implementation (workflow: spec first, never weakened).
 *
 * End-user results encoded here (plan section 3.15 — every assertion observable
 * on the real stack: browser/HTTP/DB, never mechanism, never assumptions):
 *
 *   GROUP A — activation (first vault access)
 *     A1  first access → activation ceremony (master password creation — never
 *         the login credentials reused)
 *     A2  ceremony complete → vault unlocked, empty personal space visible
 *     A3  DB: vault.user_keys ONE row — salt+params plaintext (not secrets),
 *         envelope blobs opaque, rsa pubkey plaintext, privkey opaque; NO
 *         password, NO password hash/verifier anywhere in the row or the schema
 *     A4  PRF-capable device → passkey envelope row exists (vault.passkey_envelopes)
 *
 *   GROUP B — unlock (daily life)
 *     B1  returning user (fresh browser session) → unlock screen
 *     B2  correct master password → vault open, entries visible (~300ms class)
 *     B3  WRONG password → immediate local error; PROVA CHIAVE: zero password-
 *         verification requests in the network log — the server is no oracle
 *     B4  passkey unlock (PRF-capable) → open without typing — same key, same content
 *     B5  methods interchangeable: passkey-unlock → lock → password-unlock — same vault
 *
 *   GROUP C — entries (the content)
 *     C1  create login entry (service+username+password+notes) → appears in list
 *     C2  PROVA DEL 9 CENTRALE: SELECT on vault.entries shows ONLY opaque blobs —
 *         the service NAME is unreadable in DB (total encryption ratified Q4),
 *         no plaintext content columns beyond operational metadata
 *         (type/timestamps/scope/revision)
 *     C3  browser reload + unlock → entry reads back identical, every field preserved
 *     C4  tampering provoked (byte flipped directly in DB) → client REJECTS the
 *         entry as integrity-violated, never shows corrupted/partial plaintext
 *     C5  update entry → new revision, still zero plaintext in DB
 *     C6  delete entry → no longer served, no longer present
 *
 *   GROUP D — lock (the binary perimeter)
 *     D1  manual lock → content gone, unlock screen; auto-lock after inactivity
 *         on the vault (default 5min configurable — spec uses short test override)
 *     D2  lock mid-work → unlock modal OVER the context: after unlock, resume
 *         exactly where you were (U1+U4 ratified: binary states, no countdown)
 *     D3  platform session unaffected by vault lock and vice versa (Q7)
 *     D4  after lock, unlock requires full re-derivation — no fast path
 *
 *   GROUP E — isolation (zero-knowledge towards others)
 *     E1  user B never sees user A's entries — API list empty for B, no endpoint
 *         projects them; direct API access to A's entry uuid by B is denied
 *     E2  every HTTP response in flows A-D carries ciphertext/envelopes only —
 *         never plaintext vault content, on no endpoint, at no time
 *
 * Harness: playwright (fe-v3's own install) driving the real dev stack
 * (fe 5173 → be 3001 → /svc/avalon/*); DB truth via psql on the real container;
 * actors minted ephemeral per run, never the dev admin (test-auth-actor).
 *
 * Run: node --test scripts/vault-s1-crypto-spine.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  return { code: result.status, stdout: (result.stdout ?? '').trim(), stderr: (result.stderr ?? '').trim() };
}

const MASTER_PASSWORD = 'Spine-Correct-Horse-42!';
const WRONG_PASSWORD = 'definitely-wrong-password';
const ENTRY = {
  service: 'prova-del-nove-banking',
  username: 'mario.rossi@example.com',
  password: 'supersecret-entry-password-123',
  notes: 'note riservate della prova del nove',
};

async function loginAndGotoVault(page, actor, base = FE_BASE) {
  await page.goto(`${base}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[type="password"]', { timeout: 30000 });
  await page.fill('input[type="text"]', actor.username);
  await page.fill('input[type="password"]', actor.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30000 }).catch(() => {});
  const dismiss = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
  if (await dismiss.count()) await dismiss.click().catch(() => {});
  await page.goto(`${base}/avalon/vault/personal`, { waitUntil: 'domcontentloaded' });
}

test('vault-s1 crypto spine — activation/unlock/entries/lock/isolation on the real stack', async (t) => {
  const actor = await mintEphemeralAdminActor('vault_s1');
  // module visibility is grant-driven: access.avalon.* via the throwaway granter
  // role (production truth: an admin assignment — default-grant provisioning for
  // every-person surfaces is a slice-2 design question, ledgered in the plan)
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  // harness hygiene: prior crashed/interrupted runs leave orphaned vault rows
  // behind (the ephemeral user is destroyed but owner-keyed rows persist) —
  // same username across runs, fresh user_uuid each time. Clean slate per run.
  psql(`DELETE FROM vault.entries WHERE owner_user_uuid IN (SELECT user_uuid FROM vault.user_keys WHERE owner_username = '${actor.username}')`);
  psql(`DELETE FROM vault.passkey_envelopes WHERE user_uuid IN (SELECT user_uuid FROM vault.user_keys WHERE owner_username = '${actor.username}')`);
  psql(`DELETE FROM vault.user_keys WHERE owner_username = '${actor.username}'`);
  t.after(async () => { try { await destroyEphemeralActor('vault_s1'); } catch { /* best effort */ } try { await revokeFieldsecurityGrants(); } catch { /* best effort */ } });

  const browser = await chromium.launch();
  t.after(async () => { try { await browser.close(); } catch { /* best effort */ } });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  // passkey infrastructure — Chromium CDP virtual authenticator, which
  // implements the prf extension FOR REAL (playwright's own credentials
  // injection returns empty extensions always — evidence ledgered in plan).
  // Per-target lifetime: survives reloads and same-tab navigation — exactly
  // the spec's ceremony surface. The final proof on real hardware stays the
  // ratified Windows Hello prova del 9 — automation covers everything else.
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('WebAuthn.enable');
  await cdp.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2',
      ctap2Version: 'ctap2_1',
      transport: 'internal',
      hasResidentKey: true,
      hasUserVerification: true,
      hasPrf: true,
      automaticPresence: true,
      isUserVerified: true,
    },
  });

  // harness hygiene guarantee: the auto-lock override of group D must never
  // leak into later runs even if the spec crashes mid-way
  t.after(() => { psql(`UPDATE vault.config_entries SET value = '300' WHERE key = 'lock_timeout_seconds'`); });

  // network capture for the zero-plaintext (E2) and no-oracle (B3) proofs
  const responses = [];
  page.on('response', async (res) => {
    if (!res.url().includes('/svc/avalon/')) return;
    try { responses.push({ url: res.url(), body: await res.text() }); } catch { /* binary/stream */ }
  });

  // ── GROUP A — activation ─────────────────────────────────────────────────
  await loginAndGotoVault(page, actor);

  // A1 — first access shows the activation ceremony, never the unlocked vault
  await page.waitForSelector('[data-testid="vault-activation"]', { timeout: 30000 });
  assert.equal(await page.locator('[data-testid="vault-unlocked-space"]').count(), 0,
    'A1 — first access must be the activation ceremony, never an already-open vault');

  // A2 — complete the ceremony → unlocked empty personal space
  await page.fill('[data-testid="vault-master-password-input"]', MASTER_PASSWORD);
  await page.fill('[data-testid="vault-master-password-confirm"]', MASTER_PASSWORD);
  await page.click('[data-testid="vault-activation-submit"]');
  await page.waitForSelector('[data-testid="vault-unlocked-space"]', { timeout: 60000 });
  assert.ok(await page.locator('[data-testid="vault-entry-list"]').count() >= 1,
    'A2 — after activation the personal space is visible (empty list scaffolding)');

  // A3 — DB truth: exactly one user_keys row for this actor, all secrets opaque
  const userRow = psql(`SELECT count(*) FROM vault.user_keys WHERE owner_username = '${actor.username}'`);
  assert.equal(userRow.stdout, '1', 'A3 — exactly one user_keys row per activated user');
  const rowShape = psql(`SELECT length(argon2_salt)::text || '|' || length(password_envelope)::text || '|' || length(rsa_pubkey)::text || '|' || length(rsa_privkey_envelope)::text FROM vault.user_keys WHERE owner_username = '${actor.username}'`);
  const [saltLen, passEnvLen, pubLen, privEnvLen] = rowShape.stdout.split('|').map((s) => parseInt(s, 10));
  assert.ok(saltLen >= 16, 'A3 — argon2 salt present (not a secret, plaintext-storage by design)');
  assert.ok(passEnvLen > 32, 'A3 — password envelope blob present and opaque');
  assert.ok(pubLen > 100, 'A3 — rsa pubkey present plaintext (public by construction)');
  assert.ok(privEnvLen > 32, 'A3 — rsa privkey stored ONLY as opaque envelope');
  // the central negative proof: no password, no verifier, no key material anywhere
  const cols = psql(`SELECT string_agg(column_name, ',') FROM information_schema.columns WHERE table_schema = 'vault' AND table_name = 'user_keys'`);
  assert.doesNotMatch(cols.stdout, /password_hash|password_verifier|verifier|master_key/i,
    'A3 — no password verifier nor key-material column may exist in the schema at all');
  const leakScan = psql(`SELECT count(*) FROM vault.user_keys WHERE password_envelope::text LIKE '%${MASTER_PASSWORD}%' OR rsa_privkey_envelope::text LIKE '%${MASTER_PASSWORD}%'`);
  assert.equal(leakScan.stdout, '0', 'A3 — the master password string appears nowhere in stored material');

  // ── A4 — passkey enrollment (PRF-capable device) ─────────────────────────
  // the vault NEVER creates credentials — it reuses an existing passkey of
  // the platform RP (ratified design). In the harness that credential is
  // minted by a REAL WebAuthn creation ceremony inside the virtual
  // authenticator — same browser, same rpId, same CTAP behavior the platform
  // enrollment produces; the vault genuinely cannot tell the difference
  // because it never verifies attestations BY DESIGN.
  const credMinted = await page.evaluate(async () => {
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        rp: { name: 'primebrick-spec' },
        user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'vault-spec-user', displayName: 'vault spec' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', userVerification: 'required' },
        extensions: { prf: {} },
        timeout: 30000,
      },
    });
    return !!cred;
  });
  assert.ok(credMinted, 'harness — virtual-authenticator credential minted by a real creation ceremony');

  // enrollment is a step-up ceremony: master password re-entered, passkey
  // gesture, envelope stored — all crypto inside the browser
  await page.click('[data-testid="vault-passkey-enroll"]');
  await page.waitForSelector('[data-testid="vault-passkey-enroll-form"]', { timeout: 10000 });
  await page.fill('[data-testid="vault-passkey-stepup-password"]', MASTER_PASSWORD);
  await page.click('[data-testid="vault-passkey-enroll-submit"]');
  await page.waitForSelector('[data-testid="vault-passkey-enroll-form"]', { state: 'detached', timeout: 30000 });
  const pkRows = psql(`SELECT count(*) FROM vault.passkey_envelopes WHERE user_uuid IN (SELECT user_uuid FROM vault.user_keys WHERE owner_username = '${actor.username}')`);
  assert.equal(pkRows.stdout, '1', 'A4 — exactly one passkey envelope row after enrollment');
  const pkShape = psql(`SELECT length(credential_id)::text || '|' || length(envelope)::text FROM vault.passkey_envelopes WHERE user_uuid IN (SELECT user_uuid FROM vault.user_keys WHERE owner_username = '${actor.username}')`);
  const [credIdLen, pkEnvLen] = pkShape.stdout.split('|').map((s) => parseInt(s, 10));
  assert.ok(credIdLen > 10, 'A4 — credential id stored (enrollment key, not a secret)');
  assert.ok(pkEnvLen > 32, 'A4 — passkey envelope present as opaque blob');
  const pkLeak = psql(`SELECT count(*) FROM vault.passkey_envelopes WHERE envelope::text LIKE '%${MASTER_PASSWORD}%'`);
  assert.equal(pkLeak.stdout, '0', 'A4 — the master password appears nowhere in the passkey envelope');

  // ── GROUP C setup — create the entry while unlocked (first session) ──────
  await page.click('[data-testid="vault-entry-create"]');
  await page.fill('[data-testid="vault-entry-service"]', ENTRY.service);
  await page.fill('[data-testid="vault-entry-username"]', ENTRY.username);
  await page.fill('[data-testid="vault-entry-password"]', ENTRY.password);
  await page.fill('[data-testid="vault-entry-notes"]', ENTRY.notes);
  await page.click('[data-testid="vault-entry-save"]');
  await page.waitForSelector(`[data-testid="vault-entry-row"]:has-text("${ENTRY.service}")`, { timeout: 15000 });

  // C2 — PROVA DEL 9 CENTRALE: the DB row is opaque blobs, the NAME included
  const entryRow = psql(`SELECT count(*) FROM vault.entries e JOIN vault.user_keys k ON k.user_uuid = e.owner_user_uuid WHERE k.owner_username = '${actor.username}'`);
  assert.equal(entryRow.stdout, '1', 'C2 — exactly one entry row exists for the actor');
  const plaintextScan = psql(`SELECT count(*) FROM vault.entries WHERE ciphertext::text LIKE '%${ENTRY.service}%' OR ciphertext::text LIKE '%${ENTRY.username}%' OR ciphertext::text LIKE '%${ENTRY.password}%' OR ciphertext::text LIKE '%${ENTRY.notes}%' OR cek_envelope::text LIKE '%${ENTRY.service}%'`);
  assert.equal(plaintextScan.stdout, '0', 'C2 — PROVA DEL 9: no entry content (not even the service NAME) is readable in the database');
  const plainCols = psql(`SELECT string_agg(column_name, ',') FROM information_schema.columns WHERE table_schema = 'vault' AND table_name = 'entries'`);
  assert.doesNotMatch(plainCols.stdout, /service|username|secret|notes/i,
    'C2 — the schema itself carries no plaintext content columns (total encryption, Q4)');

  // B4 + C3 — reload → unlock WITH THE PASSKEY (no typing at all) → the entry
  // reads back identical: the passkey opens the same UK, the same vault (B1
  // cold-entry screen covered here as well)
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="vault-unlock-screen"]', { timeout: 30000 });
  assert.ok(await page.locator('[data-testid="vault-unlock-passkey"]').count() >= 1,
    'B4 — the passkey unlock gesture is offered on the unlock screen');
  await page.click('[data-testid="vault-unlock-passkey"]');
  await page.waitForSelector(`[data-testid="vault-entry-row"]:has-text("${ENTRY.service}")`, { timeout: 30000 });
  await page.click(`[data-testid="vault-entry-row"]:has-text("${ENTRY.service}")`);
  await page.waitForSelector('[data-testid="vault-entry-detail"]', { timeout: 10000 });
  const detailText = await page.locator('[data-testid="vault-entry-detail"]').innerText();
  assert.ok(detailText.includes(ENTRY.username), 'C3 — username preserved through the crypto round-trip');
  assert.ok(detailText.includes(ENTRY.notes), 'C3 — notes preserved through the crypto round-trip');
  await page.click('[data-testid="vault-entry-reveal"]');
  const revealedText = await page.locator('[data-testid="vault-entry-detail"]').innerText();
  assert.ok(revealedText.includes(ENTRY.password), 'C3 — the secret itself round-trips exactly');

  // B3 — wrong password: local failure, ZERO verification traffic (the no-oracle proof)
  responses.length = 0;
  await page.click('[data-testid="vault-lock"]');
  // ratified U1+U4: locking with a living context (the open detail) raises the
  // unlock MODAL over the veiled content — the full screen is for cold entry only
  await page.waitForSelector('[data-testid="vault-unlock-modal"]', { timeout: 10000 });
  await page.fill('[data-testid="vault-unlock-password-input"]', WRONG_PASSWORD);
  await page.click('[data-testid="vault-unlock-submit"]');
  await page.waitForSelector('[data-testid="vault-unlock-error"]', { timeout: 10000 });
  const verifyCalls = responses.filter((r) => /verify|check|validate|unlock/i.test(r.url));
  assert.equal(verifyCalls.length, 0, 'B3 — wrong-password failure is LOCAL math: no verification endpoint is ever called — the server is no oracle');

  // D2 — lock mid-work → modal over context → resume exactly where you were
  await page.fill('[data-testid="vault-unlock-password-input"]', MASTER_PASSWORD);
  await page.click('[data-testid="vault-unlock-submit"]');
  await page.waitForSelector(`[data-testid="vault-entry-row"]:has-text("${ENTRY.service}")`, { timeout: 15000 });
  await page.click(`[data-testid="vault-entry-row"]:has-text("${ENTRY.service}")`);
  await page.waitForSelector('[data-testid="vault-entry-detail"]', { timeout: 10000 });
  await page.click('[data-testid="vault-lock"]');
  await page.waitForSelector('[data-testid="vault-unlock-modal"]', { timeout: 10000 });
  await page.fill('[data-testid="vault-unlock-password-input"]', MASTER_PASSWORD);
  await page.click('[data-testid="vault-unlock-submit"]');
  await page.waitForSelector('[data-testid="vault-entry-detail"]', { timeout: 15000 });
  const resumedText = await page.locator('[data-testid="vault-entry-detail"]').innerText();
  assert.ok(resumedText.includes(ENTRY.username), 'D2 — after modal re-unlock the user resumes exactly the open detail they were on');

  // B5 — methods interchangeable: passkey-unlock → lock → password-unlock →
  // same vault, same content, in both directions (the envelopes wrap ONE uk)
  await page.click('[data-testid="vault-lock"]');
  await page.waitForSelector('[data-testid="vault-unlock-modal"]', { timeout: 10000 });
  await page.click('[data-testid="vault-unlock-passkey"]');
  await page.waitForSelector(`[data-testid="vault-entry-row"]:has-text("${ENTRY.service}")`, { timeout: 30000 });
  await page.click('[data-testid="vault-lock"]');
  await page.waitForSelector('[data-testid="vault-unlock-modal"]', { timeout: 10000 });
  await page.fill('[data-testid="vault-unlock-password-input"]', MASTER_PASSWORD);
  await page.click('[data-testid="vault-unlock-submit"]');
  await page.waitForSelector(`[data-testid="vault-entry-row"]:has-text("${ENTRY.service}")`, { timeout: 30000 });

  // C5 — update the secret: new revision, still zero plaintext at rest
  await page.click('[data-testid="vault-entry-edit"]');
  await page.fill('[data-testid="vault-entry-password"]', ENTRY.password + '-rotated');
  await page.click('[data-testid="vault-entry-save"]');
  await page.waitForTimeout(1500);
  const rotScan = psql(`SELECT count(*) FROM vault.entries WHERE ciphertext::text LIKE '%rotated%'`);
  assert.equal(rotScan.stdout, '0', 'C5 — rotated secret likewise never readable in DB');

  // ── GROUP E — isolation + transport opacity ──────────────────────────────
  const actorB = await mintEphemeralAdminActor('vault_s1_b');
  t.after(async () => { try { await destroyEphemeralActor('vault_s1_b'); } catch { /* best effort */ } });
  const entryUuid = psql(`SELECT e.uuid FROM vault.entries e JOIN vault.user_keys k ON k.user_uuid = e.owner_user_uuid WHERE k.owner_username = '${actor.username}' LIMIT 1`).stdout;
  assert.ok(entryUuid.length > 30, 'test fixture — entry uuid readable for the isolation probe');
  const tokenB = await loginActor(actorB);
  const listB = await fetch(`${BE_BASE}/svc/avalon/api/v1/actions/vault_entries_list`, {
    headers: { authorization: `Bearer ${tokenB}` }, signal: AbortSignal.timeout(10000),
  });
  const listBBody = await listB.json().catch(() => ({}));
  const rowsB = listBBody?.entries ?? listBBody?.rows ?? [];
  assert.equal(rowsB.length, 0, 'E1 — user B listing contains zero of user A entries');
  const getB = await fetch(`${BE_BASE}/svc/avalon/api/v1/actions/vault_entries_get`, {
    method: 'POST',
    headers: { authorization: `Bearer ${tokenB}`, 'content-type': 'application/json' },
    body: JSON.stringify({ uuid: entryUuid }),
    signal: AbortSignal.timeout(10000),
  });
  assert.ok([403, 404].includes(getB.status), `E1 — direct fetch of A's entry by B is denied (got ${getB.status}) — hidden means nonexistent`);

  // E2 — every vault response captured across the whole run is ciphertext-only
  assert.ok(responses.length > 0, 'E2 — the run must have captured vault traffic (harness sanity)');
  for (const r of responses) {
    for (const secret of [ENTRY.service, ENTRY.username, ENTRY.password, ENTRY.notes, MASTER_PASSWORD]) {
      assert.ok(!r.body.includes(secret), `E2 — plaintext "${secret.slice(0, 12)}…" leaked in response ${r.url}`);
    }
  }

  // C6 — delete → gone
  await page.click('[data-testid="vault-entry-detail"] [data-testid="vault-entry-delete"], [data-testid="vault-entry-delete"]').catch(() => {});
  const confirmBtn = page.locator('[data-testid="vault-entry-delete-confirm"]');
  if (await confirmBtn.count()) await confirmBtn.click();
  await page.waitForTimeout(1500);
  assert.equal(await page.locator(`[data-testid="vault-entry-row"]:has-text("${ENTRY.service}")`).count(), 0,
    'C6 — deleted entry no longer served');
  const goneRow = psql(`SELECT count(*) FROM vault.entries WHERE deleted_at IS NULL AND uuid = '${entryUuid}'`);
  assert.equal(goneRow.stdout, '0', 'C6 — deleted entry no longer present');

  // C4 — tamper proof: flip a ciphertext byte directly in DB on a fresh entry
  await page.click('[data-testid="vault-entry-create"]');
  await page.fill('[data-testid="vault-entry-service"]', ENTRY.service + '-tamper');
  await page.fill('[data-testid="vault-entry-username"]', ENTRY.username);
  await page.fill('[data-testid="vault-entry-password"]', ENTRY.password);
  await page.fill('[data-testid="vault-entry-notes"]', ENTRY.notes);
  await page.click('[data-testid="vault-entry-save"]');
  await page.waitForSelector('[data-testid="vault-entry-row"]', { timeout: 15000 });
  const tamperUuid = psql(`SELECT uuid FROM vault.entries WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`).stdout;
  psql(`UPDATE vault.entries SET ciphertext = overlay(ciphertext placing decode('ff','hex') from 5 for 1) WHERE uuid = '${tamperUuid}'`);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="vault-unlock-screen"]', { timeout: 30000 });
  await page.fill('[data-testid="vault-unlock-password-input"]', MASTER_PASSWORD);
  await page.click('[data-testid="vault-unlock-submit"]');
  await page.waitForSelector('[data-testid="vault-unlocked-space"]', { timeout: 30000 });
  // the tampered entry must NEVER render corrupted content — either an explicit
  // integrity-violated marker or absence; never the plaintext fields
  const pageText = await page.locator('[data-testid="vault-unlocked-space"]').innerText();
  assert.ok(!pageText.includes(ENTRY.username), 'C4 — tampered entry never shows corrupted plaintext');
  assert.ok(
    (await page.locator('[data-testid="vault-entry-integrity-error"]').count()) > 0 ||
    !pageText.includes('tamper'),
    'C4 — tampered entry is rejected as integrity-violated (AEAD), never half-decrypted',
  );

  // ── GROUP D — auto-lock on vault inactivity (D1/D3/D4) ───────────────────
  // the lock delay is runtime config (never env — doctrine); the spec drives
  // a short override through the SAME config row the product reads, served
  // fresh inside the unlock material — no test-only backdoors anywhere.
  psql(`UPDATE vault.config_entries SET value = '3' WHERE key = 'lock_timeout_seconds'`);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="vault-unlock-screen"]', { timeout: 30000 });
  // unlock with the passkey again — the methods stay interchangeable even here
  await page.click('[data-testid="vault-unlock-passkey"]');
  await page.waitForSelector('[data-testid="vault-unlocked-space"]', { timeout: 30000 });

  // D1 — zero vault-surface activity for longer than the override → locked.
  // (waitForTimeout produces no input events; clicks/keys inside the vault
  // surface are the only activity that counts — ratified Q7)
  await page.waitForTimeout(4600);
  assert.ok(
    (await page.locator('[data-testid="vault-unlock-modal"]').count()) > 0 ||
    (await page.locator('[data-testid="vault-unlock-screen"]').count()) > 0,
    'D1 — after inactivity on the vault the content is gone, the unlock surface is up',
  );

  // D3 — the platform session is untouched by the vault lock: the platform
  // api still answers authenticated inside the same browser
  const meStatus = await page.evaluate(async () => {
    const res = await fetch('/api/v1/auth/me', { credentials: 'include' });
    return res.status;
  });
  assert.equal(meStatus, 200, 'D3 — platform session unaffected by the vault auto-lock');

  // D4 — re-unlock requires full re-derivation, no fast path: a wrong try
  // fails exactly like at cold entry, then the right password re-opens the
  // vault completely (entries decode — proof the derivation ran in full)
  await page.fill('[data-testid="vault-unlock-password-input"]', WRONG_PASSWORD);
  await page.click('[data-testid="vault-unlock-submit"]');
  await page.waitForSelector('[data-testid="vault-unlock-error"]', { timeout: 10000 });
  await page.fill('[data-testid="vault-unlock-password-input"]', MASTER_PASSWORD);
  await page.click('[data-testid="vault-unlock-submit"]');
  await page.waitForSelector('[data-testid="vault-unlocked-space"]', { timeout: 30000 });
  assert.ok(
    (await page.locator('[data-testid="vault-entry-row"]').count()) > 0 ||
    (await page.locator('[data-testid="vault-entry-integrity-error"]').count()) > 0,
    'D4 — full re-derivation after re-unlock: entries decode again (or are AEAD-rejected), no fast path existed',
  );

  // restore the product default immediately — re-read at the next mount;
  // the t.after hook guarantees it even on crash
  psql(`UPDATE vault.config_entries SET value = '300' WHERE key = 'lock_timeout_seconds'`);
}, { timeout: 420000 });
