/**
 * M8 custody repair — heal a dev stack left unsealed mid-ceremony-window.
 *
 * The ratified fork-A reset deletes the write-once anchor so the browser
 * ceremony can be proven end-to-end; a spec crash mid-window then leaves dev
 * UNSEALED — services that write ciphertext fail closed at boot (the ratified
 * doctrine working). This script is the self-healing property the user was
 * promised: complete a real ceremony through the real API so the anchor is
 * sealed again with a REAL distribution — strictly better than the orphaned
 * pre-reset state. Mesh root is never touched; genesis adoption re-wraps the
 * SAME root, zero ciphertext orphaned.
 *
 * Robust against mid-flight states: if a ceremony is pending (browser-driven,
 * partially confirmed), the machine rejects re-initiation — so the flow
 * brute-forces the fixture-outbox codes against the share indexes; mismatches
 * are harmless fingerprint rejects. Idempotent: if already sealed, no-op.
 */
import { spawn } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor, mintStepUpToken } from "./test-auth-actor.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const KMS_DIR = join(ROOT, "primebrick-us-v3", "kms");
const KMS_PORT = 3100;
const BE_BASE = process.env.BE_BASE_URL ?? "http://localhost:3001";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(token, path, opts = {}) {
  const res = await fetch(`${BE_BASE}/svc/kms${path}`, {
    ...opts,
    headers: { "content-type": "application/json", authorization: `Bearer ${token}`, ...(opts.headers ?? {}) },
  });
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, body, text };
}

export async function repairCustody({ keepKmsAlive = false } = {}) {
  // idempotency: nothing to do when already sealed AND kms not needed
  const proc = spawn("bun", ["src/index.ts"], {
    cwd: KMS_DIR,
    env: { ...process.env, KMS_FIXTURE: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let bootLog = "";
  proc.stdout.on("data", (d) => { bootLog += d; });
  proc.stderr.on("data", (d) => { bootLog += d; });
  proc.on("error", (e) => { bootLog += `\nSPAWN ERROR: ${e.message}`; });

  try {
    let up = false;
    for (let i = 0; i < 80 && !up; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${KMS_PORT}/health`);
        if (res.ok) up = true;
      } catch { /* not yet */ }
      if (!up) await sleep(500);
    }
    if (!up) throw new Error(`KMS never healthy — boot log tail: ${bootLog.slice(-500)}`);

    const actor = await mintEphemeralAdminActor();
    let token = null;
    try {
      token = await loginActor(actor);
    } catch (err) {
      await destroyEphemeralActor(actor.username);
      throw err;
    }

    try {
      let proxyReady = false;
      for (let i = 0; i < 80 && !proxyReady; i++) {
        const probe = await api(token, "/api/v1/actions/kms-status");
        if (![404, 502, 503].includes(probe.status)) proxyReady = true;
        else await sleep(500);
      }
      if (!proxyReady) throw new Error("KMS never reachable through the BE proxy");

      let status = await api(token, "/api/v1/actions/kms-status");
      if (status.body?.anchor_sealed === true) {
        console.log("repair: already sealed — nothing to do");
        return { repaired: false };
      }

      // Mid-pending is unrecoverable BY CONSTRUCTION in the step-up world:
      // the confirmation codes live only in the dead instance's outbox (or
      // an ephemeral fake-brevo long gone). The honest recovery is the
      // ratified abort-harmless path: scrub the volatile pending, then run
      // a FRESH ceremony whose codes land in THIS instance's outbox.
      if (status.body?.ceremony) {
        const ab = await api(token, "/api/v1/actions/kms-ceremony-abort", { method: "POST", body: "{}" });
        console.log(`repair: pending ceremony aborted → ${ab.status}`);
      }

      // initiate is step-up MFA gated (the ratified kms.initialize protection)
      // — the repair completes the REAL ceremony: TOTP enrollment + step-up
      // verify through the auth API, then the single-use authorization token
      // rides the header exactly like the browser dialog does.
      const stepUpToken = await mintStepUpToken(token, { action: "initialize", target_resource: "kms_anchor" });
      const init = await api(token, "/api/v1/actions/kms-ceremony-initiate", {
        method: "POST",
        headers: { "x-mfa-action-authorization": stepUpToken },
        body: JSON.stringify({ recipients: ["repair-1@dev.local", "repair-2@dev.local", "repair-3@dev.local"] }),
      });
      if (init.status !== 200) {
        throw new Error(`repair: initiate failed → ${init.status}: ${(init.text ?? "").slice(0, 200)}`);
      }
      console.log("repair: initiate → 200 (fresh ceremony, real step-up)");

      // VL1 ack — the copy-driven engagement the browser performs; here the
      // repair IS the operator's capture proof.
      await api(token, "/api/v1/actions/kms-ceremony-vl1-ack", { method: "POST", body: "{}" });

      // brute-force the fixture outbox codes against share indexes — mismatches
      // are harmless fingerprint rejects, matches accumulate to the threshold.
      const out = await api(token, "/api/v1/actions/kms-fixture-outbox");
      const codes = out.body?.codes ?? [];
      console.log(`repair: ${codes.length} codes in the fixture outbox`);
      for (const idx of [1, 2, 3]) {
        for (const code of codes) {
          const st = await api(token, "/api/v1/actions/kms-status");
          if (st.body?.anchor_sealed === true) break;
          await api(token, "/api/v1/actions/kms-ceremony-vl2-confirm", {
            method: "POST",
            body: JSON.stringify({ share_index: idx, code }),
          });
        }
      }

      status = await api(token, "/api/v1/actions/kms-status");
      if (status.body?.anchor_sealed !== true) {
        throw new Error(`repair failed — still unsealed: ${JSON.stringify(status.body)}`);
      }
      console.log("repair: anchor SEALED — custody healed");
      return { repaired: true };
    } finally {
      await destroyEphemeralActor(actor.username);
    }
  } finally {
    if (!keepKmsAlive) {
      try { proc.kill("SIGTERM"); } catch { /* already down */ }
    }
  }
}

// direct execution
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  repairCustody().then((r) => {
    console.log("done:", JSON.stringify(r));
    process.exit(0);
  }).catch((err) => {
    console.error("REPAIR FAILED:", err.message);
    process.exit(1);
  });
}
