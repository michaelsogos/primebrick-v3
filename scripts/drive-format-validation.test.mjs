/**
 * SPEC — upload format/MIME validation, quarantine at birth, user-driven rescan
 * (feature-drive-file-explorer TIC 2027-01-01, ratifiche utente D1/D2/D3)
 *
 * End-user truth encoded — the user's verbatim order: "non possiamo fare
 * upload e poi non è pdf, se è così deve finire in quarantena come errore di
 * MIME TYPE o FORMATO NON VALIDO tra L1 e L3". D1: a valid file of the WRONG
 * type convicts as MIME TYPE MISMATCH. D2: no retroactive sweep — a rescan
 * function on single file or bulk. D3: quarantined files are ALWAYS VISIBLE
 * in the explorer, actions disabled, the specific reason readable on the row.
 *
 *   F1  fake-pdf (valid utf8 text renamed .pdf): files_upload_complete answers
 *       scan_state='invalid' — conviction is IMMEDIATE, never a later discovery
 *   F2  row truth: files_list carries the convicted row with scan_state invalid
 *       + scan_class mime_mismatch + a non-empty human scan_reason
 *   F3  byte gate: download_init and preview_init on the convicted file answer
 *       403 — the bytes are never servable, construction-level
 *   F4  the security sheet (files_object_security) exposes the open quarantine
 *       case: case_type mime_mismatch, the explicit reason
 *   F5  binary garbage renamed .pdf: invalid + scan_class invalid_format
 *   F6  real PNG renamed .pdf: invalid + mime_mismatch — the bytes ARE a valid
 *       something, just not what the name claims (D1 verbatim)
 *   F7  honest unknown binary (.bin, no claim): NOT convicted — no claim no
 *       lie — the file scans and serves normally
 *   F8  regression: a REAL pdf passes the whole pipeline clean and servable
 *   F9  refinement bonus: a real docx carries its true OOXML mime on the row,
 *       never the bare application/zip container lie
 *   F10 truncated pdf (%PDF head, no EOF tail): invalid_format — structural
 *       validation is not magic-byte gullibility
 *   F11 plain zip renamed .docx: mime_mismatch — zip is a valid format, but
 *       a zip without the OOXML structure is not a document
 *   F12 executable rejection unchanged: MZ bytes named .pdf die 422 at
 *       complete time, never stored, never listed
 *   R1  files_rescan single on a convicted file: idempotent re-confirmation —
 *       still invalid, exactly one open case for the version, outcome visible
 *   R2  files_rescan single on a clean file: re-examination runs, the file
 *       ends servable again — and the answer carries the resulting truth
 *   R3  files_rescan bulk (prefix): one call processes the folder, per-file
 *       outcomes come back explicit
 *   R4  rescan owner-scoping: another user's object_uuid is indistinguishable
 *       from non-existence — never a leak, never a cross-user write
 *   R5  versioning heal: re-uploading corrected bytes on the same key heals
 *       the object — the row leaves invalid, the bytes serve again
 *   U1  browser: the convicted row is VISIBLE in the explorer table with the
 *       invalid state marked, and the preview gesture does not open the sheet
 *   U2  browser: the row carries the readable reason — the user understands
 *       why without opening devtools
 *   U3  browser: a rescan gesture exists in the row actions
 *
 * RED expectation pre-implementation: F1 fails at the upload response — no
 * format validation exists, the fake pdf enters pending/clean like every
 * byte. Seeding proves the harness non-vacuous.
 *
 * Honest v1 boundary declared: acquittal-by-rescan (a convicted file passing
 * re-validation) is unreachable through real user paths while the validator
 * rules never change — same bytes, same key, same deterministic verdict. The
 * machinery exists for validator evolution; its end-to-end trigger arrives
 * the day a probe improves. This spec therefore never asserts a fake
 * acquittal fabricated through back-doors.
 */
import { createRequire } from 'node:module';
import { request as httpRequest } from 'node:http';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

process.env.BE_BASE_URL ??= 'http://127.0.0.1:7000';
process.env.BE_HOST_HEADER ??= 'drivex.localhost';
const { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } = await import('./test-auth-actor.mjs');
const {
  pdfFixture, pngFixture, docxFixture, zipStore,
  textGarbageFixture, binaryGarbageFixture, truncatedPdfFixture, executableFixture,
} = await import('./file-fixtures.mjs');

const EDGE_BROWSER = process.env.EDGE_BROWSER_URL ?? 'http://drivex.localhost:7000';
const EDGE_API = process.env.BE_BASE_URL;
const EDGE_HOST = process.env.BE_HOST_HEADER;

// Lane-coherent measurement — the spec MUST inject x-pb-instance-pin on
// /svc/avalon traffic. Why: the gateway round-robins unpinned svc traffic
// across ALL online replicas (production semantics, correct) — and tonight
// the fleet avalon (old merged code) and avalon-drivex (lane code under
// verification) are BOTH registered under the bare 'avalon' code. Unpinned
// measurement is a lottery that proves nothing. The pin is the architectural
// capability the lane browser path itself relies on (vite-plugin-lane-pin
// injects it for the user's own browser in the direct-vite topology) — the
// spec measures exactly what a lane-coherent user experiences, never a test
// hack. Resolution mirrors the plugin: ONLINE instance whose base_url carries
// the lane name, discovered through the fabric postgres door.
import { execFileSync } from 'node:child_process';
function resolveLanePin(serviceCode, lane) {
  try {
    const sql = `SELECT instance_id FROM public.service_registry WHERE code='${serviceCode}' AND status='online' AND base_url LIKE '%${lane}%' ORDER BY updated_at DESC LIMIT 1`;
    const out = execFileSync('docker', ['exec', 'postgres', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql], { timeout: 8000 }).toString().trim();
    return out || null;
  } catch { return null; }
}
const AVALON_PIN = process.env.PB_AVALON_PIN ?? resolveLanePin('avalon', 'drivex');
if (!AVALON_PIN) {
  console.log('FATAL — no online lane avalon instance resolvable for pinning: the measurement would be round-robin noise. Is avalon-drivex up?');
  process.exit(2);
}
console.log(`lane-pin avalon → ${AVALON_PIN}`);

function edgeApi(path, { method = 'GET', body, token, ctype = 'application/json' } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${EDGE_API}${path}`);
    const headers = { Host: EDGE_HOST };
    if (ctype) headers['content-type'] = ctype;
    // the pin rides only avalon-bound traffic — other services have no lane
    // instance and pin-no-match is an explicit error by gateway design
    if (url.pathname.startsWith('/svc/avalon/')) headers['x-pb-instance-pin'] = AVALON_PIN;
    if (token) { headers['authorization'] = `Bearer ${token}`; headers['cookie'] = `access_token=${token}`; }
    const req = httpRequest(
      { host: url.hostname, port: url.port || 80, path: url.pathname + url.search, method, headers, timeout: 20000 },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, headers: res.headers, text: buf.toString('utf8'), bytes: buf, json: () => { try { return JSON.parse(buf.toString('utf8')); } catch { return null; } } });
        });
      },
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

const results = [];
function check(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
}

async function seedFileBytes(token, { name, mime, bytes, prefix = '' }) {
  const up = await edgeApi('/svc/avalon/api/v1/actions/files_upload_init', {
    method: 'POST', token,
    body: JSON.stringify({ prefix, name, mime, size_bytes: bytes.length }),
  });
  if (!up.ok) return { ok: false, why: `init ${up.status}` };
  const init = up.json();
  if (!init?.upload_id || !init?.part_upload_url) return { ok: false, why: 'no upload_id/part_upload_url — contract drift' };
  const put = await edgeApi(`${init.part_upload_url}&part=1`, {
    method: 'PUT', token, ctype: 'application/octet-stream', body: bytes,
  }).catch((e) => ({ ok: false, status: 0, error: e.message, text: '' }));
  if (!put.ok) return { ok: false, why: `put ${put.status ?? put.error}: ${(put.text ?? '').slice(0, 80)}` };
  const etag = put.json()?.etag;
  if (!etag) return { ok: false, why: 'part carried no etag' };
  const done = await edgeApi('/svc/avalon/api/v1/actions/files_upload_complete', {
    method: 'POST', token,
    body: JSON.stringify({ upload_id: init.upload_id, parts: [{ part_number: 1, etag }] }),
  });
  // 422 here is a legitimate answer for the rejection shapes — the caller decides
  return { ok: done.ok, status: done.status, body: done.json(), text: done.text.slice(0, 200) };
}

async function listRow(token, name, prefix = '') {
  const list = await edgeApi('/svc/avalon/api/v1/actions/files_list', {
    method: 'POST', token, body: JSON.stringify({ prefix, page: 1, page_size: 500 }),
  });
  if (!list.ok) return null;
  return (list.json()?.rows ?? []).find((r) => r.name === name) ?? null;
}

async function untilServable(token, objectUuid, ms = 150000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const init = await edgeApi('/svc/avalon/api/v1/actions/files_download_init', {
      method: 'POST', token, body: JSON.stringify({ object_uuid: objectUuid }),
    }).catch(() => null);
    if (init?.ok) {
      const j = init.json();
      if (j?.download_url) {
        const probe = await edgeApi(j.download_url, { token: null }).catch(() => null);
        if (probe?.status === 200) return { ok: true, waited_ms: Date.now() - t0 };
      }
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  return { ok: false };
}

const actor = await mintEphemeralAdminActor('fmtval');
let browser;
try {
  const token = await loginActor({ username: actor.username, password: actor.password });

  // ═══ F1-F6 — the conviction matrix at upload time ═══
  const fakePdf = await seedFileBytes(token, { name: 'fmt-fattura-falsa.pdf', mime: 'application/pdf', bytes: textGarbageFixture('fmt-fattura-falsa') });
  check('F1 fake-pdf convicted at birth — complete answers scan_state invalid',
    fakePdf.ok && fakePdf.body?.scan_state === 'invalid',
    `complete status ${fakePdf.status}, scan_state ${fakePdf.body?.scan_state ?? '(absent)'} — expect invalid immediately`);
  const fakeUuid = fakePdf.body?.object_uuid ?? null;

  const rowF = fakeUuid ? await listRow(token, 'fmt-fattura-falsa.pdf') : null;
  check('F2 row truth — scan_state invalid + scan_class mime_mismatch + human scan_reason',
    rowF != null && rowF.scan_state === 'invalid' && rowF.scan_class === 'mime_mismatch' && typeof rowF.scan_reason === 'string' && rowF.scan_reason.length > 8,
    rowF ? `scan_state=${rowF.scan_state} scan_class=${rowF.scan_class ?? '(absent)'} reason=${String(rowF.scan_reason ?? '(absent)').slice(0, 80)}` : 'row absent from files_list');

  if (fakeUuid) {
    const dl = await edgeApi('/svc/avalon/api/v1/actions/files_download_init', { method: 'POST', token, body: JSON.stringify({ object_uuid: fakeUuid }) });
    const pv = await edgeApi('/svc/avalon/api/v1/actions/files_preview_init', { method: 'POST', token, body: JSON.stringify({ object_uuid: fakeUuid }) });
    check('F3 byte gate — download_init AND preview_init answer 403, never servable',
      dl.status === 403 && pv.status === 403,
      `download_init ${dl.status}, preview_init ${pv.status} — expect both 403`);

    const sec = await edgeApi('/svc/avalon/api/v1/actions/files_object_security', { method: 'POST', token, body: JSON.stringify({ object_uuid: fakeUuid }) });
    const secBody = sec.json() ?? {};
    const caseRow = secBody.quarantine_case ?? secBody.quarantine ?? null;
    check('F4 security sheet exposes the open quarantine case — mime_mismatch + explicit reason',
      sec.ok && caseRow != null && caseRow.case_type === 'mime_mismatch' && typeof caseRow.reason === 'string' && caseRow.reason.length > 8 && caseRow.status === 'open',
      sec.ok ? `case_type=${caseRow?.case_type ?? '(absent)'} status=${caseRow?.status ?? '-'} reason=${String(caseRow?.reason ?? '(absent)').slice(0, 80)}` : `security sheet ${sec.status}`);
  } else {
    check('F3 byte gate', false, 'no object_uuid — F1 never convicted, cascade');
    check('F4 security sheet', false, 'no object_uuid — cascade');
  }

  const binGarbage = await seedFileBytes(token, { name: 'fmt-binario-rotto.pdf', mime: 'application/pdf', bytes: binaryGarbageFixture() });
  const rowG = binGarbage.body?.object_uuid ? await listRow(token, 'fmt-binario-rotto.pdf') : null;
  check('F5 binary garbage renamed .pdf — invalid + scan_class invalid_format',
    binGarbage.body?.scan_state === 'invalid' && rowG?.scan_class === 'invalid_format',
    `scan_state=${binGarbage.body?.scan_state ?? '-'} scan_class=${rowG?.scan_class ?? '(absent)'} — expect invalid/invalid_format`);

  const pngAsPdf = await seedFileBytes(token, { name: 'fmt-immagine-rinominata.pdf', mime: 'application/pdf', bytes: pngFixture() });
  const rowP = pngAsPdf.body?.object_uuid ? await listRow(token, 'fmt-immagine-rinominata.pdf') : null;
  check('F6 real png renamed .pdf — invalid + mime_mismatch (valid bytes, wrong claim)',
    pngAsPdf.body?.scan_state === 'invalid' && rowP?.scan_class === 'mime_mismatch',
    `scan_state=${pngAsPdf.body?.scan_state ?? '-'} scan_class=${rowP?.scan_class ?? '(absent)'} — expect invalid/mime_mismatch`);

  // ═══ F7-F9 — the honest paths never convict ═══
  const honestBin = await seedFileBytes(token, { name: 'fmt-dump-onesto.bin', mime: 'application/octet-stream', bytes: binaryGarbageFixture() });
  const honestUuid = honestBin.body?.object_uuid ?? null;
  check('F7 honest unknown binary — NOT convicted at birth (no claim, no lie)',
    honestBin.ok && honestBin.body?.scan_state !== 'invalid',
    `scan_state at complete: ${honestBin.body?.scan_state ?? '(absent)'} — expect pending or clean, never invalid`);

  const realPdf = await seedFileBytes(token, { name: 'fmt-documento-vero.pdf', mime: 'application/pdf', bytes: pdfFixture() });
  const realPdfUuid = realPdf.body?.object_uuid ?? null;
  check('F8 regression — a real pdf passes the gates',
    realPdf.ok && realPdf.body?.scan_state !== 'invalid',
    `scan_state at complete: ${realPdf.body?.scan_state ?? '(absent)'} — expect pending/clean`);

  const realDocx = await seedFileBytes(token, { name: 'fmt-contratto-vero.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', bytes: docxFixture() });
  const rowD = realDocx.body?.object_uuid ? await listRow(token, 'fmt-contratto-vero.docx') : null;
  check('F9 refinement — the docx row carries the true OOXML mime, never application/zip',
    rowD != null && rowD.mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' && rowD.scan_state !== 'invalid',
    `mime=${rowD?.mime ?? '(row absent)'} scan_state=${rowD?.scan_state ?? '-'}`);

  // ═══ F10-F12 — structural honesty, never magic-byte gullibility ═══
  const trunc = await seedFileBytes(token, { name: 'fmt-troncato.pdf', mime: 'application/pdf', bytes: truncatedPdfFixture() });
  const rowT = trunc.body?.object_uuid ? await listRow(token, 'fmt-troncato.pdf') : null;
  check('F10 truncated pdf — invalid_format (head lies, tail missing)',
    trunc.body?.scan_state === 'invalid' && rowT?.scan_class === 'invalid_format',
    `scan_state=${trunc.body?.scan_state ?? '-'} scan_class=${rowT?.scan_class ?? '(absent)'}`);

  const zipAsDocx = await seedFileBytes(token, { name: 'fmt-archivio-rinominato.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', bytes: zipStore([['inside.txt', 'just a zip']]) });
  const rowZ = zipAsDocx.body?.object_uuid ? await listRow(token, 'fmt-archivio-rinominato.docx') : null;
  check('F11 plain zip renamed .docx — mime_mismatch (valid zip, no OOXML structure)',
    zipAsDocx.body?.scan_state === 'invalid' && rowZ?.scan_class === 'mime_mismatch',
    `scan_state=${zipAsDocx.body?.scan_state ?? '-'} scan_class=${rowZ?.scan_class ?? '(absent)'}`);

  const exe = await seedFileBytes(token, { name: 'fmt-virus-camuffato.pdf', mime: 'application/pdf', bytes: executableFixture() });
  const rowE = await listRow(token, 'fmt-virus-camuffato.pdf');
  check('F12 executable rejection unchanged — 422 at complete, never stored',
    exe.status === 422 && rowE == null,
    `complete status ${exe.status} (expect 422), row in list: ${rowE ? 'PRESENT — violation' : 'absent'}`);

  // ═══ R1-R5 — the rescan function (D2) ═══
  if (fakeUuid) {
    const rs = await edgeApi('/svc/avalon/api/v1/actions/files_rescan', { method: 'POST', token, body: JSON.stringify({ object_uuid: fakeUuid }) });
    const outcomes = rs.json()?.outcomes ?? [];
    const mine = outcomes.find((o) => o.object_uuid === fakeUuid);
    const secAfter = await edgeApi('/svc/avalon/api/v1/actions/files_object_security', { method: 'POST', token, body: JSON.stringify({ object_uuid: fakeUuid }) });
    const rowAfter = await listRow(token, 'fmt-fattura-falsa.pdf');
    check('R1 rescan single on convicted file — idempotent re-confirmation, outcome explicit',
      rs.ok && mine != null && rowAfter?.scan_state === 'invalid' && (secAfter.json()?.quarantine_case?.status ?? secAfter.json()?.quarantine?.status) === 'open',
      `rescan status ${rs.status}, outcome=${mine ? `${mine.transition ?? mine.outcome ?? '?'}` : '(absent)'} scan_state=${rowAfter?.scan_state ?? '-'} — expect still invalid, exactly the one open case`);
  } else {
    check('R1 rescan single convicted', false, 'no convicted file — cascade');
  }

  if (realPdfUuid) {
    // wait for the initial scan to settle first — rescan during pending is legal
    // but the measure of "ends servable" must be unambiguous
    await untilServable(token, realPdfUuid, 120000);
    const rs = await edgeApi('/svc/avalon/api/v1/actions/files_rescan', { method: 'POST', token, body: JSON.stringify({ object_uuid: realPdfUuid }) });
    const mine = (rs.json()?.outcomes ?? []).find((o) => o.object_uuid === realPdfUuid);
    const servable = await untilServable(token, realPdfUuid, 150000);
    check('R2 rescan single on clean file — re-examination runs, file ends servable',
      rs.ok && mine != null && servable.ok,
      `rescan status ${rs.status}, outcome=${mine ? `${mine.transition ?? mine.outcome ?? '?'}` : '(absent)'}, servable after: ${servable.ok}${servable.waited_ms ? ` (${Math.round(servable.waited_ms / 1000)}s)` : ''}`);
  } else {
    check('R2 rescan single clean', false, 'no clean file — cascade');
  }

  // R3 bulk — a dedicated folder with two convicted + one honest file.
  // the upload contract splits folder from name: prefix carries the folder,
  // name carries the bare filename — a slash inside name is not the path.
  const bulkPrefix = 'fmt-bulk/';
  const b1 = await seedFileBytes(token, { prefix: bulkPrefix, name: 'alfa-falso.pdf', mime: 'application/pdf', bytes: textGarbageFixture('alfa') });
  const b2 = await seedFileBytes(token, { prefix: bulkPrefix, name: 'beta-falso.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes: textGarbageFixture('beta') });
  const bulkPdf = await seedFileBytes(token, { prefix: bulkPrefix, name: 'gamma-vero.pdf', mime: 'application/pdf', bytes: pdfFixture() });
  if (!b1.ok || !b2.ok || !bulkPdf.ok) {
    check('R3 rescan bulk by prefix — per-file explicit outcomes covering the folder', false,
      `bulk seeding failed — alfa:${b1.ok ? 'ok' : b1.why ?? b1.status} beta:${b2.ok ? 'ok' : b2.why ?? b2.status} gamma:${bulkPdf.ok ? 'ok' : bulkPdf.why ?? bulkPdf.status} — harness broken, rescan unmeasurable`);
  } else {
  void b1; void b2;
  const rsBulk = await edgeApi('/svc/avalon/api/v1/actions/files_rescan', { method: 'POST', token, body: JSON.stringify({ prefix: bulkPrefix }) });
  const bulkOutcomes = rsBulk.json()?.outcomes ?? [];
  const keys = bulkOutcomes.map((o) => o.key ?? '').sort();
  check('R3 rescan bulk by prefix — per-file explicit outcomes covering the folder',
    rsBulk.ok && bulkOutcomes.length >= 3 && keys.some((k) => k.includes('alfa-falso')) && keys.some((k) => k.includes('gamma-vero')),
    `rescan bulk status ${rsBulk.status}, outcomes ${bulkOutcomes.length} keys: ${keys.join(', ') || '(none)'} — expect >= 3 covering the folder`);
  void bulkPdf;
  }

  // R4 owner-scoping — a second actor probes the first actor's object
  const actor2 = await mintEphemeralAdminActor('fmtval2');
  let r4detail;
  try {
    const token2 = await loginActor({ username: actor2.username, password: actor2.password });
    const rs2 = await edgeApi('/svc/avalon/api/v1/actions/files_rescan', { method: 'POST', token: token2, body: JSON.stringify({ object_uuid: fakeUuid ?? '00000000-0000-0000-0000-000000000000' }) });
    const alienOutcome = (rs2.json()?.outcomes ?? []).find((o) => o.object_uuid === fakeUuid);
    const leakFree = rs2.status === 404 || rs2.status === 403 || alienOutcome == null;
    r4detail = `cross-user rescan status ${rs2.status}, alien outcome present: ${alienOutcome != null} — expect indistinguishable-from-nonexistence`;
    check('R4 rescan owner-scoping — cross-user probing leaks nothing, writes nothing', leakFree, r4detail);
  } finally {
    await destroyEphemeralActor(actor2).catch(() => undefined);
  }

  // R5 versioning heal — corrected bytes on the convicted key
  if (fakeUuid) {
    const healed = await seedFileBytes(token, { name: 'fmt-fattura-falsa.pdf', mime: 'application/pdf', bytes: pdfFixture() });
    const rowHealed = healed.body?.object_uuid ? await listRow(token, 'fmt-fattura-falsa.pdf') : null;
    const servableHealed = healed.body?.object_uuid ? await untilServable(token, healed.body.object_uuid, 150000) : { ok: false };
    check('R5 versioning heal — corrected re-upload leaves invalid, bytes serve again',
      healed.ok && healed.body?.scan_state !== 'invalid' && rowHealed?.scan_state !== 'invalid' && servableHealed.ok,
      `re-upload scan_state=${healed.body?.scan_state ?? '-'}, row scan_state=${rowHealed?.scan_state ?? '-'}, servable: ${servableHealed.ok}`);
  } else {
    check('R5 versioning heal', false, 'no convicted file — cascade');
  }

  // ═══ U1-U3 — the browser truth (D3) ═══
  // fresh convicted file for the UI pass — never healed, visible in the list
  const uiFile = await seedFileBytes(token, { name: 'fmt-ui-evidenza.pdf', mime: 'application/pdf', bytes: textGarbageFixture('ui-evidenza') });
  const uiUuid = uiFile.body?.object_uuid ?? null;

  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  // lane-pin on the browser path too — the user's browser XHR rides the edge
  // directly (traefik routes /svc to the lane gateway, vite never sees it),
  // so unpinned browser traffic is the same round-robin lottery as the API.
  // The interception mirrors what the vite-plugin does in the direct-vite
  // topology: pin avalon-bound traffic to the lane instance, leave the rest.
  await ctx.route('**/svc/avalon/**', async (route) => {
    const headers = { ...route.request().headers(), 'x-pb-instance-pin': AVALON_PIN };
    await route.continue({ headers });
  });
  const page = await ctx.newPage();
  await page.goto(`${EDGE_BROWSER}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="login-username-input"]', { timeout: 90000 });
  await page.fill('[data-testid="login-username-input"]', actor.username);
  await page.fill('[data-testid="login-password-input"]', actor.password);
  await page.click('[data-testid="login-submit-button"]');
  await page.waitForSelector('[data-testid="login-username-input"]', { state: 'detached', timeout: 60000 }).catch(() => {});
  await page.goto(`${EDGE_BROWSER}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  // the end-user wait: rows must MATERIALIZE — the machine paints skeleton
  // rows before the list payload lands (proven in the preview spec harness)
  const t0rows = Date.now();
  while ((await page.locator('tbody tr', { hasText: 'fmt-ui-evidenza' }).count()) === 0 && Date.now() - t0rows < 30000) {
    await page.waitForTimeout(800);
  }
  await page.waitForTimeout(800);

  const rowTruth = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('tbody tr')];
    const mine = rows.find((tr) => tr.textContent?.includes('fmt-ui-evidenza'));
    if (!mine) return { found: false };
    return {
      found: true,
      scanState: mine.dataset.scanState ?? null,
      dimmed: mine.classList.contains('opacity-50') || getComputedStyle(mine).opacity !== '1',
      text: (mine.textContent ?? '').slice(0, 300),
    };
  });
  check('U1 browser — the convicted row is VISIBLE with invalid state marked, never hidden',
    rowTruth.found && rowTruth.scanState === 'invalid',
    rowTruth.found ? `scan-state=${rowTruth.scanState} dimmed=${rowTruth.dimmed}` : 'row absent in the explorer table — visibility violated');

  if (rowTruth.found) {
    // the reason surface — implementation chooses where (row text or security sheet);
    // the row-level truth is what D3 ratified. Measure what the row carries first,
    // then fall back to opening the security sheet for the reason surface.
    const reasonInRow = /mime|formato|non valido|mismatch|dichiara/i.test(rowTruth.text ?? '');
    let reasonVisible = reasonInRow;
    if (!reasonVisible) {
      // open the row security sheet — the sheet is the ratified explanation surface
      const opened = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('tbody tr')];
        const mine = rows.find((tr) => tr.textContent?.includes('fmt-ui-evidenza'));
        if (!mine) return false;
        const btn = mine.querySelector('[data-testid*="security"], button[aria-label*="sicurezza"], button[title*="sicurezza"], button[aria-label*="security"], button[title*="security"]');
        if (btn) { btn.click(); return true; }
        return false;
      });
      if (opened) {
        await page.waitForTimeout(1200);
        const sheetText = await page.evaluate(() => document.body.textContent ?? '');
        reasonVisible = /mime|formato|non valido|mismatch|dichiara|quarantena/i.test(sheetText);
      }
    }
    check('U2 browser — the specific reason is readable by the user',
      reasonVisible,
      `reason in row text: ${reasonInRow}, row text: ${(rowTruth.text ?? '').slice(0, 120)}`);

    // preview gesture does NOT open the sheet on the convicted row — measure
    // the action disabled/blocked truth. The row actions live in the row menu.
    const previewBlocked = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('tbody tr')];
      const mine = rows.find((tr) => tr.textContent?.includes('fmt-ui-evidenza'));
      if (!mine) return { measured: false };
      const trigger = mine.querySelector('[data-testid*="row-actions"], button[aria-label*="azioni"], button[aria-label*="actions"]');
      if (!trigger) return { measured: false };
      trigger.click();
      return { measured: true };
    });
    if (previewBlocked.measured) {
      await page.waitForTimeout(600);
      const menuTruth = await page.evaluate(() => {
        const items = [...document.querySelectorAll('[role="menuitem"], [data-testid*="action"]')];
        const preview = items.find((el) => /anteprima|preview/i.test(el.textContent ?? ''));
        const rescan = items.find((el) => /scansiona|riesamina|rescan|scan/i.test(el.textContent ?? ''));
        return {
          previewPresent: preview != null,
          previewDisabled: preview ? (preview.getAttribute('aria-disabled') === 'true' || preview.hasAttribute('disabled') || preview.className.includes('disabled')) : null,
          rescanPresent: rescan != null,
          menuText: items.map((el) => (el.textContent ?? '').trim()).filter(Boolean).slice(0, 12).join(' | '),
        };
      });
      // close the menu whatever happened
      await page.keyboard.press('Escape').catch(() => undefined);
      check('U3 browser — row actions: rescan gesture present, preview disabled on the convicted row',
        menuTruth.rescanPresent === true && (menuTruth.previewDisabled === true || menuTruth.previewPresent === false),
        `rescan present: ${menuTruth.rescanPresent}, preview present: ${menuTruth.previewPresent} disabled: ${menuTruth.previewDisabled} — menu: ${menuTruth.menuText.slice(0, 160)}`);
    } else {
      check('U3 browser — row actions measurable', false, 'no row-actions trigger found — measure impossible');
    }
  } else {
    check('U2 browser reason', false, 'row absent — cascade');
    check('U3 browser rescan gesture', false, 'row absent — cascade');
  }
  await ctx.close();

  void uiUuid;
} finally {
  if (browser) await browser.close().catch(() => undefined);
  await destroyEphemeralActor(actor).catch(() => undefined);
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS — drive format validation spec`);
if (failed.length > 0) {
  console.log('failed: ' + failed.map((f) => f.id).join(', '));
  process.exit(1);
}
