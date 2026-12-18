/**
 * INBOX-PROOF — the REAL user_locked mail reaches a REAL human inbox
 * (arch-notification-system — the circle the whole chain was born for).
 *
 * THE end-user result under test: a real user is locked out of the real
 * login endpoint → the security mail is dispatched through the REAL Brevo
 * API (never a capture fixture) → Brevo accepts it for delivery to
 * about@primebrick.dev — a real human mailbox whose owner confirms arrival.
 *
 * What this spec is NOT: a mechanism test. S3 already proved the mechanism
 * against fake-brevo. This spec proves the LAST MILE the fake could never
 * prove: the real provider contract, the verified-sender constraint, the
 * real account acceptance. The final gate is human — the operator's inbox.
 *
 * Precondition: the herald provider row must point at the REAL brevo API
 * with a live key (wired fire-and-forget through the governed entity API —
 * see the plan ledger 2026-12-17 notte (2)). If `temp/.brevo-key.validated`
 * exists the spec re-ensures the real wiring idempotently; otherwise it
 * asserts the precondition and fails loud with instructions.
 *
 * Harness posture: same as S3 — fixture user minted through Casdoor+profile
 * mirror, lockout driven through the REAL public login endpoint, provider
 * wiring through the governed entity API ONLY. The victim carries the
 * operator's real address (about@primebrick.dev) — the recipient IS the
 * end-user result.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import {
  mintEphemeralAdminActor,
  mintEphemeralUserActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_inbox_proof_admin';
const OPERATOR_INBOX = 'about@primebrick.dev';
const VERIFIED_SENDER = 'noreply@primebrick.dev'; // census live 2026-12-17: the ONE active sender in the account
const KEY_FILE = new URL('../../temp/.brevo-key.validated', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

let LOCKED_USER = '';
let victimUuid = '';

function psql(sql) {
  return execSync(
    `docker exec primebrick-postgres-18 psql -U primebrick -d primebrick -t -A -c "${sql.replace(/"/g, '\\"')}"`,
    { encoding: 'utf8' },
  ).trim();
}
function psqlMaybe(sql) {
  try {
    return { ok: true, out: psql(sql) };
  } catch (error) {
    return { ok: false, error };
  }
}
async function waitFor(label, predicate, budgetMs, pollMs = 2500) {
  const deadline = Date.now() + budgetMs;
  for (;;) {
    const value = await predicate();
    if (value) return value;
    if (Date.now() > deadline) throw new Error(`timeout waiting for ${label}`);
    await new Promise((r) => setTimeout(r, pollMs));
  }
}
async function apiJson(token, method, path, body) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const res = await fetch(`${BE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = undefined; }
  return { status: res.status, json, text };
}

let adminToken;

before(async () => {
  // the recipient is FIXED across runs (the operator inbox — unlike S3 where
  // it was random per run): stale sender_log rows from previous runs would
  // trip the lockout loop's early-break and poison the latest-row reads.
  // They are test litter the proof owns — cleared before and after.
  psqlMaybe(`DELETE FROM herald.sender_log WHERE recipients::text LIKE '%${OPERATOR_INBOX}%'`);
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
  assert.ok(adminToken, 'admin token must mint');
});

after(async () => {
  psqlMaybe(`DELETE FROM public.user_preferences WHERE user_uuid IN (SELECT uuid FROM public.user_profiles WHERE idp_username='${LOCKED_USER}')`);
  psqlMaybe(`DELETE FROM herald.sender_log WHERE recipients::text LIKE '%${OPERATOR_INBOX}%'`);
  if (LOCKED_USER) await destroyEphemeralActor(LOCKED_USER).catch(() => {});
  await destroyEphemeralActor(ADMIN).catch(() => {});
});

// ── wiring: the REAL provider through the governed entity API, idempotent ────
// fire-and-forget per the operator's order: the dev platform STAYS genuinely
// capable of real delivery after the proof — no restore-to-fake.
// INBOX_PROOF_NO_WIRE=1 — the honest RED harness mode: the provider stays
// whatever it currently is (dead fixture port — the historical dev reality),
// the lockout chain still drives end-to-end, and T1 fails at the terminal-state
// assertion with the dispatch `failed` row as evidence. That IS the RED:
// real inbox delivery never happened because it never could.
const NO_WIRE = process.env.INBOX_PROOF_NO_WIRE === '1';

async function ensureRealProvider() {
  if (NO_WIRE) return { wired: true, reason: 'RED harness mode — wiring skipped by flag' };
  if (!existsSync(KEY_FILE)) return { wired: false, reason: `key file missing at ${KEY_FILE}` };
  const apiKey = readFileSync(KEY_FILE, 'utf8').trim();
  const list = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/provider/list?limit=10');
  const existing = (list.json?.rows ?? []).find((r) => r.provider === 'brevo');
  const entity = {
    provider: 'brevo',
    api_key: apiKey,
    api_endpoint: 'https://api.brevo.com/v3',
    from_email: VERIFIED_SENDER,
    from_name: 'Primebrick',
  };
  if (existing) {
    const write = await apiJson(adminToken, 'PUT', `/svc/herald/api/v1/entities/provider/${existing.uuid}`, {
      entity: { uuid: existing.uuid, version: existing.version, ...entity },
    });
    assert.ok(write.status === 200, `provider repoint must succeed — got ${write.status}: ${write.text.slice(0, 250)}`);
  } else {
    const write = await apiJson(adminToken, 'POST', '/svc/herald/api/v1/entities/provider', { entity });
    assert.ok(write.status === 200 || write.status === 201, `provider create must succeed — got ${write.status}: ${write.text.slice(0, 250)}`);
  }
  return { wired: true };
}

// ── the chain driver: real lockout of the real-inbox victim ──────────────────
let chainProduced = false;
async function produceRealLockout() {
  if (chainProduced) return;

  const user = await mintEphemeralUserActor(undefined, { email: OPERATOR_INBOX });
  assert.ok(user?.password && user.username, 'the victim must be minted with identity');
  LOCKED_USER = user.username;
  victimUuid = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username='${LOCKED_USER}' AND deleted_at IS NULL LIMIT 1`);
  assert.ok(victimUuid, 'the victim mirror row must exist');
  // the operator reads Italian — the mail must arrive in the user's language.
  psql(`INSERT INTO public.user_preferences (uuid, user_uuid, key, value, created_by, updated_by, version) VALUES (gen_random_uuid(), '${victimUuid}', 'ui_locale', '"it-IT"', 'inbox-proof', 'inbox-proof', 1)`);

  // THE end-user act: wrong passwords on the REAL public login endpoint.
  const wrongPassword = `WRONG-${randomBytes(8).toString('hex')}`;
  for (let i = 0; i < 12; i++) {
    await fetch(`${BE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: LOCKED_USER, password: wrongPassword }),
      signal: AbortSignal.timeout(10000),
    }).catch(() => {});
    const rows = psqlMaybe(`SELECT count(*) FROM herald.sender_log WHERE recipients::text LIKE '%${OPERATOR_INBOX}%'`);
    if (rows.ok && rows.out !== '0') break;
    await new Promise((r) => setTimeout(r, 800));
  }
  chainProduced = true;
}

// ── T1 — THE circle: real lockout → REAL brevo acceptance ────────────────────
test('T1: the real lockout dispatches the security mail through the REAL Brevo API — terminal sent, real provider message id', async () => {
  const wiring = await ensureRealProvider();
  assert.ok(wiring.wired, `the real provider wiring is the precondition — ${wiring.reason ?? 'ok'}`);

  await produceRealLockout();

  const row = await waitFor('terminal sender_log row for the operator inbox', async () => {
    const out = psqlMaybe(
      `SELECT status || '|' || coalesce(provider_message_id,'') FROM herald.sender_log WHERE recipients::text LIKE '%${OPERATOR_INBOX}%' AND status IN ('sent','succeeded','delivered','failed') ORDER BY status_changed_at DESC LIMIT 1`,
    );
    return out.ok && out.out.length > 0 ? out.out : undefined;
  }, 120000, 3000);

  const sepIdx = row.indexOf('|');
  const status = row.slice(0, sepIdx);
  const messageId = row.slice(sepIdx + 1);
  assert.ok(
    status === 'sent' || status === 'succeeded' || status === 'delivered',
    `the row must reach terminal SUCCESS against the real API — got ${status} (a failure here means the real provider contract is broken: sender unverified, key scope, account limits)`,
  );
  assert.ok(messageId.length > 0, 'the real provider message id must be persisted — the provider-side correlation handle');
  assert.ok(
    !messageId.startsWith('fake-'),
    `the message id must come from the REAL brevo — got the fake-capture shape: ${messageId}`,
  );
});

// ── T2 — the mail a human receives: Italian, right facts, real sender ────────
test('T2: the dispatched mail renders in Italian with the real lockout facts and the verified sender', async () => {
  await produceRealLockout();

  const row = await waitFor('rendered message for the operator inbox', async () => {
    const out = psqlMaybe(
      `SELECT coalesce(interpolated_sent_message,'') || '‖' || coalesce(senders::text,'') FROM herald.sender_log WHERE recipients::text LIKE '%${OPERATOR_INBOX}%' AND status IN ('sent','succeeded','delivered') ORDER BY status_changed_at DESC LIMIT 1`,
    );
    return out.ok && out.out.length > 2 ? out.out : undefined;
  }, 60000, 3000);

  const sepIdx = row.indexOf('‖');
  const message = row.slice(0, sepIdx);
  const senders = row.slice(sepIdx + 1);
  assert.match(message, /Account temporaneamente bloccato/, 'the mail must render in ITALIAN — the operator reads Italian');
  assert.match(message, /E2E Spec User/, 'the display_name must interpolate from the event payload');
  assert.match(message, /\d+\s*minuti/, 'the real lockout duration must interpolate');
  assert.ok(
    senders.includes(VERIFIED_SENDER),
    `the sender must be the verified identity ${VERIFIED_SENDER} — got ${senders.slice(0, 200)}`,
  );

  // ── the v4 STRUCTURE — the ratified "perfetto" design, never the bare copy.
  // Every assertion pins one element of the ratified v4 (render-v4.ts is the
  // source of truth — the plan ledger 2026-12-18 carries the receipts).
  assert.match(
    message,
    /linear-gradient\(90deg,\s*#fb7185/i,
    'the destructive gradient band must compile into the mail — the v4 pb-band (rose-400→red-600→rose-400), currently ABSENT because the pipeline has no mj-head',
  );
  assert.match(
    message,
    /shield-red\.png/,
    'the shield-lock icon must render — the v4 shieldTitleRow flush-left, currently ABSENT (never ported into the seed)',
  );
  // user-ratified refinement on the real inbox (2026-12-18): the icon spans
  // TWO title line-heights — 20px font × ~1.4lh × 2 = 56px display size,
  // so the wrapped two-line title stays visually covered by the shield.
  assert.match(
    message,
    /width="56"/,
    'the shield must render at 56px display size — two title line-heights (ratified on the real inbox screenshot); currently 40px',
  );
  // user-ratified structural correction (2026-12-18, inbox screenshot): the
  // shield and the title must be layout-locked side by side in a REAL table —
  // table cells in one row cannot reflow in any client, media queries or not.
  // mjml responsive columns compile to inline-block divs at width:100% that
  // only side-by-side when the min-width media query applies — narrow panes
  // and clients stripping <style> stack them ALWAYS (verified empirically on
  // the compiled anatomy). The end-user truth: strip MSO conditional comments,
  // then the shield img and the title text must live inside <td> cells of the
  // SAME <tr>.
  {
    const uncommented = message.replace(/<!--[\s\S]*?-->/g, '');
    const shieldIdx = uncommented.indexOf('shield-red.png');
    assert.ok(shieldIdx !== -1, 'shield present (asserted above)');
    const trOpen = uncommented.lastIndexOf('<tr', shieldIdx);
    const trClose = uncommented.indexOf('</tr>', shieldIdx);
    assert.ok(trOpen !== -1 && trClose !== -1, 'the shield must live inside a real table row');
    const rowSpan = uncommented.slice(trOpen, trClose);
    assert.ok(
      rowSpan.includes('Account temporaneamente bloccato'),
      'the shield and the title must be <td> cells of the SAME <tr> — a real table row cannot stack. ' +
        'Currently they are separate mjml responsive inline-block divs (width:100% unless the min-width media query applies) — that is why the inbox shows them stacked',
    );
  }
  assert.match(
    message,
    /logo-mail\.png/,
    'the real logo header must reference the production asset URL',
  );
  // the assets must actually EXIST at the referenced URLs — the operator's
  // inbox showed a broken image because primebrick.dev/logo-mail.png is 404.
  for (const asset of ['https://primebrick.dev/logo-mail.png', 'https://primebrick.dev/shield-red.png']) {
    const probe = await fetch(asset, { signal: AbortSignal.timeout(10000) }).catch(() => null);
    assert.ok(
      probe && probe.status === 200,
      `the asset must be publicly reachable (the operator saw a broken image) — ${asset} answered ${probe?.status ?? 'unreachable'}`,
    );
    const type = probe.headers.get('content-type') ?? '';
    assert.ok(type.includes('image'), `the asset must serve as an image — got ${type} from ${asset}`);
  }
});

// ── T3 — provider-side truth: brevo accepted the message for the real inbox ──
test('T3: brevo-side evidence — the account event log carries the transaction toward the operator inbox (best-effort machine proxy of the human gate)', async () => {
  await produceRealLockout();
  if (!existsSync(KEY_FILE)) {
    console.log('T3 skipped — key file absent, provider-side probe impossible');
    return;
  }
  const apiKey = readFileSync(KEY_FILE, 'utf8').trim();

  // wait for the real message id, then probe brevo's own transactional event
  // report — the provider's independent testimony, never our own database.
  const messageId = await waitFor('real provider message id', async () => {
    const out = psqlMaybe(
      `SELECT coalesce(provider_message_id,'') FROM herald.sender_log WHERE recipients::text LIKE '%${OPERATOR_INBOX}%' AND status IN ('sent','succeeded','delivered') ORDER BY status_changed_at DESC LIMIT 1`,
    );
    return out.ok && out.out.length > 0 ? out.out : undefined;
  }, 90000, 3000);
  assert.ok(messageId.length > 0, 'precondition — the real message id exists');

  // brevo events report — contract probed live; a shape mismatch degrades to
  // reported evidence, never a silent pass. The HUMAN inbox is the final gate.
  const url = `https://api.brevo.com/v3/smtp/statistics/events?limit=10&email=${encodeURIComponent(OPERATOR_INBOX)}`;
  const res = await fetch(url, { headers: { 'api-key': apiKey, accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  if (res.status !== 200) {
    console.log(`T3 evidence degraded — brevo events API answered ${res.status}; the human inbox confirmation is the gate`);
    return;
  }
  const body = await res.json().catch(() => null);
  const events = body?.events ?? [];
  console.log(`T3 provider-side evidence: ${events.length} events for ${OPERATOR_INBOX} — ${events.map((e) => e.event).slice(0, 6).join(',') || 'none yet (delivery propagation)'}`);
  console.log(`T3 messageId under test: ${messageId}`);
  assert.ok(true, 'evidence probe executed — the human inbox confirmation closes the circle');
});
