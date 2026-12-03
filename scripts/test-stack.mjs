#!/usr/bin/env node
/**
 * test-stack — governed lifecycle for the PREVIEW test host (fe only).
 *
 * Dottrina (user-ratified 2025-12-03): massive post-TOC e2e runs NEVER go
 * against dev-HMR — they run against `vite preview` serving the same build
 * that ships to production. HMR tests stay mandatory for the TOC RED→GREEN
 * loop only (single spec workers=1 or subsets ≤10 tests, one at a time).
 *
 * Same guarantees as dev-stack.mjs (its mirror for dev):
 *   - state file per service (pid + port + cmdline) in temp/dev/
 *   - idempotent start — a service already listening is never duplicated
 *   - stop kills the whole process TREE (taskkill /T /F)
 *   - headed window with tee.exe log (same byte-level recipe, launcher .ps1)
 *   - no orphans: anything this script starts is tracked and killable
 *
 * Services: fe-preview only — BE/microservices stay on the dev-stack.
 * The preview serves the production build; `start` refuses to serve a
 * missing build and `--build` forces a rebuild first (stale preview =
 * false test results — correctness over speed).
 *
 *   node test-stack.mjs start [--build]   build (optional) + start fe-preview
 *   node test-stack.mjs stop              tree-kill
 *   node test-stack.mjs restart [--build]
 *   node test-stack.mjs status
 */
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const STATE_DIR = resolve(ROOT, 'temp', 'dev');
const LOG_DIR = resolve(ROOT, 'temp', 'logs');
const isWin = process.platform === 'win32';

const SVC = { name: 'fe-preview', dir: resolve(ROOT, 'primebrick-fe-v3'), port: 4173 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stateFile = resolve(STATE_DIR, `${SVC.name}.json`);
const readState = () => { try { return JSON.parse(readFileSync(stateFile, 'utf8')); } catch { return null; } };

function portOpen(port) {
	return new Promise((res) => {
		const s = net.connect(port, '127.0.0.1');
		s.once('connect', () => { s.destroy(); res(true); });
		s.once('error', () => res(false));
		setTimeout(() => { s.destroy(); res(false); }, 1500);
	});
}

function treeKill(pid) {
	try {
		if (isWin) execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', timeout: 15000 });
		else process.kill(-pid, 'SIGKILL');
	} catch { /* already dead */ }
}

function processTable() {
	if (!isWin) return [];
	try {
		const out = execFileSync('powershell', ['-NoProfile', '-Command',
			"Get-CimInstance Win32_Process | Select-Object ProcessId,Name,CommandLine | ConvertTo-Json -Compress"],
			{ encoding: 'utf8', timeout: 15000, maxBuffer: 32 * 1024 * 1024 });
		const rows = JSON.parse(out || '[]');
		return (Array.isArray(rows) ? rows : [rows]).map((r) => ({ pid: r.ProcessId, name: r.Name || '', cmd: r.CommandLine || '' }));
	} catch { return []; }
}

async function ensureTee() {
	const wellKnown = 'C:\\Program Files\\Git\\usr\\bin';
	if (existsSync(resolve(wellKnown, 'tee.exe'))) process.env.PATH = wellKnown + ';' + (process.env.PATH || '');
}

function runBuild() {
	console.log('[test-stack] building production bundle (prebuild chain: all checks)…');
	const r = spawn(isWin ? 'cmd.exe' : 'sh', isWin ? ['/c', 'pnpm build'] : ['-c', 'pnpm build'],
		{ cwd: SVC.dir, stdio: 'inherit', windowsVerbatimArguments: true });
	return new Promise((res, rej) => r.on('exit', (code) => code === 0 ? res() : rej(new Error(`build failed (${code})`))));
}

async function start(forceBuild) {
	if (await portOpen(SVC.port)) { console.log(`${SVC.name}: port ${SVC.port} already listening — never duplicated`); return; }
	const buildDir = resolve(SVC.dir, 'build');
	if (forceBuild || !existsSync(buildDir)) await runBuild();
	await ensureTee();
	mkdirSync(STATE_DIR, { recursive: true });
	mkdirSync(LOG_DIR, { recursive: true });
	const log = resolve(LOG_DIR, `${SVC.name}.log`);
	const launcher = resolve(STATE_DIR, `${SVC.name}.ps1`);
	writeFileSync(launcher,
		`﻿$host.ui.RawUI.WindowTitle='FE-PREVIEW — primebrick test'\r\n` +
		`Set-Location '${SVC.dir}'\r\n` +
		`$env:FORCE_COLOR='1'\r\n` +
		`[Console]::OutputEncoding = [Text.Encoding]::UTF8\r\n` +
		`cmd /c "chcp 65001 >nul & npx vite preview --port ${SVC.port} --strictPort 2>&1 | tee.exe ${log}"\r\n` +
		`Write-Host ''; Read-Host 'service exited — premi invio per chiudere'\r\n`);
	spawn('cmd.exe', ['/c', `start "FE-PREVIEW — primebrick test" powershell -NoProfile -ExecutionPolicy Bypass -File ${launcher}`],
		{ stdio: 'ignore', windowsVerbatimArguments: true }).unref();
	let pid = null;
	for (let i = 0; i < 40 && !pid; i++) {
		await sleep(250);
		const p = processTable().find((x) => /powershell\.exe$/i.test(x.name) && x.cmd.includes(launcher));
		if (p) pid = p.pid;
	}
	if (!pid) { console.error('FAILED — powershell launcher never appeared'); process.exit(1); }
	writeFileSync(stateFile, JSON.stringify({ pid, port: SVC.port, dir: SVC.dir, cmd: 'vite preview', started_at: new Date().toISOString(), log }, null, 1));
	for (let i = 0; i < 60; i++) { if (await portOpen(SVC.port)) break; await sleep(500); }
	console.log(`${SVC.name}: pid ${pid} — http://localhost:${SVC.port} ${await portOpen(SVC.port) ? 'UP' : 'not yet answering (check log)'}`);
}

async function stop() {
	const st = readState();
	if (!st) { console.log(`${SVC.name}: no state file — nothing tracked`); return; }
	treeKill(st.pid);
	console.log(`${SVC.name}: tree killed (pid ${st.pid})`);
}

const cmd = process.argv[2];
const forceBuild = process.argv.includes('--build');
if (cmd === 'start') await start(forceBuild);
else if (cmd === 'stop') await stop();
else if (cmd === 'restart') { await stop(); await sleep(1000); await start(forceBuild); }
else if (cmd === 'status') {
	const st = readState();
	console.log(`${SVC.name}: ${await portOpen(SVC.port) ? 'UP' : 'DOWN'}${st ? ` (tracked pid ${st.pid}, started ${st.started_at})` : ' (untracked)'}`);
} else console.error(`unknown command '${cmd}' — start|stop|restart|status`);
