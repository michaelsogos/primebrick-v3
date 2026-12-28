#!/usr/bin/env node
/**
 * devstack-uat.spec.mjs — end-user result spec for the dev-stack v1.1 doctrine
 * (arch-devstack-uat-naming.md DESIGN v1.1, ratified as amended 2026-12-27).
 *
 * What this codifies — the result AS THE USER SEES IT, never the mechanism:
 *
 *   A. the bare command teaches and never acts;
 *   B. the UAT fleet is bare-named, grouped prime-bricks, persistent,
 *      zero host mounts, only lancelot publishing a host port (3001);
 *   C. dev instances live only in prime-bricks-dev, named <brick>-<slug>,
 *      never bind-mounting the machine root;
 *   D. the registry carries fabric truth for UAT bricks;
 *   E. the browser edge answers on localhost:3001.
 *
 * Exit code 0 = all GREEN, 1 = at least one RED. Positive evidence only —
 * a check that cannot produce positive proof FAILS (cs-lane lesson).
 *
 * Non-vacuity note (honest RED capture): check A1 is behavioral in GREEN —
 * running the bare command is safe there BY DESIGN (it must do nothing).
 * In RED, running it against the legacy dev-stack would START services —
 * a real side effect. RED evidence for A1 is therefore captured on the
 * observation checks (which fail en masse) plus the positive proof that
 * the legacy bare-start code path iterates SERVICES and spawns — quoted
 * in the plan ledger — never by executing the hazard.
 *
 * Run: node scripts/devstack-uat.spec.mjs
 */

import { execFileSync, spawnSync } from 'node:child_process';

const CHECKS = [];
let failures = 0;

function check(name, fn) {
  CHECKS.push([name, fn]);
}

function sh(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', timeout: 20000, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
}

function docker(args) {
  return sh('docker', args);
}

function inspect(name) {
  try {
    return JSON.parse(docker(['inspect', name]))[0];
  } catch {
    return null;
  }
}

// Core bricks of the UAT fleet — bare names are their privilege (R-N1).
const CORE_BRICKS = ['lancelot', 'herald', 'nimue', 'kay', 'chancellor', 'crm', 'avalon', 'bedivere', 'galahad', 'blaise'];
const GROUP_UAT = 'prime-bricks';
const GROUP_DEV = 'prime-bricks-dev';

function containers() {
  const out = docker(['ps', '-a', '--format', '{{.Names}}']);
  return out ? out.split('\n').filter(Boolean) : [];
}

function groupOf(name) {
  const ins = inspect(name);
  if (!ins) return null;
  return (ins.Config?.Labels?.['com.primebrick.group']) ?? (ins.Config?.Labels?.['com.docker.compose.project']) ?? null;
}

// ─── A. command surface ────────────────────────────────────────────────────

check('A1: bare `dev-stack start` prints guidance (--uat + UAT disclaimer) — behavioral in GREEN', () => {
  // In GREEN the bare command is safe BY DESIGN (it must do nothing), so
  // executing it is the correct behavioral test. The zero-side-effect half is
  // proven by snapshotting the container table before/after.
  const before = containers().sort().join('\n');
  let out = '';
  try {
    out = execFileSync('node', ['scripts/dev-stack.mjs', 'start'], {
      encoding: 'utf8', timeout: 30000, cwd: new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
      stdio: ['pipe', 'pipe', 'pipe'],
    });
  } catch (e) {
    out = `${e.stdout ?? ''}${e.stderr ?? ''}`;
  }
  const after = containers().sort().join('\n');
  if (!/--uat/.test(out)) return `output lacks the --uat guidance (got ${out.length} bytes of startup noise instead)`;
  if (!/si auto-allinea|auto-allinea/.test(out)) return 'output lacks the UAT alignment disclaimer';
  if (before !== after) return 'side effects: the container table changed under a bare start';
  return true;
});

// ─── B. UAT fleet end-state ────────────────────────────────────────────────

for (const brick of CORE_BRICKS) {
  check(`B1.${brick}: UAT container bare-named '${brick}' exists (running or stopped — persistent)`, () => {
    if (!containers().includes(brick)) return `no container named exactly '${brick}'`;
    return true;
  });
}

check('B2: zero legacy names — no primebrick-<brick>-dev / primebrick-<brick> for core bricks', () => {
  const bad = containers().filter((n) => CORE_BRICKS.some((b) => n === `primebrick-${b}` || n === `primebrick-${b}-dev`));
  if (bad.length) return `legacy-named containers still present: ${bad.join(', ')}`;
  return true;
});

// Composite checks must never pass on an empty set (cs-lane lesson: a spec
// asserting absence-of-error passes vacuously on infrastructure absence).
function presentUat() {
  return CORE_BRICKS.filter((b) => containers().includes(b));
}
function vacuityGuard() {
  if (!presentUat().length) return 'vacuous pass refused: zero bare-named UAT containers exist';
  return null;
}

check('B3: every UAT brick container carries group label prime-bricks', () => {
  const v = vacuityGuard();
  if (v) return v;
  const missing = presentUat().filter((b) => groupOf(b) !== GROUP_UAT);
  if (missing.length) return `wrong/missing group on: ${missing.join(', ')}`;
  return true;
});

check('B4: UAT containers are persistent (restart unless-stopped — never ephemeral --rm)', () => {
  const v = vacuityGuard();
  if (v) return v;
  const bad = [];
  for (const b of presentUat()) {
    const ins = inspect(b);
    if (!ins) continue;
    const policy = ins.HostConfig?.RestartPolicy?.Name;
    if (policy !== 'unless-stopped' && policy !== 'always') bad.push(`${b}:${policy ?? 'none'}`);
  }
  if (bad.length) return `non-persistent restart policy: ${bad.join(', ')}`;
  return true;
});

check('B5: UAT containers have ZERO host bind mounts (code lives inside the image)', () => {
  const v = vacuityGuard();
  if (v) return v;
  const bad = [];
  for (const b of presentUat()) {
    const ins = inspect(b);
    if (!ins) continue;
    const binds = (ins.Mounts ?? []).filter((m) => m.Type === 'bind');
    if (binds.length) bad.push(`${b}:${binds.length} binds`);
  }
  if (bad.length) return `host bind mounts present: ${bad.join(', ')}`;
  return true;
});

check('B6: only lancelot publishes a host port (3001); other UAT bricks publish nothing', () => {
  const v = vacuityGuard();
  if (v) return v;
  const bad = [];
  for (const b of presentUat()) {
    const ins = inspect(b);
    if (!ins) continue;
    const ports = ins.HostConfig?.PortBindings ?? {};
    const published = Object.keys(ports).filter((k) => Array.isArray(ports[k]) && ports[k].length);
    if (b === 'lancelot') {
      const ok = published.some((k) => ports[k].some((p) => p.HostPort === '3001'));
      if (!ok) bad.push('lancelot does NOT publish 3001');
    } else if (published.length) {
      bad.push(`${b} publishes ${published.join(',')}`);
    }
  }
  if (bad.length) return bad.join(' | ');
  return true;
});

// ─── C. dev group doctrine ─────────────────────────────────────────────────

check('C1: prime-bricks-dev members are <brick>-<slug>, never a bare core brick name', () => {
  const devMembers = containers().filter((n) => groupOf(n) === GROUP_DEV);
  const bare = devMembers.filter((n) => CORE_BRICKS.includes(n));
  if (bare.length) return `bare names squatting in the dev group: ${bare.join(', ')}`;
  return true;
});

check('C2: dev-group containers never bind-mount the machine root D:/git/primebrick itself', () => {
  const bad = [];
  for (const n of containers().filter((c) => groupOf(c) === GROUP_DEV)) {
    const ins = inspect(n);
    if (!ins) continue;
    for (const m of (ins.Mounts ?? []).filter((x) => x.Type === 'bind')) {
      const src = (m.Source ?? '').replace(/\\/g, '/').replace(/\/+$/, '');
      if (/\/d\/git\/primebrick$/i.test(src) || /^D:/i.test(m.Source ?? '') && /primebrick$/i.test(src)) {
        bad.push(`${n} mounts machine root`);
      }
    }
  }
  if (bad.length) return bad.join(', ');
  return true;
});

// ─── D. registry truth ─────────────────────────────────────────────────────

check('D1: online UAT registry rows advertise fabric truth http://<bare-brick>:<port>', async () => {
  let rows;
  try {
    const out = docker(['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-F', '|',
      '-c', "select code, base_url from public.service_registry where deleted_at is null and status = 'online';"]);
    rows = out.split('\n').filter(Boolean).map((l) => l.split('|'));
  } catch (e) {
    return `registry unreadable: ${e.message}`;
  }
  // Ratifica 2026-12-27 sera: multi-istanza per codice e' la forma VERA — lane
  // rows col medesimo service code della UAT sono legittime (advertise = nome
  // container fabric-DNS, es. http://bedivere-security:3011). Il vietato e'
  // l'advertise NON-fabric: host.docker.internal/localhost/127.0.0.1 — irraggiungibile
  // intra-fabric. Ancora positivo anti-vacuita': se il container UAT nudo gira,
  // DEVE esistere la sua riga http://<nudo>:<porta>.
  // Eccezione lancelot (misurata 2026-12-27): il gateway si enrolla come 'api'
  // con base_url vuota — forma canonica di piattaforma, perche' i brick lo
  // raggiungono via config be_base_url (create-microservice.ts:1072), mai
  // per discovery. L'ancora fabric si applica ai brick dietro il bordo.
  const bad = [];
  for (const b of CORE_BRICKS) {
    for (const [code, url] of rows.filter(([c]) => c === b)) {
      if (/host\.docker\.internal|localhost|127\.0\.0\.1/.test(url)) bad.push(`${code} -> ${url}`);
    }
  }
  if (bad.length) return `non-fabric advertisements: ${bad.join(' | ')}`;
  const running = CORE_BRICKS.filter((b) => {
    if (b === 'lancelot') return false;
    const ins = inspect(b);
    return ins && ins.State?.Running;
  });
  const missingAnchor = running.filter((b) => !rows.some(([c, url]) => c === b && url.startsWith(`http://${b}:`)));
  if (missingAnchor.length) return `UAT in esecuzione senza riga fabric nuda: ${missingAnchor.join(', ')}`;
  return true;
});

// ─── E. edge truth ─────────────────────────────────────────────────────────

check('E1: the gateway answers HTTP on localhost:3001 (any status < 500 — auth gates are correct behavior)', async () => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch('http://localhost:3001/api/v1/openapi.json', { signal: ctrl.signal, redirect: 'manual' });
    if (res.status >= 500) return 'edge answers ' + res.status;
    return true;
  } catch (e) {
    return 'edge unreachable: ' + e.message;
  } finally {
    clearTimeout(t);
  }
});


// ─── L. lane machinery — polyglot command reachability + cs profile (W-LANE-CS) ──
//
// These checks exercise the lane command FOR REAL (the closed-door lesson:
// the original spec measured shapes, never reachability — the dead command
// survived green). L2-L4 boot a real lane instance of the cs fixture brick,
// probe it over the fabric network, prove hot reload, then clean up.

const LANE_CS_BRICK = 'cs-dev-demo';
const LANE_CS_SLUG = 'cs';
const LANE_CS_CONTAINER = LANE_CS_BRICK + '-' + LANE_CS_SLUG;
const LANE_CS_PORT = 3022;
const FIXTURE_PROGRAM = 'D:/git/primebrick/_lanes/cs/primebrick-v3-sdk-cs/fixtures/cs-dev-demo/Program.cs';

function laneRun(args) {
  try {
    const out = execFileSync('node', ['scripts/dev-stack.mjs', ...args], {
      encoding: 'utf8', timeout: 120000, stdio: ['pipe', 'pipe', 'pipe'],
    });
    return { code: 0, out };
  } catch (e) {
    return { code: e.status ?? 1, out: (e.stdout || '') + (e.stderr || '') };
  }
}

check('L1: `dev-stack lane` reaches the lane machinery — cmdLane answers, never the SERVICES validation', () => {
  // Discriminator: a bogus brick name must die inside cmdLane ("brick sconosciuto"),
  // not in the argument validation layer ("unknown service(s)") that killed the
  // command dead-on-arrival before the ordering fix.
  const r = laneRun(['lane', 'no-such-brick', 'zzz']);
  if (r.out.includes('unknown service(s)')) return 'killed by SERVICES validation — the ordering bug is still in';
  if (!r.out.includes('brick sconosciuto')) return 'unexpected failure text: ' + r.out.slice(0, 160);
  if (r.code === 0) return 'exit 0 on a bogus brick — the refusal must be nonzero';
  return true;
});

check('L2: `dev-stack lane cs-dev-demo cs` boots a real container — dev group, correct name, running', async () => {
  try { docker(['rm', '-f', LANE_CS_CONTAINER]); } catch { /* absent is fine — state reset */ }
  const r = laneRun(['lane', LANE_CS_BRICK, LANE_CS_SLUG]);
  if (r.code !== 0) return 'lane command failed: ' + r.out.slice(0, 240);
  const ins = inspect(LANE_CS_CONTAINER);
  if (!ins) return 'container ' + LANE_CS_CONTAINER + ' not created';
  if (!ins.State?.Running) return 'container exists but not running';
  const grp = groupOf(LANE_CS_CONTAINER);
  if (grp !== GROUP_DEV) return 'group is ' + grp + ', expected ' + GROUP_DEV;
  return true;
});

// Probe helper — the container boot is real work (dotnet watch restores, builds,
// then listens: ~10-20s measured on virtiofs). A one-shot probe measures the
// spec's impatience, never the machinery. Positive evidence means polling until
// the answer exists or the deadline honest-expires.
async function probeUntil(cmd, expect, deadlineMs) {
  const deadline = Date.now() + deadlineMs;
  let last = null;
  while (Date.now() < deadline) {
    try {
      last = docker(['run', '--rm', '--network', 'primebrick-infra-net',
        'primebrick-cs-dev-demo:dev', 'bash', '-c', cmd]);
      if (last && last.includes(expect)) return { ok: true, body: last };
    } catch { /* container not yet listening — keep polling */ }
    await new Promise((r2) => setTimeout(r2, 3000));
  }
  return { ok: false, body: last };
}

check('L3: the cs lane instance answers HTTP over the fabric network — positive proof, container-DNS', async () => {
  const ins = inspect(LANE_CS_CONTAINER);
  if (!ins || !ins.State?.Running) return 'lane container not running — L2 boot required';
  // Probe as the fabric sees it: a throwaway container attached to the infra
  // network, resolving the instance by its container name (fabric truth).
  const r = await probeUntil('curl -sf --max-time 8 http://' + LANE_CS_CONTAINER + ':' + LANE_CS_PORT + '/health', 'cs-dev-demo', 90000);
  if (!r.ok) return 'health probe never green within 90s (last: ' + (r.body || 'null') + ')';
  return true;
});

check('L4: hot reload is real — editing the mounted source rebuilds and the answer changes, byte-exact restore', async () => {
  const ins = inspect(LANE_CS_CONTAINER);
  if (!ins || !ins.State?.Running) return 'lane container not running — L2 boot required';
  const fs = await import('node:fs');
  const original = fs.readFileSync(FIXTURE_PROGRAM, 'utf8');
  const probe = 'curl -sf --max-time 8 http://' + LANE_CS_CONTAINER + ':' + LANE_CS_PORT + '/version';
  const readVersion = () => {
    try {
      return docker(['run', '--rm', '--network', 'primebrick-infra-net',
        'primebrick-cs-dev-demo:dev', 'bash', '-c', probe]);
    } catch { return null; }
  };
  let v0 = readVersion();
  if (!v0) {
    // the boot may still be in progress — wait for the baseline patiently
    const deadline0 = Date.now() + 90000;
    while (!v0 && Date.now() < deadline0) {
      await new Promise((r2) => setTimeout(r2, 3000));
      v0 = readVersion();
    }
  }
  if (!v0) return 'baseline /version unreadable within 90s of boot';
  const marker = 'hotreload-' + Date.now();
  try {
    fs.writeFileSync(FIXTURE_PROGRAM, original.replace('CS-DEV-DEMO-V1', marker));
    const deadline = Date.now() + 120000;
    let seen = null;
    while (Date.now() < deadline) {
      seen = readVersion();
      if (seen && seen.includes(marker)) break;
      await new Promise((r2) => setTimeout(r2, 4000));
    }
    if (!seen || !seen.includes(marker)) return 'hot reload never observed within 120s (last: ' + (seen || 'null') + ')';
    return true;
  } finally {
    fs.writeFileSync(FIXTURE_PROGRAM, original);
  }
});

check('L5: lane cleanup — the spec leaves no instance residue behind', () => {
  try { docker(['rm', '-f', LANE_CS_CONTAINER]); } catch { /* already gone */ }
  const ins = inspect(LANE_CS_CONTAINER);
  if (ins) return 'container still present after rm';
  return true;
});

// ─── R. lane machinery — rust profile end-user result (rs-lane v1.3) ────────
//
// Same pattern as the L section, for the rust plug-in: boot a real lane
// instance of rs-boilerplate through the governed command, probe it over the
// fabric as a positive proof, measure the dev-loop (cargo rebuild on mounted
// source edit — the honest cost of a compiled language), then clean up.
// The probe rides the cs fixture image like the L section does: this suite
// measures the live machine fabric, and the probe image is already a suite
// dependency — never a new one.

const LANE_RS_BRICK = 'rs-boilerplate';
const LANE_RS_SLUG = 'rs';
const LANE_RS_CONTAINER = LANE_RS_BRICK + '-' + LANE_RS_SLUG;
const LANE_RS_PORT = 3020;
const RS_SERVICE_ROUTES = 'D:/git/primebrick/_lanes/rs/primebrick-us-v3/rs-boilerplate/src/service_routes.rs';

check('R1: `dev-stack lane rs-boilerplate rs` boots a real container — dev group, correct name, running', async () => {
  try { docker(['rm', '-f', LANE_RS_CONTAINER]); } catch { /* absent is fine — state reset */ }
  const r = laneRun(['lane', LANE_RS_BRICK, LANE_RS_SLUG]);
  if (r.code !== 0) return 'lane command failed: ' + r.out.slice(0, 240);
  const ins = inspect(LANE_RS_CONTAINER);
  if (!ins) return 'container ' + LANE_RS_CONTAINER + ' not created';
  if (!ins.State?.Running) return 'container exists but not running';
  const grp = groupOf(LANE_RS_CONTAINER);
  if (grp !== GROUP_DEV) return 'group is ' + grp + ', expected ' + GROUP_DEV;
  return true;
});

check('R2: the rust lane shape is the doctrine — lane-root bind only, per-instance cargo volumes, no host publish, production env', () => {
  const ins = inspect(LANE_RS_CONTAINER);
  if (!ins) return 'container missing — R1 boot required';
  const binds = (ins.Mounts ?? []).filter((m) => m.Type === 'bind');
  if (binds.length !== 1) return 'expected exactly 1 bind (lane root), got ' + binds.length;
  if (!binds[0].Source.replace(/\|\//g, '/').endsWith('_lanes/rs')) return 'bind source is not the rs lane root: ' + binds[0].Source;
  const vols = (ins.Mounts ?? []).filter((m) => m.Type === 'volume').map((m) => m.Name).sort();
  const expect = [LANE_RS_CONTAINER + '-target', 'primebrick-rs-cargo-git', 'primebrick-rs-cargo-registry'].sort();
  if (JSON.stringify(vols) !== JSON.stringify(expect)) return 'volumes are ' + JSON.stringify(vols) + ', expected ' + JSON.stringify(expect);
  const ports = ins.HostConfig?.PortBindings ?? {};
  if (Object.keys(ports).length !== 0) return 'host ports published: ' + JSON.stringify(ports);
  const env = (ins.Config?.Env ?? []).join('\n');
  if (!env.includes('NODE_ENV=production')) return 'NODE_ENV=production missing — the brick would bind loopback and be unreachable in-fabric';
  if (env.includes('PRIMEBRICK_LANE')) return 'PRIMEBRICK_LANE present — service code must stay pure (ratifica 2026-12-27)';
  if (!env.includes('PRIMEBRICK_ADVERTISE_URL=http://' + LANE_RS_CONTAINER + ':' + LANE_RS_PORT)) return 'advertise url missing/wrong — fabric addressing depends on it';
  if (ins.Config?.Image !== 'primebrick-rs-boilerplate:dev') return 'image is ' + ins.Config?.Image + ' — the entry declares primebrick-rs-boilerplate:dev explicitly';
  return true;
});

check('R3: the rust lane instance answers HTTP over the fabric — health positive proof, service code boilerplate pure', async () => {
  const ins = inspect(LANE_RS_CONTAINER);
  if (!ins || !ins.State?.Running) return 'lane container not running — R1 boot required';
  // Cargo cold-compiles the world on a fresh target volume (minutes — the
  // honest compiled-language cost): the deadline is generous because the
  // measure is the machinery, never the compile duration.
  const r = await probeUntil('curl -sf --max-time 8 http://' + LANE_RS_CONTAINER + ':' + LANE_RS_PORT + '/health', '"service":"boilerplate"', 480000);
  if (!r.ok) return 'health probe never green within deadline (last: ' + (r.body || 'null') + ')';
  return true;
});

check('R4: hot reload is real — editing the mounted rust source rebuilds inside the container, byte-exact restore', async () => {
  const ins = inspect(LANE_RS_CONTAINER);
  if (!ins || !ins.State?.Running) return 'lane container not running — R1 boot required';
  const fs = await import('node:fs');
  const original = fs.readFileSync(RS_SERVICE_ROUTES, 'utf8');
  const countBuilds = () => {
    // docker cli writes the container's stderr to its OWN stderr, which
    // execFileSync never captures — the watcher echoes its lines with >&2,
    // so a stdout-only count reads zero forever (measured: the dev-loop was
    // alive, the measurement was blind). spawnSync captures both streams.
    const r = spawnSync('docker', ['logs', LANE_RS_CONTAINER], { encoding: 'utf8', timeout: 20000 });
    if (r.error) return -1;
    return (((r.stdout ?? '') + (r.stderr ?? '')).match(/\[dev-watch\] cargo build/g) ?? []).length;
  };
  const before = countBuilds();
  if (before < 0) return 'container logs unreadable';
  try {
    // A trailing comment line — compiles cleanly, changes the watch signature.
    fs.writeFileSync(RS_SERVICE_ROUTES, original + '\n// hot-reload-probe ' + Date.now() + '\n');
    const deadline = Date.now() + 180000;
    let after = before;
    while (Date.now() < deadline) {
      await new Promise((r2) => setTimeout(r2, 4000));
      after = countBuilds();
      if (after > before) break;
    }
    if (after <= before) return 'no new cargo build within 180s of the source edit — the dev-loop is dead';
    return true;
  } finally {
    fs.writeFileSync(RS_SERVICE_ROUTES, original);
  }
});

check('R5: registry truth — an online row code=boilerplate advertises the lane instance fabric url', async () => {
  const ins = inspect(LANE_RS_CONTAINER);
  if (!ins || !ins.State?.Running) return 'lane container not running — R1 boot required';
  // The registry write happens at boot after migrations/config — and the brick
  // only finishes booting after the cold compile. Positive polling, generous.
  const deadline = Date.now() + 480000;
  const expect = 'http://' + LANE_RS_CONTAINER + ':' + LANE_RS_PORT;
  while (Date.now() < deadline) {
    let row = null;
    try {
      row = docker(['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-tAc',
        "SELECT count(*) FROM public.service_registry WHERE code = 'boilerplate' AND status = 'online' AND base_url = '" + expect + "'"]);
    } catch { /* pg container unreachable — keep polling */ }
    if (row && row.trim() !== '0') return true;
    await new Promise((r2) => setTimeout(r2, 5000));
  }
  return 'no online registry row code=boilerplate base_url=' + expect + ' within deadline';
});

check('R6: lane cleanup — the spec leaves no instance residue behind', () => {
  try { docker(['rm', '-f', LANE_RS_CONTAINER]); } catch { /* already gone */ }
  const ins = inspect(LANE_RS_CONTAINER);
  if (ins) return 'container still present after rm';
  return true;
});

// ─── P. lane machinery — python profile end-user result (py-lane v1.4) ──────
//
// Same pattern as the L/R sections, for the python plug-in: boot a real lane
// instance of the python boilerplate through the governed command, probe it
// over the fabric as a positive proof, measure the dev-loop (dev_watch.py
// restart on mounted source edit — cheap because interpreted, still the
// end-user truth), registry citizenship, then clean up.

const LANE_PY_BRICK = 'boilerplate';
const LANE_PY_SLUG = 'py';
const LANE_PY_CONTAINER = LANE_PY_BRICK + '-' + LANE_PY_SLUG;
const LANE_PY_PORT = 3020;
const PY_SENTINEL = 'D:/git/primebrick/_lanes/py/primebrick-us-v3/py-boilerplate/src/boilerplate/__reload_sentinel__.py';

function pyBootCount() {
  // spawnSync both-streams — the R4 lesson: docker cli writes the container's
  // stderr to its OWN stderr, execFileSync never captures it. A log measure
  // is a stream measure, never a content measure.
  const r = spawnSync('docker', ['logs', LANE_PY_CONTAINER], { encoding: 'utf8', timeout: 20000 });
  if (r.error) return -1;
  return (((r.stdout ?? '') + (r.stderr ?? '')).match(/Listening on http/g) ?? []).length;
}

check('P1: `dev-stack lane boilerplate py` boots a real container — dev group, correct name, running', async () => {
  try { docker(['rm', '-f', LANE_PY_CONTAINER]); } catch { /* absent is fine — state reset */ }
  const r = laneRun(['lane', LANE_PY_BRICK, LANE_PY_SLUG]);
  if (r.code !== 0) return 'lane command failed: ' + r.out.slice(0, 240);
  const ins = inspect(LANE_PY_CONTAINER);
  if (!ins) return 'container ' + LANE_PY_CONTAINER + ' not created';
  if (!ins.State?.Running) return 'container exists but not running';
  const grp = groupOf(LANE_PY_CONTAINER);
  if (grp !== GROUP_DEV) return 'group is ' + grp + ', expected ' + GROUP_DEV;
  return true;
});

check('P2: the python lane shape is the doctrine — lane-root bind only, zero volumes, no host publish, advertise env', () => {
  const ins = inspect(LANE_PY_CONTAINER);
  if (!ins) return 'container missing — P1 boot required';
  const binds = (ins.Mounts ?? []).filter((m) => m.Type === 'bind');
  if (binds.length !== 1) return 'expected exactly 1 bind (lane root), got ' + binds.length;
  if (!binds[0].Source.replace(/\|\//g, '/').endsWith('_lanes/py')) return 'bind source is not the py lane root: ' + binds[0].Source;
  const vols = (ins.Mounts ?? []).filter((m) => m.Type === 'volume');
  if (vols.length !== 0) return 'python profile carries no volumes — got ' + vols.length;
  const ports = ins.HostConfig?.PortBindings ?? {};
  if (Object.keys(ports).length !== 0) return 'host ports published: ' + JSON.stringify(ports);
  const env = (ins.Config?.Env ?? []).join('\n');
  if (!env.includes('PRIMEBRICK_ADVERTISE_URL=http://' + LANE_PY_CONTAINER + ':' + LANE_PY_PORT)) return 'advertise url missing/wrong — fabric addressing depends on it';
  if (!env.includes('PYTHONPATH=')) return 'PYTHONPATH missing — the brick src resolution depends on it';
  if (env.includes('PRIMEBRICK_LANE')) return 'PRIMEBRICK_LANE present — service code must stay pure (ratifica 2026-12-27)';
  if (ins.Config?.Image !== 'primebrick-py-boilerplate:dev') return 'image is ' + ins.Config?.Image + ' — the entry declares primebrick-py-boilerplate:dev explicitly';
  return true;
});

check('P3: the python lane instance answers HTTP over the fabric — health positive proof, service code boilerplate pure', async () => {
  const ins = inspect(LANE_PY_CONTAINER);
  if (!ins || !ins.State?.Running) return 'lane container not running — P1 boot required';
  // Interpreted boot is fast — the deadline measures the machinery, never
  // the spec's impatience; python needs no compile generosity.
  const r = await probeUntil('curl -sf --max-time 8 http://' + LANE_PY_CONTAINER + ':' + LANE_PY_PORT + '/health', '"service":"boilerplate"', 120000);
  if (!r.ok) return 'health probe never green within 120s (last: ' + (r.body || 'null') + ')';
  return true;
});

check('P4: hot reload is real — a sentinel file in the mounted source restarts the brick (fresh boot banner), byte-exact cleanup', async () => {
  const ins = inspect(LANE_PY_CONTAINER);
  if (!ins || !ins.State?.Running) return 'lane container not running — P1 boot required';
  const fs = await import('node:fs');
  const before = pyBootCount();
  if (before < 0) return 'container logs unreadable';
  try {
    fs.writeFileSync(PY_SENTINEL, '# probe ' + Date.now() + '\n');
    const deadline = Date.now() + 90000;
    let after = before;
    while (Date.now() < deadline) {
      await new Promise((r2) => setTimeout(r2, 2000));
      after = pyBootCount();
      if (after > before) break;
    }
    if (after <= before) return 'no fresh boot banner within 90s of the sentinel edit — the watcher does not see the lane';
    return true;
  } finally {
    try { fs.rmSync(PY_SENTINEL, { force: true }); } catch { /* best effort */ }
  }
});

check('P5: registry truth — an online row code=boilerplate advertises the lane instance fabric url', async () => {
  const ins = inspect(LANE_PY_CONTAINER);
  if (!ins || !ins.State?.Running) return 'lane container not running — P1 boot required';
  const deadline = Date.now() + 120000;
  const expect = 'http://' + LANE_PY_CONTAINER + ':' + LANE_PY_PORT;
  while (Date.now() < deadline) {
    let row = null;
    try {
      row = docker(['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-tAc',
        "SELECT count(*) FROM public.service_registry WHERE code = 'boilerplate' AND status = 'online' AND base_url = '" + expect + "'"]);
    } catch { /* pg container unreachable — keep polling */ }
    if (row && row.trim() !== '0') return true;
    await new Promise((r2) => setTimeout(r2, 4000));
  }
  return 'no online registry row code=boilerplate base_url=' + expect + ' within deadline';
});

check('P6: lane cleanup — the spec leaves no instance residue behind', () => {
  try { docker(['rm', '-f', LANE_PY_CONTAINER]); } catch { /* already gone */ }
  const ins = inspect(LANE_PY_CONTAINER);
  if (ins) return 'container still present after rm';
  return true;
});

// ─── V. dev-stack v1.5 — status fleet board + doctor + cs shape doctrine ────
//
// The end-user truths encoded (written BEFORE the implementation):
//  V1: `dev-stack status` shows the docker fleet as it IS — the three groups
//      with their live members, lane instances visible by name. The guidance
//      has promised "la flotta come sta: UAT, lane, gruppi" since v1.1 — the
//      implementation never delivered it (legacy SERVICES + spec-env only).
//  V2: `dev-stack doctor` EXISTS — publicized in the guidance since v1.1,
//      never implemented: a dead door of the same class as the lane ordering
//      bug. It answers a read-only conformance report, exit zero.
//  V3: the cs lane instance shape is the doctrine — same assertions the rust
//      and python sections carry (parity, never dialect).
//  V4: doctor FLAGS a fabricated nonconforming container — a detector that
//      never fires red is a decoration, not a measure (non-vacuity positive).
//  V5: cleanup — the section leaves nothing behind.

const V_CS_CONTAINER = 'cs-dev-demo-cs';

function devstackRun(args, timeoutMs = 60000) {
  try {
    const out = execFileSync('node', ['scripts/dev-stack.mjs', ...args], {
      encoding: 'utf8', timeout: timeoutMs, stdio: ['pipe', 'pipe', 'pipe'],
      cwd: new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
    });
    return { code: 0, out };
  } catch (e) {
    return { code: e.status ?? 1, out: (e.stdout || '') + (e.stderr || '') };
  }
}

check('V1: `dev-stack status` enumerates the fleet board — the three groups sections, live lane instances visible by name', async () => {
  // self-contained non-vacuity: the cs lane instance is booted by this check
  // if absent — the board must show what docker shows, by construction.
  let booted = false;
  if (!inspect(V_CS_CONTAINER)) {
    const boot = laneRun(['lane', LANE_CS_BRICK, LANE_CS_SLUG]);
    if (boot.code !== 0) return 'lane boot failed in precondition: ' + boot.out.slice(0, 160);
    booted = true;
  }
  try {
    const r = devstackRun(['status'], 150000);
    if (!/prime-bricks-dev/.test(r.out)) return 'no dev-group section in the status board';
    if (!r.out.includes(V_CS_CONTAINER)) return 'the live lane instance ' + V_CS_CONTAINER + ' is invisible in the board — the guidance lie stands';
    if (!/prime-bricks — UAT/.test(r.out)) return 'no UAT-group section in the status board';
    return true;
  } finally {
    if (booted) { try { docker(['rm', '-f', V_CS_CONTAINER]); } catch { /* cleanup best effort */ } }
  }
});

check('V2: `dev-stack doctor` exists — answers a read-only conformance report of the live fleet, exit zero', () => {
  const r = devstackRun(['doctor']);
  if (/unknown command|non riconosciuto/i.test(r.out)) return 'doctor is still a dead door — publicized since v1.1, never implemented';
  if (r.code !== 0) return 'doctor exits nonzero on a read-only report — exit ' + r.code;
  if (!/conform/i.test(r.out)) return 'the report carries no conformance verdict — output: ' + r.out.slice(0, 160);
  return true;
});

check('V3: the cs lane instance shape is the doctrine — lane-root bind only, nuget volume, zero host publish, dev group (parity R2/P2)', async () => {
  let booted = false;
  if (!inspect(V_CS_CONTAINER)) {
    const boot = laneRun(['lane', LANE_CS_BRICK, LANE_CS_SLUG]);
    if (boot.code !== 0) return 'lane boot failed in precondition: ' + boot.out.slice(0, 160);
    booted = true;
  }
  try {
    const ins = inspect(V_CS_CONTAINER);
    if (!ins) return 'container absent after boot';
    const binds = (ins.Mounts ?? []).filter((m) => m.Type === 'bind');
    if (binds.length !== 1) return 'bind mounts: ' + binds.length + ' — the doctrine is exactly one (the lane root)';
    if (!binds[0].Source.replace(/\\/g, '/').endsWith('/_lanes/cs')) return 'the bind is not the lane root: ' + binds[0].Source;
    const vols = (ins.Mounts ?? []).filter((m) => m.Type === 'volume').map((m) => m.Name);
    if (!vols.includes('primebrick-nuget-cache')) return 'nuget-cache volume missing — restore would hit the host filesystem';
    const ports = ins.HostConfig?.PortBindings ?? {};
    if (Object.keys(ports).length) return 'host ports published — lane doctrine is zero publish: ' + JSON.stringify(ports);
    if (groupOf(V_CS_CONTAINER) !== GROUP_DEV) return 'group is not prime-bricks-dev';
    return true;
  } finally {
    if (booted) { try { docker(['rm', '-f', V_CS_CONTAINER]); } catch { /* cleanup best effort */ } }
  }
});

check('V4: doctor FLAGS a fabricated UAT violation — the detector fires red on ratified doctrine (non-vacuity positive)', async () => {
  // The honest non-vacuity measure: a container labeled prime-bricks (UAT)
  // carrying a host bind mount violates the RATIFIED UAT doctrine (the code
  // must live in the image — arch-devstack-uat-naming). Doctor must name it
  // NON CONFORME. (R9 redesign: the first version fabricated an ungrouped
  // rogue — but no ratified doctrine covers ungrouped containers, so that
  // red would have measured invented doctrine, never the real one.)
  const ROGUE = 'spec-v4-rogue';
  try { docker(['rm', '-f', ROGUE]); } catch { /* absent fine */ }
  try {
    docker(['run', '-d', '--name', ROGUE, '--label', 'com.docker.compose.project=prime-bricks',
      '-v', 'D:/git/primebrick/_lanes/cs:/mnt/host/d/git/primebrick/_lanes/cs:ro',
      'primebrick-cs-dev-demo:dev', 'bash', '-c', 'sleep 30']);
  } catch (e) { return 'rogue fabrication failed — infrastructure, not doctrine: ' + String(e).slice(0, 120); }
  try {
    const r = devstackRun(['doctor']);
    const rogueLine = r.out.split('\n').find((l) => l.includes(ROGUE)) ?? '';
    if (!rogueLine) return 'the fabricated container is invisible to doctor';
    if (!/NON CONFORME/i.test(rogueLine)) return 'the UAT violation is not flagged — the detector is a decoration: ' + rogueLine.slice(0, 140);
    if (!/bind/i.test(rogueLine)) return 'the verdict does not name the bind violation: ' + rogueLine.slice(0, 140);
    return true;
  } finally {
    try { docker(['rm', '-f', ROGUE]); } catch { /* cleanup best effort */ }
  }
});

check('V5: the V section leaves no residue behind', () => {
  const stray = containers().filter((n) => n === 'spec-v4-rogue');
  if (stray.length) return 'residue: ' + stray.join(', ');
  return true;
});

// ─── runner ────────────────────────────────────────────────────────────────




for (const [name, fn] of CHECKS) {
  try {
    const r = await fn();
    if (r === true) {
      console.log('GREEN  ' + name);
    } else {
      failures++;
      console.log('RED    ' + name + ' — ' + r);
    }
  } catch (e) {
    failures++;
    console.log('RED    ' + name + ' — threw: ' + e.message);
  }
}

console.log('\n' + (CHECKS.length - failures) + '/' + CHECKS.length + ' GREEN');
process.exit(failures ? 1 : 0);
