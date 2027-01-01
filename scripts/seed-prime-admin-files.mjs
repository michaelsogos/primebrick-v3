// seed-prime-admin-files — porta i file personali di Prime Admin a 30 per il
// test della paginazione. Cammino REALE utente: files_upload_init -> PUT parti
// -> files_upload_complete attraverso l'edge, autenticato come admin (seed dev).
// Idempotente per costruzione: salta i nomi gia' presenti nella lista.
//
// FORMAT-VALIDATION WAVE (TIC 2027-01-01): i byte sono REALI e strutturalmente
// validi per il formato dichiarato — la segnaposto-testo degli inizi morirebbe
// convicted all'upload dopo la wave (MIME TYPE MISMATCH: testo valido che
// dichiara di essere pdf). Un file volutamente invalido chiude la lista: la
// conviction visibile e' parte della demo, non un incidente.
import { pdfFixture, pngFixture, docxFixture, xlsxFixture, pptxFixture, textGarbageFixture } from './file-fixtures.mjs';
import { execFileSync } from 'node:child_process';
const BE = process.env.BE_BASE_URL ?? 'http://drivex.localhost:7000';
// the hostname door carries the vhost naturally — undici fetch forbids
// Host overriding, so the edge must be reached by name, never by bare IP.
const BE_HOST = process.env.BE_HOST_HEADER ?? null;
const ADMIN_USERNAME = process.env.SEED_ADMIN_USERNAME ?? 'admin';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? 'admin';

// lane-coherent seeding — same mechanics as the spec harness: the edge door
// keyed by Host header, the avalon traffic pinned to the lane instance.
// Without the pin the seed uploads round-robin across fleet/lane replicas
// and the conviction outcome becomes a lottery.
function resolveLanePin(serviceCode, lane) {
  try {
    const sql = `SELECT instance_id FROM public.service_registry WHERE code='${serviceCode}' AND status='online' AND base_url LIKE '%${lane}%' ORDER BY updated_at DESC LIMIT 1`;
    const out = execFileSync('docker', ['exec', 'postgres', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql], { timeout: 8000 }).toString().trim();
    return out || null;
  } catch { return null; }
}
const AVALON_PIN = process.env.PB_AVALON_PIN ?? resolveLanePin('avalon', 'drivex');
if (!AVALON_PIN) throw new Error('no online lane avalon instance resolvable — is avalon-drivex up?');
console.log(`lane-pin avalon → ${AVALON_PIN}`);
function laneHeaders(path, extra = {}) {
  const headers = { ...extra };
  if (BE_HOST) headers['Host'] = BE_HOST;
  if (path.includes('/svc/avalon/')) headers['x-pb-instance-pin'] = AVALON_PIN;
  return headers;
}

// login reale (Casdoor password grant via be) — stesso cammino del browser.
const loginRes = await fetch(`${BE}/api/v1/auth/login`, {
  method: 'POST',
  headers: laneHeaders('/api/v1/auth/login', { 'content-type': 'application/json' }),
  body: JSON.stringify({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD }),
  signal: AbortSignal.timeout(10000),
});
if (!loginRes.ok) throw new Error(`login admin -> ${loginRes.status}`);
const cookies = typeof loginRes.headers.getSetCookie === 'function' ? loginRes.headers.getSetCookie() : [];
const accessValues = cookies
  .filter((c) => c.startsWith('access_token=') || c.startsWith('pb_at='))
  .map((c) => c.slice(c.indexOf('=') + 1).split(';')[0])
  .filter((v) => v.length > 0);
const token = accessValues[accessValues.length - 1];
if (!token) throw new Error('login riuscito ma nessun access_token cookie');

const TARGET_TOTAL = 30;

// nome, mime, size target bytes — spread alfabetico per paginazione leggibile
const FIXTURES = [
  ['analisi-mercato-2026.pdf', 'application/pdf', 412_000],
  ['budget-previsionale-2027.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 96_000],
  ['contratto-cliente-beta.pdf', 'application/pdf', 244_000],
  ['contratto-cliente-gamma.pdf', 'application/pdf', 251_000],
  ['dichiarazione-conformita.pdf', 'application/pdf', 88_000],
  ['flyer-evento-milano.png', 'image/png', 1_240_000],
  ['guida-onboarding.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 156_000],
  ['inventario-magazzino.csv', 'text/csv', 64_000],
  ['lista-fornitori.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 48_000],
  ['manuale-installazione.pdf', 'application/pdf', 1_820_000],
  ['nota-spese-novembre.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 34_000],
  ['offerta-cliente-delta.pdf', 'application/pdf', 178_000],
  ['ordine-acquisto-0042.pdf', 'application/pdf', 92_000],
  ['piano-marketing-q1.pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 2_150_000],
  ['policy-sicurezza-interna.pdf', 'application/pdf', 320_000],
  ['preventivo-ristrutturazione.pdf', 'application/pdf', 144_000],
  ['procedura-resi.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 68_000],
  ['report-vendite-q3.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 210_000],
  ['report-vendite-q4.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 224_000],
  ['scheda-tecnica-prodotto.pdf', 'application/pdf', 480_000],
  ['screenshot-dashboard.png', 'image/png', 380_000],
  ['verbale-riunione-1218.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 42_000],
  ['visita-tecnica-report.pdf', 'application/pdf', 264_000],
  ['whitepaper-architettura.pdf', 'application/pdf', 1_560_000],
];

// byte reali per formato — la dimensione target della tabella originale era
// cosmetica (paginazione): la verita' strutturale vince sempre sulla taglia.
function content(name, mime) {
  if (mime === 'application/pdf') return pdfFixture();
  if (mime === 'image/png') return pngFixture();
  if (mime.includes('wordprocessingml')) return docxFixture();
  if (mime.includes('spreadsheetml')) return xlsxFixture();
  if (mime.includes('presentationml')) return pptxFixture();
  if (mime === 'text/csv') {
    const rows = ['nome;valore;data'];
    for (let i = 1; i <= 40; i++) rows.push(`voce-${i};${(i * 37) % 1000};2027-01-${String((i % 28) + 1).padStart(2, '0')}`);
    return Buffer.from(rows.join('\n'), 'utf8');
  }
  return Buffer.from(`Documento di test ${name}\n`, 'utf8');
}

async function call(path, body) {
  const res = await fetch(`${BE}${path}`, {
    method: 'POST',
    headers: laneHeaders(path, { 'content-type': 'application/json', authorization: `Bearer ${token}` }),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${path} -> ${res.status}: ${text.slice(0, 200)}`);
  return JSON.parse(text);
}

const list = await call('/svc/avalon/api/v1/actions/files_list', { prefix: '', page: 1, page_size: 500 });
const existing = new Set((list.rows ?? []).map((r) => r.name));
console.log(`stato attuale: ${list.total} file totali, ${existing.size} righe alla radice`);

const todo = FIXTURES.filter(([name]) => !existing.has(name));
const missing = Math.max(0, TARGET_TOTAL - list.total);
console.log(`da caricare: ${Math.min(todo.length, missing)} (${todo.length} fixture disponibili, ${missing} mancanti al target)`);

let done = 0;
for (const [name, mime] of todo.slice(0, missing)) {
  const bytes = content(name, mime);
  const init = await call('/svc/avalon/api/v1/actions/files_upload_init', { prefix: '', name, mime, size_bytes: bytes.length });
  // file piccoli: UNA parte (che e' anche l'ultima — il minimo 5MiB non si applica)
  const put = await fetch(new URL(`${BE}${init.part_upload_url}&part=1`), {
    method: 'PUT',
    headers: laneHeaders(init.part_upload_url, { authorization: `Bearer ${token}`, 'content-type': mime }),
    body: bytes,
    signal: AbortSignal.timeout(30000),
  });
  if (!put.ok) throw new Error(`PUT part ${name} -> ${put.status}: ${(await put.text()).slice(0, 200)}`);
  const { etag } = JSON.parse(await put.text());
  if (!etag) throw new Error(`PUT part ${name}: nessun etag in risposta`);
  await call('/svc/avalon/api/v1/actions/files_upload_complete', { upload_id: init.upload_id, parts: [{ part_number: 1, etag }] });
  done += 1;
  console.log(`ok ${done}: ${name} (${bytes.length} bytes)`);
}

// il finto-pdf voluto — la conviction visibile e' parte della demo: bytes di
// testo perfettamente validi caricati con mime application/pdf. Dopo la wave il
// file NASCE convicted (scan_state invalid, caso quarantena aperto) e la riga
// explorer mostra il motivo con azioni disabilitate — mai un errore di upload.
const INVALID_NAME = 'scansione-ricevuta-firmata.pdf';
if (!existing.has(INVALID_NAME)) {
  const garbage = textGarbageFixture(INVALID_NAME);
  const init = await call('/svc/avalon/api/v1/actions/files_upload_init', { prefix: '', name: INVALID_NAME, mime: 'application/pdf', size_bytes: garbage.length });
  const put = await fetch(new URL(`${BE}${init.part_upload_url}&part=1`), {
    method: 'PUT',
    headers: laneHeaders(init.part_upload_url, { authorization: `Bearer ${token}`, 'content-type': 'application/pdf' }),
    body: garbage,
    signal: AbortSignal.timeout(30000),
  });
  if (!put.ok) throw new Error(`PUT part ${INVALID_NAME} -> ${put.status}`);
  const { etag } = JSON.parse(await put.text());
  const completed = await call('/svc/avalon/api/v1/actions/files_upload_complete', { upload_id: init.upload_id, parts: [{ part_number: 1, etag }] });
  console.log(`conviction-demo: ${INVALID_NAME} → scan_state=${completed.scan_state} (atteso: invalid)`);
}

const after = await call('/svc/avalon/api/v1/actions/files_list', { prefix: '', page: 1, page_size: 500 });
console.log(`RISULTATO: ${after.total} file totali (target ${TARGET_TOTAL})`);
