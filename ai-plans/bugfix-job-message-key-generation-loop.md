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
| `primebrick-us-v3/docs/ai/workflow.md:122-125` | TOC contains zero discovery work; open questions at plan time are resolved through docs → user, never parked for execution. | A turn must not mix TIC discovery with TOC implementation; unknowns close in their own TIC turn first. |
| `primebrick-us-v3/docs/ai/workflow.md:127-140` | Behavioral verification must be written as final persistent specs in canonical locations from the first write. | Any RED spec created later must land in the canonical suite, not as a temporary script. |
| `primebrick-us-v3/docs/ai/workflow.md:170-192` | Every turn re-reads governing docs, uses definitive tests only, is empirical, avoids workarounds, and stops on anomalies. | The phase-separated turn plan below is operational discipline, not a cosmetic split. |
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
| 2026-12-07T09:46Z | `node primebrick-workspace/scripts/dev-stack.mjs status`; `netstat`; parent-chain query | ✅ live process characterized | dev-stack state stale for all services; port 3006 is `bun --hot` PID 43732, parent chain ends in missing PID 21620 → orphan/agent-owned, not user-owned | no restart needed for evidence; any future restart may be autonomous after re-check |
| 2026-12-07T09:47Z | `node primebrick-workspace/scripts/dev-stack.mjs logs job-handler` | 🔴 fatal loop active | canonical log actively repeats generation-37 errors on the two due-forward subjects | treat as STOP anomaly; no source edit yet |
| 2026-12-07T09:50Z | DB query `system.secret_vault_generations` | ✅ key-window fact proven | rows: count 101, min generation 48, max 148; generation 37 absent; max rotated_at `2026-12-07T09:04:29Z` | compare with message generation |
| 2026-12-07T09:52Z | JetStream stream/consumer inspection | ✅ stream/consumer state proven | `JOBS`: 231790 messages, retention `limits`, `max_age=0`; `job-due-forwarder-system`: `num_ack_pending=34`, `num_redelivered=34`, `ack_floor.stream_seq=57052`, `max_deliver=-1` | durable config contradicts doc/code expectation `maxDeliver: 5` |
| 2026-12-07T09:55Z | direct get of schedule/due messages + payload hashes | ✅ root mechanism proven | schedule `jobs.schedule.job.01a22462-e24f-…` seq 40472 at `2026-11-28T22:59:50Z` and due `jobs.due.system.job.forward.01a22462-e24f-…` seq 254335 at `2026-12-07T09:08:01Z` have identical payload sha256 `58408f12…6b5f`, same IV, generation 37 | NATS scheduler fires the arm-time ciphertext verbatim |
| 2026-12-07T09:57Z | DB query dead-owner schedules | ✅ trigger lineage anomaly proven | 22 `job_schedules` rows are still `armed` although owning `job_triggers` rows are soft-deleted; all visible names are `e2e-*` test residue, including the two generation-37 subjects | reconcile/deletion propagation gap must be part of the fix or cleanup decision |
| 2026-12-07T09:59Z | DB query `job.job_runs` last 24h | ✅ user-invisibility proven | zero rows with `MESSAGE_DECRYPT_FAILED` / `MESSAGE_KEY_GENERATION_UNKNOWN`; only 36 unrelated `EXECUTION_ERROR` rows | the loop is log noise without governed run visibility |
| 2026-12-07T10:00Z | scan canonical log generation errors | ✅ blast radius measured | 3,306,533 log lines scanned; `generation 37` appears 435,764 times in key-unknown errors; generations 84/85/133 only isolated transient occurrences | current persistent poison is generation 37 |
| 2026-12-07T10:02Z | source proof read | ✅ implementation mechanism identified | `nats-client.ts:552-587` catches decrypt failure then rethrows; `nats-client.ts:719-731` logs and `nak(5000)`; only integrity/plaintext are terminal at `nats-client.ts:553-579`; consumer creation treats existing durable as ensured at `nats-client.ts:503-524` without config convergence | candidate implementation points identified, still pre-RED/proceed |
| 2026-12-07T10:20Z | user scope decision + plan restructure | ✅ scope frozen | user selected option 2 (`containment + correctness`); campaign split into 4 governed turns in Part C | execute Turn 1 TIC only after explicit `PROCEED` |
| 2026-12-07T11:25Z | protocol correction after user review | ✅ phase separation corrected | user correctly rejected the mixed TIC+TOC oversized turn; plan now alternates TIC-only and TOC-only units per `workflow.md:122-125` | next executable unit is TIC-1 only |

## Status: 🟡 PARTIALLY DONE — Plan date: 2026-12-07 11:25 UTC / 12:25 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Complete documentation pass for SDK + job-handler NATS envelope/key rotation/dev-server/test contracts | ✅ done | 2026-12-07 | Receipts above + SDK/job-handler dev-guide read; no further doc needed for root-cause decision. |
| 2 | Empirically characterize live stack state: process ownership, service logs, port 3006, repeated error cadence, consumer names, stream sequences | ✅ done | 2026-12-07 | Ledger rows 09:46–10:00. |
| 3 | Query DB/config state governing message key material and vault rotation; compare generation 37 against retained generations and current generation | ✅ done | 2026-12-07 | Generation 37 physically absent; current window 48–148. |
| 4 | Trace producer/consumer key resolution path in SDK and job-handler; census all call sites involved in sealing/opening due messages | ✅ done | 2026-12-07 | Root path traced; exact source points in Part C. |
| 5 | Record user scope decision and correct the campaign into phase-separated TIC/TOC units | ✅ done | 2026-12-07 | Option 2 selected; initial mixed-turn breakdown rejected and replaced below. |
| 6 | Identify root cause and open questions; report anomaly and implementation options for user decision | ✅ done | 2026-12-07 | Part C below; reported to user. |
| 7 | TIC-1 — poison-terminal semantics only; no implementation | ⏳ not done | — | Next executable unit, only on user command. |
| 8 | TOC-1 — implement poison-terminal semantics after TIC-1 approval; RED first, then GREEN/proof/ledger/commit/push | ⏳ not done | — | Blocked until TIC-1 complete + explicit `PROCEED`. |
| 9 | TIC-2 — existing durable consumer convergence only | ⏳ not done | — | Separate analysis unit. |
| 10 | TOC-2 — implement consumer convergence after TIC-2 approval | ⏳ not done | — | Blocked until TIC-2 complete + explicit `PROCEED`. |
| 11 | TIC-3 — dead-owner lineage only | ⏳ not done | — | Separate analysis unit. |
| 12 | TOC-3 — implement dead-owner lineage fix after TIC-3 approval | ⏳ not done | — | No bulk residue deletion in this unit. |
| 13 | TIC-4 — exact destructive cleanup plan for existing residues | ⏳ not done | — | Requires fresh pre-cleanup census. |
| 14 | TOC-4 — execute explicitly approved residue cleanup | ⏳ not done | — | Destructive operation; separate approval required. |
| 15 | TIC-5 — rotation-safe schedule payload architecture; define exact small TOC slices only after evidence | ⏳ not done | — | Includes empirical `Nats-Schedule-Source` probes. |
| 16 | TOC-5a/5b/… — rotation-safe implementation slices | ⏳ not done | — | Rows intentionally undefined until TIC-5 completes; no guessing. |
| 17 | Final closeout — full real-stack proof, docs sync, ledger reconciliation | ⏳ not done | — | Runs only after required implementation slices close. |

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

## Part C — TIC verdict: root cause is proven, not hypothetical

### Proven chain

1. `job-handler` arms schedules by publishing a `jobs.schedule.job.<uuid>` declaration whose payload is the already-mapped `JobForwardEnvelope` (`triggers-engine.ts:258-286`).
2. `NatsClient.publish` seals that payload in the encrypted envelope using the publisher's *current* vault generation (`message-codec.ts:131-158`).
3. NATS native scheduling later republishes the stored payload **verbatim**: the schedule declaration at seq 40472 (`2026-11-28T22:59:50Z`, generation 37) and the fired due at seq 254335 (`2026-12-07T09:08:01Z`, generation 37) have byte-identical payload SHA256 (`58408f12dd81108b3534c662ac8174ee298637809271bfcd13b29322e4bc5b5f`).
4. The vault has already trimmed generation 37: live DB window is generations 48–148. The consumer therefore cannot open the fired message. This is not a stale cache and not a cross-environment mismatch.
5. `MessageKeyUnknownError` is currently handled as transient: it publishes a best-effort result then rethrows; the outer consumer logs and `nak(5000)`s. Unlike plaintext/integrity violations, it is never `term()`ed.
6. The live durable `job-due-forwarder-system` still has `max_deliver=-1`, despite code passing `maxDeliver: 5`, because existing durable consumers are treated as already ensured and their config is never converged.
7. The specific live poisons are legacy E2E residue: 22 `armed` schedule rows have soft-deleted owners; the two generation-37 subjects are `e2e-bulkedit-*` triggers deleted 13 seconds after creation. This explains both why the messages exist and why no real user workload is visible behind them.

### Root causes separated

- **Architectural root cause:** encrypted scheduled payloads are time-invariant ciphertext, but vault keys intentionally rotate/trim. Any schedule whose fire outlives the key window becomes undecryptable by construction.
- **Operational amplifier:** unknown-generation decrypt failure is retried forever; existing durable consumers are not updated to the intended `maxDeliver: 5`.
- **Data/trigger lineage bug:** soft-deleted E2E triggers left armed mirrors/live NATS declarations; reconcile does not purge rows merely because the mirror row exists.

### User decision recorded

The user chose **option 2 — containment + correctness** on 2026-12-07. The first turn breakdown was then correctly rejected by the user because it mixed TIC discovery, RED authoring, implementation, GREEN, and proof inside one oversized turn. That violated `workflow.md:122-125` (`TOC contains zero discovery work`). The corrected campaign below is **phase-separated**: a TIC turn never implements; a TOC turn never discovers.

## Phase-separated operating rule

1. **TIC unit** — docs re-read, empirical probes, census, exact design/pseudocode, acceptance criteria, impacted files, and planned RED specs land in this plan. No implementation edit. The turn stops and waits for explicit `PROCEED`.
2. **TOC unit** — starts only after `PROCEED`; re-reads docs; writes/runs the definitive RED spec first; implements only what the corresponding TIC already closed; runs GREEN; performs the real-stack prova del 9; updates ledger; commits+pushes.
3. **No combined TIC+TOC unit.** If a TIC exposes new scope, the plan is updated and execution halts again. If a TOC exposes an unknown, that is an anomaly → STOP → report.
4. Later implementation slices are not guessed now. The architecture TIC will add exact TOC rows only after its evidence is complete.

## Corrected phase ladder

### TIC-1 — Poison-terminal semantics only

**Scope:** analyze only the path `MessageKeyUnknownError` → retry/term → governed failure visibility.

**Must close empirically:**
- whether the key provider can force/await one real vault refresh before declaring a generation unknown;
- why the existing best-effort decrypt-failure result never becomes a `job_runs` row;
- exact terminal semantics that preserve the stream message as forensic evidence while preventing redelivery;
- exact canonical RED spec locations and assertions.

**Output:** completed micro-plan + precise pseudocode + acceptance criteria. No code implementation.

### TOC-1 — Implement poison-terminal semantics only

Starts only after `PROCEED` on TIC-1. First writes the definitive RED spec, then implements the closed design, proves GREEN and real-stack behavior. Success means the generation-37 poison no longer redelivers in a tight loop and its failure is visible once through the governed surface.

### TIC-2 — Existing durable consumer convergence only

**Scope:** analyze only why live `max_deliver=-1` persists despite `maxDeliver: 5`.

**Must close empirically:**
- whether JetStream accepts in-place update of `max_deliver` for an existing durable;
- exact recreate-vs-update semantics and delivery/ack consequences, using throwaway stream/consumers only;
- exact canonical RED spec and migration-safe design.

### TOC-2 — Implement consumer convergence only

After `PROCEED`: RED first, implementation, GREEN, then verify the real consumer config. No poison-handling redesign in this unit.

### TIC-3 — Dead-owner lineage only

**Scope:** analyze why soft-deleted triggers left live schedules and what reconcile must enforce.

**Must close empirically:**
- whether the E2E deletion event was missed, bypassed, or never published;
- exact mirror/disarm semantics for dead owners;
- census of affected rows/declarations with live-owner/dead-owner separation;
- exact RED spec.

### TOC-3 — Implement dead-owner lineage fix only

After `PROCEED`: RED first, implementation, GREEN, real proof that create→delete leaves no live schedule. This unit does **not** bulk-delete existing residue.

### TIC-4 — Operational cleanup plan for the existing 22 residues only

**Scope:** verify the then-current residues and produce an exact, reviewable cleanup procedure with pre/post invariants. Because this is destructive, it remains a separate unit and requires explicit confirmation immediately before TOC-4.

### TOC-4 — Execute approved residue cleanup only

After explicit approval: execute exactly the reviewed procedure, verify counts/log silence/stream state, update ledger, commit any runbook/plan changes.

### TIC-5 — Rotation-safe schedule payload architecture

**Scope:** complete the architectural analysis before any implementation slice is even named.

**Must close empirically:**
- `Nats-Schedule-Source` behavior on isolated throwaway subjects: payload selection, headers, missing source, overwrite semantics, next-fire stability;
- source-subject taxonomy and interaction with enumeration/reconcile;
- reseal/refresher design, cadence, access to plaintext/re-encryption path, failure/backoff, migration constraints;
- exact implementation slices, each small enough for its own TOC;
- exact RED specs per slice.

**Output:** updated plan adding precise `TOC-5a/5b/...` rows. No implementation.

### TOC-5a/5b/... — Rotation-safe implementation slices

Only after TIC-5 and explicit `PROCEED` for each slice. These rows do not exist yet because guessing them now would repeat the same protocol violation.

### Final closeout gate

After all required TOC slices: full real-stack proof, docs sync in every touched repo, final ledger reconciliation, archive decision.

## Current turn position

We are correcting the campaign structure. The next executable unit is **TIC-1 only**. It is analysis/planning, not implementation. It starts only when the user explicitly asks to start TIC-1; after it completes, execution halts again for `PROCEED`.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
