/**
 * waker-avscan-wake — spec end-user della riconciliazione rename waker/avscan (S9).
 *
 * Il risultato come lo vede l'utente: UN FILE CARICATO MENTRE AVSCAN DORME
 * DIVENTA SCARICABILE DA SOLO — nessuno tocca docker, nessuno riavvia niente.
 * La catena: avalon scrive l'oggetto (scan_state pending) → pubblica scan
 * request durable + wake token → il waker avvia avscan → avscan drena il
 * backlog → verdict clean → il gate fail-closed si apre → download.
 *
 *   M1 — wake contract: avscan fermo + wake token → avscan UP entro 90s.
 *        RED pre-cura: il waker cerca `primebrick-avscan` (rinominato dal
 *        reshape prime-infra) — `docker start failed` all'infinito, il
 *        container resta fermo per sempre.
 *   M2 — verita' end-user: upload reale via la porta governed (T4
 *        user-context write, la stessa dei PDF generati) mentre avscan
 *        dorme → scan_state pending → la catena wake lo porta a clean →
 *        il download ticket passa il gate (SCAN_GATE_DENIED sparisce).
 *
 * Harness: attore e2e via test-auth-actor (victim sweep e2e-%), probe upload
 * dentro blaise-compliance (linux-native deps, fabric network), wake token
 * pubblicato dalla stessa posizione in-mesh. La spec ripristina avscan UP
 * in ogni esito — mai lasciare la flotta degradata.
 */
import { test, beforeAll, afterAll } from 'bun:test';
import assert from 'node:assert';
import { randomBytes } from 'node:crypto';
import { execSync, spawnSync } from 'node:child_process';
import { mintEphemeralUserActor, loginActor, destroyEphemeralActor, grantFieldsecurity } from './test-auth-actor.mjs';

process.env.VAULT_PROBE_CONTAINER ??= 'blaise-compliance';
process.env.VAULT_PROBE_WORKDIR ??= '/mnt/host/d/git/primebrick/_lanes/compliance/primebrick-us-v3/blaise';

const PG_CONTAINER = process.env.PG_CONTAINER ?? 'postgres';
const BLAISE_SCRIPTS = '/mnt/host/d/git/primebrick/_lanes/compliance/primebrick-us-v3/blaise/scripts';
const LANE_BRICK = `blaise-${process.env.LANE_SUFFIX ?? 'compliance'}`;

function psql(sql) {
  const r = spawnSync('docker', ['exec', PG_CONTAINER, 'psql', '-U', 'primebrick', '-d', 'primebrick', '-tAX', '-c', sql], { encoding: 'utf8' });
  return (r.stdout ?? '').trim();
}
function dockerExec(container, scriptPath, args = [], timeoutMs = 60_000) {
  const r = spawnSync('docker', ['exec', container, 'bun', '--conditions=development', scriptPath, ...args], {
    encoding: 'utf8', timeout: timeoutMs, env: { ...process.env, MSYS_NO_PATHCONV: '1' },
  });
  return { out: r.stdout ?? '', err: r.stderr ?? '', status: r.status };
}
async function waitFor(fn, { timeoutMs = 60_000, intervalMs = 2_000, label } = {}) {
  const start = Date.now();
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() - start > timeoutMs) throw new Error(`timeout waiting for ${label ?? 'condition'}`);
    await new Promise((r) => setTimeout(r, intervalMs));
  }
}
function avscanRunning() {
  const r = spawnSync('docker', ['inspect', '-f', '{{.State.Running}}', 'avscan'], { encoding: 'utf8' });
  return (r.stdout ?? '').trim() === 'true';
}
function ensureAvscanUp() {
  if (!avscanRunning()) {
    spawnSync('docker', ['start', 'avscan'], { encoding: 'utf8', timeout: 20_000 });
  }
}

let actor = null;

beforeAll(async () => {
  const OPERATOR_INBOX = process.env.WAKE_OPERATOR_INBOX ?? 'about@primebrick.dev';
  const victims = (psql(`SELECT string_agg(idp_username, ' ') FROM public.user_profiles WHERE email = '${OPERATOR_INBOX}' AND idp_username LIKE 'e2e-%'`) ?? '').trim();
  for (const victim of victims.split(' ').filter(Boolean)) {
    try { await destroyEphemeralActor(victim); } catch { /* best effort */ }
  }
  const minted = await mintEphemeralUserActor(`e2e-wake-${randomBytes(3).toString('hex')}`, { email: OPERATOR_INBOX });
  // grant PRIMA del login — la sessione porta lo snapshot permissionale del
  // momento del login (dottrina P8, misurata: login pre-grant = 403 stabile).
  await grantFieldsecurity(minted.username, ['customer.export', 'customer.read.all', 'avalon.download']);  // tripletta P8 — allineamento alla forma provata verde oggi
  const token = await loginActor(minted);
  const uuid = psql(`SELECT uuid FROM public.user_profiles WHERE idp_username = '${minted.username}'`);
  assert.ok(uuid?.length > 30, `user uuid risolto per ${minted.username}`);
  actor = { ...minted, token, uuid };
}, 240_000);

// Nessun destroy in afterAll — la sede ratificata della convergenza e' il
// victim sweep del beforeAll (dottrina P8, mai sforare il budget hook).
// La flotta invece si ripristina SEMPRE: avscan non resta mai giu' per la spec.
afterAll(() => {
  ensureAvscanUp();
});

test('M1 — wake contract: avscan fermo + wake token → avscan UP entro 90s', async () => {
  spawnSync('docker', ['stop', 'avscan'], { encoding: 'utf8', timeout: 30_000 });
  assert.ok(!avscanRunning(), 'precondizione: avscan deve essere fermo');
  // wake token fire-and-forget dalla posizione in-mesh — il publisher reale
  // e' avalon, ma il contratto wire e' il subject, mai chi lo tocca.
  const pub = dockerExec(LANE_BRICK, `${BLAISE_SCRIPTS}/fabric-publish.mjs`, ['system.wake.avscan', 'ephemeral', '{"reason":"spec-wake-contract"}'], 60_000);
  assert.equal(pub.status, 0, `wake publish fallito: ${pub.err.slice(-200)}`);
  await waitFor(() => (avscanRunning() ? true : null), { label: 'avscan avviato dal waker', timeoutMs: 90_000, intervalMs: 3_000 });
}, 150_000);

test('M2 — verita end-user: file caricato ad avscan dormiente diventa scaricabile da solo', async () => {
  // stato pulito: avscan fermo — l'upload DEVE innescare la catena wake da solo.
  spawnSync('docker', ['stop', 'avscan'], { encoding: 'utf8', timeout: 30_000 });
  assert.ok(!avscanRunning(), 'precondizione: avscan deve essere fermo');

  const key = `Downloads/wake-probe-${randomBytes(4).toString('hex')}.txt`;
  const up = dockerExec(LANE_BRICK, `${BLAISE_SCRIPTS}/waker-upload-probe.mjs`, [actor.uuid, key], 90_000);
  assert.equal(up.status, 0, `upload probe fallito: ${up.err.slice(-300)}`);
  const uploaded = JSON.parse(up.out.trim().split('\n').pop());
  const objectUuid = uploaded.object_uuid;
  const versionUuid = uploaded.version_uuid;
  assert.ok(objectUuid?.length > 30, `object_uuid presente: ${up.out.slice(-200)}`);
  assert.ok(versionUuid?.length > 30, 'version_uuid presente');

  // la prova che il gate PARTE chiuso — non-vacuita': se nascesse clean la
  // misura non proverebbe nulla. scan_state vive per-VERSIONE (ogni versione
  // e' scansionata a se') — avalon.object_versions, mai objects.
  const initialState = psql(`SELECT scan_state FROM avalon.object_versions WHERE uuid = '${versionUuid}'`);
  assert.equal(initialState, 'pending', `scan_state iniziale deve essere pending (non-vacuita'), got '${initialState}'`);

  // la catena wake: avalon ha pubblicato il wake all'upload, il waker avvia
  // avscan, il backlog durable si drena, il verdict scrive clean.
  await waitFor(() => {
    const s = psql(`SELECT scan_state FROM avalon.object_versions WHERE uuid = '${versionUuid}'`);
    return s === 'clean' ? s : null;
  }, { label: 'scan_state clean via catena wake (waker→avscan→verdict)', timeoutMs: 180_000, intervalMs: 4_000 });

  // la prova del 9 come la vive l'utente: il download ticket passa il gate.
  const gw = process.env.GATEWAY_URL ?? 'http://127.0.0.1:3001';
  const ticketRes = await fetch(`${gw}/svc/avalon/api/v1/actions/create_presigned_download_url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: `access_token=${actor.token}` },
    body: JSON.stringify({ object_uuid: objectUuid }),
  });
  assert.ok(ticketRes.status === 200 || ticketRes.status === 201,
    `download ticket deve passare il gate — got ${ticketRes.status}: ${(await ticketRes.text()).slice(0, 160)}`);
}, 300_000);
