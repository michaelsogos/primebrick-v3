/**
 * go-decimal-boilerplate.spec — GO-W01 scaffold wave, authoring-boilerplate
 * end-user contract for `primebrick-decimal-go` (go lane).
 *
 * THE END-USER HERE IS THE LIBRARY AUTHOR. The result codified: after
 * cloning the repo, the author finds the complete authoring machinery —
 * pinned toolchain, enforcement chain, gitflow physically wired, CI — and:
 *
 *   A. the layout is complete and honest (module path carries the /v3
 *      suffix — Go semantic import versioning physics: the first release
 *      is train-aligned 3.0.0, and Go requires vN≥2 majors in the path);
 *   B. gitflow is not a document but a physical gate — direct commits on
 *      develop are REJECTED, work on feature/* passes (positive controls
 *      in a throwaway clone, never the real one);
 *   C. the chain runs green on the clean scaffold inside the pinned dev
 *      container — and goes RED on each injected violation class (positive
 *      controls on probe copies inside ephemeral containers: a chain that
 *      cannot fail proves nothing);
 *   D. the CI fabrication machinery exists, pinned exact, carrying the
 *      postgres service — the future PG-parity oracle, same shape as the
 *      rust decimal lane (decimal-rs ci.yml precedent).
 *
 * RED at writing: the lane clone does not even exist yet — every check fails.
 * GREEN post-scaffold: all pass in this session.
 *
 * Harness doctrine: spec probe containers are ephemeral (--rm), labelled
 * prime-bricks-specs, never touch the real checkout — violations are
 * injected into in-container copies only.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';

const LANE = 'D:/git/primebrick/_lanes/go';
const REPO = `${LANE}/primebrick-decimal-go`;
const HOOKTEST = `${LANE}/primebrick-decimal-go-hooktest`;
const IMAGE = 'primebrick-decimal-go:dev';

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, evidence) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; failures.push(name); console.log(`  FAIL ${name} — ${evidence}`); }
}
function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {
    encoding: 'utf8', timeout: opts.timeout ?? 30000, cwd: opts.cwd,
    env: { ...process.env, MSYS_NO_PATHCONV: '1', ...(opts.env ?? {}) },
    windowsHide: true,
  });
  return { code: r.status, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() };
}
const git = (args, cwd) => run('git', args, { cwd });
const docker = (args, timeout = 120000) => run('docker', args, { timeout });

// ── cleanup of a previous interrupted run — the hooktest clone is transient ─
if (existsSync(HOOKTEST)) rmSync(HOOKTEST, { recursive: true, force: true });

console.log('A — layout: the authoring structure the author finds after cloning');
{
  const files = [
    'go.mod', 'decimal.go', 'decimal_test.go', 'Dockerfile', '.dockerignore',
    '.gitattributes', '.gitignore', 'AGENTS.md', 'README.md', 'VERSION',
    'scripts/chain.sh', 'scripts/chain-container.sh', '.github/workflows/ci.yml',
  ];
  const missing = files.filter((f) => !existsSync(`${REPO}/${f}`));
  check('A1 authoring layout complete in lane clone', existsSync(REPO) && missing.length === 0,
    existsSync(REPO) ? `missing: ${missing.join(', ') || '(repo dir missing)'}` : `${REPO} does not exist`);

  let gomod = '';
  try { gomod = readFileSync(`${REPO}/go.mod`, 'utf8'); } catch { /* absent */ }
  check('A2 module path carries /v3 + go directive exact 1.27.5',
    gomod.includes('module github.com/michaelsogos/primebrick-decimal-go/v3') && /^go 1\.27\.5$/m.test(gomod),
    `go.mod head: ${gomod.split('\n').slice(0, 4).join(' | ') || '(absent)'}`);

  let version = '';
  try { version = readFileSync(`${REPO}/VERSION`, 'utf8').trim(); } catch { /* absent */ }
  check('A3 VERSION sentinel declares the train-aligned first release 3.0.0', version === '3.0.0', `VERSION='${version}'`);
}

console.log('B — gitflow: physical enforcement, never documentation');
{
  const lsRemote = git(['ls-remote', '--heads', 'origin', 'develop'], REPO);
  check('B1 develop exists on origin', lsRemote.code === 0 && lsRemote.out.includes('refs/heads/develop'),
    `ls-remote: rc=${lsRemote.code} out=${lsRemote.out.slice(0, 120)}`);

  const hooksPath = git(['config', 'core.hooksPath'], REPO).out;
  check('B2 governed hooks wired in lane clone (core.hooksPath → sibling sdk)',
    hooksPath.replace(/\\/g, '/') === '../primebrick-v3-sdk/tools/githooks', `core.hooksPath='${hooksPath}'`);

  // B3/B4 — positive controls in a throwaway clone placed as a lane sibling,
  // so the relative hooksPath resolves exactly like the real clone.
  const clone = git(['clone', '--quiet', REPO, HOOKTEST], LANE);
  if (clone.code !== 0) {
    check('B3 positive control: commit on develop physically REJECTED', false, `throwaway clone failed: ${clone.err.slice(0, 150)}`);
    check('B4 positive control: commit on feature/* accepted (non-vacuity of B3)', false, 'throwaway clone failed');
  } else {
    run('bun', ['../primebrick-v3-sdk/tools/gitflow.ts', 'install-hooks'], { cwd: HOOKTEST });
    git(['config', 'user.email', 'spec@probe.local'], HOOKTEST);
    git(['config', 'user.name', 'spec probe'], HOOKTEST);

    git(['checkout', '--quiet', 'develop'], HOOKTEST);
    run('sh', ['-c', 'echo probe >> PROBE.md && git add PROBE.md'], { cwd: HOOKTEST });
    const onDevelop = git(['commit', '-m', 'probe: must be rejected'], HOOKTEST);
    check('B3 positive control: commit on develop physically REJECTED',
      onDevelop.code !== 0 && (onDevelop.err + onDevelop.out).includes('MERGE-ONLY'),
      `rc=${onDevelop.code} out=${(onDevelop.err + onDevelop.out).slice(0, 150)}`);

    git(['checkout', '--quiet', '-b', 'feature/probe-legal'], HOOKTEST);
    const onFeature = git(['commit', '-m', 'probe: legal on a work branch'], HOOKTEST);
    check('B4 positive control: commit on feature/* accepted (non-vacuity of B3)',
      onFeature.code === 0, `rc=${onFeature.code} out=${(onFeature.err + onFeature.out).slice(0, 150)}`);

    rmSync(HOOKTEST, { recursive: true, force: true });
  }
  check('B5 hooktest throwaway cleaned up', !existsSync(HOOKTEST), 'residual throwaway clone');

  const audit = run('bun', ['../primebrick-v3-sdk/tools/gitflow.ts', 'audit'], { cwd: REPO });
  check('B6 gitflow audit green in lane clone', audit.code === 0,
    `rc=${audit.code} out=${(audit.out + audit.err).slice(0, 200)}`);
}

console.log('C — chain: green on the scaffold, red on every violation class');
{
  const img = docker(['image', 'inspect', IMAGE]);
  check('C1 dev image primebrick-decimal-go:dev exists', img.code === 0, 'image absent — docker build required');

  if (img.code === 0) {
    const green = run('bash', ['scripts/chain-container.sh'], { cwd: REPO, timeout: 600000 });
    check('C2 chain GREEN on the clean scaffold (chain-container.sh rc=0)', green.code === 0,
      `rc=${green.code} tail=${(green.out + green.err).slice(-300)}`);

    // positive controls — probe copies inside ephemeral containers, specs label.
    const probe = (name, inject) => {
      const r = docker([
        'run', '--rm', '--label', 'com.docker.compose.project=prime-bricks-specs',
        '-v', 'D:/git/primebrick:/ws',
        '-v', 'primebrick-go-modcache:/go-modcache',
        '-v', 'primebrick-go-buildcache:/go-buildcache',
        '-e', 'GOMODCACHE=/go-modcache', '-e', 'GOCACHE=/go-buildcache',
        '-w', '/ws/_lanes/go/primebrick-decimal-go',
        IMAGE, 'bash', '-c',
        `set -e; cp -r . /tmp/probe; cd /tmp/probe; rm -rf .git; ${inject}; bash scripts/chain.sh`,
      ], 600000);
      return r;
    };

    const fmt = probe('fmt', `printf 'package decimal\\n\\nfunc   BadlyFormatted( )  int { return 1 }\\n' > badfmt.go`);
    check('C3 positive control: gofmt violation turns the chain RED',
      fmt.code !== 0, `rc=${fmt.code} — chain passed with malformed code, vacuity!`);

    const json = probe('json', `printf 'package decimal\\n\\nimport _ "encoding/json"\\n' > wireencoding.go`);
    check('C4 positive control: encoding/json import turns arch-lint RED',
      json.code !== 0 && (json.out + json.err).includes('arch-lint'),
      `rc=${json.code} tail=${(json.out + json.err).slice(-200)}`);

    const dep = probe('dep', `printf 'package decimal\\n\\nimport _ "github.com/google/uuid"\\n' > usesexternal.go && go mod tidy`);
    check('C5 positive control: external dependency turns arch-lint RED (leaf zero-dep invariant)',
      dep.code !== 0 && (dep.out + dep.err).includes('arch-lint'),
      `rc=${dep.code} tail=${(dep.out + dep.err).slice(-200)}`);

    const status = git(['status', '--porcelain'], REPO);
    check('C6 checkout stays clean after chain — zero artifacts on NTFS', status.out === '',
      `dirty: ${status.out.slice(0, 200)}`);

    const orphans = docker(['ps', '-a', '--filter', `ancestor=${IMAGE}`, '--format', '{{.Names}}']);
    check('C7 zero leftover chain containers', orphans.code === 0 && orphans.out === '',
      `leftover: ${orphans.out}`);
  } else {
    for (const n of ['C2 chain', 'C3 fmt control', 'C4 json control', 'C5 dep control', 'C6 clean checkout', 'C7 no orphans'])
      check(n, false, 'image missing — chain controls not runnable');
  }
}

console.log('D — fabrication machinery: CI pinned exact, oracle-shaped');
{
  let ci = '';
  try { ci = readFileSync(`${REPO}/.github/workflows/ci.yml`, 'utf8'); } catch { /* absent */ }
  check('D1 ci.yml exists', ci.length > 0, 'absent');
  check('D2 no floating pins — go-version exact 1.27.5, zero @latest',
    ci.includes('1.27.5') && !ci.includes('@latest') && !ci.includes('go-version: ^'),
    `pins: ${(ci.match(/go-version.*/g) ?? []).join(' | ') || '(none found)'}`);
  check('D3 postgres oracle service present (future PG-parity harness shape)',
    /services:[\s\S]*postgres:/m.test(ci), 'no postgres service block');
}

console.log('');
console.log(`go-decimal-boilerplate spec: ${pass} pass, ${fail} fail`);
if (failures.length) console.log(`failures: ${failures.join(' | ')}`);
process.exit(fail === 0 ? 0 : 1);
