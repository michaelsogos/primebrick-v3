#!/usr/bin/env node
/**
 * spec-hosting.spec.mjs — il contratto end-user del prime-hosting-edge
 * (design v2, direttiva utente verbatim 2026-12-31 notte:
 *
 *   "la FE UAT deve essere una, decidi tu la porta, per me dovrebbe essere
 *    dinamica o dns based! il suo container deve essere \"webapp\" o \"fe\"
 *    e deve stare sotto prime-hosting! le FE DEV hanno un errore, devono
 *    avere un prefix \"fe\" o \"webapp\" e lo SLUG! come i cazzo di BRICK!
 *    e questi hanno poi il loro DNS hostname! la porta non dovrebbe contare
 *    ma nel caso è dinamica!!!"
 *
 * Naming ratificato (specchio dei brick — MACHINERY §3 `<brick>-<slug>`):
 *   DEV  — container `webapp-<slug>` nel gruppo compose `prime-hosting-dev`,
 *          UNO solo sulla macchina (la nascita uccide i fratelli: il mutex
 *          e' enforcement di machinery, i nomi sono per-lane per attribuzione
 *          onesta in Docker Desktop — come i brick di lane).
 *   UAT  — container `webapp` nel gruppo compose `prime-hosting`, UNO solo,
 *          production-build della fotocopia develop (machine checkout),
 *          la forma che simula la produzione.
 *   DNS  — `<lane>.localhost` per le lane, `uat.localhost` per il mondo UAT;
 *          la porta non conta mai perche' nulla e' pubblicato: parla solo
 *          l'edge, per nome (Host-based routing, dinamico per costruzione).
 *
 * Le assertions misurano cio' che l'utente e il browser toccano:
 *
 *   H1 — UN solo container FE dev sulla macchina: esiste `webapp-<slug>`
 *         nel gruppo prime-hosting-dev, zero fratelli webapp-*, zero fossili
 *         `prime-hosting-dev` / `fe-<slug>`.
 *   H2 — la shell della lane risponde attraverso l'edge:
 *         GET http://<lane>.localhost:7000/ → 200 HTML.
 *   H3 — /api/v1/openapi.json via edge → 200 (gateway della lane vivo).
 *   H4 — /svc/<brick> anonimo → 401 voce RFC7807 del gateway, mai plain-text.
 *   H5 — mutex per costruzione: esattamente UN webapp-* dev esiste.
 *   H6 — nessuna porta host pubblicata sui container hosting (dev e uat).
 *   H7 — <lane>.localhost RISOLVE sulla macchina (getaddrinfo — la verita'
 *         del browser, mai il trasporto con trucco).
 *   H8 — `dev-stack hosting hosts` esiste ed e' idempotente-verde (rc 0).
 *   H9 — il mondo UAT esiste: container `webapp` running nel gruppo
 *         prime-hosting, UNO solo, mai fratelli.
 *   H10 — la shell UAT e' la PRODUZIONE: GET http://uat.localhost:7000/
 *         → 200, il body NON porta il bootstrap dev vite (/@vite/client,
 *         /@fs/) e referenzia asset hashati /assets/ — i byte che andranno
 *         in produzione, mai la forma dev.
 *   H11 — l'API del mondo UAT attraversa l'edge verso il gateway di flotta:
 *         GET http://uat.localhost:7000/api/v1/openapi.json → 200.
 *   H12 — uat.localhost RISOLVE sulla macchina.
 *
 * Ombra nota accettata e documentata (design v2): il catch-all dev
 * HostRegexp matcha anche uat.localhost — quando il container webapp UAT
 * esiste la sua regola esplicita (priorita' 50) vince sempre; quando non
 * esiste ancora, uat.localhost servirebbe la shell dev della lane attiva
 * (frankenstein dev-shell + api flotta). H10 e' la rete che smaschera
 * l'ombra: i byte dev non superano MAI la prova produzione.
 *
 * Precondizione onesta: la lane passata come argomento (default compliance)
 * ha la costellazione viva; per H9-H11 la flotta UAT deve esistere — la
 * spec NON costruisce ne' lane ne' flotta, misura l'hosting.
 *
 * Uso: node scripts/spec-hosting.spec.mjs [slug]
 */

import { execFileSync } from 'node:child_process';
import http from 'node:http';
import { lookup } from 'node:dns/promises';

const slug = process.argv[2] ?? 'compliance';
let failures = 0;
const results = [];

function check(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
  if (!ok) failures++;
}

function docker(args) {
  try {
    return execFileSync('docker', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 15000, windowsHide: true }).trim();
  } catch { return null; }
}

// edgeGet — dials the edge by IP and speaks the Host header explicitly.
// The RESOLUTION of the name is asserted separately (H7/H12): this transport
// isolates the router truth from the resolver truth, so a failure reads
// exactly which layer is broken.
function edgeGet(path, host) {
  return new Promise((resolveP) => {
    const req = http.request(
      {
        host: '127.0.0.1',
        port: 7000,
        path,
        method: 'GET',
        headers: { Host: `${host}:7000` },
        timeout: 10000,
      },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; });
        res.on('end', () => resolveP({ status: res.statusCode, body, headers: res.headers }));
      },
    );
    req.on('error', (e) => resolveP({ status: 0, body: String(e), headers: {} }));
    req.on('timeout', () => { req.destroy(); resolveP({ status: 0, body: 'timeout', headers: {} }); });
    req.end();
  });
}

function containersNamed(prefix) {
  const out = docker(['ps', '-a', '--format', '{{.Names}}']);
  if (!out) return [];
  return out.split('\n').map((s) => s.trim()).filter((n) => n === prefix || n.startsWith(`${prefix}-`) || n.startsWith(prefix));
}

function groupOf(name) {
  return docker(['inspect', '-f', '{{index .Config.Labels "com.docker.compose.project"}}', name]) ?? '';
}

function isRunning(name) {
  return (docker(['inspect', '-f', '{{.State.Status}}', name]) ?? '') === 'running';
}

// ── H1: il dev container e' webapp-<slug>, zero fossili ──
const devName = `webapp-${slug}`;
const devExists = isRunning(devName);
const fossils = ['prime-hosting-dev', `fe-${slug}`].filter((n) => docker(['inspect', '-f', '{{.Name}}', n]) !== null);
check('H1', devExists && fossils.length === 0,
  devExists
    ? fossils.length === 0
      ? `${devName} running, zero fossili`
      : `fossili presenti: ${fossils.join(', ')} — rimuoverli (docker rm -f ${fossils.join(' ')})`
    : `${devName} assente — dev-stack hosting dev ${slug}`);

// ── H5 (anticipata: la conta fratelli serve a leggere H1) ──
const devSiblings = containersNamed('webapp').filter((n) => n !== 'webapp' && groupOf(n) === 'prime-hosting-dev');
check('H5', devSiblings.length === 1 && devSiblings[0] === devName,
  `webapp-* dev nel gruppo prime-hosting-dev: [${devSiblings.join(', ') || 'nessuno'}] (atteso solo ${devName})`);

// ── H2: shell della lane via edge ──
const shell = await edgeGet('/', `${slug}.localhost`);
check('H2', shell.status === 200 && shell.body.includes('<'), `GET / → ${shell.status} (${shell.body.length}b)`);

// ── H3: openapi del gateway di lane via edge ──
const api = await edgeGet('/api/v1/openapi.json', `${slug}.localhost`);
check('H3', api.status === 200, `GET /api/v1/openapi.json → ${api.status} (${api.body.length}b)`);

// ── H4: voce gateway RFC7807 su /svc anonimo ──
const svc = await edgeGet('/svc/crm/api/v1/openapi.json', `${slug}.localhost`);
const svcVoice = svc.headers['content-type']?.includes('problem') || svc.body.includes('"type"') || svc.body.includes('urn:primebrick');
check('H4', svc.status === 401 && svcVoice, `GET /svc/crm/... → ${svc.status} voce=${svcVoice ? 'gateway RFC7807' : 'sconosciuta'}`);

// ── H6: zero porte pubblicate sui container hosting ──
const hostingContainers = [...devSiblings, ...(containersNamed('webapp').filter((n) => n === 'webapp'))];
let pubClean = true;
const pubDetail = [];
for (const c of hostingContainers) {
  const pb = docker(['inspect', '-f', '{{json .HostConfig.PortBindings}}', c]);
  if (pb && pb !== '{}' && pb !== 'null') { pubClean = false; pubDetail.push(`${c}:${pb.slice(0, 60)}`); }
}
check('H6', pubClean, pubClean ? 'nessuna porta host pubblicata — la sola porta e\' l\'edge' : `pubblicate: ${pubDetail.join(' ')}`);

// ── H7: il nome della lane RISOLVE sulla macchina ──
let laneResolves = false;
let laneResolveDetail = '';
try {
  const addr = await lookup(`${slug}.localhost`);
  laneResolves = addr.address === '127.0.0.1' || addr.address === '::1';
  laneResolveDetail = `${slug}.localhost → ${addr.address}`;
} catch (e) {
  laneResolveDetail = `getaddrinfo fallita: ${e.code ?? e}`;
}
check('H7', laneResolves, laneResolveDetail + (laneResolves ? '' : ' — cura: dev-stack hosting hosts'));

// ── H8: il comando hosts del machinery esiste ed e' idempotente-verde ──
// READONLY: la spec verifica e basta — l'elevazione e' atto umano singolo,
// mai innescata da una run automatizzata (misura 2027-01-01: elevazioni
// concorrenti spec+manuale hanno corrotto il file hosts della macchina).
let hostsRc = -1;
let hostsOut = '';
try {
  hostsOut = execFileSync('node', ['scripts/dev-stack.mjs', 'hosting', 'hosts'], {
    encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 30000, windowsHide: true,
    env: { ...process.env, HOSTING_HOSTS_READONLY: '1' },
  });
  hostsRc = 0;
} catch (e) {
  hostsRc = e.status ?? -1;
  hostsOut = String(e.stdout ?? '') + String(e.stderr ?? '');
}
check('H8', hostsRc === 0, `dev-stack hosting hosts → rc=${hostsRc} ${(hostsOut.trim().split('\n')[0] ?? '').slice(0, 100)}`);

// ── H9: il mondo UAT esiste — webapp running nel gruppo prime-hosting ──
const uatContainers = containersNamed('webapp').filter((n) => n === 'webapp' || groupOf(n) === 'prime-hosting');
const uatExact = uatContainers.filter((n) => n === 'webapp');
check('H9', uatExact.length === 1 && isRunning('webapp') && groupOf('webapp') === 'prime-hosting',
  uatExact.length === 0
    ? 'container webapp assente — dev-stack hosting uat'
    : `webapp gruppo=${groupOf('webapp')} stato=${docker(['inspect', '-f', '{{.State.Status}}', 'webapp'])}`);

// ── H10: la shell UAT e' la produzione — byte build, mai bootstrap dev ──
const uatShell = await edgeGet('/', 'uat.localhost');
const devBootstrap = uatShell.body.includes('/@vite/client') || uatShell.body.includes('/@fs/');
const hashedAssets = uatShell.body.includes('/assets/');
check('H10', uatShell.status === 200 && !devBootstrap && hashedAssets,
  `GET uat.localhost/ → ${uatShell.status} (${uatShell.body.length}b) dev-bootstrap=${devBootstrap ? 'PRESENTE — e\' la shell dev, non la produzione!' : 'assente'} asset-hashati=${hashedAssets}`);

// ── H11: l'API del mondo UAT via edge → gateway di flotta ──
const uatApi = await edgeGet('/api/v1/openapi.json', 'uat.localhost');
check('H11', uatApi.status === 200, `GET uat.localhost/api/v1/openapi.json → ${uatApi.status} (${uatApi.body.length}b)`);

// ── H12: uat.localhost RISOLVE sulla macchina ──
let uatResolves = false;
let uatResolveDetail = '';
try {
  const addr = await lookup('uat.localhost');
  uatResolves = addr.address === '127.0.0.1' || addr.address === '::1';
  uatResolveDetail = `uat.localhost → ${addr.address}`;
} catch (e) {
  uatResolveDetail = `getaddrinfo fallita: ${e.code ?? e}`;
}
check('H12', uatResolves, uatResolveDetail + (uatResolves ? '' : ' — cura: dev-stack hosting hosts'));

console.log(`\nspec-hosting: ${results.length - failures}/${results.length} ${failures === 0 ? 'PASS' : 'FAIL'} — lane '${slug}'`);
process.exit(failures === 0 ? 0 : 1);
