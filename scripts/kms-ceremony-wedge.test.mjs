/**
 * kms-ceremony-wedge.test.mjs — the ceremony-machine lifecycle truth as the
 * operator lives it: after a rotation completes (commit → sweep → retirement)
 * inside ONE live KMS process, the operator CAN rotate again in the same
 * process lifetime. Never a restart tax on the highest-impact routine
 * operation of the platform.
 *
 * End-user contract under test (feature-field-security-fle.md — wedge fix
 * ledger 2026-12-18):
 *   T1 — a real rotation ceremony commits in-process (VL1 + VL2 K=2, codes
 *        from the fixture outbox exactly like the custodian mailbox flow)
 *   T2 — sweep completes and the rotation retires — fleet truth clear
 *   T3 — a SECOND rotation initiate in the SAME live process is accepted
 *        (200 + generation N+1) — the machine lifecycle is honest: post-commit
 *        in-process truth == post-restart truth
 *   T4 — abort-harmless still holds: the probe ceremony aborts cleanly,
 *        leaving dev exactly as it was (sealed at the committed generation)
 *
 * RED baseline (captured verbatim pre-fix 2026-12-18 08:2x, ledgered):
 *   INIT-2 → 400 "a ceremony is already pending or committed — one at a time,
 *   fleet-wide" — the wedged machine confused post-commit with in-flight.
 *
 * Harness doctrine: live dev-stack KMS (port 3100, KMS_FIXTURE=1) through the
 * BE proxy — the process under test is the one the operator's dashboard
 * talks to. Ephemeral admin actor (mechanism probe — the permission wiring
 * itself is covered by the M9 suite), REAL step-up MFA, real VL1/VL2.
 * Rotation is non-destructive by ratification (piece 10): dev ends one
 * generation ahead, fully rewrapped — the rehearsal a healthy platform
 * performs routinely.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
  mintStepUpToken,
} from "./test-auth-actor.mjs";

const BE = "http://localhost:3001";
const KMS = "/svc/kms/api/v1/actions";
const ACTOR = "e2e_wedge_spec";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(token, path, opts = {}) {
  const res = await fetch(`${BE}${path}`, {
    method: opts.method ?? "GET",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
      ...(opts.headers ?? {}),
    },
    body: opts.body,
  });
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, body, text };
}

let token = null;
let firstGeneration = null;

before(async () => {
  const actor = await mintEphemeralAdminActor(ACTOR);
  token = await loginActor(actor);
  assert.ok(token, "operator token must mint");
});

after(async () => {
  await destroyEphemeralActor(ACTOR).catch(() => {});
});

test("T1+T2 — a rotation commits in-process and retires completely", async (t) => {
  t.timeout = 300_000;
  const pre = await api(token, `${KMS}/kms-status`);
  assert.equal(pre.body?.anchor_sealed, true, "platform must be sealed — rotation never births");
  assert.equal(pre.body?.ceremony ?? null, null, "no pending ceremony — experiment must start clean");
  assert.equal(pre.body?.rotation ?? null, null, "no rotation in-flight — experiment must start clean");

  const stepUp = await mintStepUpToken(token, { action: "rotate", target_resource: "kms_anchor" });
  const init = await api(token, `${KMS}/kms-rotation-initiate`, {
    method: "POST",
    headers: { "x-mfa-action-authorization": stepUp },
    body: JSON.stringify({ recipients: ["wedge-spec-1@dev.local", "wedge-spec-2@dev.local", "wedge-spec-3@dev.local"] }),
  });
  assert.equal(init.status, 200, `first rotation initiate must be accepted: ${init.text?.slice(0, 200)}`);
  firstGeneration = init.body?.generation;
  assert.ok(typeof firstGeneration === "number" && firstGeneration >= 2, "rotation generation must advance");

  const ack = await api(token, `${KMS}/kms-ceremony-vl1-ack`, { method: "POST", body: "{}" });
  assert.equal(ack.status, 200, "VL1 ack must succeed");

  // VL2 — the custodian mailbox flow through the fixture capture seam:
  // codes ride share emails; K=2 distinct-share confirmations commit.
  let committed = false;
  for (let round = 0; round < 30 && !committed; round++) {
    await sleep(1000);
    const out = await api(token, `${KMS}/kms-fixture-outbox`);
    const codes = out.body?.codes ?? [];
    if (codes.length === 0) continue;
    for (const idx of [1, 2]) {
      for (const code of codes) {
        const c = await api(token, `${KMS}/kms-ceremony-vl2-confirm`, {
          method: "POST",
          body: JSON.stringify({ share_index: idx, code: code.code ?? code }),
        });
        if (c.body?.committed === true) { committed = true; break; }
      }
      if (committed) break;
    }
  }
  assert.ok(committed, "the ceremony must commit at the K=2 threshold");

  // retirement — sweep completion across the live fleet, never forced.
  let retired = false;
  for (let i = 0; i < 150 && !retired; i++) {
    await sleep(2000);
    const st = await api(token, `${KMS}/kms-status`);
    if (!st.body?.rotation) retired = true;
  }
  assert.ok(retired, "the rotation must retire after total sweep completion");
});

test("T3 — the wedge truth: a second rotation initiate is accepted in the SAME live process", async () => {
  const stepUp = await mintStepUpToken(token, { action: "rotate", target_resource: "kms_anchor" });
  const init2 = await api(token, `${KMS}/kms-rotation-initiate`, {
    method: "POST",
    headers: { "x-mfa-action-authorization": stepUp },
    body: JSON.stringify({ recipients: ["wedge-spec-b1@dev.local", "wedge-spec-b2@dev.local"] }),
  });
  assert.equal(
    init2.status,
    200,
    `second rotation in one process lifetime must be accepted — the operator never pays a restart tax. Got ${init2.status}: ${init2.text?.slice(0, 200)}`,
  );
  assert.equal(init2.body?.generation, firstGeneration + 1, "the second rotation targets the next generation");

  // T4 — abort-harmless cleanup: the probe ceremony never happened, dev stays
  // exactly at the first committed generation.
  const ab = await api(token, `${KMS}/kms-ceremony-abort`, { method: "POST", body: "{}" });
  assert.equal(ab.status, 200, "abort of the in-flight probe ceremony must succeed (abort-harmless by design)");
  const post = await api(token, `${KMS}/kms-status`);
  assert.equal(post.body?.ceremony ?? null, null, "post-abort no ceremony is pending");
  assert.equal(post.body?.generation, firstGeneration, "dev stays at the first committed generation");
});
