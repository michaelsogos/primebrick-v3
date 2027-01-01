/**
 * B3+B4 wave — data-inventory catalog + cross-store erasure — end-user live spec
 * (wrapper step 2, RED first).
 *
 * THE END-USER RESULT this spec encodes (program blocks B3/B4, plan
 * feature-privacy-b3b4-foundations.md):
 *
 *   A — THE CATALOG: an operator with the right permission opens the data
 *       inventory and sees WHERE personal data lives — every column of every
 *       entity of every service, machine-derived from the live declarations,
 *       never hand-maintained. The answer declares its own denominator:
 *       each registered service carries a coverage row stating whether its
 *       census was actually pulled — never implicitly complete.
 *
 *   B — THE USER OBLIO: an operator erases a platform user (step-up MFA).
 *       From that instant the person's data stops existing physically —
 *       in the identity store (user_profile), in its intra-service chain
 *       (auth_events), and propagated cross-store (herald sender_log) —
 *       while business shells remain, exactly the CRM-anonymize doctrine
 *       extended beyond its first consumer.
 *
 * Harness: ephemeral actors through the gateway (same pattern as fle-m7),
 * PG physical assertions via docker exec postgres. RED now: nothing of this
 * exists yet — the catalog entity, the sweep declarations, the lancelot
 * anonymize action, the cross-store propagation are all unimplemented.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  mintEphemeralAdminActor,
  mintEphemeralUserActor,
  loginActor,
  destroyEphemeralActor,
  mintStepUpToken,
  grantFieldsecurity,
  revokeFieldsecurityGrants,
} from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function psql(sql) {
  const out = spawnSync('docker', [
    'exec', 'postgres', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql,
  ], { encoding: 'utf8' });
  return (out.stdout ?? '').trim();
}

async function api(token, method, path, body, extraHeaders) {
  const res = await fetch(`${BE_BASE}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(extraHeaders ?? {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json is evidence too */ }
  return { status: res.status, json, text };
}

test('B3+B4 wave — inventory catalog + cross-store erasure', async (t) => {
  const runTag = randomBytes(4).toString('hex');
  const operator = await mintEphemeralAdminActor(`e2e_b34_op_${runTag}`);
  const subject = await mintEphemeralUserActor(`e2e_b34_subject_${runTag}`);
  let opToken = null;
  const cleanup = async () => {
    try { await revokeFieldsecurityGrants(); } catch { /* best-effort */ }
    for (const a of [operator, subject]) {
      try { await destroyEphemeralActor(a.username ?? a); } catch { /* best-effort */ }
    }
  };

  try {
    opToken = await loginActor(operator);

    // ═══ PART A — THE CATALOG (B3) ═══

    await t.test('A1: the data inventory entity is served and queryable through the gateway', async () => {
      const res = await api(opToken, 'GET', '/svc/bedivere/api/v1/entities/data_inventory_entry/list?limit=500');
      assert.equal(res.status, 200, `catalog list must answer 200 — got ${res.status}: ${res.text.slice(0, 200)}`);
      const rows = res.json?.rows ?? res.json;
      assert.ok(Array.isArray(rows), 'the catalog serves rows');
    });

    await t.test('A2: machine-derived non-vacuity — CRM customer AND lancelot user_profile columns present, matching the live metas pulled independently', async () => {
      // independent pull: the spec itself reads the live entity metas — a
      // hand-maintained catalog could never match them byte-for-byte.
      const crmMeta = await api(opToken, 'GET', '/svc/crm/api/v1/entities/customer/meta');
      assert.equal(crmMeta.status, 200, 'crm customer meta reachable');
      const lanMeta = await api(opToken, 'GET', '/api/v1/entities/user_profile/meta');
      assert.equal(lanMeta.status, 200, 'lancelot user_profile meta reachable');
      const lanCols = lanMeta.json?.columns ?? [];
      const lanPersonal = lanCols.filter((c) => c.personal_data === true);
      assert.ok(lanPersonal.length > 0,
        'post-sweep: user_profile carries personal_data declarations on the wire — zero found, the sweep does not exist');

      const res = await api(opToken, 'GET', '/svc/bedivere/api/v1/entities/data_inventory_entry/list?limit=500');
      const rows = res.json?.rows ?? [];
      for (const col of lanPersonal) {
        const hit = rows.find((r) => r.service === 'lancelot' && r.entity === 'user_profile' && r.column_name === (col.key ?? col.sql_name));
        assert.ok(hit, `catalog must carry lancelot/user_profile/${col.key ?? col.sql_name} — machine-derived from the same live meta`);
      }
      const crmHit = rows.find((r) => r.service === 'crm' && r.entity === 'customer');
      assert.ok(crmHit, 'catalog must carry the pre-existing CRM customer declarations');
    });

    await t.test('A3: coverage truthfulness — every registered service declares its census status, the denominator is never implicit', async () => {
      const res = await api(opToken, 'GET', '/svc/bedivere/api/v1/entities/data_inventory_coverage/list?limit=100');
      assert.equal(res.status, 200, `coverage list must answer 200 — got ${res.status}`);
      const rows = res.json?.rows ?? [];
      assert.ok(rows.length > 0, 'coverage rows exist — one per censused service');
      for (const svc of ['lancelot', 'crm', 'herald']) {
        const hit = rows.find((r) => r.service === svc);
        assert.ok(hit, `coverage must declare ${svc} — served or unreachable, never silent`);
        assert.ok(typeof hit.censused_at !== 'undefined' || typeof hit.status !== 'undefined',
          'the coverage row declares the census fact (status/censused_at)');
      }
    });

    await t.test('A4: derivedness — the refresh action exists and re-derives the projection, never hand-maintained', async () => {
      const res = await api(opToken, 'POST', '/svc/bedivere/api/v1/actions/refresh-data-inventory', {});
      assert.ok(res.status === 200 || res.status === 204,
        `refresh action must succeed — got ${res.status}: ${res.text.slice(0, 160)}`);
    });

    // ═══ PART B — THE USER OBLIO (B4) ═══

    let subjectUuid = null;

    const subjectEmail = `${subject.username}@e2e.local`;

    await t.test('B1: fixture — the subject exists and logs in, so auth_events are born carrying ip', async () => {
      const me = await api(opToken, 'GET', `/api/v1/entities/user_profile/list?limit=200`);
      assert.equal(me.status, 200, 'user_profile list reachable');
      const rows = me.json?.rows ?? [];
      const hit = rows.find((r) => r.idp_username === subject.username);
      assert.ok(hit, `fixture user findable — searched ${subject.username}`);
      subjectUuid = hit.uuid;
      assert.ok(subjectUuid, 'fixture user uuid captured');

      // the subject logs in once — auth_events rows are born carrying ip_address,
      // the pre-condition that makes B4 non-vacuous: pseudonymization must
      // erase SOMETHING, never pass on absence.
      // zero-permission users are fail-closed at login (user_no_permission) —
      // the fixture grants the base access set, exactly the p9-export precedent.
      await grantFieldsecurity(subject.username, ['access.crm.*']);
      await loginActor(subject);
      const born = psql(
        `SELECT count(*) FROM public.auth_events WHERE user_profile_uuid='${subjectUuid}' AND ip_address IS NOT NULL`,
      );
      assert.ok(Number(born) > 0, `pre-erasure: auth_events with ip must exist for the subject — found ${born}, B4 would be vacuous`);
    });

    await t.test('B2: enforcement — anonymize-user without step-up authorization is refused, nothing evaporates', async () => {
      const res = await api(opToken, 'POST', '/api/v1/actions/anonymize-user', { uuid: subjectUuid });
      assert.ok(res.status === 401 || res.status === 403,
        `without step-up the operation must be refused — got ${res.status}`);
    });

    await t.test('B3: the erasure — with step-up the operation succeeds and the personal data evaporates physically', async () => {
      const stepUp = await mintStepUpToken(opToken, {
        action: 'anonymize',
        target_resource: 'user_profile',
      });
      const res = await api(opToken, 'POST', '/api/v1/actions/anonymize-user',
        { uuid: subjectUuid },
        { 'x-mfa-action-authorization': stepUp },
      );
      assert.ok(res.status === 200 || res.status === 204,
        `the erasure must succeed — got ${res.status}: ${res.text.slice(0, 200)}`);

      const after = await api(opToken, 'GET', `/api/v1/entities/user_profile/${subjectUuid}`);
      assert.equal(after.status, 200, 'the shell remains readable');
      const row = after.json;
      assert.ok(row.anonymized_at, 'anonymized_at stamped on the shell');
      assert.ok(!row.email && !row.display_name,
        'personal props absent for any reader — physics, not permission');
    });

    await t.test('B4: intra-chain — auth_events of the subject carry no personal residue', async () => {
      const residue = psql(
        `SELECT count(*) FROM public.auth_events WHERE user_profile_uuid='${subjectUuid}' AND (ip_address IS NOT NULL OR user_agent IS NOT NULL)`,
      );
      assert.equal(residue, '0', `auth_events must be pseudonymized — ${residue} rows still carry ip/user_agent`);
      const shells = psql(
        `SELECT count(*) FROM public.auth_events WHERE user_profile_uuid='${subjectUuid}'`,
      );
      assert.ok(Number(shells) > 0,
        'the audit shells REMAIN — pseudonymization erases the personal payload, never the history fact');
    });

    await t.test('B5: cross-store propagation — herald sender_log carries no trace of the subject email within the propagation window', async () => {
      const email = subjectEmail;
      // anti-vacuum guard: the proof is meaningless unless the fixture first
      // PROVES the subject email was present in sender_log before the erasure.
      // The mail-trace establishment is milestone M-B4.2 fixture work — until
      // then this guard fails loudly, never passes on absence.
      const preTrace = psql(
        `SELECT count(*) FROM herald.sender_log WHERE senders::text LIKE '%${email}%' OR request_payload::text LIKE '%${email}%'`,
      );
      assert.ok(Number(preTrace) > 0,
        `fixture-inadequate: no sender_log trace of ${email} before erasure — the propagation proof would be vacuous (M-B4.2 must establish the mail trace)`);
      let clean = false;
      const deadline = Date.now() + 60_000;
      while (Date.now() < deadline) {
        const residue = psql(
          `SELECT count(*) FROM herald.sender_log WHERE senders::text LIKE '%${email}%' OR request_payload::text LIKE '%${email}%'`,
        );
        if (residue === '0') { clean = true; break; }
        await sleep(3000);
      }
      assert.ok(clean, 'cross-store propagation must pseudonymize the subject email in herald sender_log within 60s');
    });

    await t.test('B6: audit — the erasure fact is audited with the operator identity', async () => {
      const hit = psql(
        `SELECT count(*) FROM public.user_profiles_audit WHERE uuid='${subjectUuid}'`,
      );
      assert.ok(Number(hit) > 0, 'the erase write must land in the entity audit trail');
    });

    await t.test('B7: idempotence — a second anonymize is a success no-op, never a 500', async () => {
      const stepUp2 = await mintStepUpToken(opToken, {
        action: 'anonymize',
        target_resource: 'user_profile',
      });
      const res = await api(opToken, 'POST', '/api/v1/actions/anonymize-user', { uuid: subjectUuid },
        { 'x-mfa-action-authorization': stepUp2 });
      assert.ok(res.status === 200 || res.status === 204 || res.status === 409,
        `idempotent re-erase must never crash — got ${res.status}`);
    });
  } finally {
    await cleanup();
  }
});
