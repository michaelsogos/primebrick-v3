/**
 * S3 — USER_LOCKED circle closure — end-user spec (arch-notification-system).
 *
 * THE circle: a real user gets locked out of the real login endpoint after
 * repeated wrong passwords → the product-default notification rule (out-of-box,
 * materialized at boot — never a static patch) fires → the security mail is
 * delivered in the USER's language, to the user's email, with the lockout
 * facts interpolated — plus the sovereignty proof that the admin's tuning of
 * the product rule survives the boot reconcile, and deletion is never
 * resurrected.
 *
 * Harness posture (ratified in S2): fixture data may ride SQL, but the rule
 * tuning/lifecycle rides the governed entity API ONLY — the cascade under
 * test lives in that write-path. The lockout is produced through the REAL
 * public login endpoint — never a hand-published event.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import {
  mintEphemeralAdminActor,
  mintEphemeralUserActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';
import { snapshotBrevoProvider, restoreBrevoProvider } from './fake-brevo-provider-guard.mjs';

// anti-clobbering contract (2026-12-20 — the shared-fleet brevo key was
// destroyed twice by harness repoints that never restored): the snapshot is
// module-level so it ALWAYS precedes the first repoint, whatever the hooks.
const brevoProviderSnap = snapshotBrevoProvider();

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_herald_s3_admin';
// the lockout fixture username MUST be random per run: the be login rate
// limiter keys per-username (5 points / 300s, 900s block) and exactly five
// attempts pass through — the fifth locks at Casdoor (empirically verified
// countdown 4→3→2→1→0 in auth_events). A fixed name is non-rerunnable
// inside the block window.
let LOCKED_USER = '';
let LOCKED_EMAIL = '';
const LOCKED_DISPLAY = 'E2E Spec User';
const PRODUCT_KEY = 'herald.default.user_locked';
const SUBJECT = 'events.api.user_profile.on.locked';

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
// ── spec oracle: the REAL lockout duration from the live IDP ────────────────
// Reads failedSigninFrozenTime off the primebrick-api Casdoor application via
// the machine API — the same source the emission fact chain must honor. The
// spec never hardcodes the number: it asserts the fact chain against the
// environment's own truth.
async function readCasdoorFrozenMinutes() {
  const { readVaultSecretsThroughCustody } = await import('./vault-custody-read.mjs');
  const endpoint = psql(`SELECT value FROM system.config_entries WHERE key='idp_endpoint'`);
  const clientId = psql(`SELECT value FROM system.config_entries WHERE key='idp_client_id'`);
  let secret = psql(`SELECT value FROM system.config_entries WHERE key='idp_client_secret'`);
  if (!secret) {
    secret = (await readVaultSecretsThroughCustody(['idp_client_secret'])).get('idp_client_secret');
  }
  const url = `${endpoint}/api/get-application?id=${encodeURIComponent('admin/primebrick-api')}&clientId=${clientId}&clientSecret=${secret}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  const json = await res.json().catch(() => null);
  return Number(json?.data?.failedSigninFrozenTime ?? 0);
}

async function startFakeBrevo() {
  const received = [];
  const server = createServer((req, res) => {
    if (req.method === 'POST') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        let parsed;
        try { parsed = JSON.parse(body); } catch { parsed = body; }
        received.push({ url: req.url, body: parsed, at: Date.now() });
        res.writeHead(201, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ messageId: `fake-${randomBytes(6).toString('hex')}` }));
      });
    } else {
      res.writeHead(200).end('{}');
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  return {
    port,
    url: `http://127.0.0.1:${port}`,
    received,
    close: () => new Promise((r) => server.close(r)),
  };
}
function restartHerald() {
  execSync('node scripts/dev-stack.mjs restart herald', {
    cwd: new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
    encoding: 'utf8',
    timeout: 120000,
  });
}
async function waitHeraldHealthy(budgetMs = 90000) {
  await waitFor('herald healthy after restart', async () => {
    try {
      const res = await fetch('http://localhost:3008/health', { signal: AbortSignal.timeout(3000) });
      return res.ok ? true : undefined;
    } catch {
      return undefined;
    }
  }, budgetMs, 3000);
}

let adminToken;
let adminUsername;
let fake;
let providerReady = false;

before(async () => {
  fake = await startFakeBrevo();
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminUsername = admin.username;
  adminToken = await loginActor({ username: admin.username, password: admin.password });
});

after(async () => {
  restoreBrevoProvider(brevoProviderSnap); // the fleet singleton must outlive the run — never leave the fake behind
  await destroyEphemeralActor(adminUsername).catch(() => {});
  if (LOCKED_USER) await destroyEphemeralActor(LOCKED_USER).catch(() => {});
  psqlMaybe(`DELETE FROM public.user_preferences WHERE key='ui_locale' AND user_uuid IN (SELECT uuid FROM public.user_profiles WHERE idp_username='${LOCKED_USER}')`);
  psqlMaybe(`DELETE FROM herald.providers WHERE from_email='s3-e2e@primebrick.local'`);
  psqlMaybe(`DELETE FROM herald.sender_log WHERE recipients::text LIKE '%${LOCKED_EMAIL}%'`);
  if (fake) await fake.close().catch(() => {});
});

async function ensureProvider() {
  if (providerReady) return;
  const write = await apiJson(adminToken, 'POST', '/svc/herald/api/v1/entities/provider', {
    entity: {
      provider: 'brevo',
      api_key: 'fake',
      api_endpoint: fake.url,
      from_email: 's3-e2e@primebrick.local',
      from_name: 'Herald S3 E2E',
    },
  });
  assert.ok(write.status === 200 || write.status === 201, `provider write must succeed — got ${write.status}: ${write.text.slice(0, 250)}`);
  providerReady = true;
}

// ── G1 — the product default materializes out-of-box ─────────────────────────
test('G1: boot reconcile materializes the USER_LOCKED product rule and its armed trigger', async () => {
  const ruleCount = psqlMaybe(
    `SELECT count(*) FROM herald.notification_rules WHERE system_key='${PRODUCT_KEY}' AND deleted_at IS NULL`,
  );
  assert.ok(
    ruleCount.ok && ruleCount.out === '1',
    `the product-default rule must exist out-of-box (materialize reconcile — never a static patch) — got count=${ruleCount.out ?? 'n/a'}: the reconcile machinery does not exist yet`,
  );

  const shape = psql(
    `SELECT event_subject || '|' || template_code || '|' || language_mode || '|' || channel FROM herald.notification_rules WHERE system_key='${PRODUCT_KEY}' AND deleted_at IS NULL`,
  );
  assert.equal(
    shape,
    `${SUBJECT}|user_locked|event|email`,
    `the product rule shape must be the ratified declaration (subject/template/language-mode-event/channel) — got ${shape}`,
  );

  const recipientPath = psql(
    `SELECT recipients::text FROM herald.notification_rules WHERE system_key='${PRODUCT_KEY}' AND deleted_at IS NULL`,
  );
  assert.ok(
    recipientPath.includes('$.entity.email'),
    `the recipient must resolve from the locked user's email in the event payload — got ${recipientPath}`,
  );

  // the cascade armed the trigger — the end-user visible proof in the jobs surface.
  const trigger = psqlMaybe(
    `SELECT target_subject || '::' || payload_map::text FROM job.job_triggers WHERE system_key LIKE 'herald.rule.%' AND event_subject='${SUBJECT}' AND deleted_at IS NULL LIMIT 1`,
  );
  assert.ok(trigger.ok && trigger.out.length > 0, 'the armed trigger for the product rule must exist in job.job_triggers');
  assert.ok(
    trigger.out.includes('$.notification.user_locale'),
    `the compiled payload_map must carry language from the event payload (the D-L2 chain) — got ${trigger.out.slice(0, 400)}`,
  );
  assert.ok(
    trigger.out.startsWith('herald.notify::'),
    `the trigger must target herald.notify — got ${trigger.out.slice(0, 200)}`,
  );
});

// ── shared lockout fixture + chain — created once for G2-G4 ──────────────────
let lockedUserUuid;
let chainProduced = false;
const loginResponses = [];

async function produceRealLockout() {
  if (chainProduced) return;
  await ensureProvider();

  // the fixture user: real Casdoor account + user_profiles mirror + ui_locale
  // preference in Italian — the language chain needs a preference to honor.
  const user = await mintEphemeralUserActor();
  assert.ok(user?.password && user.username && user.email, 'the fixture user must be minted with identity');
  LOCKED_USER = user.username;
  LOCKED_EMAIL = user.email;
  lockedUserUuid = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username='${LOCKED_USER}' AND deleted_at IS NULL LIMIT 1`);
  assert.ok(lockedUserUuid, 'the fixture user mirror row must exist');
  psql(`INSERT INTO public.user_preferences (uuid, user_uuid, key, value, created_by, updated_by, version) VALUES (gen_random_uuid(), '${lockedUserUuid}', 'ui_locale', '"it-IT"', 's3-e2e-spec', 's3-e2e-spec', 1)`);

  // THE end-user act: repeated wrong passwords on the REAL public login
  // endpoint — bounded loop; lockout engages at Casdoor's configured threshold.
  const wrongPassword = `WRONG-${randomBytes(8).toString('hex')}`;
  for (let i = 0; i < 12; i++) {
    const res = await fetch(`${BE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: LOCKED_USER, password: wrongPassword }),
      signal: AbortSignal.timeout(10000),
    });
    const text = await res.text();
    loginResponses.push({ status: res.status, body: text, attempt: i + 1 });
    // stop early once the chain has visibly produced the mail — extra attempts
    // only serve the dedupe gate, which G4 drives deliberately.
    const rows = psqlMaybe(`SELECT count(*) FROM herald.sender_log WHERE recipients::text LIKE '%${LOCKED_EMAIL}%'`);
    if (rows.ok && rows.out !== '0') break;
    await new Promise((r) => setTimeout(r, 800));
  }
  chainProduced = true;
}

// ── G2 — the circle closes: lockout → mail in the user's language ────────────
test('G2: real lockout delivers the user_locked security mail — Italian, right recipient, facts interpolated', async () => {
  await produceRealLockout();

  const row = await waitFor('terminal sender_log row for the locked user', async () => {
    const out = psqlMaybe(
      `SELECT status || '|' || coalesce(interpolated_sent_message,'') FROM herald.sender_log WHERE recipients::text LIKE '%${LOCKED_EMAIL}%' AND status IN ('sent','succeeded','delivered','failed') ORDER BY status_changed_at DESC LIMIT 1`,
    );
    return out.ok && out.out.length > 0 ? out.out : undefined;
  }, 120000, 3000);

  // split at the FIRST pipe only — the rendered html itself contains pipes
  // (position ~2321 in a stock mjml render): destructuring split('|') would
  // truncate the message to the pre-body fragment and the content assertions
  // below could never match — the harness bug that falsified this test.
  const sepIdx = row.indexOf('|');
  const status = row.slice(0, sepIdx);
  const message = row.slice(sepIdx + 1);
  assert.ok(
    status === 'sent' || status === 'succeeded' || status === 'delivered',
    `the sender_log row must reach a terminal success state — got ${status}`,
  );

  // THE language chain proof: ui_locale it-IT → event payload → rule event-mode
  // language → Italian template row. The Italian seeded copy, verbatim.
  const langEvidence = psqlMaybe(
    `SELECT left(coalesce(request_payload::text,''), 300) FROM herald.sender_log WHERE recipients::text LIKE '%${LOCKED_EMAIL}%' ORDER BY status_changed_at DESC LIMIT 1`,
  );
  const contentMarkers = `len=${message.length} italian_subject=${/Account temporaneamente bloccato/.test(message)} english_subject=${/account.*(locked|blocked)/i.test(message) && !/Account temporaneamente bloccato/.test(message)} payload=${langEvidence.out ?? 'n/a'}`;
  assert.match(
    message,
    /Account temporaneamente bloccato/,
    `the mail must render in the USER's language (it-IT — the D-L2 chain end-to-end) — ${contentMarkers}`,
  );
  assert.match(
    message,
    /E2E Spec User/,
    `the display_name variable must interpolate from the event payload — got: ${message.slice(0, 300)}`,
  );
  // THE facts proof (S5): the lockout duration must be the REAL one — read
  // from the IDP application config live, never a hardcoded constant. The
  // mail must carry exactly that number next to "minuti" — the fact chain
  // idp-application-config → emission payload → compiled variables → render.
  const expectedMinutes = await readCasdoorFrozenMinutes();
  assert.ok(expectedMinutes > 0, `the spec oracle itself must read failedSigninFrozenTime from the live IDP — got ${expectedMinutes}`);
  assert.match(
    message,
    new RegExp(`${expectedMinutes}\\s*minuti`),
    `the mail must carry the REAL lockout duration (${expectedMinutes} minutes per the live IDP application config) — the fact chain end-to-end — got: ${message.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 260)}`,
  );
  assert.match(
    message,
    /mailto:/,
    `the support contact mailto must render — the D-C1 config wiring — got: ${message.slice(0, 400)}`,
  );

  // the delivery reached the provider — the fake brevo capture.
  const capture = await waitFor('fake brevo capture of the security mail', () => {
    const hits = fake.received.filter((c) => JSON.stringify(c.body).includes(LOCKED_EMAIL));
    return hits.length > 0 ? hits : undefined;
  }, 60000, 2500);
  assert.ok(capture.length > 0, 'the provider capture must carry the mail to the locked user email');

  // job_run lifecycle correlation: the armed trigger produced a successful run.
  const jobRun = psqlMaybe(
    `SELECT count(*) FROM job.job_runs WHERE trigger_uuid IN (SELECT uuid FROM job.job_triggers WHERE system_key LIKE 'herald.rule.%' AND event_subject='${SUBJECT}') AND status IN ('succeeded','dispatched')`,
  );
  assert.ok(
    jobRun.ok && jobRun.out !== '0',
    `a job_run dispatched/succeeded must correlate to the product armed trigger — got count=${jobRun.out}`,
  );
});

// ── G3 — anti-enumeration: the wire never leaks the lockout ──────────────────
test('G3: login responses stay byte-uniform — wrong password vs locked are indistinguishable', async () => {
  await produceRealLockout();
  assert.ok(loginResponses.length >= 2, 'the probe needs at least two responses to compare');

  // the honest leak test is negative-content, not byte-identity across the
  // be's own rate limiter (429 is the rate-limit family, uniform by design —
  // comparing it against 401 byte-wise would measure the limiter, not the leak):
  // (a) every credential-failure 401 is byte-identical regardless of lockout
  // state, and (b) NO response of any status ever mentions the lockout.
  const credentialFailures = loginResponses.filter((r) => r.status === 401);
  assert.ok(credentialFailures.length >= 2, 'the probe needs at least two 401 credential-failure responses to compare');
  const shapes = new Set(credentialFailures.map((r) => r.body));
  assert.equal(
    shapes.size,
    1,
    `every 401 credential-failure response must be byte-identical regardless of lockout state — enumeration leak otherwise. Got:\n${[...shapes].join('\n---\n')}`,
  );
  for (const r of loginResponses) {
    assert.doesNotMatch(
      r.body,
      /lock|frozen|chances|too many/i,
      `no login response may ever mention the lockout — the wire is blind to it (status ${r.status}): ${r.body.slice(0, 200)}`,
    );
  }
});

// ── G4 — onset dedupe: exactly one emission inside the lockout window ────────
test('G4: repeated attempts inside the lockout window produce exactly ONE notification (Redis onset gate)', async () => {
  await produceRealLockout();

  const baseline = psql(`SELECT count(*) FROM herald.sender_log WHERE recipients::text LIKE '%${LOCKED_EMAIL}%'`);
  assert.equal(baseline, '1', `exactly one security mail must exist after the lockout chain — got ${baseline}`);

  // deliberate extra attempts — the lockout is active, Casdoor keeps answering
  // the lockout marker, the emission path re-evaluates: the onset gate must win.
  const wrongPassword = `WRONG-${randomBytes(8).toString('hex')}`;
  for (let i = 0; i < 3; i++) {
    await fetch(`${BE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: LOCKED_USER, password: wrongPassword }),
      signal: AbortSignal.timeout(10000),
    }).catch(() => {});
    await new Promise((r) => setTimeout(r, 600));
  }

  // let any erroneously-duplicate chain propagate before asserting silence.
  await new Promise((r) => setTimeout(r, 15000));
  const after = psql(`SELECT count(*) FROM herald.sender_log WHERE recipients::text LIKE '%${LOCKED_EMAIL}%'`);
  assert.equal(after, '1', `the onset gate must hold — still exactly one mail after extra attempts — got ${after}`);
});

// ── G5 — sovereignty: admin tuning survives reconcile, deletion never resurrects ──
test('G5: creation-only reconcile — admin tuning preserved, user deletion never resurrected, restore re-arms', async () => {
  await produceRealLockout();

  // the product rule uuid + version through the governed surface.
  const list = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/notification_rule/list?limit=100');
  const rows = list.json?.rows ?? list.json?.items ?? [];
  const rule = rows.find((r) => r.system_key === PRODUCT_KEY);
  assert.ok(
    rule,
    `the product rule must be visible in the governed surface — list status=${list.status} rows=${rows.length} keys=${rows[0] ? Object.keys(rows[0]).slice(0, 10).join(',') : 'n/a'} body=${list.text.slice(0, 220)}`,
  );
  const ruleUuid = rule.uuid;

  // 1. user tuning: rename through the governed update path.
  const tunedName = `Tuned by admin ${randomBytes(3).toString('hex')}`;
  const update = await apiJson(adminToken, 'PUT', `/svc/herald/api/v1/entities/notification_rule/${ruleUuid}`, {
    entity: {
      name: tunedName,
      event_subject: rule.event_subject,
      channel: rule.channel,
      template_code: rule.template_code,
      language_mode: rule.language_mode,
      recipients: rule.recipients,
      version: rule.version,
    },
  });
  assert.ok(update.status === 200, `the tuning update must succeed — got ${update.status}: ${update.text.slice(0, 250)}`);

  restartHerald();
  await waitHeraldHealthy();

  const afterReconcile = psql(`SELECT name FROM herald.notification_rules WHERE uuid='${ruleUuid}'`);
  assert.equal(
    afterReconcile,
    tunedName,
    `boot reconcile must NEVER overwrite user tuning (creation-only) — got "${afterReconcile}"`,
  );

  // 2. user deletion: soft-delete through the governed path, re-reconcile, assert no resurrection.
  const v2list = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/notification_rule/list?limit=100');
  const v2 = (v2list.json?.rows ?? v2list.json?.items ?? []).find((r) => r.uuid === ruleUuid)?.version;
  const del = await apiJson(adminToken, 'DELETE', `/svc/herald/api/v1/entities/notification_rule/${ruleUuid}?version=${v2}`);
  assert.ok(del.status === 200 || del.status === 204, `the delete must succeed — got ${del.status}`);

  restartHerald();
  await waitHeraldHealthy();

  const resurrected = psql(`SELECT count(*) FROM herald.notification_rules WHERE system_key='${PRODUCT_KEY}' AND deleted_at IS NULL`);
  assert.equal(resurrected, '0', `a user-deleted product rule must NEVER be resurrected by reconcile — got ${resurrected} live rows`);
  const tombstone = psql(`SELECT count(*) FROM herald.notification_rules WHERE system_key='${PRODUCT_KEY}'`);
  assert.equal(tombstone, '1', 'the soft-deleted tombstone persists — the reconcile anchor');

  // 3. restore is the user action that re-arms — end state clean for the dev env.
  const v3list = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/notification_rule/list?deleted_records=ONLY&limit=100');
  const v3row = (v3list.json?.rows ?? v3list.json?.items ?? []).find((r) => r.uuid === ruleUuid);
  if (v3row) {
    const restore = await apiJson(adminToken, 'POST', `/svc/herald/api/v1/entities/notification_rule/${ruleUuid}/restore?version=${v3row.version}`);
    assert.ok(restore.status === 200, `the governed restore must succeed — got ${restore.status}: ${restore.text.slice(0, 200)}`);
    const rearmed = psqlMaybe(
      `SELECT count(*) FROM job.job_triggers WHERE system_key='herald.rule.${ruleUuid}' AND deleted_at IS NULL`,
    );
    assert.ok(rearmed.ok && rearmed.out === '1', `the restore must re-arm the trigger in cascade — got ${rearmed.out}`);
  }
});

// ── G6 — regressions ─────────────────────────────────────────────────────────
test('G6: regressions — herald.send.email human door censused, emailsender intact', () => {
  const human = psql(`SELECT count(*) FROM public.service_registry WHERE code='herald' AND deleted_at IS NULL AND endpoints::text LIKE '%herald.send.email%'`);
  assert.notEqual(human, '0', 'herald.send.email — the human door — must stay censused');
  const regression = psql(`SELECT count(*) FROM public.service_registry WHERE code='emailsender' AND deleted_at IS NULL AND is_enabled=true`);
  assert.notEqual(regression, '0', 'emailsender must stay censused and enabled — zero rewire');
});
