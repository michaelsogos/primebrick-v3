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

import { execFileSync } from 'node:child_process';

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
