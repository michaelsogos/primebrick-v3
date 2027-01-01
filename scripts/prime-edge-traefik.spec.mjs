#!/usr/bin/env node
/**
 * prime-edge-traefik.spec.mjs — l'edge canonico dev, forma docker-provider
 * (arch-dynamic-port-fabric.md, ratifiche utente 2026-12-29 sera: socket
 * read-only, vite containerizzato come i brick, mai processi host).
 *
 * Il risultato END-USER che codifica — come lo vede l'utente:
 *  - `docker ps` mostra `traefik` — il container porta il nome della cosa
 *    che E' (pattern di flotta misurato: postgres/redis/nats/vault/…),
 *    immagine digest-pinnata, socket docker montato READ-ONLY.
 *  - `edge` e `edge-writer` NON esistono piu': il workaround artigianale
 *    (classe dmz-proxy) e' morto — in produzione nessuno scrive file in
 *    volumi tramite sidecar che dormono.
 *  - la registrazione E' il ciclo di vita del container: un container con
 *    le labels giuste nasce → il suo nome risponde; muore → il nome muore
 *    onestamente, mai contenuto straniero (l'incidente 2026-12-28 e'
 *    estinto per costruzione: nessuna scrittura, nessun file, nessun TTL).
 *  - il routing per nome e' misurato con fixture container controllate
 *    dalla spec stessa: alpha/beta, ognuna serve il proprio marker.
 *  - la ridondanza e' reale: due container dietro un nome condiviso
 *    ricevono entrambi traffico; morto uno, l'altro porta tutto — la
 *    convergenza health-check e' limitata nel tempo e misurata.
 *  - bare localhost:7000 risponde col catalogo/dashboard del bordo.
 *
 * I probe HTTP usano Host-header su 127.0.0.1:7000 (la risoluzione
 * *.localhost e' verita' del browser — misurata in-sessione 2026-12-29
 * via playwright). Le fixture usano l'immagine oven/bun digest-pinnata
 * di flotta (docker-images.mdx) — zero immagini nuove.
 *
 * Run: node scripts/prime-edge-traefik.spec.mjs
 */

import { execFileSync } from 'node:child_process';
import { request as httpRequest } from 'node:http';

const EDGE_PORT = 7000;
const BUN_IMAGE = 'oven/bun:1.5.0-alpine@sha256:7e147893b5d516a55e86dddb9e2613c9ff255533f43d88ae870f5fc86e897645';
const NET = 'primebrick-infra-net';

let passed = 0, failed = 0;
const failures = [];
function check(name, cond, detail = '') {
  if (cond) { passed++; console.log(`  ok  ${name}`); }
  else { failed++; failures.push(`${name}${detail ? ` — ${detail}` : ''}`); console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function docker(args, { allowFail = false } = {}) {
  try {
    return execFileSync('docker', args, { encoding: 'utf8', timeout: 20000, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  } catch (e) {
    if (allowFail) return null;
    throw new Error(`docker ${args.join(' ')}: ${e.message}`);
  }
}

/** probe HTTP con Host header arbitrario su 127.0.0.1:7000 — raw, mai fetch
 *  (fetch di node sopprime l'header Host proibito — misurato 2026-12-29). */
function probe(host, path = '/', timeoutMs = 6000) {
  return new Promise((resolve) => {
    const req = httpRequest(
      { host: '127.0.0.1', port: EDGE_PORT, path, headers: { Host: host }, timeout: timeoutMs },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; if (body.length > 4096) req.destroy(); });
        res.on('end', () => resolve({ status: res.statusCode, body }));
        res.on('error', () => resolve({ status: 0, body }));
      }
    );
    req.on('error', () => resolve({ status: 0, body: '' }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, body: '' }); });
    req.end();
  });
}

/** crea una fixture container etichettata che serve `marker` — la
 *  registrazione E' il container: nascere con le labels e' registrarsi. */
function startFixture(name, marker, hostRule, svcName, { healthcheck = true } = {}) {
  docker(['rm', '-f', name], { allowFail: true });
  const labels = [
    '--label', 'traefik.enable=true',
    '--label', `traefik.http.routers.${name}-r.rule=Host(\`${hostRule}\`)`,
    '--label', `traefik.http.routers.${name}-r.service=${svcName}`,
    '--label', `traefik.http.services.${svcName}.loadbalancer.server.port=8080`,
  ];
  if (healthcheck) {
    labels.push(
      '--label', `traefik.http.services.${svcName}.loadbalancer.healthcheck.path=/`,
      '--label', `traefik.http.services.${svcName}.loadbalancer.healthcheck.interval=2s`,
      '--label', `traefik.http.services.${svcName}.loadbalancer.healthcheck.timeout=1s`,
    );
  }
  const serve = `Bun.serve({port:8080,fetch(){return new Response('${marker}')}})`;
  docker(['run', '-d', '--name', name, '--network', NET, ...labels, BUN_IMAGE, 'bun', '-e', serve]);
}

function stopFixture(name) { docker(['rm', '-f', name], { allowFail: true }); }

/** attende che cond() sia vera entro budgetMs — ritorna ms impiegati o -1. */
async function converge(cond, budgetMs, stepMs = 500) {
  const t0 = Date.now();
  while (Date.now() - t0 < budgetMs) {
    if (await cond()) return Date.now() - t0;
    await sleep(stepMs);
  }
  return -1;
}

// ─── E1 — GOVERNANCE: la forma del bordo ─────────────────────────────────
console.log('E1 — governance: container traefik, socket read-only, workaround morti');
{
  const names = docker(['ps', '--format', '{{.Names}}']) ?? '';
  check('E1a: il container `traefik` esiste ed e\' running', names.split('\n').includes('traefik'));
  check('E1b: il container `edge` NON esiste piu\' (nome-ruolo inventato — classe vault-dev)', !names.split('\n').includes('edge'));
  check('E1c: il container `edge-writer` NON esiste piu\' (workaround artigianale morto)', !names.split('\n').includes('edge-writer'));
  const vols = docker(['volume', 'ls', '--format', '{{.Name}}']) ?? '';
  check('E1d: il volume edge-routes NON esiste piu\'', !vols.split('\n').some((v) => v.endsWith('edge-routes')));
  if (names.split('\n').includes('traefik')) {
    const img = docker(['inspect', 'traefik', '-f', '{{.Config.Image}}']) ?? '';
    check('E1e: immagine traefik digest-pinnata', img.includes('traefik:') && img.includes('@sha256:'), img);
    const mounts = docker(['inspect', 'traefik', '-f', '{{json .Mounts}}']) ?? '';
    const sock = mounts.includes('/var/run/docker.sock');
    const sockRo = /\/var\/run\/docker\.sock[^}]*?"RW":false|"RW":false[^}]*?\/var\/run\/docker\.sock/.test(mounts) || (sock && mounts.includes('"RW":false'));
    check('E1f: docker socket montato', sock);
    check('E1g: docker socket montato READ-ONLY (ratifica utente)', sock && sockRo, 'RW deve essere false per il socket');
    const ports = docker(['inspect', 'traefik', '-f', '{{json .HostConfig.PortBindings}}']) ?? '';
    check('E1h: porta 7000 solo loopback', ports.includes('127.0.0.1') && ports.includes('7000'), ports.slice(0, 120));
  }
}

// ─── E2 — ROUTING: un container etichettato risponde al suo nome ─────────
console.log('E2 — routing: la nascita del container etichettato E\' la registrazione');
{
  startFixture('e2e-edge-alpha', 'MARKER-ALPHA', 'e2ealpha.localhost', 'svc-alpha');
  const ms = await converge(async () => (await probe('e2ealpha.localhost')).body.includes('MARKER-ALPHA'), 15000);
  check('E2a: alpha risponde a e2ealpha.localhost entro 15s dalla nascita del container', ms >= 0, ms < 0 ? 'mai converso' : `${ms}ms`);
  const wrong = await probe('e2ebeta.localhost');
  check('E2b: nome sconosciuto → 404 onesto (mai contenuto straniero)', wrong.status === 404, `status=${wrong.status}`);
}

// ─── E3 — LIFECYCLE: la morte del container E' la deregistrazione ────────
console.log('E3 — lifecycle: morte del container = morte della rotta, zero scritture');
{
  docker(['rm', '-f', 'e2e-edge-alpha']);
  const ms = await converge(async () => {
    const r = await probe('e2ealpha.localhost');
    return (r.status === 404 || r.status === 503) && !r.body.includes('MARKER-ALPHA');
  }, 15000);
  check('E3a: rimosso il container, il nome muore onesto (404/503) entro 15s', ms >= 0, ms < 0 ? 'mai converso' : `${ms}ms`);
  const final = await probe('e2ealpha.localhost');
  check('E3b: mai contenuto straniero dopo la morte', !final.body.includes('MARKER'), `status=${final.status}`);
  // rinascita: stesso nome, rotta di nuovo viva — il lifecycle completo
  startFixture('e2e-edge-alpha', 'MARKER-ALPHA', 'e2ealpha.localhost', 'svc-alpha');
  const ms2 = await converge(async () => (await probe('e2ealpha.localhost')).body.includes('MARKER-ALPHA'), 15000);
  check('E3c: rinato il container, il nome rivive entro 15s', ms2 >= 0, ms2 < 0 ? 'mai converso' : `${ms2}ms`);
}

// ─── E4 — RIDONDANZA: due container dietro un nome condiviso ─────────────
console.log('E4 — ridondanza: due backend, un nome, entrambi ricevono traffico');
{
  startFixture('e2e-edge-red1', 'MARKER-RED-1', 'e2ered.localhost', 'svc-shared');
  startFixture('e2e-edge-red2', 'MARKER-RED-2', 'e2ered.localhost', 'svc-shared');
  const up = await converge(async () => (await probe('e2ered.localhost')).status === 200, 15000);
  check('E4a: il nome condiviso risponde', up >= 0, up < 0 ? 'mai converso' : `${up}ms`);
  const seen = new Set();
  for (let i = 0; i < 24; i++) {
    const r = await probe('e2ered.localhost');
    if (r.body.includes('MARKER-RED-1')) seen.add('red1');
    if (r.body.includes('MARKER-RED-2')) seen.add('red2');
    if (seen.size === 2) break;
    await sleep(150);
  }
  check('E4b: entrambi i backend ricevono traffico (balancing reale)', seen.size === 2, `visti: ${[...seen].join(',') || 'nessuno'}`);
}

// ─── E5 — EVICTION: morto un backend, l'altro porta tutto ────────────────
console.log('E5 — eviction: convergenza limitata, zero errori dopo convergenza');
{
  docker(['rm', '-f', 'e2e-edge-red1']);
  const ms = await converge(async () => {
    const r = await probe('e2ered.localhost');
    return r.status === 200 && r.body.includes('MARKER-RED-2');
  }, 20000);
  check('E5a: dopo la morte di red1 il servizio converge su red2 entro 20s', ms >= 0, ms < 0 ? 'mai converso' : `${ms}ms`);
  let errors = 0, foreign = 0;
  for (let i = 0; i < 12; i++) {
    const r = await probe('e2ered.localhost');
    if (r.status !== 200) errors++;
    if (!r.body.includes('MARKER-RED-2')) foreign++;
    await sleep(150);
  }
  check('E5b: zero errori dopo convergenza', errors === 0, `errors=${errors}`);
  check('E5c: zero contenuto del morto dopo convergenza', foreign === 0, `foreign=${foreign}`);
  stopFixture('e2e-edge-red2');
}

// ─── E6 — DASHBOARD: bare localhost:7000 = il catalogo del bordo ─────────
console.log('E6 — dashboard: bare localhost:7000 risponde col catalogo');
{
  const r = await probe('localhost');
  check('E6a: bare localhost:7000 risponde (200 o redirect dashboard)', r.status === 200 || (r.status >= 300 && r.status < 400), `status=${r.status}`);
}

// ─── cleanup fixture residue + verdetto ──────────────────────────────────
for (const n of ['e2e-edge-alpha', 'e2e-edge-red1', 'e2e-edge-red2']) stopFixture(n);

console.log('');
if (failed === 0) { console.log(`GREEN — 0 fallimenti (${passed} verifiche)`); process.exit(0); }
console.log(`RED — ${failed} fallimenti su ${passed + failed}:`);
for (const f of failures) console.log(`  - ${f}`);
process.exit(1);
