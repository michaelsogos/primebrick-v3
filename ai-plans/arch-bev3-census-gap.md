# be-v3 census gap — api callables invisible to the scheduling catalog + sequence_revive never succeeded

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line`.
9. Non-vacuity: every prova del 9 carries evidence the problem existed BEFORE the fix.
10. Stop-gate mechanical: implementation edit without pre-existing RED spec / spec never executed GREEN in-session / missing commit / plan not updated — each BLOCKS the turn's closure.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-be-v3/docs/dev-guide/service-registry.mdx:30-36` | documented status state machine: `http_healthy && nats_connected → online`, both false → offline, mixed → going_live — 'active' is NOT in the documented machine | the api row's hardcoded `active` is a platform-row value outside the derivation — any fix must respect, not corrupt, this vocabulary |
| `primebrick-be-v3/src/controllers/nats-sub/stale-detection-job.ts:13-14` | "`is_reserved` platform rows (e.g. `settings`) are heartbeat-free by design and are excluded from both transitions and outage detection" | THE design fork is already answered by existing doctrine: be-v3 must NOT heartbeat (reserved rows are heartbeat-free BY DESIGN) — the census must treat reserved rows as live without looking at their decorative status |
| `primebrick-v3-sdk/src/nats/callable-registry.ts:1-9` | the catalog IS the subscription table — recordCallable captures every payload_schema route; createMicroservice publishes the snapshot as endpoints.callables "on the post-onReady re-register" | the canonical machinery already captures be-v3's mounted system-job callables in-process — zero new wiring needed |
| `primebrick-v3-sdk/src/microservice/create-microservice.ts:1109-1120` | canonical pattern: initial register() → onReady subscriptions → `snapshotCallables()` → `registrarEndpoints.callables = {callables}` → second `register()` carries the census | the be-v3 fix mirrors this exactly: early enrollment stays (audit-actor resolution), a post-mount re-enrollment carries callables |
| `primebrick-be-v3/src/controllers/nats-sub/internal-request-routes.ts:64-100` | census read path: callables/events/capability filters all `r.status === "online" && r.is_enabled !== false` | the filter widening site — reserved rows must pass |
| `primebrick-be-v3/src/modules/system/service-registry.service.ts:162-230` | enrollApiGatewayRow: writes status 'active' hardcoded, endpoints payload passed in, drift re-asserts exact-json endpoints every boot | enrollment accepts an endpoints payload — the re-enrollment composes events+entities+callables |
| `primebrick-be-v3/src/index.ts:361-380` | boot order: enrollment line 361 BEFORE the job mounts lines 374-380 | the ordering inversion — re-enrollment must happen after mounts |
| `primebrick-dal-v3/src/repository/repository.ts:1172+` | sequenceRevive implementation — INSERT...SELECT with bare $N params in the projection | the SQL typing bug site: `could not determine data type of parameter $1` — 7/7 failures, never once succeeded |
| `primebrick-dal-v3/src/dal/dal.ts:852-862` | i18n namespace doctrine: "the callable's label keys ride the OWNING schema's translations table (public translates as app)" | api's translation keys ALREADY EXIST in public.translations (`app.callable.partition_maintenance.label` = Manutenzione partizioni, verified) — the raw subject in the operator list is purely the census blindness fallout; fixing census fixes the label |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 14:30 | psql service_registry probe | ✅ facts confirmed post-rename | api row: status=active, endpoints has events key, NO callables key; ai/chancellor/crm/herald/storage online WITH callables key; fossils job+emailsender offline+disabled (correctly invisible); settings active reserved | spec RED encoding end-user truth |
| 2026-12-18 14:30 | mesh census probe | ⚠️ encrypted payloads | service.registry.get replies are fabric-encrypted (enc/gen/iv envelope) — census content verified through governed surfaces instead | spec rides the operator API surface |
| 2026-12-18 14:35 | psql fossil check | ✅ no pollution risk | is_reserved=true exactly {api, settings}, both base_url empty — widening the filter to reserved rows cannot leak fossils | design derived, no user fork needed |
| 2026-12-18 14:40 | duplicate chancellor rows | ⚠️ environmental debris | two chancellor rows: one online, one stale (rename-lane turbulence) — not this block's scope, ledgered here for visibility | foreign lanes' reap machinery owns it |

> Continuation of `feature-privacy-retention-matrix.md` — the census gap was discovered inside B2, ratified as its own block (decision 1C). The full forensic history lives there; this plan carries the receipts forward. Renamed world: job-handler decommissioned, chancellor owns the scheduling surface.

## Status: 🟠 WIP — TIC complete, design derived, spec RED next — Plan date: 2026-12-18 15:00 UTC / 16:00 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC — doc receipts + post-rename empirical re-verification + design derivation | ✅ done | 2026-12-18 | this document |
| 2 | Spec RED end-user: operator can schedule api callables + census carries them + sequence_revive run succeeds | ⏳ not done | — | workspace scripts/, harness mirrors retention-matrix spec idioms |
| 3 | Implementation A: post-mount re-enrollment with snapshotCallables in be-v3 boot | ⏳ not done | — | mirror createMicroservice double-register |
| 4 | Implementation B: census filter widening — reserved rows pass (3 filter sites) | ⏳ not done | — | internal-request-routes.ts |
| 5 | Implementation C: sequence_revive SQL typing bug fix | ⏳ not done | — | repository.ts INSERT...SELECT params |
| 6 | Spec GREEN in-session | ⏳ not done | — | — |
| 7 | Prova del 9 end-user: browser operator surface — trigger-create picker shows api callables, list renders translated labels | ⏳ not done | — | playwright MCP, ephemeral admin actor |
| 8 | Ledger + path-scoped commits + push | ⏳ not done | — | repos: be-v3, sdk (if export needed), dal-v3, workspace |

---

## Part A — The gap, precisely

be-v3 self-enrolls its platform row every boot (`enrollServiceRegistryIdentity`, idempotent, drift-correcting) — but the payload carries only `{events, entities}`, never `callables`. Yet be-v3 mounts two real system-job callables in-process (`api.partition_maintenance`, `api.sequence_revive`) through the exact sdk machinery that records them in the callable registry. The enrollment is events-era code never extended when the sdk job machinery arrived.

**Blast radius**: the operator cannot create triggers targeting api callables through the governed surface — chancellor write-validation rejects the target_subject as unknown-to-census (400). Compliance demonstrations ("run the purge NOW") and any future operator-schedulable api callable are blocked. Existing system triggers work because materialization is exempt from validation.

**Second defect in perimeter**: `api.sequence_revive` never succeeded once — 7/7 failed, `HANDLER_ERROR: could not determine data type of parameter $1` (pre-cutover job.job_runs census). SQL typing bug in the INSERT...SELECT projection of `sequenceRevive` (bare `$N` params without type context in a SELECT list).

## Part B — Design (derived, no user fork needed)

**B1. Status semantics — the answer was already in the system.** The stale-detection job encodes the ratified doctrine: `is_reserved` platform rows are heartbeat-free BY DESIGN. Therefore be-v3 must not heartbeat (it would contradict the doctrine and add machinery theater), and no static status value can honestly represent liveness — for host-owned rows liveness is tautological: if be-v3 serves the census read, the in-process callable is reachable; if be-v3 is down there is no census to read. Consequence: the census filters become `(r.status === "online" || r.is_reserved) && r.is_enabled !== false` at all three filter sites (callables, events, capability). Fossil rows (job, emailsender) are NOT reserved — zero pollution, verified empirically.

**B2. Callable enrollment — mirror the canonical double-register.** `createMicroservice` documents and implements: initial register, subscriptions run, snapshotCallables(), second register with endpoints.callables. be-v3's boot keeps the early enrollment (its documented purpose: `system:api` audit-actor resolution exists from the earliest moment) and gains a post-mount re-enrollment composing `{events, entities, callables}`. The boot-internal flap (first enrollment strips callables, re-enrollment re-adds seconds later) is inherent to the two-phase mount ordering and irrelevant — the final state is stable for the process lifetime. sdk export check: `snapshotCallables` is NOT currently exported from `@primebrick/sdk` index — a one-line export addition is part of the implementation (the symbol already exists and is used internally).

**B3. sequence_revive typing fix** — cast/type the INSERT...SELECT projection params so postgres never has to infer from bare `$N`. Exact shape determined in implementation with the failing error reproduced first.

**B4. i18n is NOT a work item** — the api keys exist already (`app.callable.*` in public.translations, 14 rows); the raw subject rendering in the operator list is the census blindness fallout (the label resolution starts from the census entry). Green census implies translated labels, zero translation work.

## Part C — End-user truths the spec must encode (RED first)

1. **T1** — an operator write creating a trigger targeting `api.partition_maintenance` through the governed chancellor entity API is ACCEPTED (today: rejected 400 unknown target) — created+verified+deleted through the same surface.
2. **T2** — same for `api.sequence_revive`.
3. **T3** — the census callables catalog carries api entries with real payload contracts — non-vacuity: today it carries zero.
4. **T4** — a fired `api.sequence_revive` run reaches terminal `succeeded` in chancellor.job_runs (today: 7/7 failed) — fired via cadence-edit of the existing system trigger, cadence restored after.
5. **T5** — regression: microservice callables census unchanged (ai/herald/storage entries still present); fossil services (job, emailsender) still invisible.
6. **T6** — enrollment idempotence/drift-correction intact: a second be-v3 boot re-asserts the row with callables present.

## Session 2026-12-18 (2) — SPEC RED ratificato + root cause sequence_revive PROVATA

**Spec**: `primebrick-workspace/scripts/bev3-census-gap.test.mjs` — 8 gate end-user
(C1/C2 callable writes, C3 census evidence, C4/C5 regression, C6 revive fire,
C7 events+entities survival, C8 events validation). Harness: nomi probe run-unique
(il vincolo unique entity copre le righe soft-deleted — 409 al secondo run,
bug harness scoperto e corretto).

**RED verificato al 100%** (run 2026-12-18 ~15:00): ✖C1 ✖C2 ✖C3 ✖C6 ✖C8 / ✔C4 ✔C5 ✔C7.
Ogni fallimento e' quello atteso, i regression net sono verdi. Evidenza empirica
racial: `chancellor.job_runs` riporta 4/4 `HANDLER_ERROR — could not determine
data type of parameter $1` per api.sequence_revive.

**ROOT CAUSE sequence_revive — PROVATA CON ESPERIMENTO, NON A MEMORIA**:
il bug NON e' il typing della selectlist dell'INSERT (bare params in
INSERT...SELECT funzionano — esperimento exp1 OK). Il bug e' il **parametro
non referenziato dentro la numerazione**: quando `spec.now` e' undefined
(il caso di produzione — il job spara senza pinned now), la phase-B UPDATE
usa `clock_timestamp()` e `$1` (now) non e' referenziato, mentre `$2`
(actor) si — PostgreSQL non puo' inferire il tipo di un parametro
in-numbering non referenziato → esattamente l'errore di produzione,
riprodotto in laboratorio sulla temp table. Secondo bug latente identico
nell'INSERT (`$9` non referenziato con now unpinned) — mai emerso perche'
phase-B fallisce prima e perche' non ci sono ancora righe due. **Cecita'
test**: ogni test dal pinna `now` — il path unpinned (produzione) non era
mai stato esercitato. Fix ratificato: always-bind `now` (JS cattura una
sola volta per run — semanticamente migliore: snapshot consistente tra
le iterazioni phase-A e phase-B); il test regressione unpinned viene
scritto PRIMA del fix.

## Part D — Out of scope (ledgered, foreign or future)

- Duplicate/stale chancellor rows (rename-lane turbulence debris).
- `service.registry.get` Redis read-through (durability-campaign bolt, separate future block).
- TIC5PROBE debris, orphan consumers, exec fossil (durability campaign).
- Fossil job/emailsender registry rows — deliberately kept offline+disabled by their rename lanes as historical truth.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
