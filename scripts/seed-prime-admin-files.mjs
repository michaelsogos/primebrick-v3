// seed-prime-admin-files — porta i file personali di Prime Admin a 30 per il
// test della paginazione. Cammino REALE utente: files_upload_init -> PUT parti
// -> files_upload_complete attraverso l'edge, autenticato come admin (seed dev).
// Idempotente per costruzione: salta i nomi gia' presenti nella lista.
const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN_USERNAME = process.env.SEED_ADMIN_USERNAME ?? 'admin';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? 'admin';

// login reale (Casdoor password grant via be) — stesso cammino del browser.
const loginRes = await fetch(`${BE}/api/v1/auth/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD }),
  signal: AbortSignal.timeout(10000),
});
if (!loginRes.ok) throw new Error(`login admin -> ${loginRes.status}`);
const cookies = typeof loginRes.headers.getSetCookie === 'function' ? loginRes.headers.getSetCookie() : [];
const accessValues = cookies
  .filter((c) => c.startsWith('access_token='))
  .map((c) => c.slice('access_token='.length).split(';')[0])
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

function content(name, size) {
  const line = `Documento di test ${name} — contenuto sintetico per verifica paginazione explorer. `;
  const buf = Buffer.alloc(size);
  let off = 0;
  const lb = Buffer.from(line);
  while (off < size) off += lb.copy(buf, off, 0, Math.min(lb.length, size - off));
  return buf;
}

async function call(path, body) {
  const res = await fetch(`${BE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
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
for (const [name, mime, size] of todo.slice(0, missing)) {
  const bytes = content(name, size);
  const init = await call('/svc/avalon/api/v1/actions/files_upload_init', { prefix: '', name, mime, size_bytes: size });
  // file piccoli: UNA parte (che e' anche l'ultima — il minimo 5MiB non si applica)
  const put = await fetch(new URL(`${BE}${init.part_upload_url}&part=1`), {
    method: 'PUT',
    headers: { authorization: `Bearer ${token}`, 'content-type': mime },
    body: bytes,
    signal: AbortSignal.timeout(30000),
  });
  if (!put.ok) throw new Error(`PUT part ${name} -> ${put.status}: ${(await put.text()).slice(0, 200)}`);
  const { etag } = JSON.parse(await put.text());
  if (!etag) throw new Error(`PUT part ${name}: nessun etag in risposta`);
  await call('/svc/avalon/api/v1/actions/files_upload_complete', { upload_id: init.upload_id, parts: [{ part_number: 1, etag }] });
  done += 1;
  console.log(`ok ${done}: ${name} (${size} bytes)`);
}

const after = await call('/svc/avalon/api/v1/actions/files_list', { prefix: '', page: 1, page_size: 500 });
console.log(`RISULTATO: ${after.total} file totali (target ${TARGET_TOTAL})`);
