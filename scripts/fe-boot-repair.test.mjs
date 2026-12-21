/**
 * fe-boot-repair — spec RED del risultato END-USER (fe-boot-repair lane).
 *
 * La verità utente di oggi (misurata 2026-12-21): il dev server del frontend
 * NON avvia — la catena predev muore al cancello check-standards e la porta
 * 5173 non risponde mai. L'utente non può aprire l'app, punto.
 *
 * Il risultato end-user ratificato: il comando di boot canonico completa e
 * la porta 5173 serve l'app. Se il server risponde, TUTTA la catena predev
 * (types+standards+stringify+lint) è passata per costruzione — vite parte
 * solo a catena verde.
 *
 * Gate:
 *  F1 — check:standards esce 0 con zero violazioni (il cancello esatto che
 *       uccide il boot oggi — la riparazione si misura qui prima di tutto)
 *  F2 — dev-stack start fe completa senza FAILED e la porta 5173 risponde
 *       HTTP entro il budget di boot — la prova end-to-end che l'utente
 *       può aprire l'app
 *
 * La spec NON riavvia un server già sano: se 5173 risponde prima ancora di
 * iniziare, qualcun altro l'ha avviato — si verifica solo che serva (e la
 * gate F1 resta la misura della riparazione).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execSync } from "node:child_process";

const FE_DIR = "D:/git/primebrick/primebrick-fe-v3";
const PORT = 5173;

const sh = (cmd, cwd, timeoutMs = 240_000) =>
  spawnSync(cmd, { cwd, shell: true, timeout: timeoutMs, encoding: "utf8" });

async function portAnswers(timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://localhost:${PORT}/`, { signal: AbortSignal.timeout(3000) });
      if (res.status > 0) return true;
    } catch { /* not yet */ }
    await new Promise((r) => setTimeout(r, 1500));
  }
  return false;
}

test("F1 — the standards gate that kills boot today passes with zero violations", () => {
  const r = sh("bun ../primebrick-v3-sdk/tools/check-standards.ts src --profile=fe", FE_DIR);
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  assert.equal(
    r.status, 0,
    `check-standards must exit 0 — violations kill the predev chain and the dev server never starts.\n${out.slice(-2000)}`,
  );
  assert.ok(!/violation/i.test(out) || /0 violation/i.test(out), `expected zero violations, got:\n${out.slice(-1500)}`);
});

test("F2 — the canonical boot completes and port 5173 serves the app", { timeout: 300_000 }, async () => {
  const alreadyUp = await portAnswers(2000);
  if (!alreadyUp) {
    const r = sh("node primebrick-workspace/scripts/dev-stack.mjs start fe", "D:/git/primebrick", 240_000);
    const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
    assert.ok(!/FAILED/i.test(out), `dev-stack start fe must not report FAILED — output:\n${out.slice(-2000)}`);
  }
  assert.ok(await portAnswers(120_000), "port 5173 must answer HTTP after the boot — the user opens the app here");
});
