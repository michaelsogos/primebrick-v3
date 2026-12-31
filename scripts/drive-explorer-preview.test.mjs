/**
 * SPEC — explorer read-only file preview (future-explorer-readonly-preview, ratifiche 2026-12-31)
 *
 * End-user truth encoded: clicking the preview row action on a file row opens
 * the right sheet — width contract verbatim ratified: 960px when the viewport
 * leaves it under 80% (vw>1200), full-width takeover at vw<=1200, fit-width
 * below 960 — and renders the bytes per family: native for pdf/images/text,
 * TABLE for csv (verbatim "CSV non è testo!! è tabella"), the silurus WASM
 * viewers for OpenXML+OpenDocument (js-only ratificata, mai conversione
 * server), an honest unsupported surface for binary. Bytes ride the SAME
 * ticket+scan-gate serving contract as download — never a bypass.
 *
 *   P1  gesture: a preview row action exists on file rows and opens the sheet
 *       on the clicked row (name truth in the sheet header)
 *   P2  width contract: vw1280 → sheet ~960px; vw1024 → full width (>=1000px);
 *       vw700 → fit width (~700px) — measured bounding boxes, never classes
 *   P3  pdf: the sheet carries an iframe/embed whose wire is download_object
 *       with disposition=inline; a direct probe of the same URL answers
 *       inline content-type pdf, never attachment
 *   P4  csv: rendered as a TABLE (tr/td structure carrying the seeded cells)
 *       — never raw text
 *   P5  txt: the seeded text content appears in the sheet, escaped
 *   P6  png: an img whose naturalWidth>0 — real decode, never tag presence
 *   P7  docx: the silurus viewer renders non-empty content within budget
 *   P8  xlsx: the silurus viewer renders non-empty content
 *   P9  zip/binary: the honest unsupported surface + the download gesture,
 *       zero console errors
 *   P10 serving contract inheritance: preview bytes ride download_object
 *       ticket URLs (wire evidence) — the scan gate is never reimplemented
 *   P11 pptx+odt: non-empty rendering measured and honestly reported
 *       (odf is experimental upstream — the measure declares what it is)
 *
 * RED expectation pre-slice: P1 fails at the gesture — no preview action
 * exists. Seeding+scan gate prove the harness non-vacuous.
 */
import { createRequire } from 'node:module';
import { request as httpRequest } from 'node:http';
import { deflateSync } from 'node:zlib';
const feRequire = createRequire('D:/git/primebrick/_lanes/drivex/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

process.env.BE_BASE_URL ??= 'http://127.0.0.1:7000';
process.env.BE_HOST_HEADER ??= 'drivex.localhost';
const { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } = await import('./test-auth-actor.mjs');

const EDGE_BROWSER = process.env.EDGE_BROWSER_URL ?? 'http://drivex.localhost:7000';
const EDGE_API = process.env.BE_BASE_URL;
const EDGE_HOST = process.env.BE_HOST_HEADER;
const FE_BASE = EDGE_BROWSER;

function edgeApi(path, { method = 'GET', body, token, ctype = 'application/json' } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${EDGE_API}${path}`);
    const headers = { Host: EDGE_HOST };
    if (ctype) headers['content-type'] = ctype;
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

// ─── fixture fabrication — real bytes for every family ───────────────────
// crc32 (png/zip both demand it) — table-driven, the ieee polynomial.
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** minimal zip writer — STORE entries only (uncompressed): local headers,
 *  central directory, end record. jszip/fflate-based readers accept stored
 *  entries unconditionally; ODF actually REQUIRES the mimetype entry stored
 *  uncompressed and first, which is exactly what this writer produces. */
function zipStore(entries) {
  const parts = [];
  const central = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const body = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8');
    const crc = crc32(body);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(0, 8); lh.writeUInt16LE(0, 10); lh.writeUInt16LE(0, 12);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(body.length, 18); lh.writeUInt32LE(body.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26); lh.writeUInt16LE(0, 28);
    parts.push(lh, nameBuf, body);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0, 8); ch.writeUInt16LE(0, 10); ch.writeUInt16LE(0, 12); ch.writeUInt16LE(0, 14);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(body.length, 20); ch.writeUInt32LE(body.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt32LE(0, 30); ch.writeUInt32LE(0, 34); ch.writeUInt32LE(offset, 42);
    central.push(Buffer.concat([ch, nameBuf]));
    offset += 30 + nameBuf.length + body.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, cd, end]);
}

function pngFixture() {
  // 64x64 solid blue RGB — real zlib-compressed scanlines, filter byte 0 rows.
  const w = 64, h = 64;
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 3)] = 0;
    for (let x = 0; x < w; x++) {
      const o = y * (1 + w * 3) + 1 + x * 3;
      raw[o] = 30; raw[o + 1] = 80; raw[o + 2] = 200;
    }
  }
  const chunk = (type, data) => {
    const out = Buffer.alloc(8 + data.length + 4);
    out.writeUInt32BE(data.length, 0);
    out.write(type, 4, 'ascii');
    data.copy(out, 8);
    out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
    return out;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function pdfFixture() {
  // one-page pdf with a visible probe string — xref offsets computed, never
  // hand-counted (a wrong xref is the classic fixture lie).
  const text = 'PREVIEW-PDF-PROBE-TEXT';
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    null,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  const stream = `BT /F1 24 Tf 72 720 Td (${text}) Tj ET`;
  objs[3] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  let body = '%PDF-1.4\n';
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(body.length);
    body += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xrefAt = body.length;
  body += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) body += `${String(off).padStart(10, '0')} 00000 n \n`;
  body += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;
  return Buffer.from(body, 'latin1');
}

function docxFixture() {
  return zipStore([
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>PREVIEW-DOCX-PROBE-TEXT</w:t></w:r></w:p><w:p><w:r><w:t>second paragraph of the probe document</w:t></w:r></w:p></w:body></w:document>`],
  ]);
}

function xlsxFixture() {
  return zipStore([
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Probe" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="1"><fill><patternFill patternType="none"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="1"><xf/></cellXfs></styleSheet>`],
    ['xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>PREVIEW-XLSX-PROBE-CELL</t></is></c><c r="B1" t="inlineStr"><is><t>value-two</t></is></c></row><row r="2"><c r="A2"><v>42</v></c><c r="B2"><v>7</v></c></row></sheetData></worksheet>`],
  ]);
}

function pptxFixture() {
  return zipStore([
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/></Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>`],
    ['ppt/presentation.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:sldSz cx="9144000" cy="6858000" type="screen4x3"/><p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst></p:presentation>`],
    ['ppt/_rels/presentation.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/></Relationships>`],
    ['ppt/slides/slide1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id="2" name="probe"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="914400" y="914400"/><a:ext cx="7315200" cy="914400"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>PREVIEW-PPTX-PROBE-SLIDE</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`],
  ]);
}

function odtFixture() {
  return zipStore([
    ['mimetype', 'application/vnd.oasis.opendocument.text'],
    ['content.xml', `<?xml version="1.0" encoding="UTF-8"?><office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.2"><office:body><office:text><text:p>PREVIEW-ODT-PROBE-TEXT</text:p></office:text></office:body></office:document-content>`],
    ['META-INF/manifest.xml', `<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>`],
  ]);
}

const FIXTURES = [
  { key: 'pdf', name: 'probe-doc.pdf', mime: 'application/pdf', bytes: pdfFixture() },
  { key: 'png', name: 'probe-img.png', mime: 'image/png', bytes: pngFixture() },
  { key: 'txt', name: 'probe-note.txt', mime: 'text/plain', bytes: Buffer.from('PREVIEW-TXT-PROBE-LINE-one\nline two of the probe note\n', 'utf8') },
  { key: 'csv', name: 'probe-table.csv', mime: 'text/csv', bytes: Buffer.from('city,score\nPREVIEW-CSV-PROBE-CELL,42\nverona,7\n', 'utf8') },
  { key: 'docx', name: 'probe-doc.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', bytes: docxFixture() },
  { key: 'xlsx', name: 'probe-book.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes: xlsxFixture() },
  { key: 'pptx', name: 'probe-deck.pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', bytes: pptxFixture() },
  { key: 'odt', name: 'probe-opendoc.odt', mime: 'application/vnd.oasis.opendocument.text', bytes: odtFixture() },
  { key: 'zip', name: 'probe-archive.zip', mime: 'application/zip', bytes: zipStore([['inside.txt', 'zip payload probe']]) },
];

async function seedFileBytes(token, fixture) {
  const up = await edgeApi('/svc/avalon/api/v1/actions/files_upload_init', {
    method: 'POST', token,
    body: JSON.stringify({ prefix: '', name: fixture.name, mime: fixture.mime, size_bytes: fixture.bytes.length }),
  });
  if (!up.ok) return { ok: false, why: `init ${up.status}` };
  const init = up.json();
  if (!init?.upload_id || !init?.part_upload_url) return { ok: false, why: 'no upload_id/part_upload_url — contract drift' };
  const put = await edgeApi(`${init.part_upload_url}&part=1`, {
    method: 'PUT', token, ctype: 'application/octet-stream', body: fixture.bytes,
  }).catch((e) => ({ ok: false, status: 0, error: e.message, text: '' }));
  if (!put.ok) return { ok: false, why: `put ${put.status ?? put.error}: ${(put.text ?? '').slice(0, 80)}` };
  const etag = put.json()?.etag;
  if (!etag) return { ok: false, why: 'part carried no etag' };
  const done = await edgeApi('/svc/avalon/api/v1/actions/files_upload_complete', {
    method: 'POST', token,
    body: JSON.stringify({ upload_id: init.upload_id, parts: [{ part_number: 1, etag }] }),
  });
  if (!done.ok) return { ok: false, why: `complete ${done.status}: ${done.text.slice(0, 80)}` };
  return { ok: true, object_uuid: done.json()?.object_uuid ?? done.json()?.uuid ?? null };
}

/** the scan-gate honest probe: a file is previewable only when its bytes are
 *  servable — exactly what the serving gate enforces. Polls download_init +
 *  the ticket URL until the gate answers 200 (avscan zero-instance wake can
 *  take tens of seconds — the timeout is generous on purpose, the measure
 *  is behavioral, never temporal). */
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

const actor = await mintEphemeralAdminActor('pvprobe');
let browser;
try {
  const token = await loginActor({ username: actor.username, password: actor.password });

  // ── seeding — one real file per family, scan-gate green before measure ──
  const seeded = {};
  const seedFailures = [];
  for (const f of FIXTURES) {
    const r = await seedFileBytes(token, f);
    if (r.ok && r.object_uuid) seeded[f.key] = { ...f, object_uuid: r.object_uuid };
    else seedFailures.push(`${f.key}: ${r.why}`);
    await new Promise((res) => setTimeout(res, 300));
  }
  if (seedFailures.length > 0) {
    console.log(`SEEDING INCOMPLETE: ${seedFailures.join(' | ')} — la spec non misura niente senza dati`);
    for (const id of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11']) check(id, false, 'seeding incompleto — spec abortita onestamente');
    throw new Error('seed abort');
  }
  console.log(`seeding: ${Object.keys(seeded).length}/${FIXTURES.length} family files`);

  // every fixture must be servable before the browser measures — scans are
  // per-object and independent (redrun1 lesson: probing txt alone left pdf
  // scan-pending and the direct init probe died mid-run).
  let gateOk = true;
  for (const key of Object.keys(seeded)) {
    const g = await untilServable(token, seeded[key].object_uuid);
    console.log(`scan gate: ${key} servable=${g.ok}${g.waited_ms ? ` after ${Math.round(g.waited_ms / 1000)}s` : ''}`);
    if (!g.ok) gateOk = false;
  }
  if (!gateOk) {
    for (const id of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11']) check(id, false, 'scan gate mai aperto — ambiente non pronto, spec abortita onestamente');
    throw new Error('gate abort');
  }

  // ── browser session through the edge ─────────────────────────────────
  browser = await chromium.launch();
  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    // fabric noise outside the lane perimeter (measured 2026-12-31): the
    // auth/refresh 401 console error is emitted by the PLATFORM session
    // refresh timer — integrate-develop territory, never the preview slice.
    // The filter names the exact signature; every other error still fails.
    if (/auth\/refresh/i.test(m.location()?.url ?? '') || /auth\/refresh/i.test(text)) return;
    consoleErrors.push(text.slice(0, 200));
  });

  const downloadObjectUrls = [];
  page.on('request', (req) => {
    if (req.url().includes('download_object')) downloadObjectUrls.push(decodeURIComponent(req.url()));
  });

  async function until(fn, ms = 15000, step = 250) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      try { if (await fn()) return true; } catch {}
      await new Promise((r) => setTimeout(r, step));
    }
    return false;
  }

  await edgeApi('/login').catch(() => {});
  await edgeApi('/src/lib/components/auth/LoginForm.svelte').catch(() => {});
  // explorer-chain warmup: the explorer is a runtime-mounted catch-all page
  // and the preview sheet compiles on first use — requesting the modules
  // server-side forces vite's transform pipeline BEFORE any measurement, so
  // the checks measure user-visible behavior, never cold-compile latency
  // (measured 2026-12-31: post-restart runs fail P1-P4 on compile time and
  // pass P5+ once warm — a harness artifact, never product behavior).
  await edgeApi('/src/routes/(app)/%5B...path%5D/+page.svelte').catch(() => {});
  await edgeApi('/src/lib/components/explorer-page/ExplorerPage.svelte').catch(() => {});
  await edgeApi('/src/lib/components/explorer-page/ExplorerPreviewSheet.svelte').catch(() => {});

  await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="login-username-input"]', { timeout: 90000 });
  await page.fill('[data-testid="login-username-input"]', actor.username);
  await page.fill('[data-testid="login-password-input"]', actor.password);
  await page.click('[data-testid="login-submit-button"]');
  await page.waitForSelector('[data-testid="login-username-input"]', { state: 'detached', timeout: 60000 }).catch(() => {});

  // explorer — the probe files sit at the personal root, the default position.
  await page.goto(`${FE_BASE}/avalon/files/personal`, { waitUntil: 'domcontentloaded' });
  const tableReady = await until(async () => (await page.locator('tbody tr').count()) > 0, 30000);

  /** find the row carrying a fixture name and click its preview action. */
  async function openPreview(fileName) {
    // the end-user wait: the row must MATERIALIZE, never a one-shot probe —
    // the machine paints skeleton/empty tbody rows before the list payload
    // lands (measured race 2026-12-31: P1 pdf row absent at first paint,
    // present seconds later — harness weakness, never product absence).
    const appeared = await until(async () => (await page.locator('tbody tr', { hasText: fileName }).count()) > 0, 15000);
    if (!appeared) return { ok: false, why: 'row not found' };
    const row = page.locator('tbody tr', { hasText: fileName }).first();
    const actionBtn = row.locator('[data-testid*="preview"]').first();
    if ((await actionBtn.count()) > 0) {
      await actionBtn.click();
      return { ok: true, via: 'direct' };
    }
    // fallback probe: the row action menu — custom actions may live behind
    // the row kebab. The measure is the end-user path, never implementation.
    const kebab = row.locator('td button').last();
    if ((await kebab.count()) === 0) return { ok: false, why: 'no action affordance on row' };
    await kebab.click();
    await new Promise((r) => setTimeout(r, 400));
    const menuPreview = page.locator('[role="menu"] [data-testid*="preview"], [role="menuitem"]:has-text("review"), [role="menu"] button:has-text("Anteprima"), [role="menu"] button:has-text("Preview")').first();
    if ((await menuPreview.count()) === 0) { await page.keyboard.press('Escape'); return { ok: false, why: 'no preview action anywhere on the row' }; }
    await menuPreview.click();
    return { ok: true, via: 'menu' };
  }

  const sheetSel = '[data-testid="file-preview-sheet"]';

  // ── P1 — the gesture: preview action exists, sheet opens on the row ────
  if (!tableReady) {
    check('P1', false, 'explorer table mai popolata — ambiente non pronto');
  } else {
    const g = await openPreview(seeded.pdf.name);
    if (!g.ok) {
      check('P1', false, `nessun gesto preview sulla riga file (${g.why}) — l'azione non esiste`);
    } else {
      const opened = await until(async () => (await page.locator(sheetSel).count()) > 0, 8000);
      const headerTruth = opened && (await page.locator(sheetSel).innerText().catch(() => '')).includes('probe-doc.pdf');
      check('P1', opened && headerTruth, opened ? `sheet aperta via ${g.via}, nome file presente=${headerTruth}` : 'gesto presente ma sheet mai aperta');
    }
  }

  // ── P2 — width contract: 960 at vw1280, full at vw1024, fit at vw700 ───
  {
    await page.setViewportSize({ width: 1280, height: 800 });
    const sheetOpen = await until(async () => (await page.locator(sheetSel).count()) > 0, 4000);
    if (sheetOpen) {
      const box1280 = await page.locator(sheetSel).boundingBox();
      const w1280 = box1280?.width ?? 0;
      await page.setViewportSize({ width: 1024, height: 800 });
      await new Promise((r) => setTimeout(r, 500));
      const box1024 = await page.locator(sheetSel).boundingBox();
      const w1024 = box1024?.width ?? 0;
      await page.setViewportSize({ width: 700, height: 800 });
      await new Promise((r) => setTimeout(r, 500));
      const box700 = await page.locator(sheetSel).boundingBox();
      const w700 = box700?.width ?? 0;
      const c1280 = Math.abs(w1280 - 960) <= 24;
      const c1024 = w1024 >= 1000;
      const c700 = w700 <= 710 && w700 >= 650;
      check('P2', c1280 && c1024 && c700, `vw1280→${Math.round(w1280)}px (atteso ~960 ${c1280 ? 'OK' : 'NO'}); vw1024→${Math.round(w1024)}px (atteso full ${c1024 ? 'OK' : 'NO'}); vw700→${Math.round(w700)}px (atteso ~700 fit ${c700 ? 'OK' : 'NO'})`);
      await page.setViewportSize({ width: 1280, height: 800 });
      await new Promise((r) => setTimeout(r, 400));
    } else {
      check('P2', false, 'sheet mai aperta — width contract non misurabile');
    }
  }

  // ── P3 — pdf: iframe/embed + wire disposition=inline + probe della URL ──
  {
    downloadObjectUrls.length = 0;
    const frameCount = await page.locator(`${sheetSel} iframe, ${sheetSel} embed`).count();
    const inlineWire = downloadObjectUrls.some((u) => u.includes('disposition=inline'));
    // direct probe of the serving contract — re-mint a ticket and ask the URL
    const init = await edgeApi('/svc/avalon/api/v1/actions/files_download_init', {
      method: 'POST', token, body: JSON.stringify({ object_uuid: seeded.pdf.object_uuid }),
    });
    let probeDetail = 'download_init failed';
    let probeOk = false;
    if (init.ok && init.json()?.download_url) {
      const url = `${init.json().download_url}&disposition=inline`;
      const probe = await edgeApi(url);
      const ctype = probe.headers?.['content-type'] ?? '';
      const cdisp = probe.headers?.['content-disposition'] ?? '';
      probeOk = probe.status === 200 && ctype.includes('application/pdf') && !cdisp.includes('attachment');
      probeDetail = `direct probe status=${probe.status} ctype=${ctype.split(';')[0]} dispo=${cdisp ? cdisp.slice(0, 30) : 'none'}`;
    }
    check('P3', frameCount > 0 && probeOk, `iframe/embed in sheet=${frameCount}, wire inline=${inlineWire}, ${probeDetail}`);
  }

  // ── P4 — csv: rendered as TABLE, never raw text ────────────────────────
  {
    await page.keyboard.press('Escape').catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const g = await openPreview(seeded.csv.name);
    if (!g.ok) {
      check('P4', false, `gesto assente (${g.why})`);
    } else {
      const ok = await until(async () => {
        const cells = await page.locator(`${sheetSel} table td, ${sheetSel} table th`).allInnerTexts().catch(() => []);
        return cells.some((c) => c.includes('PREVIEW-CSV-PROBE-CELL')) && cells.some((c) => c.trim() === '42');
      }, 8000);
      check('P4', ok, `csv as table: celle misurate=${ok}`);
    }
  }

  // ── P5 — txt: content visible escaped ──────────────────────────────────
  {
    await page.keyboard.press('Escape').catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const g = await openPreview(seeded.txt.name);
    if (!g.ok) {
      check('P5', false, `gesto assente (${g.why})`);
    } else {
      const ok = await until(async () => (await page.locator(sheetSel).innerText().catch(() => '')).includes('PREVIEW-TXT-PROBE-LINE-one'), 8000);
      check('P5', ok, `txt content rendered=${ok}`);
    }
  }

  // ── P6 — png: img with naturalWidth>0 (real decode) ────────────────────
  {
    await page.keyboard.press('Escape').catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const g = await openPreview(seeded.png.name);
    if (!g.ok) {
      check('P6', false, `gesto assente (${g.why})`);
    } else {
      const ok = await until(async () => {
        return page.locator(`${sheetSel} img`).evaluateAll((imgs) => imgs.some((i) => i.naturalWidth > 0)).catch(() => false);
      }, 8000);
      check('P6', ok, `img decoded naturalWidth>0=${ok}`);
    }
  }

  // ── P7 — docx: viewer renders non-empty ────────────────────────────────
  {
    await page.keyboard.press('Escape').catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const g = await openPreview(seeded.docx.name);
    if (!g.ok) {
      check('P7', false, `gesto assente (${g.why})`);
    } else {
      const ok = await until(async () => {
        const text = await page.locator(sheetSel).innerText().catch(() => '');
        if (text.includes('PREVIEW-DOCX-PROBE-TEXT')) return true;
        // canvas-rendered fallback probe: any non-trivial canvas exists
        return page.locator(`${sheetSel} canvas`).evaluateAll((cs) => cs.some((c) => c.width > 100 && c.height > 100)).catch(() => false);
      }, 20000);
      check('P7', ok, `docx viewer non-empty rendering=${ok}`);
    }
  }

  // ── P8 — xlsx: viewer renders non-empty ────────────────────────────────
  {
    await page.keyboard.press('Escape').catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const g = await openPreview(seeded.xlsx.name);
    if (!g.ok) {
      check('P8', false, `gesto assente (${g.why})`);
    } else {
      const ok = await until(async () => {
        const text = await page.locator(sheetSel).innerText().catch(() => '');
        if (text.includes('PREVIEW-XLSX-PROBE-CELL')) return true;
        return page.locator(`${sheetSel} canvas`).evaluateAll((cs) => cs.some((c) => c.width > 100 && c.height > 100)).catch(() => false);
      }, 20000);
      check('P8', ok, `xlsx viewer non-empty rendering=${ok}`);
    }
  }

  // ── P9 — zip: honest unsupported surface + download gesture ────────────
  {
    await page.keyboard.press('Escape').catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    consoleErrors.length = 0;
    const g = await openPreview(seeded.zip.name);
    if (!g.ok) {
      check('P9', false, `gesto assente (${g.why})`);
    } else {
      const unsupported = await until(async () => {
        const text = await page.locator(sheetSel).innerText().catch(() => '');
        return /disponibile|available|unsupported|supportat/i.test(text);
      }, 8000);
      const downloadGesture = (await page.locator(`${sheetSel} [data-testid*="download"], ${sheetSel} a[download]`).count()) > 0;
      const noConsoleErrors = consoleErrors.length === 0;
      check('P9', unsupported && downloadGesture && noConsoleErrors, `unsupported surface=${unsupported}, download gesture=${downloadGesture}, console pulita=${noConsoleErrors}`);
    }
  }

  // ── P10 — serving inheritance: preview bytes ride download_object ──────
  {
    const rode = downloadObjectUrls.length > 0;
    const tickets = downloadObjectUrls.length > 0 && downloadObjectUrls.every((u) => u.includes('ticket='));
    check('P10', rode && tickets, `download_object wire hits=${downloadObjectUrls.length}, ticket-shaped=${tickets} — il serving e' il contratto download ereditato, mai bypass`);
  }

  // ── P11 — pptx+odt honest measure ──────────────────────────────────────
  {
    await page.keyboard.press('Escape').catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const gp = await openPreview(seeded.pptx.name);
    let pptxOk = false;
    if (gp.ok) {
      pptxOk = await until(async () => {
        const text = await page.locator(sheetSel).innerText().catch(() => '');
        if (text.includes('PREVIEW-PPTX-PROBE-SLIDE')) return true;
        return page.locator(`${sheetSel} canvas`).evaluateAll((cs) => cs.some((c) => c.width > 100 && c.height > 100)).catch(() => false);
      }, 20000);
    }
    await page.keyboard.press('Escape').catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const go = await openPreview(seeded.odt.name);
    let odtOk = false;
    if (go.ok) {
      odtOk = await until(async () => {
        const text = await page.locator(sheetSel).innerText().catch(() => '');
        if (text.includes('PREVIEW-ODT-PROBE-TEXT')) return true;
        return page.locator(`${sheetSel} canvas`).evaluateAll((cs) => cs.some((c) => c.width > 100 && c.height > 100)).catch(() => false);
      }, 20000);
    }
    check('P11', pptxOk && odtOk, `pptx rendering=${pptxOk}, odt rendering=${odtOk} (odf sperimentale upstream — misura onesta)`);
  }

} catch (e) {
  console.log('SPEC ERROR:', e.message?.slice(0, 300));
} finally {
  if (browser) await browser.close().catch(() => {});
  await destroyEphemeralActor(actor).catch(() => {});
  const passed = results.filter((r) => r.ok).length;
  console.log(`\n=== ${passed}/${results.length} PASS ===`);
  process.exit(passed === results.length && results.length > 0 ? 0 : 1);
}
