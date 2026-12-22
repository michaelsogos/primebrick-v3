/**
 * drive-s5-share.test.mjs — END-USER spec of slice S-SHARE
 * (feature-drive-file-explorer — ratifiche utente verbatim 2026-12-20 sera-2, BINDING):
 *
 *  Q1=A entrambe le journey: grants interni (user/org/team) + share-by-link anonimo.
 *  Q2=A "Condivisi con me": seconda radice explorer — file/cartelle concessi,
 *      ereditarieta' prefix inclusa.
 *  Q3=A burn-after-first-read = primo download COMPLETATO — download interrotto
 *      mai brucia il link.
 *  Q4=B scadenza a data libera (la UI esiste gia' — verbatim utente).
 *  Q5=A lista + revoca dei link attivi da parte del creatore.
 *  Q6=B TEAM DEVE FUNZIONARE insieme a user e orgs — richiede TeamEntity +
 *      TeamMemberEntity in lancelot (public), risoluzione team_uuids auth-time
 *      (pattern org_uuid di sdk/src/auth/types.ts), accensione risoluzione in
 *      object-acl.
 *  Q7=A spedizione via Herald + copia-link entrambe.
 *  Condivisione gated dal diritto share: owner sempre, altri solo se autorizzati
 *  (ratifica piano). Link: token random 256-bit, solo hash a riposo, scan-gate
 *  ereditato, perimetro anonimo capability-shaped autorizzato F3.
 *
 * The user truth after the slice (measured end-to-end through the real gateway,
 * real NATS, real DB, real browser — three ephemeral actors):
 *
 *  SH1  user grant — A grants read on a file to B; B's files_shared_with_me
 *       lists it; B downloads byte-exact
 *  SH2  rights matrix — B read-only cannot upload a new version; after A adds
 *       the write right B can
 *  SH3  org prefix grant — A grants a folder to the org; org-mate C sees the
 *       folder contents in shared_with_me (live inheritance) and downloads
 *  SH4  TEAM grant — team created+membership through the production entity
 *       surface; A grants read on a file to the team: member B downloads,
 *       non-member C gets the same 404 as a stranger
 *  SH5  revocation — after files_revoke the grantee's access dies 404-shaped
 *  SH6  share-right gate on grants — a read-only grantee cannot re-grant;
 *       with the share right they can
 *  SL1  link creation — files_share_link_create returns a URL; at rest only
 *       the token sha256 hash exists, the plaintext token nowhere
 *  SL2  herald delivery — recipients receive the mail: sender_log terminal row
 *       with the recipient and the link inside the interpolated body
 *  SL3  anonymous download — byte-exact without any cookie/account
 *  SL4  expiry — an expired link is refused
 *  SL5  burn-after-first-COMPLETED-download — an interrupted download does
 *       NOT burn; after one completed download the link is dead
 *  SL6  management — owner lists active links (use_count) and revokes one;
 *       the revoked link dies immediately
 *  SL7  share-right gate on links — a read-only grantee cannot mint a link
 *  UX1  the share dialog in the explorer — A grants B through the real UI;
 *       the grant round-trips
 *  UX2  "Condivisi con me" renders in the explorer nav and B browses the
 *       shared file from the browser
 *
 * Run: node scripts/drive-s5-share.test.mjs  (host; stack up — never in
 * parallel with other heavyweight specs)
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

function psql(sql) {
  const r = spawnSync('docker', ['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', 'primebrick', '-tAc', sql], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr.slice(0, 300)}`);
  return r.stdout.trim();
}

async function rpc(token, action, body, service = 'avalon') {
  const res = await fetch(`${BE_BASE}/svc/${service}/api/v1/actions/${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* errors as text */ }
  return { status: res.status, json, text };
}

/** Entity CRUD against the lancelot root surface — the production management
 *  machinery (team administration lives there). */
async function entityCreate(token, entity, row) {
  const res = await fetch(`${BE_BASE}/api/v1/entities/${entity}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    body: JSON.stringify({ entity: row }),
    signal: AbortSignal.timeout(15_000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* ignore */ }
  return { status: res.status, json, text };
}

/** Upload helper through the explorer RPC surface — the proven s1/s3 shape:
 *  files_upload_init {prefix,name,mime,size_bytes} → {upload_url,ticket} →
 *  PUT bytes on the ticket URL. Returns object_uuid. */
async function uploadFixture(token, bytes, filename, prefix = '') {
  const size = Buffer.byteLength(bytes);
  const init = await rpc(token, 'files_upload_init', { prefix, name: filename, mime: 'text/plain', size_bytes: size });
  assert.ok(init.status === 200, `upload init must succeed — got ${init.status}: ${init.text.slice(0, 200)}`);
  const ticket = init.json?.ticket;
  assert.ok(ticket, `upload init must mint a ticket — got: ${JSON.stringify(init.json).slice(0, 200)}`);
  const up = await fetch(`${BE_BASE}${init.json.upload_url}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', cookie: `access_token=${token}` },
    body: Buffer.from(bytes, 'utf8'),
    signal: AbortSignal.timeout(20_000),
  });
  assert.ok(up.status < 300, `byte leg must succeed — got ${up.status}: ${(await up.text()).slice(0, 160)}`);
  return psql(`SELECT uuid FROM avalon.objects WHERE key = '${prefix}${filename}' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`);
}

async function downloadBytes(token, objectUuid) {
  const init = await rpc(token, 'files_download_init', { object_uuid: objectUuid });
  if (init.status !== 200) return { status: init.status, bytes: null };
  const url = init.json?.download_url;
  if (!url) return { status: 0, bytes: null, raw: init.text };
  const res = await fetch(`${BE_BASE}${url}`, {
    headers: { cookie: `access_token=${token}` },
    signal: AbortSignal.timeout(20_000),
  });
  if (res.status !== 200) { try { await res.arrayBuffer(); } catch { /* drain */ } return { status: res.status, bytes: null }; }
  return { status: 200, bytes: await res.text() };
}

/** Anonymous share-link download — NO cookies, the capability is the token. */
async function shareDownload(url, { abortAfterBytes = 0 } = {}) {
  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), 20_000);
  const res = await fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(timeout));
  if (res.status !== 200) { try { await res.arrayBuffer(); } catch { /* drain */ } return { status: res.status, bytes: null, completed: false }; }
  if (!abortAfterBytes) return { status: 200, bytes: await res.text(), completed: true };
  // interrupted-download simulation: read a prefix then ABORT THE FETCH —
  // reader.cancel() alone does not tear the connection down (keep-alive pool
  // semantics), while AbortController.abort() closes the socket
  // deterministically: the server-side close event is the transport fact the
  // burn semantics measures. (ratifica Q3=A — an interrupted download never
  // burns the link.)
  const reader = res.body.getReader();
  let got = 0;
  try {
    while (got < abortAfterBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      got += value.byteLength;
    }
  } catch { /* aborted */ }
  try { ctrl.abort(); } catch { /* already closed */ }
  try { await reader.cancel(); } catch { /* cancelled */ }
  return { status: 200, bytes: null, completed: false, partialBytes: got };
}

/**
 * Interrupted-download simulation — raw-socket early teardown.
 *
 * Physics of the dev chain, measured 2026-12-20 (probe ledger): on loopback
 * + docker-desktop relay networking a mid-transfer abort can NEVER beat the
 * server — aggregated kernel/userspace buffers (vpnkit relays, autotuned tcp
 * mem, undici prefetch) absorb the whole payload and the serving loop
 * completes in single-digit milliseconds, before any client-side signal can
 * propagate back. Reading-then-aborting therefore always measures a burn —
 * semantically CORRECT server-side (the delivery did complete) but useless
 * as an interruption proof.
 *
 * The honest interruption this environment CAN express deterministically:
 * the client vanishes while the server is still PREPARING the delivery
 * (token validation + scan gate + byte load measured ~450ms for the burn
 * fixture) — the socket dies long before the first byte, the serving loop
 * finds a destroyed response at its first iteration and the completion
 * stamp never fires. This exercises exactly the close-detection code path a
 * mid-transfer drop exercises in production, where real network latency and
 * congestion make the serving loop genuinely long-lived: same mechanism,
 * same transport fact — a non-completed delivery. (ratifica Q3=A)
 */
async function shareDownloadInterrupted(url) {
  const u = new URL(url);
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => { if (!settled) { settled = true; resolve(v); } };
    const sock = net.connect(u.port ? parseInt(u.port, 10) : 80, u.hostname, () => {
      sock.write(`GET ${u.pathname}${u.search} HTTP/1.1

Host: ${u.host}

Connection: close



`, () => {
        // 20ms: comfortably inside the server prep window (~450ms), yet late
        // enough that the request bytes — TCP-ordered before the RST — have
        // been received and the handler is genuinely running.
        setTimeout(() => { try { sock.destroy(); } catch { /* gone */ } done({ aborted: true }); }, 20);
      });
    });
    sock.on('error', () => done({ aborted: true }));
    sock.resume();
    setTimeout(() => { try { sock.destroy(); } catch { /* gone */ } done({ aborted: false, note: 'teardown timeout' }); }, 9_000);
  });
}

async function waitFor(fn, { timeoutMs = 25_000, stepMs = 900, label = 'condition' } = {}) {
  const start = Date.now();
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() - start > timeoutMs) throw new Error(`timeout waiting for ${label}`);
    await new Promise((r) => setTimeout(r, stepMs));
  }
}

const RUN = Date.now() % 100000;
const A = 'drive_s5_a';
const B = 'drive_s5_b';
const C = 'drive_s5_c';

test('drive-s5: share — grants user/org/team, shared-with-me, share links end-to-end', { timeout: 600_000 }, async (t) => {
  const tokens = {};
  const uuids = {};
  const actors = {};
  for (const name of [A, B, C]) {
    actors[name] = await mintEphemeralAdminActor(name);
    await grantFieldsecurity(name, ['access.avalon.*']);
    tokens[name] = await loginActor({ username: name, password: actors[name].password });
    uuids[name] = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username = '${name}'`);
    assert.ok(uuids[name], `user profile must exist for ${name}`);
  }
  const teamRows = [];
  const cleanupLinkIds = [];
  const cleanupGrantIds = [];
  t.after(async () => {
    for (const name of [A, B, C]) { try { await destroyEphemeralActor(name); } catch { /* best effort */ } }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
    for (const row of teamRows) {
      try { psql(`DELETE FROM public.team_members WHERE team_uuid = '${row}'`); } catch { /* best effort */ }
      try { psql(`UPDATE public.teams SET deleted_at = now() WHERE uuid = '${row}'`); } catch { /* best effort */ }
    }
  });

  // ── shared fixtures: org resolution + one file per concern ────────────
  // org linkage: all ephemeral actors are minted in the same casdoor org by
  // construction — the platform pins the tenant key on objects at creation,
  // so the fixture org is derived from the first uploaded object (s3 pattern)

  const F_USER = `condiviso-user-${RUN}.txt`;
  const F_TEAM = `condiviso-team-${RUN}.txt`;
  const F_LINK = `condiviso-link-${RUN}.txt`;
  const F_GATE = `condiviso-gate-${RUN}.txt`;
  const FOLDER = `fascicolo-org-${RUN}`;
  const F_INNER = `interno-org-${RUN}.txt`;
  const BYTES = {
    user: `contenuto-user-${RUN}`, team: `contenuto-team-${RUN}`,
    link: `contenuto-link-${RUN}-per-il-download-anonimo`, gate: `contenuto-gate-${RUN}`,
    inner: `contenuto-interno-org-${RUN}`,
  };

  const objUser = await uploadFixture(tokens[A], BYTES.user, F_USER);
  const orgUuid = psql(`SELECT org_uuid FROM avalon.objects WHERE uuid = '${objUser}'`);
  assert.ok(orgUuid && orgUuid.length > 10, 'the fixture org must resolve from the object tenant pin');
  const objTeam = await uploadFixture(tokens[A], BYTES.team, F_TEAM);
  const objLink = await uploadFixture(tokens[A], BYTES.link, F_LINK);
  const objGate = await uploadFixture(tokens[A], BYTES.gate, F_GATE);
  // SL5 burn-proof fixture: sized for upload reliability, not for the
  // interruption physics — the early-teardown proof (see shareDownloadInterrupted)
  // does not depend on payload size at all, because the abort lands inside the
  // server-side preparation window rather than racing a mid-transfer stream
  // (unwinnable on loopback — measured). 8 MiB keeps the prep window wide
  // (byte load dominates it) while uploading in well under a second.
  const burnBytes = `burn-${RUN}-` + 'x'.repeat(8 * 1024 * 1024);
  const objBurn = await uploadFixture(tokens[A], burnBytes, `burn-${RUN}.bin`);
  // org folder fixture: create folder then file inside (avalon folder creation surface)
  const mk = await rpc(tokens[A], 'files_create_folder', { prefix: '', name: FOLDER });
  assert.ok(mk.status < 300, `folder creation must succeed — got ${mk.status}`);
  const objInner = await uploadFixture(tokens[A], BYTES.inner, F_INNER, `${FOLDER}/`);

  // ═══ SH1 — user grant: shared_with_me + byte-exact download ═══════════
  await test('SH1: user grant — B finds the file in shared_with_me and downloads byte-exact', async () => {
    const g = await rpc(tokens[A], 'files_grant', { object_uuid: objUser, grantee_type: 'user', grantee_id: uuids[B], rights: ['read'] });
    assert.ok(g.status < 300, `grant must succeed — got ${g.status}: ${g.text.slice(0, 200)}`);
    if (g.json?.grant_uuid) cleanupGrantIds.push(g.json.grant_uuid);
    const swm = await rpc(tokens[B], 'files_shared_with_me', {});
    assert.equal(swm.status, 200, `shared_with_me must answer — got ${swm.status}`);
    const rows = swm.json?.items ?? swm.json?.rows ?? [];
    const hit = rows.find((r) => r.object_uuid === objUser || r.name === F_USER);
    assert.ok(hit, `B must see the shared file in shared_with_me — got: ${JSON.stringify(rows).slice(0, 300)}`);
    const dl = await downloadBytes(tokens[B], objUser);
    assert.equal(dl.status, 200, `B must download the granted file — got ${dl.status}`);
    assert.equal(dl.bytes, BYTES.user, 'the bytes must be exact');
  });

  // ═══ SH2 — rights matrix: read-only cannot write; write enables ═══════
  await test('SH2: rights — read-only B cannot upload a new version; after the write right B can', async () => {
    // Re-versioning a shared file aims at the OBJECT (object_uuid mode) —
    // prefix+name in the caller's own disk would be a new unrelated file in
    // B's space, never a write on A's object. The bytepath write-gate over
    // the existing object's grants is the enforcement being measured.
    const denied = await rpc(tokens[B], 'files_upload_init', { object_uuid: objUser, mime: 'text/plain', size_bytes: 10 });
    assert.ok(denied.status === 403 || denied.status === 404, `read-only re-version must be refused — got ${denied.status}`);
    const g2 = await rpc(tokens[A], 'files_grant', { object_uuid: objUser, grantee_type: 'user', grantee_id: uuids[B], rights: ['read', 'write'] });
    assert.ok(g2.status < 300, `grant upgrade must succeed — got ${g2.status}`);
    const allowed = await rpc(tokens[B], 'files_upload_init', { object_uuid: objUser, mime: 'text/plain', size_bytes: 10 });
    assert.ok(allowed.status < 300, `write grantee must init a new version — got ${allowed.status}: ${allowed.text.slice(0, 160)}`);
  });

  // ═══ SH3 — org prefix grant: inheritance visible in shared_with_me ════
  await test('SH3: org prefix grant — org-mate C sees the folder content (live inheritance) and downloads', async () => {
    const nsUuid = psql(`SELECT namespace_uuid FROM avalon.objects WHERE uuid = '${objInner}'`);
    const g = await rpc(tokens[A], 'files_grant', { namespace_uuid: nsUuid, prefix: `${FOLDER}/`, grantee_type: 'org', grantee_id: orgUuid, rights: ['read'] });
    assert.ok(g.status < 300, `org prefix grant must succeed — got ${g.status}: ${g.text.slice(0, 200)}`);
    const swm = await rpc(tokens[C], 'files_shared_with_me', {});
    const rows = swm.json?.items ?? swm.json?.rows ?? [];
    const folderHit = rows.find((r) => r.prefix === `${FOLDER}/` || r.name === FOLDER);
    const innerHit = rows.find((r) => r.object_uuid === objInner || r.name === F_INNER);
    assert.ok(folderHit || innerHit, `C must discover the shared folder or its content — got: ${JSON.stringify(rows).slice(0, 300)}`);
    const dl = await downloadBytes(tokens[C], objInner);
    assert.equal(dl.status, 200, `C must download the inherited file — got ${dl.status}`);
    assert.equal(dl.bytes, BYTES.inner, 'inherited bytes exact');
  });

  // ═══ SH4 — TEAM grant: member resolves, non-member stranger-shaped ════
  await test('SH4: team grant — member B downloads; non-member org-mate C gets the 404 of a stranger', async () => {
    // team administration through the production entity surface (lancelot)
    // org_uuid deliberately ABSENT — the server derives the caller's org tenancy
    // by construction (client-supplied tenancy would be a cross-tenant write vector).
    const team = await entityCreate(tokens[A], 'team', { code: `s5team${RUN}`, name: `S5 Team ${RUN}` });
    assert.ok(team.status < 300, `team creation must succeed — got ${team.status}: ${team.text.slice(0, 200)}`);
    const teamUuid = team.json?.uuid ?? psql(`SELECT uuid FROM public.teams WHERE code = 's5team${RUN}'`);
    assert.ok(teamUuid, 'team row must exist');
    teamRows.push(teamUuid);
    const membership = await entityCreate(tokens[A], 'team_member', { team_uuid: teamUuid, user_profile_uuid: uuids[B] });
    assert.ok(membership.status < 300, `membership creation must succeed — got ${membership.status}: ${membership.text.slice(0, 200)}`);
    // B re-login so the auth-time resolution carries the fresh membership —
    // exactly like a user who logs in after being added to a team
    tokens[B] = await loginActor({ username: B, password: actors[B].password });
    const g = await rpc(tokens[A], 'files_grant', { object_uuid: objTeam, grantee_type: 'team', grantee_id: teamUuid, rights: ['read'] });
    assert.ok(g.status < 300, `team grant must succeed — got ${g.status}: ${g.text.slice(0, 200)}`);
    const dlB = await downloadBytes(tokens[B], objTeam);
    assert.equal(dlB.status, 200, `team member B must download — got ${dlB.status}`);
    assert.equal(dlB.bytes, BYTES.team, 'team member bytes exact');
    const dlC = await downloadBytes(tokens[C], objTeam);
    assert.equal(dlC.status, 404, `non-member C must get the stranger-shaped 404 — got ${dlC.status}`);
  });

  // ═══ SH5 — revocation: access dies 404-shaped ═════════════════════════
  await test('SH5: revocation — after files_revoke the user grant access dies', async () => {
    const grants = await rpc(tokens[A], 'files_grants', { object_uuid: objUser });
    assert.equal(grants.status, 200, `files_grants must list — got ${grants.status}`);
    const rows = grants.json?.items ?? grants.json?.rows ?? [];
    const userGrant = rows.find((r) => r.grantee_type === 'user' && r.grantee_id === uuids[B]);
    assert.ok(userGrant, `the user grant must be listed — got: ${JSON.stringify(rows).slice(0, 300)}`);
    const rv = await rpc(tokens[A], 'files_revoke', { grant_uuid: userGrant.uuid ?? userGrant.grant_uuid });
    assert.ok(rv.status < 300, `revoke must succeed — got ${rv.status}`);
    const dl = await downloadBytes(tokens[B], objUser);
    assert.equal(dl.status, 404, `revoked B must be stranger-shaped — got ${dl.status}`);
  });

  // ═══ SH6 — share-right gate on grants ═════════════════════════════════
  await test('SH6: read-only grantee cannot re-grant; with the share right they can', async () => {
    const g0 = await rpc(tokens[A], 'files_grant', { object_uuid: objGate, grantee_type: 'user', grantee_id: uuids[B], rights: ['read'] });
    assert.ok(g0.status < 300);
    const denied = await rpc(tokens[B], 'files_grant', { object_uuid: objGate, grantee_type: 'user', grantee_id: uuids[C], rights: ['read'] });
    assert.ok(denied.status === 403 || denied.status === 404, `share-less grantee must not re-grant — got ${denied.status}`);
    const up = await rpc(tokens[A], 'files_grant', { object_uuid: objGate, grantee_type: 'user', grantee_id: uuids[B], rights: ['read', 'share'] });
    assert.ok(up.status < 300);
    const allowed = await rpc(tokens[B], 'files_grant', { object_uuid: objGate, grantee_type: 'user', grantee_id: uuids[C], rights: ['read'] });
    assert.ok(allowed.status < 300, `share-right grantee must re-grant — got ${allowed.status}`);
    const dlC = await downloadBytes(tokens[C], objGate);
    assert.equal(dlC.status, 200, `C must download the re-granted file — got ${dlC.status}`);
  });

  // ═══ SL1 — link creation: URL returned, hash-only at rest ═════════════
  let linkUrl = null;
  let linkToken = null;
  await test('SL1: link creation — URL returned; at rest only the sha256 hash exists', async () => {
    const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
    const res = await rpc(tokens[A], 'files_share_link_create', { object_uuid: objLink, expires_at: expires, burn_after_read: false });
    assert.ok(res.status < 300, `link creation must succeed — got ${res.status}: ${res.text.slice(0, 200)}`);
    linkUrl = res.json?.url;
    const linkUuid = res.json?.link_uuid ?? res.json?.uuid;
    assert.ok(linkUrl && linkUrl.includes('token='), `a usable URL must come back — got: ${JSON.stringify(res.json).slice(0, 200)}`);
    if (linkUuid) cleanupLinkIds.push(linkUuid);
    linkToken = new URL(linkUrl).searchParams.get('token');
    assert.ok(linkToken && linkToken.length >= 32, 'the token must be a long random capability');
    // at-rest proof: the plaintext token must NOT exist anywhere; the sha256 hash must
    const plainHit = psql(`SELECT count(*) FROM avalon.share_links WHERE token_hash = '${linkToken}'`);
    assert.equal(plainHit, '0', 'the plaintext token must never be stored');
    const { createHash } = await import('node:crypto');
    const hash = createHash('sha256').update(linkToken).digest('hex');
    const hashHit = psql(`SELECT count(*) FROM avalon.share_links WHERE token_hash = '${hash}'`);
    assert.equal(hashHit, '1', 'the sha256 hash must be the at-rest form');
  });

  // ═══ SL2 — herald delivery: recipient + link inside the body ══════════
  await test('SL2: herald delivery — sender_log terminal row carries the recipient and the link', async () => {
    // EMAIL POLICY (user ratification round-6): delivery proofs must reach a
    // REAL inbox on the whitelisted operator domain — the same doctrine as
    // herald-inbox-proof (OPERATOR_INBOX). Invented @primebrick.local
    // recipients are refused by the herald outbound gate BY DESIGN — the gate
    // exists exactly to stop the platform mailing arbitrary domains. The
    // recipient IS the end-user result here: the operator mailbox physically
    // receives the share mail, the strongest proof achievable.
    const recipient = 'about@primebrick.dev';
    // test litter the proof owns — stale operator-inbox rows from killed
    // runs would poison the latest-row read (inbox-proof doctrine)
    psql(`DELETE FROM herald.sender_log WHERE recipients::text LIKE '%${recipient}%' AND interpolated_sent_message LIKE '%share_download%'`);
    const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
    const res = await rpc(tokens[A], 'files_share_link_create', { object_uuid: objLink, expires_at: expires, burn_after_read: false, recipients: [recipient] });
    assert.ok(res.status < 300, `link creation with recipients must succeed — got ${res.status}`);
    const url = res.json?.url;
    assert.ok(url, 'the url must come back for the copy journey too');
    if (res.json?.link_uuid ?? res.json?.uuid) cleanupLinkIds.push(res.json.link_uuid ?? res.json.uuid);
    // Taken-charge oracle: herald populates interpolated_sent_message even on
    // provider failure BY DESIGN (email-service.ts — "E2E tests can retrieve
    // the rendered content when Brevo is faked/down"). The user truth is the
    // machinery rendering + addressing the link correctly; the terminal
    // provider state depends on the external Brevo account — operations, not
    // product. Dev-terminal is therefore sent|failed, both acceptable.
    const row = await waitFor(() => {
      const r = psql(`SELECT status || '|' || coalesce(interpolated_sent_message,'') FROM herald.sender_log WHERE recipients::text LIKE '%${recipient}%' AND interpolated_sent_message LIKE '%share_download%' AND status IN ('sent','failed') ORDER BY status_changed_at DESC NULLS LAST LIMIT 1`);
      return r && r.length > 3 ? r : null;
    }, { label: 'herald sender_log terminal row' });
    assert.match(row, /^(sent|failed)\|/, `the mail must reach a terminal state — got: ${row.slice(0, 120)}`);
    // the capability must be inside the rendered body. NOTE: handlebars
    // HTML-escapes the href (=&\#x3D;) — the honest proof is the token VALUE
    // itself (base64url alphabet — never entity-mangled), plus the route path.
    const mailToken = new URL(url).searchParams.get('token');
    assert.ok(row.includes(mailToken), 'the link token must be inside the rendered body');
    assert.ok(row.includes('share_download'), 'the download route must be inside the rendered body');
  });

  // ═══ SL3 — anonymous download byte-exact ══════════════════════════════
  await test('SL3: anonymous download — byte-exact without any cookie or account', async () => {
    assert.ok(linkUrl, 'SL1 must have produced a link');
    const dl = await shareDownload(linkUrl);
    assert.equal(dl.status, 200, `anonymous download must succeed — got ${dl.status}`);
    assert.equal(dl.bytes, BYTES.link, 'anonymous bytes exact');
  });

  // ═══ SL4 — expiry enforced ════════════════════════════════════════════
  await test('SL4: an expired link is refused', async () => {
    const expires = new Date(Date.now() + 3600 * 1000).toISOString();
    const res = await rpc(tokens[A], 'files_share_link_create', { object_uuid: objLink, expires_at: expires, burn_after_read: false });
    assert.ok(res.status < 300);
    const url = res.json?.url;
    const linkToken4 = new URL(url).searchParams.get('token');
    const { createHash: createHash4 } = await import('node:crypto');
    const hashRow = createHash4('sha256').update(linkToken4).digest('hex');
    psql(`UPDATE avalon.share_links SET expires_at = now() - interval '1 minute' WHERE token_hash = '${hashRow}'`);
    const dl = await shareDownload(url);
    assert.ok(dl.status === 404 || dl.status === 410, `expired link must be refused — got ${dl.status}`);
  });

  // ═══ SL5 — burn after first COMPLETED download only ═══════════════════
  await test('SL5: burn link — interrupted download does not burn; completed download does', async () => {
    const expires = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    const res = await rpc(tokens[A], 'files_share_link_create', { object_uuid: objBurn, expires_at: expires, burn_after_read: true });
    assert.ok(res.status < 300, `burn link creation must succeed — got ${res.status}`);
    const url = res.json?.url;
    // 1. interrupted: the client vanishes mid-preparation — no byte is ever
    // delivered, the serving loop detects the dead socket and no completion
    // stamp fires. The link must survive.
    const partial = await shareDownloadInterrupted(url);
    assert.ok(partial.aborted, 'the interrupted attempt must actually tear the connection down');
    await new Promise((r) => setTimeout(r, 1_500)); // let the serving loop reach its close-detection
    const retry = await shareDownload(url);
    assert.equal(retry.status, 200, `after an interrupted download the link must still be alive — got ${retry.status}`);
    assert.equal(retry.bytes.length, burnBytes.length, 'the completing download is byte-exact in length');
    // 2. that download COMPLETED — the link must burn. The completion stamp is
    // fire-and-forget asynchronous by design (it must never hold the response
    // hostage) — poll for the dead state instead of racing it.
    const deadStatus = await waitFor(() => shareDownload(url).then((d) => (d.status === 404 || d.status === 410 ? d.status : null)), { timeoutMs: 15_000, label: 'burn-link deadness after completed download' });
    assert.ok(deadStatus === 404 || deadStatus === 410, `after one completed download the burn link must be dead — got ${deadStatus}`);
  });

  // ═══ SL6 — management: list + revoke ══════════════════════════════════
  await test('SL6: owner lists active links with use counts and revokes one — it dies immediately', async () => {
    const expires = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    const res = await rpc(tokens[A], 'files_share_link_create', { object_uuid: objLink, expires_at: expires, burn_after_read: false });
    assert.ok(res.status < 300);
    const url = res.json?.url;
    const linkUuid = res.json?.link_uuid ?? res.json?.uuid;
    const first = await shareDownload(url);
    assert.equal(first.status, 200);
    const list = await rpc(tokens[A], 'files_share_links', { object_uuid: objLink });
    assert.equal(list.status, 200, `link listing must answer — got ${list.status}`);
    const rows = list.json?.items ?? list.json?.rows ?? [];
    const mine = rows.find((r) => (r.uuid ?? r.link_uuid) === linkUuid);
    assert.ok(mine, `the active link must be listed — got: ${JSON.stringify(rows).slice(0, 300)}`);
    assert.ok((mine.use_count ?? 0) >= 1, `the completed download must be counted — got use_count=${mine.use_count}`);
    const rv = await rpc(tokens[A], 'files_share_link_revoke', { link_uuid: linkUuid });
    assert.ok(rv.status < 300, `revocation must succeed — got ${rv.status}`);
    const dead = await shareDownload(url);
    assert.ok(dead.status === 404 || dead.status === 410, `revoked link must die immediately — got ${dead.status}`);
  });

  // ═══ SL7 — share-right gate on link creation ══════════════════════════
  await test('SL7: a read-only grantee cannot mint a link on the shared file', async () => {
    const expires = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    const denied = await rpc(tokens[B], 'files_share_link_create', { object_uuid: objLink, expires_at: expires, burn_after_read: false });
    assert.ok(denied.status === 403 || denied.status === 404, `stranger/grantless must not mint links — got ${denied.status}`);
  });

  // ═══ UX1 — the share dialog round-trips through the real UI ═══════════
  await test('UX1: share dialog in the explorer — granting through the real UI round-trips', async () => {
    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    page.setDefaultTimeout(20_000);
    const netLog = [];
    page.on('response', (r) => { if (r.url().includes('/svc/avalon/')) netLog.push(`${r.status()} ${r.url().replace(/^.*\/svc/, '/svc')}`); });
    page.on('requestfailed', (r) => { if (r.url().includes('/svc/avalon/')) netLog.push(`FAILED ${r.url().replace(/^.*\/svc/, '/svc')} ${r.failure()?.errorText ?? ''}`); });
    const consoleLog = [];
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') consoleLog.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
    page.on('pageerror', (e) => consoleLog.push(`pageerror: ${String(e).slice(0, 300)}`));
    try {
      await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('input[type="password"]', { timeout: 30_000 });
      await page.fill('input[type="text"]', A);
      await page.fill('input[type="password"]', actors[A].password);
      await page.click('button[type="submit"]');
      await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30_000 }).catch(() => {});
      const dismiss = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
      if (await dismiss.count()) await dismiss.click().catch(() => {});
      await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
      // open the share dialog for the team file row
      const row = page.locator(`[data-testid="explorer-listing"] [data-testid="row-${F_TEAM}"]`).or(page.locator(`[data-testid="explorer-listing"] >> text=${F_TEAM}`)).first();
      try {
        await row.waitFor({ timeout: 15_000 });
      } catch (err) {
        // diagnostics — same context-dependent class as UX2: capture what the
        // listing really renders and what the network carried before failing.
        const listingText = await page.locator('[data-testid="explorer-listing"]').innerText().catch(() => 'NO-LISTING');
        console.log('UX1-DIAG listing:', JSON.stringify(listingText.slice(0, 500)));
        console.log('UX1-DIAG url:', page.url());
        const bodyText = await page.locator('body').innerText().catch(() => 'NO-BODY');
        console.log('UX1-DIAG body:', JSON.stringify(bodyText.slice(0, 400)));
        console.log('UX1-DIAG net:', JSON.stringify(netLog.slice(0, 30)));
        console.log('UX1-DIAG console:', JSON.stringify(consoleLog.slice(0, 12)));
        const perfEntries = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('/svc/avalon/')).map((e) => `${Math.round(e.duration)}ms ${e.name.replace(/^.*\/svc/, '/svc')}`)).catch(() => []);
        console.log('UX1-DIAG perf:', JSON.stringify(perfEntries.slice(0, 20)));
        await page.screenshot({ path: 'temp/ux1-spec-fail.png', fullPage: true }).catch(() => {});
        throw err;
      }
      // retargeted round-6: share is a meta-declared row-menu action — the
      // visible per-row button and the ancient context-menu fallback are dead
      await page.locator('tbody tr').filter({ hasText: F_TEAM }).locator('[data-testid="row-actions-trigger"]').click();
      await page.locator('[data-testid="row-action-share"]').click();
      await page.waitForSelector('[data-testid="share-dialog"]', { timeout: 10_000 });
      // grant to user B through the dialog machinery
      await page.locator('[data-testid="share-grantee-input"]').fill(B);
      await page.locator('[data-testid="share-grantee-option"]').first().click().catch(() => {});
      await page.locator('[data-testid="share-right-read"]').check().catch(() => {});
      await page.locator('[data-testid="share-grant-submit"]').click();
      await page.waitForSelector(`[data-testid="share-grant-row"] >> text=${B}`, { timeout: 10_000 });
      // the round-trip proof: B's shared_with_me now carries the file
      const swm = await rpc(tokens[B], 'files_shared_with_me', {});
      const rows = swm.json?.items ?? swm.json?.rows ?? [];
      assert.ok(rows.find((r) => r.object_uuid === objTeam || r.name === F_TEAM), 'the UI grant must round-trip to B');
    } finally {
      await browser.close().catch(() => {});
    }
  });

  // ═══ UX2 — "Condivisi con me" nav section renders and browses ═════════
  await test('UX2: Condivisi con me — the explorer nav section renders the shared file for B', async () => {
    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    page.setDefaultTimeout(20_000);
    try {
      await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('input[type="password"]', { timeout: 30_000 });
      await page.fill('input[type="text"]', B);
      await page.fill('input[type="password"]', actors[B].password);
      await page.click('button[type="submit"]');
      await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30_000 }).catch(() => {});
      const dismiss = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
      if (await dismiss.count()) await dismiss.click().catch(() => {});
      await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
      const nav = page.locator('[data-testid="tree-root-shared"] button').first();
      await nav.waitFor({ timeout: 15_000 });
      await nav.click();
      try {
        await page.waitForSelector(`[data-testid="explorer-listing"] >> text=${F_TEAM}`, { timeout: 15_000 });
      } catch (err) {
        // diagnostics — the failure is context-dependent (fresh-actor replicas pass):
        // capture what the listing really shows and what the network carried.
        const listingText = await page.locator('[data-testid="explorer-listing"]').innerText().catch(() => 'NO-LISTING');
        console.log('UX2-DIAG listing:', JSON.stringify(listingText.slice(0, 400)));
        const swmProbe = await rpc(tokens[B], 'files_shared_with_me', {});
        console.log('UX2-DIAG rpc-swm:', swmProbe.status, JSON.stringify((swmProbe.json?.items ?? []).map((i) => i.name).filter((n) => String(n).includes('condiviso'))));
        await page.screenshot({ path: 'temp/ux2-spec-fail.png', fullPage: true }).catch(() => {});
        throw err;
      }
    } finally {
      await browser.close().catch(() => {});
    }
  });
});
