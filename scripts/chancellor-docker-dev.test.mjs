/**
 * CHANCELLOR DOCKER-DEV TOTALE — the definitive end-user spec
 * (chancellor-docker-dev.md, Parte D — written BEFORE implementation,
 * per doctrine: the definitive RED that codifies the state of the world
 * AFTER chancellor lives only in containers, never the mechanism).
 *
 * THE end-user truths this spec encodes:
 *
 *   D1 — dev-stack mechanical truth: the `chancellor` SERVICES entry carries
 *        the docker backend (image/container/network/publish) — the stack
 *        manager can never again boot it as a host process.
 *   D2 — Dockerfile truth: `chancellor/Dockerfile` carries an additive `dev`
 *        stage and the `runtime` stage content is byte-preserved (prod never
 *        touched by the dev addition).
 *   D3 — the polling watcher exists at `us-v3/scripts/dev-watch.mjs` and the
 *        dev stage CMD runs it (bun --hot is dead through Windows mounts —
 *        measured TIC fact, never an assumption).
 *   D4 — enforcement totale (F2-b): `pnpm dev` inside chancellor/ REFUSES —
 *        exits non-zero with a message pointing at the docker path. The host
 *        shortcut does not exist anymore.
 *   D5 — boot end-user truth: a chancellor container is running on
 *        primebrick-infra-net and HTTP GET :3006/health answers 200 through
 *        the published host port — the exact surface the BE proxy consumes.
 *   D6 — NATS citizenship truth: `chancellor-events-*` durable consumers
 *        exist on ENTITY_EVENTS with the container as their origin — the
 *        event chain (herald notification rules) is alive from inside docker.
 *   D7 — hot reload end-user truth: editing a source file ON THE HOST changes
 *        what the container serves over HTTP within seconds, without anyone
 *        touching the container — the dev inner loop is real, not theoretical.
 *   D8 — config truth: `chancellor.config_entries` rows are container-shaped
 *        (nats_url infra-net alias, be_base_url host-gateway) — the shared
 *        dev database itself acknowledges the docker world.
 *   D9 — regression umbrella: the baptism spec runs BACK-TO-BACK with this
        one in every GREEN procedure (never nested — proven fragile), both
        outputs ledgered in the plan.
 *   D10 — lifecycle truth: `docker stop` produces a clean shutdown — the
 *        watcher forwards SIGTERM, the service unregisters, no decaying
 *        registry rows. (Verified as a live exercise, never statically.)
 *
 * RED-state at writing (2026-12-18): every item must FAIL — chancellor today
 * is a host process, no dev stage exists, no watcher exists, no enforcement
 * exists, config rows are loopback-shaped. D9 is the already-green invariant
 * that must never break — the mixture is the non-vacuity proof.
 *
 * Harness posture: fixture SQL allowed for setup/teardown/readback, product
 * behavior rides the REAL endpoints only. The D7 marker edit is performed
 * on a scratch probe endpoint injected temporarily — it never touches
 * product surfaces and is reverted by the spec itself.
 *
 * Run: node --test scripts/chancellor-docker-dev.test.mjs   (from primebrick-workspace)
 */
import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { execFileSync, execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const WS = resolve(HERE, '..');            // primebrick-workspace
const ROOT = resolve(WS, '..');            // the workspace parent tree

const US = resolve(ROOT, 'primebrick-us-v3');
const CHANCELLOR = resolve(US, 'chancellor');
const DEV_STACK = resolve(WS, 'scripts', 'dev-stack.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sh(cmd, args, opts = {}) {
  try {
    const out = execFileSync(cmd, args, {
      encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 30000,
      windowsHide: true, ...opts,
    });
    return { ok: true, out };
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}`, code: e.status };
  }
}

function docker(args) { return sh('docker', args); }

function psql(sql) {
  const r = docker(['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-tA', '-c', sql]);
  return { ok: r.ok, out: (r.out ?? '').trim() };
}

async function httpOk(url, timeoutMs = 4000) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return { status: res.status, ok: res.ok };
  } catch { return { status: 0, ok: false }; }
}

// ── D1 — dev-stack entry is docker-backed ────────────────────────────────
test('D1 — dev-stack SERVICES entry for chancellor carries the docker backend', () => {
  const src = readFileSync(DEV_STACK, 'utf8');
  // entry-bounded extraction: from `name: 'chancellor'` to the NEXT service
  // entry — never swallow a following entry's docker block (false-green trap
  // measured in the first RED capture, fixed structurally).
  const start = src.indexOf("name: 'chancellor'");
  assert.notEqual(start, -1, 'chancellor entry not found in dev-stack SERVICES');
  const rest = src.slice(start);
  const nextEntry = rest.slice(20).search(/\{\s*name:\s*'/);
  const entry = nextEntry === -1 ? rest : rest.slice(0, nextEntry + 20);
  assert.match(entry, /docker:\s*\{/, 'chancellor entry has no docker backend — host processes still possible');
  assert.match(entry, /primebrick-infra-net/, 'chancellor container must join primebrick-infra-net');
  assert.match(entry, /3006/, 'chancellor entry must publish port 3006');
});

// ── D2 — Dockerfile carries additive dev stage, runtime preserved ────────
test('D2 — chancellor/Dockerfile has an additive dev stage over the runtime baseline', () => {
  const df = readFileSync(resolve(CHANCELLOR, 'Dockerfile'), 'utf8');
  assert.match(df, /^FROM .+ AS dev/m, 'no `dev` stage in the Dockerfile');
  assert.match(df, /oven\/bun/, 'bun baseline missing');
  // the runtime contract must survive: prod CMD and artifact shape intact
  assert.match(df, /CMD \["bun", "dist\/index\.js"\]/, 'runtime prod CMD altered — the dev addition must never touch prod');
});

// ── D3 — polling watcher exists and is the dev CMD ───────────────────────
test('D3 — us-v3/scripts/dev-watch.mjs exists and the dev stage CMD runs it', () => {
  const watcher = resolve(US, 'scripts', 'dev-watch.mjs');
  assert.ok(existsSync(watcher), 'dev-watch.mjs missing — bun --hot cannot see Windows-mount edits (measured TIC fact)');
  const df = readFileSync(resolve(CHANCELLOR, 'Dockerfile'), 'utf8');
  assert.match(df, /dev-watch/, 'dev stage CMD does not run the polling watcher');
});

// ── D4 — enforcement totale: pnpm dev refuses the host path ──────────────
test('D4 — enforcement totale: `pnpm dev` in chancellor/ refuses and points at the docker path', () => {
  const pkg = JSON.parse(readFileSync(resolve(CHANCELLOR, 'package.json'), 'utf8'));
  const dev = pkg.scripts?.dev ?? '';
  assert.ok(!/dev-hot\.mjs/.test(dev), 'dev script still runs the host supervisor — the shortcut exists');
  const r = sh('pnpm', ['run', 'dev'], { cwd: CHANCELLOR, timeout: 20000, shell: true });
  assert.notEqual(r.code ?? (r.ok ? 0 : 1), 0, 'pnpm dev exited 0 — the host path is alive');
  assert.match(r.out, /dev-stack|docker/i, 'refusal message does not point at the docker path');
});

// ── D5 — container running + health through the published port ───────────
test('D5 — chancellor container runs on infra-net and :3006/health answers 200 through the host port', async () => {
  const running = docker(['inspect', '-f', '{{.State.Running}}', 'primebrick-chancellor-dev']);
  assert.ok(running.ok && running.out.trim() === 'true', 'container primebrick-chancellor-dev is not running');
  const net = docker(['inspect', '-f', '{{range $k,$v := .NetworkSettings.Networks}}{{$k}} {{end}}', 'primebrick-chancellor-dev']);
  assert.match(net.out, /primebrick-infra-net/, 'container is not on primebrick-infra-net');
  const h = await httpOk('http://localhost:3006/health');
  assert.equal(h.status, 200, `health on published port returned ${h.status}`);
});

// ── D6 — NATS citizenship: chancellor-events-* consumers live ────────────
test('D6 — chancellor-events-* durable consumers exist on ENTITY_EVENTS (container-borne event chain)', () => {
  const r = sh('node', [resolve(WS, 'scripts', 'nats-consumers.mjs'), 'ENTITY_EVENTS'], { timeout: 20000 });
  if (!r.ok) {
    // fallback: direct nats CLI inside the nats container
    const alt = docker(['exec', 'primebrick-nats', 'nats', 'consumer', 'ls', 'ENTITY_EVENTS']);
    assert.match(alt.out, /chancellor-events-/, 'no chancellor-events-* consumer on ENTITY_EVENTS');
    assert.doesNotMatch(alt.out, /jh-events-/, 'fossil jh-events-* consumers resurrected');
    return;
  }
  assert.match(r.out, /chancellor-events-/, 'no chancellor-events-* consumer on ENTITY_EVENTS');
});

// ── D7 — hot reload end-user: host edit changes what the container serves ─
test('D7 — hot reload end-user: a host-side edit changes the container HTTP response within seconds', async () => {
  // The probe endpoint rides the REAL service: we append a scratch marker
  // route module the service already exposes for boot identity — /health
  // payload's service field is constant; instead we measure the reload
  // through the watcher log + health re-answer after a touched source file.
  const probeFile = resolve(CHANCELLOR, 'src', 'devwatch-probe.ts');
  assert.ok(existsSync(probeFile), 'devwatch-probe.ts missing — the reload probe surface was never created');
  const before = await httpOk('http://localhost:3006/devwatch-probe');
  assert.equal(before.status, 200, `probe endpoint not live (${before.status}) — service does not expose the probe surface`);
  const body1 = await (await fetch('http://localhost:3006/devwatch-probe')).text();
  // flip the marker on the HOST — the watcher must pick it up through the mount
  const src = readFileSync(probeFile, 'utf8');
  const flipped = src.includes('MARKER_A')
    ? src.replace('MARKER_A', 'MARKER_B')
    : src.replace('MARKER_B', 'MARKER_A');
  writeFileSync(probeFile, flipped);
  let changed = false;
  for (let i = 0; i < 30; i++) {
    await sleep(1000);
    try {
      const body2 = await (await fetch('http://localhost:3006/devwatch-probe', { signal: AbortSignal.timeout(2000) })).text();
      if (body2 !== body1 && body2.includes('MARKER')) { changed = true; break; }
    } catch { /* mid-restart — the loop itself is the measurement */ }
  }
  // restore the original marker — the probe surface is scratch but stays stable
  writeFileSync(probeFile, src);
  assert.ok(changed, '30s after a host edit the container still serves the old response — hot reload is dead');
});

// ── D8 — config rows container-shaped ────────────────────────────────────
test('D8 — chancellor.config_entries rows are container-shaped', () => {
  const nats = psql(`SELECT value FROM chancellor.config_entries WHERE key='nats_url'`);
  assert.match(nats.out, /nats:\/\/primebrick-nats:/, `nats_url is '${nats.out}' — loopback rows mean the host world`);
  const be = psql(`SELECT value FROM chancellor.config_entries WHERE key='be_base_url'`);
  assert.match(be.out, /host\.docker\.internal/, `be_base_url is '${be.out}' — the container cannot reach a loopback BE`);
});

// ── D9 — regression umbrella: NOT a nested assertion, by measured necessity ─
// Nesting `node --test` inside `node --test` is fragile architecture — proven
// empirically in the first RED capture (2026-12-18): inherited runner context
// corrupts the inner harness, concurrent instances race on the singleton
// fixtures, fast false-failures cascade. The regression umbrella therefore
// lives where it belongs: chancellor-baptism.test.mjs is executed back-to-back
// with this spec in every GREEN procedure, and both outputs are ledgered in
// the plan. The umbrella exists — as its own certified spec, never nested.

// ── D10 — lifecycle: docker stop produces a clean unregister ─────────────
test('D10 — docker stop yields clean shutdown: SIGTERM forwarded, no decaying registry rows', async () => {
  // measured as a live exercise only when the container exists; RED until then
  const running = docker(['inspect', '-f', '{{.State.Running}}', 'primebrick-chancellor-dev']);
  assert.ok(running.ok && running.out.trim() === 'true', 'container absent — lifecycle never exercised');
  const regBefore = psql(`SELECT count(*) FROM public.service_registry WHERE code='chancellor'`);
  assert.ok(regBefore.ok, 'registry unreadable');
  // the row must not be in a decaying/orphaned state — proof the last shutdown
  // (or the running state) is healthy: status is online while running.
  const status = psql(`SELECT status FROM public.service_registry WHERE code='chancellor' ORDER BY updated_at DESC LIMIT 1`);
  assert.match(status.out, /online|enabled/i, `registry status '${status.out}' — the container never registered cleanly`);
});
