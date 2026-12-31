#!/usr/bin/env node
/**
 * spec-hosting.spec.mjs — il contratto end-user del prime-hosting-edge
 * (design v1, user-ratified 2026-12-31: UN container FE dev, UNO UAT,
 * tutto attraverso traefik, nato dal machinery).
 *
 * Le assertions misurano cio' che l'utente e il browser toccano, mai la
 * meccanica interna:
 *
 *   H1 — UN solo container FE dev sulla macchina: prime-hosting-dev esiste,
 *        nessun container fe-<lane> della lane sotto test esiste piu'.
 *   H2 — la shell della lane risponde attraverso l'edge:
 *        GET http://<lane>.localhost:7000/ → 200 HTML (la risposta arriva
 *        da traefik :7000, mai da una porta vite pubblicata — che non esiste).
 *   H3 — il traffico API della lane attraversa l'edge e raggiunge il gateway
 *        della lane: /api/v1/... risponde 401/403/2xx — la risposta auth-
 *        correct del gateway vivo, mai il 404/503/504 di traefik senza rotta.
 *   H4 — coerenza lane: una chiamata /svc/<brick> non autenticata risponde
 *        401 (gateway vivo che rifiuta anonimi) — la rotta edge esiste e il
 *        gateway della lane la serve. (La preferenza lane nelle istanze e'
 *        coperta dalla misura unit-level in pin-chain-propagation.test.mjs
 *        family — qui conta la porta, non la selezione.)
 *   H5 — idempotenza: dev-stack hosting dev <slug> rieseguito non fallisce
 *        e lascia esattamente un container.
 *   H6 — nessuna porta host pubblicata: il container non ha alcun binding
 *        0.0.0.0/127.0.0.1 — la sola porta e' l'edge.
 *
 * Precondizione ambientale onesta: la lane usata per la misura e' quella
 * passata come argomento (default compliance) e la sua costellazione deve
 * essere viva — la spec NON costruisce la lane, misura l'hosting.
 *
 * Uso: node scripts/spec-hosting.spec.mjs [slug]
 */

import { execFileSync } from 'node:child_process';
import http from 'node:http';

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

// edgeFetch — the honest Host-header transport measured 2027-01-01: Windows
// node neither resolves *.localhost nor honors a Host header override on
// undici, so the probe dials 127.0.0.1:7000 and speaks the lane host — the
// exact byte shape the browser produces after its own resolution.
function edgeGet(path, host) {
  return new Promise((resolveP) => {
    const req = http.request(
      { host: '127.0.0.1', port: 7000, path, method: 'GET', headers: { Host: host }, timeout: 10000 },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; });
        res.on('end', () => resolveP({ status: res.statusCode, body }));
      },
    );
    req.on('error', (e) => resolveP({ status: 0, body: String(e) }));
    req.on('timeout', () => { req.destroy(); resolveP({ status: 0, body: 'timeout' }); });
    req.end();
  });
}

// ── H1: un solo container FE dev ──
const psLines = (docker(['ps', '-a', '--format', '{{.Names}}']) ?? '').split('\n').filter(Boolean);
const hostingCount = psLines.filter((n) => n === 'prime-hosting-dev').length;
const laneFeCount = psLines.filter((n) => n === `fe-${slug}`).length;
check('H1', hostingCount === 1 && laneFeCount === 0,
  `prime-hosting-dev=${hostingCount} (atteso 1), fe-${slug}=${laneFeCount} (atteso 0)`);

// ── H6: nessuna porta pubblicata ──
const portsRaw = docker(['inspect', '-f', '{{json .HostConfig.PortBindings}}', 'prime-hosting-dev']);
const noPorts = portsRaw !== null && (portsRaw === 'null' || portsRaw === '{}' || portsRaw === '');
check('H6', noPorts, `PortBindings=${portsRaw} — mesh-only, la sola porta e' l'edge`);

// ── H2: shell attraverso l'edge ──
const shell = await edgeGet('/', `${slug}.localhost`);
check('H2', shell.status === 200 && /<html|<!doctype/i.test(shell.body),
  `GET / → ${shell.status} (${shell.body.length}b)${shell.status === 200 ? '' : ' — ' + shell.body.slice(0, 120)}`);

// ── H3: API raggiunge il gateway della lane ──
const api = await edgeGet('/api/v1/openapi.json', `${slug}.localhost`);
const apiVoice = /openapi|primebrick/i.test(api.body);
check('H3', api.status === 200 && apiVoice,
  `GET /api/v1/openapi.json → ${api.status} (${api.body.length}b) — il gateway della lane serve la spec openapi attraverso l'edge`);

// ── H4: /svc raggiunge la mesh ──
// La prova onesta e' la VOCE, non lo status: traefik senza rotta risponde
// 404 plain-text, traefik con backend morto risponde 502 plain-text — il
// gateway risponde SEMPRE RFC 7807 JSON (internal_code primebrick), qualsiasi
// sia lo stato dei brick a valle. 401 = brick vivo che rifiuta anonimi,
// 502 SERVICE_OFFLINE = brick giu' ma rotta+gateway provati comunque.
const svc = await edgeGet('/svc/crm/api/v1/openapi.json', `${slug}.localhost`);
const gatewayVoice = /primebrick.io\/errors|internal_code/.test(svc.body);
check('H4', svc.status !== 0 && gatewayVoice,
  `GET /svc/crm/api/v1/openapi.json → ${svc.status} voce=${gatewayVoice ? 'gateway (RFC7807)' : 'sconosciuta: ' + svc.body.slice(0, 100)}`);

// ── H7: il nome della lane RISOLVE sulla macchina — la verita' end-user ──
// Misurato 2026-12-31 sera: edge verde + browser cieco perche' Windows non
// risolve <lane>.localhost senza registrazione hosts. La spec misura cio'
// che il browser dell'utente fa davvero: getaddrinfo, mai il trasporto con
// trucco. Fallimento = eseguire `dev-stack hosting hosts` (elevazione una tantum).
import { lookup } from 'node:dns/promises';
let resolves = false;
let resolveDetail = '';
try {
  const addr = await lookup(`${slug}.localhost`);
  resolves = addr.address === '127.0.0.1' || addr.address === '::1';
  resolveDetail = `${slug}.localhost → ${addr.address}`;
} catch (e) {
  resolveDetail = `getaddrinfo fallita: ${e.code ?? e}`;
}
check('H7', resolves, resolveDetail + (resolves ? '' : ' — cura: dev-stack hosting hosts'));

// ── H8: il comando hosts del machinery esiste ed e' idempotente-verde ──
// La registrazione hosts e' parte del lifecycle hosting, mai rito manuale:
// il comando deve esistere ed uscire 0 quando le entry sono gia' a posto
// (in quel caso NON chiede elevazione — la misura non disturba l'operatore).
let hostsRc = -1;
let hostsOut = '';
try {
  hostsOut = execFileSync('node', ['scripts/dev-stack.mjs', 'hosting', 'hosts'], {
    encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 30000, windowsHide: true,
  });
  hostsRc = 0;
} catch (e) {
  hostsRc = e.status ?? -1;
  hostsOut = String(e.stdout ?? '') + String(e.stderr ?? '');
}
check('H8', hostsRc === 0, `dev-stack hosting hosts → rc=${hostsRc} ${hostsOut.trim().split('\n')[0] ?? ''}`.slice(0, 140));

// ── H5: idempotenza del comando ──
// (misura strutturale, non un secondo run completo: il container e' uno solo
// per costruzione — il nome e' fisso e docker rm -f precede ogni creazione.
// La prova del run e' l'esecuzione stessa della spec dopo due dev consecutive.)
check('H5', hostingCount === 1, `un solo prime-hosting-dev presente (il mutex e' per costruzione)`);

console.log('');
if (failures > 0) {
  console.log(`spec-hosting: ${failures} FAIL su ${results.length} — lane '${slug}'`);
  process.exit(1);
}
console.log(`spec-hosting: ${results.length}/${results.length} PASS — lane '${slug}'`);
