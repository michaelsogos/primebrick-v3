/**
 * SPEC — lane coherence in the gateway: preferLaneInstances + x-pb-served-by
 * (feature-drive-file-explorer TIC lane-coherence wave, ordine utente verbatim
 * 2027-01-01: "FE e FQDN sono rispettati per fare INSTANCE PIN COME TUTTI —
 * ANCORA QUI CHE LITIGHIAMO CON QUESTA COSA — È FACILE")
 *
 * End-user truth encoded: the user's browser on <lane>.localhost talks to the
 * lane gateway through the edge. Tonight that traffic round-robined between
 * the lane brick (new code) and the fleet brick (old code) — the same upload
 * convicted or passed depending on a lottery. The ratified design
 * (prime-hosting-edge.md:51-56): a lane-born gateway prefers the online
 * instances carrying its own lane suffix for unpinned /svc calls, falling
 * back to the full pool when the lane has none — zero configuration, the
 * instance-id speaks. And the preference is measurable end-user ONLY because
 * every proxied response carries x-pb-served-by with the serving instance —
 * otherwise convergence of code makes routing invisible again.
 *
 *   LC1  unpinned /svc/avalon through the lane edge, 10 consecutive calls:
 *        EVERY response is served by avalon-drivex — never the fleet replica
 *   LC2  an explicit pin on the fleet instance still routes exactly there —
 *        the pin is never overridden by the lane preference (the pin is the
 *        architectural probe door, ratified 2026-12-28)
 *   LC3  unpinned /svc/herald through the lane edge — a service the drivex
 *        lane does NOT run: the call is answered by a registered online
 *        herald instance (fallback to the full pool — partial constellations
 *        are the norm, the service must simply work)
 *   LC4  a pin naming a nonexistent instance still dies with the explicit
 *        502 pin-instance-unavailable — the preference never rescues a bad
 *        pin into a silent reroute (false green is worse than a broken test)
 *
 * RED expectation pre-implementation: LC1/LC2/LC3 fail — x-pb-served-by does
 * not exist on any response today; and even if it did, round-robin would
 * alternate LC1. LC4 passes already (the pin path is implemented) — the
 * harness is non-vacuous by construction.
 *
 * Fleet-gateway unchanged semantics (hostname nudo → preference inert by
 * construction) is verified by the proxy regression suite and becomes
 * end-user measurable at the next UAT fleet rebuild — ledgered debt, never
 * asserted vacuously here.
 */
import { request as httpRequest } from 'node:http';
import { execFileSync } from 'node:child_process';

process.env.BE_BASE_URL ??= 'http://127.0.0.1:7000';
process.env.BE_HOST_HEADER ??= 'drivex.localhost';
const { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } = await import('./test-auth-actor.mjs');

const EDGE_API = process.env.BE_BASE_URL;
const EDGE_HOST = process.env.BE_HOST_HEADER;

function edgeApi(path, { method = 'GET', body, token, pin } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${EDGE_API}${path}`);
    const headers = { Host: EDGE_HOST };
    if (body) headers['content-type'] = 'application/json';
    if (pin) headers['x-pb-instance-pin'] = pin;
    if (token) { headers['authorization'] = `Bearer ${token}`; headers['cookie'] = `access_token=${token}`; }
    const req = httpRequest(
      { host: url.hostname, port: url.port || 80, path: url.pathname + url.search, method, headers, timeout: 20000 },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve({ status: res.statusCode, headers: res.headers, text: buf.toString('utf8'), json: () => { try { return JSON.parse(buf.toString('utf8')); } catch { return null; } } });
        });
      },
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function onlineInstances(serviceCode) {
  try {
    const sql = `SELECT instance_id FROM public.service_registry WHERE code='${serviceCode}' AND status='online' ORDER BY instance_id`;
    const out = execFileSync('docker', ['exec', 'postgres', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql], { timeout: 8000 }).toString().trim();
    return out ? out.split('\n').map((s) => s.trim()).filter(Boolean) : [];
  } catch { return []; }
}

const results = [];
function check(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
}

const actor = await mintEphemeralAdminActor('lanecoh');
try {
  const token = await loginActor({ username: actor.username, password: actor.password });

  // Precondition census — the measurement is meaningless without both avalon
  // replicas online and a herald family to fall back onto.
  const avalonInstances = onlineInstances('avalon');
  const heraldInstances = onlineInstances('herald');
  console.log(`census: avalon online = [${avalonInstances.join(', ')}] — herald online = [${heraldInstances.join(', ')}]`);
  if (!avalonInstances.includes('avalon-drivex') || !avalonInstances.includes('avalon')) {
    console.log('FATAL — the measurement needs BOTH the fleet avalon and avalon-drivex online: otherwise preference-vs-lottery is indistinguishable.');
    process.exit(2);
  }
  if (heraldInstances.length === 0) {
    console.log('FATAL — no online herald instance: fallback measurement impossible.');
    process.exit(2);
  }

  // ═══ LC1 — unpinned avalon traffic is ALWAYS the lane replica ═══
  const servedBy = [];
  for (let i = 0; i < 10; i++) {
    const r = await edgeApi('/svc/avalon/api/v1/actions/files_list', {
      method: 'POST', token, body: JSON.stringify({ prefix: '', page: 1, page_size: 1 }),
    });
    servedBy.push(r.headers['x-pb-served-by'] ?? '(absent)');
  }
  const laneCount = servedBy.filter((s) => s === 'avalon-drivex').length;
  check('LC1', laneCount === 10, `10 unpinned /svc/avalon calls → served-by distribution: ${JSON.stringify(servedBy)} — lane replica ${laneCount}/10`);

  // ═══ LC2 — explicit pin on the fleet replica routes exactly there ═══
  const pinned = await edgeApi('/svc/avalon/api/v1/actions/files_list', {
    method: 'POST', token, pin: 'avalon', body: JSON.stringify({ prefix: '', page: 1, page_size: 1 }),
  });
  const pinServed = pinned.headers['x-pb-served-by'] ?? '(absent)';
  check('LC2', pinServed === 'avalon', `pin=avalon → served-by '${pinServed}' (status ${pinned.status}) — the pin is never overridden by preference`);

  // ═══ LC3 — a service the lane does not run falls back to the full pool ═══
  const fallback = await edgeApi('/svc/herald/api/v1/openapi.json', { method: 'GET', token });
  const fbServed = fallback.headers['x-pb-served-by'] ?? '(absent)';
  check('LC3', heraldInstances.includes(fbServed), `unpinned /svc/herald → served-by '${fbServed}' in registered online [${heraldInstances.join(', ')}] (status ${fallback.status}) — fallback pool answers`);

  // ═══ LC4 — a bogus pin still dies explicit, never silently rerouted ═══
  const bogus = await edgeApi('/svc/avalon/api/v1/actions/files_list', {
    method: 'POST', token, pin: 'avalon-nonexistent-zzz', body: JSON.stringify({ prefix: '', page: 1, page_size: 1 }),
  });
  const bogusCode = bogus.json()?.internal_code ?? '';
  check('LC4', bogus.status === 502 && bogusCode === 'PIN_INSTANCE_UNAVAILABLE', `pin=bogus → status ${bogus.status} internal_code '${bogusCode}' — explicit death, no silent reroute`);

} finally {
  await destroyEphemeralActor(actor).catch(() => {});
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
