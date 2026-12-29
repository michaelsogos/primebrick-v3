#!/usr/bin/env node
/**
 * prime-edge-traefik.spec.mjs — l'edge canonico dev (arch-dynamic-port-fabric.md,
 * ratifiche utente 2026-12-29: traefik, porta 7000, HTTP, scope frontend/infra).
 *
 * Il risultato END-USER che codifica — come lo vede l'utente:
 *  - `docker ps` mostra `edge` nel progetto prime-infra, immagine digest-pinnata
 *    traefik v3.8.3 — infrastruttura governata, mai artigianale.
 *  - una lane viva risponde al SUO nome: http://<lane>.localhost:7000 — il
 *    contenuto e' quello della lane, mai quello di un'altra (l'incidente del
 *    2026-12-28 non puo' piu' accadere: nessuna lane compete per una porta).
 *  - il routing per nome e' misurato con backend controllati dalla spec stessa:
 *    alpha/beta finti, ognuno serve il proprio contenuto al proprio nome.
 *  - la morte di un backend e' rumorosa per costruzione: health check lo
 *    estromette, mai contenuto sbagliato servito.
 *  - la ridondanza e' reale: due backend sotto un nome condiviso ricevono
 *    entrambi traffico; morto uno, l'altro porta tutto.
 *  - la deregistrazione funziona: rimosso il file rotta, il nome muore.
 *  - bare localhost:7000 risponde col catalogo/dashboard del bordo.
 *
 * I probe HTTP usano Host-header su 127.0.0.1:7000 (la risoluzione *.localhost
 * e' verita' del browser, misurata in-sessione 2026-12-29 via playwright:
 * chromium naviga e riceve il contenuto corretto — il bordo non dipende dal
 * DNS del sistema operativo).
 *
 * Run: node scripts/prime-edge-traefik.spec.mjs
 */

import { execFileSync } from 'node:child_process';
import { createServer, request as httpRequest } from 'node:http';
// fs host-side non serve piu': le rotte vivono nel volume nativo

const EDGE_PORT = 7000;
const EXPECTED_DIGEST = 'sha256:1b619d8d1a5b81c0669c88bb131d09e8fbf578f5105e6d4bc516121ef7db0a09';

const CHECKS = [];
let failures = 0;
function check(name, fn) { CHECKS.push([name, fn]); }
function ok(name, cond, detail = '') {
  if (cond) { console.log(`  ok   ${name}`); return true; }
  failures++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); return false;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function docker(args) {
  try {
    return execFileSync('docker', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 15000, windowsHide: true }).trim();
  } catch { return ''; }
}

function probe(host, path = '/', timeoutMs = 6000) {
  // RAW http — never fetch: undici silently STRIPS the Host header override
  // (measured 2026-12-29: fetch probe → 404 while curl with the same Host →
  // 302). A browser DOES send Host, so the spec must too, or it measures a
  // fiction. http.request sends exactly what it is told.
  return new Promise((resolve) => {
    const req = httpRequest(
      { host: '127.0.0.1', port: EDGE_PORT, path, headers: { Host: `${host}.localhost` }, timeout: timeoutMs },
      (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => resolve({ status: res.statusCode ?? 0, body }));
      }
    );
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, body: 'timeout' }); });
    req.on('error', (e) => resolve({ status: 0, body: String(e?.code || e.message || e) }));
    req.end();
  });
}

function probeBare() {
  return new Promise((resolve) => {
    const req = httpRequest(
      { host: '127.0.0.1', port: EDGE_PORT, path: '/', headers: { Host: 'localhost' }, timeout: 6000 },
      (res) => {
        res.resume();
        res.on('end', () => resolve({ status: res.statusCode ?? 0, body: '' }));
      }
    );
    req.on('error', (e) => resolve({ status: 0, body: String(e?.code || e) }));
    req.end();
  });
}

// ─── controlled backends — the spec owns its own truth ──────────────────────
function startBackend(label) {
  return new Promise((resolve) => {
    const hits = [];
    const srv = createServer((req, res) => {
      hits.push(req.url);
      res.end(`BACKEND-${label}-ANSWERS`);
    });
    srv.listen(0, '0.0.0.0', () => resolve({ srv, port: srv.address().port, hits, label }));
  });
}

function routeYaml(name, urls, { health = true } = {}) {
  const servers = urls.map((u) => `          - url: "${u}"`).join('\n');
  const hc = health
    ? '\n        healthCheck:\n          path: /\n          interval: 2s\n          timeout: 2s'
    : '';
  return `http:\n  routers:\n    spec-${name}:\n      rule: "Host(\`${name}.localhost\`)"\n      service: spec-${name}\n  services:\n    spec-${name}:\n      loadBalancer:\n        servers:\n${servers}${hc}\n`;
}

// The write path is the PRODUCTION write path: the routes live in the
// edge-routes named volume and are written through the edge-writer sidecar —
// measured 2026-12-29: fsnotify does not cross Windows bind mounts, so
// host-side file writes were silently invisible to the edge. The spec must
// exercise the same door the lane plugin uses, or it measures a fiction.
function edgeWrite(remoteName, content) {
  execFileSync('docker', ['exec', '-i', 'edge-writer', 'sh', '-c', `cat > /edge-routes/${remoteName}`], {
    input: content, timeout: 10000, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'],
  });
}
function writeRoute(name, urls) {
  edgeWrite(`spec-${name}.yaml`, routeYaml(name, urls));
}
function dropRoute(name) {
  try {
    execFileSync('docker', ['exec', 'edge-writer', 'rm', '-f', `/edge-routes/spec-${name}.yaml`], { timeout: 10000, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  } catch { /* already gone */ }
}

async function waitFor(fn, { timeoutMs = 15000, stepMs = 500 } = {}) {
  const deadline = Date.now() + timeoutMs;
  let last;
  while (Date.now() < deadline) {
    last = await fn();
    if (last) return last;
    await sleep(stepMs);
  }
  return null;
}

// ─── checks ─────────────────────────────────────────────────────────────────

check('E1 edge container governato', async () => {
  const names = docker(['ps', '--format', '{{.Names}}']).split('\n');
  const running = names.includes('edge');
  ok('container edge in esecuzione', running, `visti: ${names.filter(Boolean).slice(0, 8).join(',')}`);
  if (!running) return;
  const project = docker(['inspect', '-f', '{{index .Config.Labels "com.docker.compose.project"}}', 'edge']);
  ok('progetto prime-infra', project === 'prime-infra', `project=${project}`);
  const imageName = docker(['inspect', '-f', '{{.Config.Image}}', 'edge']);
  ok('immagine digest-pinnata v3.8.3', imageName.includes(EXPECTED_DIGEST), `config.image=${imageName}`);
  const published = docker(['inspect', '-f', '{{json .HostConfig.PortBindings}}', 'edge']);
  ok('porta 7000 solo loopback', published.includes('127.0.0.1') && published.includes('7000'), published.slice(0, 120));
});

check('E2 routing per nome — ogni nome il suo contenuto', async () => {
  const a = await startBackend('ALPHA');
  const b = await startBackend('BETA');
  writeRoute('alpha', [`http://host.docker.internal:${a.port}`]);
  writeRoute('beta', [`http://host.docker.internal:${b.port}`]);
  const ra = await waitFor(async () => {
    const r = await probe('alpha');
    return r.body.includes('BACKEND-ALPHA-ANSWERS') ? r : null;
  });
  ok('alpha.localhost serve ALPHA', !!ra, ra ? '' : 'mai convergente');
  const rb = await waitFor(async () => {
    const r = await probe('beta');
    return r.body.includes('BACKEND-BETA-ANSWERS') ? r : null;
  });
  ok('beta.localhost serve BETA', !!rb, rb ? '' : 'mai convergente');
  ok('alpha NON serve beta (zero contaminazione)', !(await probe('alpha')).body.includes('BETA'));
  globalThis.__backends = { a, b };
});

check('E3 deregistrazione — il nome muore col file', async () => {
  dropRoute('beta');
  const dead = await waitFor(async () => {
    const r = await probe('beta');
    return (r.status === 404 || r.status === 502 || r.status === 0) ? r : null;
  }, { timeoutMs: 12000 });
  ok('beta muore dopo la rimozione del file', !!dead, dead ? '' : 'beta ancora vivo');
  const ra = await probe('alpha');
  ok('alpha sopravvive indipendente', ra.body.includes('BACKEND-ALPHA-ANSWERS'));
});

check('E4 ridondanza — due backend un nome, entrambi servono', async () => {
  const { a } = globalThis.__backends;
  const a2 = await startBackend('ALPHA2');
  writeRoute('alpha', [
    `http://host.docker.internal:${a.port}`,
    `http://host.docker.internal:${a2.port}`,
  ]);
  await sleep(4000); // watch+health convergence window
  let sawA = false, sawA2 = false;
  for (let i = 0; i < 14 && !(sawA && sawA2); i++) {
    const r = await probe('alpha');
    if (r.body.includes('BACKEND-ALPHA-ANSWERS') && !r.body.includes('ALPHA2')) sawA = true;
    if (r.body.includes('BACKEND-ALPHA2-ANSWERS')) sawA2 = true;
    await sleep(150);
  }
  ok('il traffico raggiunge ENTRAMBI i backend', sawA && sawA2, `sawA=${sawA} sawA2=${sawA2}`);
  globalThis.__backends.a2 = a2;
});

check('E5 morte rumorosa — backend ucciso estromesso, l altro porta tutto', async () => {
  const { a, a2 } = globalThis.__backends;
  a2.srv.close();
  // Convergence honesty: the health-check eviction window (interval 2s +
  // timeout 2s in the spec yaml) is physics shared with every production
  // balancer — some requests may error in the first seconds after the kill.
  // The end-user truth is: traffic fully recovers WITHIN a bounded window
  // and serves zero errors after it. Measure exactly that.
  const converged = await waitFor(async () => {
    for (let i = 0; i < 5; i++) {
      const r = await probe('alpha');
      if (!r.body.includes('BACKEND-ALPHA-ANSWERS')) return null;
      await sleep(120);
    }
    return true; // 5 consecutive successes — eviction complete
  }, { timeoutMs: 15000, stepMs: 300 });
  ok('traffico completamente recuperato entro la finestra di estromissione', !!converged, 'mai convergente in 15s');
  let failuresSeen = 0, successSeen = 0;
  for (let i = 0; i < 10; i++) {
    const r = await probe('alpha');
    if (r.body.includes('BACKEND-ALPHA-ANSWERS')) successSeen++;
    else failuresSeen++;
    await sleep(150);
  }
  ok('zero risposte rotte dopo la convergenza', successSeen === 10, `success=${successSeen} fail=${failuresSeen}`);
});

check('E6 bare localhost — il catalogo del bordo risponde', async () => {
  const r = await probeBare();
  ok('localhost:7000 nudo risponde (dashboard/redirect)', [200, 301, 302, 307, 308].includes(r.status), `status=${r.status} body=${r.body.slice(0, 60)}`);
});

// ─── runner ─────────────────────────────────────────────────────────────────
const main = async () => {
  console.log('prime-edge-traefik.spec — verita end-user del bordo canonico\n');
  try {
    for (const [name, fn] of CHECKS) {
      console.log(`• ${name}`);
      try { await fn(); } catch (e) { failures++; console.log(`  FAIL eccezione — ${String(e).slice(0, 140)}`); }
    }
  } finally {
    // cleanup: spec routes die with the spec — never leave residue
    dropRoute('alpha');
    dropRoute('beta');
    const backs = globalThis.__backends || {};
    for (const k of Object.keys(backs)) { try { backs[k].srv.close(); } catch { /* already dead */ } }
  }
  console.log(`\n${failures === 0 ? 'GREEN' : 'RED'} — ${failures} fallimenti`);
  process.exit(failures === 0 ? 0 : 1);
};
main();
