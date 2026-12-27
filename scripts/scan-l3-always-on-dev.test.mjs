/**
 * scan-l3-always-on-dev — ClamAV L3 sempre attivo in dev, warmup automatico
 * (user directive 2026-12-23: "WARMUP AUTOMATICO SEMPRE, MAI DISATTIVARLO
 * IN DEV").
 *
 * END-USER TRUTH under test (never mechanism): un file caricato in dev NON
 * è scaricabile finché l'antivirus non lo verifica; l'antivirus SI ACCENDE
 * DA SOLO quando c'è lavoro; un file pulito diventa scaricabile byte-exact;
 * un virus (EICAR) resta bloccato per sempre. E il flusso dev canonico
 * provisiona il substrato scan senza cerimonie manuali.
 *
 * Binding evidence: ai-plans/arch-compliance-center-document-generation.md
 * sezione "TASK GOVERNED scan-l3-always-on-dev" — la chiave scan_l3 era
 * assente nel dev vivo per un residuo provvisorio S4.3 mai ritirato.
 *
 * Run: node --test scripts/scan-l3-always-on-dev.test.mjs  (real stack required)
 *
 * ATTENZIONE temporale: il boot freddo di clamd (firme in RAM) può richiedere
 * minuti — i budget sono dimensionati sul caso peggiore documentato in s4-5.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE = 'http://localhost:3001';
const SCRIPTS_DIR = dirname(fileURLToPath(import.meta.url));

const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();

const EICAR = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$' + 'EICAR-STANDARD-ANTIVIRUS-TEST-FILE' + '!$H+H*';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(label, predicate, budgetMs, pollMs = 3000) {
  const start = Date.now();
  for (;;) {
    const value = await predicate();
    if (value) return value;
    if (Date.now() - start > budgetMs) throw new Error(`TIMEOUT waiting for ${label} after ${budgetMs}ms`);
    await sleep(pollMs);
  }
}

function dockerRunning(name) {
  try {
    return execSync(`docker inspect -f "{{.State.Running}}" ${name}`, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim() === 'true';
  } catch { return false; }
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

async function uploadBytes(ticket, bytes) {
  const res = await fetch(`${BE}/svc/avalon/api/v1/actions/upload_object?ticket=${encodeURIComponent(ticket)}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream' },
    body: bytes,
    signal: AbortSignal.timeout(30000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

test('scan-l3-always-on-dev: AV sempre attivo, warmup automatico, verdicti end-user veri', async (t) => {
  const SCAN_BUDGET_MS = 6 * 60 * 1000; // cold boot clamd worst case
  const actor = await mintEphemeralAdminActor();
  const token = await loginActor(actor);
  assert.ok(token, 'admin login must succeed');

  try {
    // ── A. config truth — la chiave esiste ed è true nel dev vivo ─────────
    await t.test('A1 scan_l3_clamav_enabled esiste e vale true nel DB vivo', () => {
      const value = psql(`select value from avalon.config_entries where key='scan_l3_clamav_enabled'`);
      assert.equal(value, 'true', `scan_l3_clamav_enabled deve essere 'true' nel dev — trovato: '${value || '(assente)'}'`);
    });

    // ── D. substrate provisioning nel flusso dev canonico (static truth) ──
    await t.test('D1 dev-stack.mjs porta la ensure scan-substrate nel flusso start', () => {
      const src = readFileSync(resolve(SCRIPTS_DIR, 'dev-stack.mjs'), 'utf8');
      assert.ok(/provision-avscan/.test(src), 'dev-stack.mjs non invoca mai provision-avscan — la provisioning del substrato scan resta una cerimonia manuale');
    });

    // ── B. file pulito: pending → waker accende avscan → clean → byte-exact ──
    const cleanBytes = Buffer.from(`clean-scan-probe-${randomBytes(8).toString('hex')}\n`.repeat(64));
    let cleanObjectUuid;
    await t.test('B1 upload file pulito resta pending subito dopo il commit (L3 ingaggiato)', async () => {
      const init = await apiJson(token, 'POST', '/svc/avalon/api/v1/actions/files_upload_init', {
        prefix: '', name: `scan-probe-clean-${randomBytes(4).toString('hex')}.txt`, mime: 'text/plain', size_bytes: cleanBytes.length,
      });
      assert.equal(init.status, 200, `files_upload_init status=${init.status} ${init.text.slice(0, 200)}`);
      const ticket = init.json?.ticket ?? init.json?.upload_url?.match(/ticket=([^&]+)/)?.[1];
      assert.ok(ticket, `ticket di upload mancante nella risposta: ${init.text.slice(0, 200)}`);
      const up = await uploadBytes(ticket, cleanBytes);
      assert.equal(up.status, 200, `upload_object status=${up.status} ${up.text.slice(0, 200)}`);
      assert.equal(up.json?.scan_state, 'pending', `scan_state deve essere pending subito dopo il commit (prova che L3 è ingaggiato) — trovato: '${up.json?.scan_state}'`);
      cleanObjectUuid = up.json.object_uuid;
    });

    await t.test('B2 il waker accende avscan da solo (warmup automatico)', async () => {
      await waitFor('avscan container running', async () => dockerRunning('primebrick-avscan'), SCAN_BUDGET_MS, 5000);
    });

    await t.test('B3 scan completa: scan_state clean e download byte-exact', async () => {
      await waitFor('scan_state clean', async () => {
        const rows = psql(`select scan_state from avalon.object_versions where object_uuid='${cleanObjectUuid}' order by version_seq desc limit 1`);
        return rows === 'clean';
      }, SCAN_BUDGET_MS);
      const dl = await apiJson(token, 'POST', '/svc/avalon/api/v1/actions/files_download_init', { object_uuid: cleanObjectUuid });
      assert.equal(dl.status, 200, `files_download_init status=${dl.status} ${dl.text.slice(0, 200)}`);
      const dlTicket = dl.json?.ticket ?? dl.json?.download_url?.match(/ticket=([^&]+)/)?.[1];
      assert.ok(dlTicket, 'download ticket mancante');
      const bytes = await fetch(`${BE}/svc/avalon/api/v1/actions/download_object?ticket=${encodeURIComponent(dlTicket)}`, { signal: AbortSignal.timeout(30000) });
      assert.equal(bytes.status, 200, `download_object status=${bytes.status}`);
      const got = Buffer.from(await bytes.arrayBuffer());
      assert.deepEqual(got, cleanBytes, 'i bytes scaricati devono essere byte-exact quelli caricati');
    });

    // ── C. EICAR: infetto, bloccato per sempre ────────────────────────────
    await t.test('C1 EICAR finisce infected e il download resta negato', async () => {
      const eicarBytes = Buffer.from(EICAR);
      const init = await apiJson(token, 'POST', '/svc/avalon/api/v1/actions/files_upload_init', {
        prefix: '', name: `scan-probe-eicar-${randomBytes(4).toString('hex')}.txt`, mime: 'text/plain', size_bytes: eicarBytes.length,
      });
      assert.equal(init.status, 200, `files_upload_init status=${init.status}`);
      const ticket = init.json?.ticket ?? init.json?.upload_url?.match(/ticket=([^&]+)/)?.[1];
      const up = await uploadBytes(ticket, eicarBytes);
      assert.equal(up.status, 200, `upload_object status=${up.status} ${up.text.slice(0, 200)}`);
      const eicarObjectUuid = up.json.object_uuid;
      await waitFor('scan_state infected', async () => {
        const rows = psql(`select scan_state from avalon.object_versions where object_uuid='${eicarObjectUuid}' order by version_seq desc limit 1`);
        return rows === 'infected';
      }, SCAN_BUDGET_MS);
      const dl = await apiJson(token, 'POST', '/svc/avalon/api/v1/actions/files_download_init', { object_uuid: eicarObjectUuid });
      assert.notEqual(dl.status, 200, `il download di un file infetto deve restare negato — status=${dl.status}`);
      assert.match(dl.text, /SCAN_GATE_DENIED|403/, `la negazione deve essere la serving gate fail-closed — body: ${dl.text.slice(0, 200)}`);
    });
  } finally {
    await destroyEphemeralActor(actor.username);
  }
});
