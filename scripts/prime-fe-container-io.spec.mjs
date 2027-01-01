// prime-fe-container-io.spec.mjs — verita' END-USER del frontend containerizzato
// di lane attraverso l'edge. Mai il meccanismo: tempi di servizio pagine,
// propagazione HMR, responsivita' steady-state, catena API — cio' che l'utente
// vive lavorando. Lancio: node scripts/prime-fe-container-io.spec.mjs
// Richiede: edge su 127.0.0.1:7000, fe-drivex container con vite pronto.
import http from 'node:http';
import { spawnSync } from 'node:child_process';

const EDGE = { host: '127.0.0.1', port: 7000 };
const LANE_HOST = 'drivex.localhost';
// NATIVE SHAPE (2026-12-30): the lane tree lives in the lane-src volume inside
// the container — the probe write goes where the agent's real edits go.
const FE_CONTAINER = 'fe-drivex';
const PROBE_FILE_IN_CONTAINER = '/lane/primebrick-fe-v3/src/io-spec-probe.ts';
function writeProbeInContainer(content) {
  const r = spawnSync('docker', ['exec', '-i', FE_CONTAINER, 'sh', '-c', `cat > ${PROBE_FILE_IN_CONTAINER}`], { input: content, timeout: 15000 });
  if (r.status !== 0) throw new Error(`probe write fallita: ${r.stderr?.toString().slice(0, 120)}`);
}
function removeProbeInContainer() {
  try { spawnSync('docker', ['exec', FE_CONTAINER, 'rm', '-f', PROBE_FILE_IN_CONTAINER], { timeout: 10000 }); } catch { /* best-effort */ }
}

const results = [];
const rec = (id, ok, detail) => { results.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`); };

// node fetch sopprime l'header Host proibito (misurato EDGE-TRAEFIK) — http raw.
function rawGet(pathname, hostHeader, timeoutMs) {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const req = http.request({
      host: EDGE.host, port: EDGE.port, path: pathname, method: 'GET',
      headers: { Host: hostHeader, Accept: 'text/html,application/xhtml+xml,*/*' },
      timeout: timeoutMs,
    }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { body += c; });
      res.on('end', () => resolve({ status: res.statusCode, body, ms: Date.now() - t0 }));
    });
    req.on('timeout', () => { req.destroy(new Error(`timeout ${timeoutMs}ms`)); });
    req.on('error', reject);
    req.end();
  });
}

async function main() {
  console.log('── prime-fe-container-io spec — verita end-user del frontend di lane');

  // S5 prima: la catena API deve essere verde a prescindere (regressione)
  try {
    const api = await rawGet('/api/v1/auth/config', LANE_HOST, 20000);
    rec('S5-api-chain', api.status === 200 && api.body.includes('enable_webauthn'), `status=${api.status} in ${api.ms}ms`);
  } catch (e) { rec('S5-api-chain', false, `errore: ${e.message}`); }

  // S1 — prima pagina fredda: /login entro 60s (budget host-era parity 20-50s)
  try {
    const page = await rawGet('/login', LANE_HOST, 61000);
    const hasForm = page.body.includes('</html>') && page.body.length > 2000;
    rec('S1-first-page-cold', page.status === 200 && hasForm && page.ms < 60000, `status=${page.status} in ${page.ms}ms (budget 60000) body=${page.body.length}b`);
  } catch (e) { rec('S1-first-page-cold', false, `errore: ${e.message}`); }

  // S2 — seconda navigazione (grafo caldo): stessa pagina ricaricata entro 10s
  try {
    const page2 = await rawGet('/login', LANE_HOST, 11000);
    rec('S2-second-load-warm', page2.status === 200 && page2.ms < 10000, `status=${page2.status} in ${page2.ms}ms (budget 10000)`);
  } catch (e) { rec('S2-second-load-warm', false, `errore: ${e.message}`); }

  // S4 — steady-state: il vite risponde subito MENTRE il watcher lavora
  try {
    const client = await rawGet('/@vite/client', LANE_HOST, 3000);
    rec('S4-no-starvation', client.status === 200 && client.ms < 500, `status=${client.status} in ${client.ms}ms (budget 500)`);
  } catch (e) { rec('S4-no-starvation', false, `errore: ${e.message}`); }

  // S3 — HMR: scrittura sorgente -> il modulo ri-servito porta la modifica entro 6s
  let probeWritten = false;
  try {
    const marker = `// io-spec-probe ${Date.now()}`;
    writeProbeInContainer(`export const ioSpecProbe = 1;\n${marker}\n`);
    probeWritten = true;
    const t0 = Date.now();
    const budget = 6000;
    let seen = false; let lastMs = -1;
    while (Date.now() - t0 < budget + 4000) {
      try {
        // richiesta diretta del modulo trasformato — vite invalida e ri-trasforma
        const mod = await rawGet(`/src/io-spec-probe.ts?t=${Date.now()}`, LANE_HOST, 3000);
        lastMs = Date.now() - t0;
        if (mod.status === 200 && mod.body.includes('ioSpecProbe')) { seen = true; break; }
      } catch { /* retry dentro budget */ }
      await new Promise((r) => setTimeout(r, 400));
    }
    rec('S3-hmr-detection', seen && lastMs <= budget, `modifica visibile dopo ${lastMs}ms (budget ${budget})`);
  } catch (e) { rec('S3-hmr-detection', false, `errore: ${e.message}`); }
  finally { if (probeWritten) removeProbeInContainer(); }

  const fails = results.filter((r) => !r.ok);
  console.log(`\n══ risultato: ${results.length - fails.length}/${results.length} PASS — ${fails.length} FAIL`);
  process.exit(fails.length ? 1 : 0);
}

main().catch((e) => { console.error('spec abortita:', e.message); process.exit(2); });
