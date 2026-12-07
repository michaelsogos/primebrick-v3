# Bugfix: job-handler loop on MESSAGE_KEY_GENERATION_UNKNOWN

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-us-v3/docs/ai/workflow.md:35-41` | Documentation deep-dive is mandatory before TIC/TOC across every touched repo; docs are the contract, code is proof. | This analysis starts from docs, then verifies against source/runtime. |
| `primebrick-us-v3/docs/ai/workflow.md:53-56` | Before TIC, map domain repos and cite doc findings in the plan by file path. | Touched repos are `primebrick-us-v3` (job-handler) and `primebrick-v3-sdk` (NATS envelope/key provider); receipts are recorded here. |
| `primebrick-us-v3/docs/ai/workflow.md:96-100` | Analysis phase must not modify source files; after a complete plan, execution halts until explicit `PROCEED`. | This turn is TIC/analysis only: no source implementation edits. |
| `primebrick-us-v3/docs/ai/workflow.md:102-121` | TIC is empirical; questions answerable by running code/querying/reading must be answered in TIC and evidence recorded; probes are final specs, not throwaways. | The live loop, DB key material, NATS messages, and service logs must be inspected empirically before proposing implementation. |
| `primebrick-us-v3/docs/ai/workflow.md:127-140` | Behavioral verification must be written as final persistent specs in canonical locations from the first write. | Any RED spec created later must land in the canonical suite, not as a temporary script. |
| `primebrick-us-v3/docs/ai/workflow.md:189-192` | Anomalies are a STOP and must be explained to the user before continuing. | The production/dev loop itself is an anomaly; contradictions found during analysis halt execution and are reported. |
| `primebrick-us-v3/docs/ai/dev-server.md:18-30` | The stack must survive the turn; services must be detached via `primebrick-workspace/scripts/dev-stack.ps1`; logs live under `D:\git\primebrick\temp\logs\`. | Runtime inspection must use dev-stack state/logs rather than guessed terminal output. |
| `primebrick-us-v3/docs/ai/dev-server.md:46-52` | Job Handler runs from `job-handler/` on port 3006 with `bun --hot src/index.ts`. | Port 3006 identifies the live job-handler process. |
| `primebrick-us-v3/docs/ai/dev-server.md:107-128` | Startup diagnosis must inspect canonical service logs; fatal output is a STOP anomaly. | The repeated NATS errors must be read from canonical logs and treated as fatal/anomalous evidence. |
| `primebrick-us-v3/docs/ai/dev-server.md:130-155` | Before touching a server, check the port and classify the owner empirically; user-started processes are never killed. | Any restart required for analysis must first classify the process owner. |
| `primebrick-us-v3/job-handler/docs/dev-guide/index.mdx:31-54` | NATS server is the scheduler; job-handler is sole writer of `jobs.schedule.*`; due messages arrive on `jobs.due.<lane>.job.forward.<uuid>` and the forwarder republishes to the callable subject. | The failing subjects are the due-forwarder trampoline path, so analysis must trace schedule declaration → durable due consumer → forward publish. |
| `primebrick-us-v3/job-handler/docs/dev-guide/index.mdx:155-169` | The due-forwarder performs fire-time auth freshness; both due-lane durable consumers bound redelivery with `maxDeliver: 5`; system lane bypasses auth freshness. | A bounded consumer should not loop forever; repeated generation errors suggest either repeated distinct messages, consumer restart/recreation, or redelivery semantics not matching the doc. |
| `primebrick-v3-sdk/docs/dev-guide/client-shield-and-secrets.mdx:92-119` | NATS uses sealed envelopes; vault keys rotate hourly; verification accepts generations still inside retention and rotation should be a non-event for running services. | `generation 37` unknown means runtime behavior violates the documented rotation-continuity contract or the retained key material is stale/missing. |
| `primebrick-v3-sdk/docs/dev-guide/nats-client.mdx:88-113` | Processing errors are caught/logged and do not crash subscriptions; JetStream consumers already have durable identity semantics. | Errors in JetStream processing should be contained; the loop must be characterized at the redelivery/consumption layer. |
| `primebrick-v3-sdk/docs/ai/dev-server.md:30-36` | Immediately after start/restart inspect canonical logs; fatal output is a STOP anomaly. | Log evidence is mandatory before any implementation or restart-dependent conclusion. |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:102-112` | Update the task table every time work lands and commit plan changes to the workspace repo. | This plan is the ledger of record and must be updated before turn close. |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-07T09:45Z | initial user log excerpt | 🔴 anomaly confirmed as reported | repeated `MessageKeyUnknownError` on `jobs.due.system.job.forward.*`, generation 37 | inspect real dev-stack status/logs, DB key material, and NATS stream state |

## Status: 🟠 WIP — Plan date: 2026-12-07 09:45 UTC / 10:45 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Complete documentation pass for SDK + job-handler NATS envelope/key rotation/dev-server/test contracts | ⏳ partial | 2026-12-07 | Initial receipts recorded; exact key-provider docs/tests still being read. |
| 2 | Empirically characterize live stack state: process ownership, service logs, port 3006, repeated error cadence, consumer names, stream sequences | ⏳ not done | — | Must use dev-stack canonical state/logs. |
| 3 | Query DB/config state governing message key material and vault rotation; compare generation 37 against retained generations and current generation | ⏳ not done | — | Evidence must distinguish missing generation vs stale local cache vs malformed/foreign message. |
| 4 | Trace producer/consumer key resolution path in SDK and job-handler; census all call sites involved in sealing/opening due messages | ⏳ not done | — | Include `message-envelope.ts`, `message-codec.ts`, `nats-client.ts`, `message-key-provider.ts`, `create-microservice.ts`, due-forwarder. |
| 5 | Write the definitive RED end-user regression spec before any implementation edit | ⏳ not done | — | Must encode user-visible result: due jobs are consumed/forwarded without generation-key error loop. |
| 6 | Identify root cause and open questions; report anomaly and implementation options for user decision | ⏳ not done | — | No guessing; if docs do not decide, ask user. |
| 7 | After explicit PROCEED only: implement fix, make spec GREEN, prove end-user behavior on real stack, update ledger, commit+push | ⏳ not done | — | Execution locked until approval per workflow. |

---

## Part A — Current hypothesis space (not conclusions)

1. **Retention truncation before durable consumption** — messages sealed with generation 37 remained in JetStream longer than the key retention window; consumers can no longer decrypt them.
2. **Reader/cache desynchronization** — PG has generation 37 material but one or more service processes have a stale `MessageKeyProvider` cache and fail reactive refresh.
3. **Cross-environment/cross-database key mismatch** — durable messages were sealed under another environment's key material and are being consumed by this dev stack.
4. **Redelivery semantics mismatch** — even a bounded consumer may appear in a tight loop if many distinct undeliverable messages exist, if consumers are recreated by hot reload, or if errors occur before ack/nak classification.
5. **Missing operational poison-message path** — an undecryptable durable message may need governed dead-letter/purge semantics; docs currently emphasize containment but do not obviously define operator-visible disposal.

These are hypotheses only until empirical evidence lands in the ledger.

## Part B — Intended end-user result (RED-spec target, draft)

On the real dev stack, when due system/user job messages exist in JetStream, job-handler consumes them without a repeated `MESSAGE_KEY_GENERATION_UNKNOWN` loop: valid messages are forwarded exactly once to their callable subject and produce expected `job_runs`; undecryptable/expired messages are explicitly classified by the governed failure path instead of infinite redelivery noise.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
