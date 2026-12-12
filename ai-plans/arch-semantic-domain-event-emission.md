# ARCH — semantic domain-event emission primitive (`emitDomainEvent`)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:20,27` | `events.<svc>.<entity>.on.<name>` is canonical grammar — the `.on.` marker keeps semantic names out of the uuid slot | the primitive emits exactly this shape; never invent new grammar |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:57-66` | auto-declaration: createMicroservice derives census emits from entityDecls; hand-declared semantic emits merge via `options.events.emits` | the declaration object already exists in every emitting module — the primitive should consume the SAME object |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx` (Payload contract section) | envelope `{event, entity, entities?}` schema:2; `event` carries zero op data | the primitive must stamp exactly this envelope |
| `primebrick-us-v3/docs/ai/workflow.md:127-150` | TIC empirico, zero "verify in TOC" | residual census below is mandatory before any design freeze |
| `primebrick-v3-sdk/AGENTS.md` (architectural invariants) | route factory closed set; queue groups; hot-reload dedupe — new capabilities go INSIDE the platform, never escape hatches | the primitive is an SDK capability addition, consistent with invariants |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:102-112` | update task table every session; commit plan changes as you go | governs this file |
| `primebrick-workspace/ai-plans/feature-user-locked-event-transactional-email.md` (restart brief) | USER_LOCKED is blocked on this plan — first REAL consumer | cross-ref both directions; design choices here must serve that consumer |
| `primebrick-v3-sdk/docs/ai/enforcement-over-verification.md:7-24` | bad shapes must be unrepresentable or rejected at a mandatory checkpoint; tests are only the second net | closed subject vocabulary + emission-time honesty cannot be a lint-only convention |
| `primebrick-v3-sdk/docs/dev-guide/api-reference.mdx:465-472` | `NatsClient.publish` is the platform publish primitive — JetStream-durable, PubAck-confirmed, at-least-once | semantic events must use this path, never the lossy core-NATS variant |
| `primebrick-us-v3/job-handler/docs/dev-guide/index.mdx:51-61` | triggers are domain data dispatched through the due trampoline; JH never executes domain work | the consume-side census must distinguish trigger authoring validation from runtime event validation |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:112` | semantic `.on.<name>` events are emitted through `makeDomainEventEmitter` | W2 live proof must exercise exactly this primitive path — never a hand-built publish |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:89,151` | schema:3 write state lives only under `entity_diff`; semantic direct `entity` is a snapshot | read-back assertions: no `entity_diff` in semantic wire payload; envelope `schema:3` complete |
| `primebrick-v3-sdk/docs/dev-guide/nats-client.mdx:240` | a plaintext or garbage payload will never become a valid envelope | the wire-bytes assertion must prove the sealed-envelope shape, not assume it |
| `primebrick-v3-sdk/docs/dev-guide/api-reference.mdx:465-472` | `NatsClient.publish` is JetStream-durable, PubAck-confirmed, at-least-once | read-back after publish-return is deterministic — PubAck means server-persisted |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-11 | TIC census in parent session (user-locked plan) | 🔍 census done — gap confirmed, doctrine confirmed | see § Census evidence — every claim file:line | residual TIC items § Residual census, then user ratification Q-A1…Q-A8 → PROCEED |
| 2026-12-11 16:20 UTC | targeted existing specs — sdk `events-declaration`/`callables-declaration`/`nats-client`; crm `events-declaration`; job-handler `payload-map-gate`/`catalog-negative-lookup`/`lane-coherence-gate` | ✅ 57+5+29 tests passed | vitest output in session: sdk 57/57, crm 5/5, jh 29/29 | use as regression baseline; residual census continues |
| 2026-12-11 16:25 UTC | in-memory TypeScript structural-typing probe (no temp file; zod consumer-side, SDK zod-less) | ✅ zod-less generic typing viable ONLY with subject-keyed zod-source map | TS 6.0.3 diagnostics 0: valid payload compiles; `@ts-expect-error` consumed for undeclared subject and malformed payload. Naive declaration+loose schema-map did NOT close undeclared subjects; array extraction collapsed payload to `never` | sharpen Q-A3 recommendation: single subject-keyed zod-source map, derive registry declaration mechanically |
| 2026-12-11 16:31 UTC | residual census 1–6 + entity-pointer probe | ⚠️ census closed with ANOMALY | § Part C — all six residual items answered file:line; entity-pointer drift proven live (`entityUuid` not auto-seeded from CRM high_value) | STOP for ratification: Q-A1…Q-A8 plus new Q-A9 pointer-drift decision |
| 2026-12-11 16:56 UTC | manual-vs-semantic payload-map probe + user ratification Q-A9 | ✅ distinction proven; Q-A9 ratified | manual map resolves both `$.event.uuid` and `$.entity.after.uuid` to `uuid-123`; semantic auto-seed still omits `entityUuid` and seeds only `entityTable`. User decision: canonical `entity.uuid` = envelope `$.event.uuid`; snapshots are business/template content, not identity | continue user ratifications Q-A1…Q-A8; encode Q-A9 in spec before implementation |
| 2026-12-11 17:05 UTC | Q-A1 re-read against `entity-events.mdx` after user challenge | ✅ closed as ARCH consequence, not user preference | doc defines ONE entity-events subsystem covering subject grammar (lifecycle + semantic + topic), stream, retention, payload contract and API (`entity-events.mdx:7-15,20-38,112-117`); implementation surface is existing `primebrick-v3-sdk/src/nats/entity-events.ts` | remove false open choice; re-audit remaining questions so only genuine user-owned tradeoffs are asked |
| 2026-12-11 17:35 UTC | Q-A3 deep-dive + zod history + entity-shape discussion | ✅ Q-A3 ratified as ARCH; entity-section semantics ratified | zod introduced in CRM `356a0da` to stop hand-written JSON-schema drift, not for receipt validation. User ratified single-source authoring: dev declares subject-keyed zod domain schema + metadata; platform derives registry JSON Schema, TS emitter type, runtime parser binding and envelope. Payload anatomy: `event` platform envelope; `entity` governed entity content; all other top-level blocks are domain extras. `entity` may be lifecycle-shaped `{before,after,delta}` or direct entity snapshot; each subject fixes one shape in its declaration | update Q-A3/Q-A10; remaining genuine decisions Q-A4/Q-A7/Q-A8 plus re-audit Q-A2/Q-A5/Q-A6 as ARCH consequences |
| 2026-12-11 17:45 UTC | user refinement on entity-section naming | ✅ Q-A10 refined — explicit contract names | user direction: rename write/audit state from overloaded `entity` to `entity_diff`; `entity` becomes direct snapshot. This removes ambiguity by contract but is a breaking wire-contract migration (`$.entity.after.*` lifecycle paths move to `$.entity_diff.after.*`) | RED spec must define schema versioning/migration before implementation |
| 2026-12-11 17:55 UTC | user ratification Q-A4 | ✅ validate always | every emission in every env must pass bound parser `safeParse` before publish; malformed events never enter `ENTITY_EVENTS` | remaining user decisions Q-A7/Q-A8; record Q-A2/Q-A5/Q-A6 as ARCH consequences, then RED spec |
| 2026-12-11 18:00 UTC | user ratification Q-A7 | ✅ SDK → USER_LOCKED → CRM order | do not destroy CRM PoC first: SDK primitive first, USER_LOCKED proves ARCH wiring as first real consumer, CRM refactor only after that proof | final E2E re-pointed to USER_LOCKED; remaining user decision Q-A8 |
| 2026-12-11 18:10 UTC | Q-A2/Q-A5/Q-A6/Q-A8 convention audit | ✅ all remaining design questions closed | Q-A2/Q-A5/Q-A6 are enforcement/grammar consequences; Q-A8 follows SDK `make*` + `.emit` convention: `makeDomainEventEmitter(...).emit(...)` | next step: write definitive RED spec before any implementation |
| 2026-12-11 18:35 UTC | user ratification Q-A11 + RED authoring | ✅ migrate now; definitive RED written before implementation | user chose lifecycle migration now in short turns; hard-cutover schema:3 follows because the shape is breaking and dual-shape was rejected. RED freezes authoring source, emission input/output, validation, migration, and acceptance proofs | next short turn: implement schema:3 contract migration slice only after re-reading this plan |
| 2026-12-12 00:58 UTC | dal-pg schema:3 migration slice | ✅ GREEN targeted | `npx tsc --noEmit` TYPECHECK_OK; `pnpm vitest run test/entity-events.test.ts` 11/11 passed; `pnpm check:standards` clean. Dal publishers/types/tests now emit `schema:3` + `entity_diff` | next short turn: sdk/core mirror migration + entity.uuid auto-seed repair; consumer compile adaptation after that |
| 2026-12-12 01:00 UTC | stop-gate spec-first correction | ⚠️ violation acknowledged; canonical executable spec now explicit | prose RED existed before implementation, but executable canonical spec was strengthened only after stop-gate. `test/entity-events.test.ts` now explicitly asserts schema const 3, `entity_diff` presence, legacy write-state `entity` absence, and runtime emitted shape; `npx tsc --noEmit` + vitest 12/12 GREEN | violation remains visible; no further implementation until next slice writes executable RED first |
| 2026-12-12 01:07 UTC | sdk/core schema:3 + entity.uuid seed slice | ✅ RED proven then GREEN | RED before implementation: sdk schema test failed `expected 2 to be 3`; core payload-map failed `$.customer.uuid` vs `$.event.uuid`. After implementation: sdk `tsc` + `entity-events.test` 1/1 GREEN + standards clean; core `tsc` + `payload-map.test` 23/23 GREEN + standards clean. Scope limited to mirror migration + canonical uuid seed; pointer-key removal/consumer adaptation remains next slice | next short turn: write executable RED first for declaration pointer shape/consumer compile adaptation, then implement |
| 2026-12-12 01:12 UTC | declaration pointer shape migration | ✅ RED proven then GREEN | RED before implementation: sdk events-declaration spec rejected `{entity,table}` because validator still required `key`. After implementation: sdk `tsc` + events/entity-events specs 11/11 GREEN + standards clean; core `tsc` + payload-map 23/23 GREEN + standards clean; BE `tsc` exit 0; CRM `tsc` exit 0 + events spec 5/5 GREEN. Foreign generated CRM docs left untouched | next short turn: executable RED for SDK `makeDomainEventEmitter`, then primitive implementation |
| 2026-12-12 12:06 UTC | SDK `makeDomainEventEmitter` primitive | ✅ RED proven then GREEN | RED before implementation: spec failed `makeDomainEventEmitter is not a function` / `deriveModuleEventsDecl is not a function`. After implementation: `src/nats/entity-events.test.ts` 5/5 GREEN covering closed vocabulary compile proof, undeclared runtime rejection before publish, malformed payload rejection before publish, schema:3 envelope composition, registry declaration derivation; `tsc` exit 0; standards clean | next short turn: docs contract update + USER_LOCKED consumer wiring plan/spec; live-stack prova del 9 remains pending |
| 2026-12-12 12:15 UTC | SDK docs contract update | ✅ docs aligned | `pnpm extract-docs` exit 0 regenerated `_extracted/api.json` + `api-reference.mdx`; `entity-events.mdx` now documents schema:3, lifecycle `entity_diff`, semantic direct `entity`, authoring source map, `makeDomainEventEmitter`, `deriveModuleEventsDecl`; `tsc` and standards clean | next short turn: DAL/consumer docs alignment or USER_LOCKED wiring spec — choose shortest governed slice after re-reading plan |
| 2026-12-12 lane session | lane ratification by user | ✅ lane boundary binding | user ruling: THIS session owns events ARCH + platform wiring only ("sessione derivata solo per arch eventi, e ovviamente il wire del tutto"); the parallel session owns the whole USER_LOCKED vertical (lock user, casdoor, email template, trigger admin-created, lockout→email live proof). USER_LOCKED consumer work is OUT of this lane | execute W1 housekeeping then W2 = task 7 live wiring proof |
| 2026-12-12 lane session | W1.1 persisted trigger-definitions migration audit (Q-A11 data obligation) | ✅ vacuously satisfied — no data migration needed | live DB query: `SELECT count(*) FROM job.job_triggers WHERE deleted_at IS NULL` → 38 total, **zero** rows with legacy `$.entity.*` payload-map paths, zero with `$.entity_diff.*` — no production trigger ever referenced lifecycle write-state paths, so the Q-A11 data-migration obligation has no object | ledger closure; no patch written |
| 2026-12-12 lane session | W1.2 consumer docs audit + task-table correction | ✅ audit closed — residual vacuous/deferred | dal/core extraction regenerated (`43ad62b`/`b3a1d81`) — `entity_diff` present in `primebrick-dal-v3/docs/dev-guide/api-reference.mdx`; CRM has no events dev-guide doc at all (`crm/docs/dev-guide/` = `_order.json`+`index.mdx` scaffold only, zero `entity_diff`/`schema:3` mentions); CRM migration deferred per Q-A7 ⇒ consumer-doc alignment obligation re-opens with S-C, nothing implementable now. Task table rows 4/6 corrected (row 4 was stale "not done" though ledger proved completion 01:12 UTC) | next: W2 — task 7 E2E live wiring proof, TIC first: sealing/encryption of ENTITY_EVENTS messages + governed read-back path |
| 2026-12-12 23:58 UTC | W2 — task 7 E2E live wiring proof RED→GREEN + prova del 9 indipendente | ✅ ARCH wiring PROVEN on the real stack | TIC facts (all verified before design): fabric encryption = split-key HMAC-SHA256(parte_A artifact, parte_B PG `system.secret_vault_generations` — never config_entries), 97 live rotating generations; BE boot wires both `wireFabricKeyProvider` and `wireEntityEventEmission` (`primebrick-be-v3/src/index.ts:350-351`); trigger-interference census clean: zero `events.api.*` triggers, zero `events.>` wildcards, zero user_profile triggers live ⇒ probe subject isolated by construction. RED honest note: verification deliverable — first runs exposed spec-harness defects, NOT platform gaps: (a) integer wire fields materialize as bigint consumer-side — documented ext-json contract (`primebrick-v3-sdk/src/json/ext-json.ts:10-12`), initial assertion wrong not the platform; (b) JetStream is a retention log — fresh durable replays prior probe messages, handler must filter by run marker; (c) `getMessage` resolves null when absent. GREEN: `semantic-event-fabric-wiring.integration.test.ts` 3/3 — positive: primitive→sealed publish→ENTITY_EVENTS capture→governed jetstreamSubscribe consumption with correct schema:3 envelope (action/entity/uuid/emitted_by/emitted_at) + intact payload + no `entity_diff`; negatives: undeclared subject via erased reference and malformed payload both rejected before publish, stream untouched. PROVA DEL 9 independent observer (temp script, deleted after use): psql-read parte_B + manual HMAC + node:crypto AES-256-GCM decrypt of raw stream bytes — wire `{"enc":1,"gen":228,"iv":…,"data":…}` zero plaintext marker, decrypted frame carries complete correct schema:3 envelope + payload. Incidental: vault rotated gen 171→228 mid-session, fabric self-heal proven in passing. `tsc` clean, zero standards violations in new file | USER_LOCKED-specific stream assertion + trigger-dispatch proof belong to the consumer lane per user ruling — they complete inherently in the parallel session's lockout→email live proof; ARCH lane wiring proof CLOSED |
| 2026-12-13 00:20 UTC | Q-A7 gate census for task 5 (CRM refactor) — user-requested verification | 🚫 gate CLOSED — task 5 cannot proceed | Three independent live evidences: (1) zero messages ever observed on stream for `events.api.user_profile.on.locked` (jsm `getMessage` last_by_subj → null); (2) zero triggers bound on the user_profile subject in `job.job_triggers` — the admin-created trigger slice is not done; (3) user-locked plan task 7 (live lockout → trigger → email prova del 9) explicitly open, parallel session paused since 23:36 UTC after D-C1 support_email. Q-A7 letter: the proof must happen on the FIRST REAL BUSINESS EVENT — USER_LOCKED through the real login flow; the probe-based wiring proof does not satisfy it because the real emission path (detection, Redis gate in prod config, actor propagation) has never fired live and is therefore not de-risked. No reinterpretation of the ratified sequence | task 5 stays blocked; unlock belongs to consumer lane (parallel session): trigger admin-created + live chain proof — reported to user, awaiting direction |

> Extracted from `feature-user-locked-event-transactional-email.md` — during its
> TIC emit-side census (2026-12-11) the missing primitive surfaced: semantic
> events are ARCH doctrine (grammar + declaration + census), but emission
> mechanics are hand-rolled vertical code in the only existing emitter (CRM PoC).
> USER_LOCKED must be the first real consumer of the ARCH primitive, not another
> hand-rolled emitter. This plan owns the primitive; the user-locked plan is
> BLOCKED on it for slice S-B (emission).
> Related plans: `feature-user-locked-event-transactional-email.md` (blocked consumer).

## Status: 🟠 WIP — Plan date: 2026-12-11 16:31 UTC

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC residual census — 6 items in § Residual census, all evidence-closable | ✅ done | 2026-12-11 16:31 UTC | closed with evidence in § Part C; one entity-pointer anomaly surfaced and is now Q-A9 |
| 2 | User ratifications Q-A1…Q-A10 (design decisions + entity-pointer drift) | ✅ done | 2026-12-11 18:10 UTC | Q-A4/Q-A7/Q-A9/Q-A10 ratified by user; Q-A1/Q-A2/Q-A3/Q-A5/Q-A6/Q-A8 closed as ARCH/SDK-convention consequences — no open design question left before RED |
| 3 | S-A spec RED — emission contract end-user: declared subject emits valid schema:3 envelope onto ENTITY_EVENTS; undeclared subject impossible; malformed payload rejected before publish; lifecycle `entity_diff` hard-cutover migration encoded | ✅ done | 2026-12-11 18:35 UTC | definitive RED written in § Part F before implementation — stop-gate satisfied for next slice |
| 4 | S-B schema:3 contract migration — dal/sdk/core payload shape `entity`→`entity_diff`, envelope schema 3, entity-pointer auto-seed repair | ✅ done | 2026-12-12 01:12 UTC | ledger rows 50-53: dal/sdk/core migration + pointer auto-seed + declaration pointer shape all RED→GREEN; table was stale, corrected 2026-12-12 lane session |
| 5 | S-C CRM fake-event-emitter refactor onto primitive | ⏳ not done | — | DEFERRED by Q-A7: only after USER_LOCKED proves the primitive ARCH-wired; do not destroy PoC first |
| 6 | S-D docs: entity-events.mdx API section + authoring guidance | ✅ done | 2026-12-12 lane session | SDK entity-events.mdx + generated API reference updated (12:15 UTC); dal/core extraction regenerated (43ad62b/b3a1d81). Consumer docs audit verdict: CRM has NO events dev-guide doc (only index scaffold) and its migration is deferred per Q-A7 — nothing implementable remains; alignment obligation re-opens with S-C |
| 7 | E2E finale prova del 9 — real stack: emit → message visible on ENTITY_EVENTS with correct envelope → negative proofs (undeclared/malformed) fail loudly | ✅ done (ARCH scope) | 2026-12-12 23:58 UTC | live proof 3/3 + independent decryption prova del 9 — see ledger; USER_LOCKED-specific consumer proof (Part G.1/G.4) transferred to consumer lane per user lane ruling, completes in the parallel session's lockout→email chain proof |
| 8 | Exit review + ledger closure + unblock note into user-locked plan | ⏳ not done | — | re-home or close |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

## HANDOFF (2026-12-13 00:25 UTC) — this session's lane is CLOSED

This session (events ARCH + platform wiring lane, user-assigned: "sessione
derivata solo per arch eventi, e ovviamente il wire del tutto") has completed
every executable item in its lane:

- tasks 1/2/3/4/6 — done (ledger rows through 2026-12-12);
- task 7 ARCH scope — done: live fabric wiring proven end-to-end on the real
  stack, independent-decryption prova del 9, spec 3/3 green
  (`primebrick-be-v3` `d7a25d6`, ledger 2026-12-12 23:58 UTC).

What remains is NOT executable in this lane:

- **task 5 (CRM refactor)** — blocked by Q-A7 on the first REAL business-event
  proof of USER_LOCKED, which belongs to the consumer lane (parallel session
  owning `feature-user-locked-event-transactional-email.md`). Gate verified
  closed empirically 2026-12-13 00:20 UTC: zero live emissions, zero triggers,
  live chain proof open;
- **task 8 (exit review)** — closes only after task 5.

The handoff is mirrored in the consumer plan's restart brief so the session
that resumes there finds it without reading this file. **Any session reading
this plan: do NOT start task 5 until the live USER_LOCKED chain proof exists
(stream emission + trigger dispatch + sender_log row) — verify empirically in
the live DB/stream, never trust memory or ledger claims alone.**

---

## Part A — Why this plan exists (the gap, empirically)

Semantic domain events were introduced as **platform doctrine** on 2026-11-18/19
(sdk commits `6d4481e`, `76829a1` on `docs/dev-guide/entity-events.mdx`). Three
layers exist and are ARCH-complete:

1. **Grammar** — canonical, documented: `events.<svc>.<entity>.on.<name>`
   (`entity-events.mdx:20,27`).
2. **Declaration** — validated at enrollment and censused:
   `validateEventsDeclaration` (`primebrick-v3-sdk/src/service/events-declaration.ts:76`)
   enforces subject grammar, i18n keys, deep payload-schema honesty (same
   `validatePayloadSchemaDeep` gate as callables), entity pointer shape, closed
   key sets.
3. **Census merge** — `createMicroservice` auto-declares lifecycle emits from
   entityDecls and merges `options.events.emits` on top, persisted verbatim in
   `service_registry.endpoints.events` (`create-microservice.ts:825-847`);
   modules pass their declaration object (e.g. CRM: `crm/src/index.ts:65`).

**But emission is not ARCH.** Census evidence:

- Zero hits for `emitDomainEvent|emitSemanticEvent|emitEntityEvent|makeSemanticEmit|domainEventSubject`
  across `primebrick-v3-sdk/src`, `primebrick-dal-v3/src`, `primebrick-be-v3/src`,
  `primebrick-us-v3/crm/src`, `primebrick-us-v3/emailsender/src` (grep, 2026-12-11).
- The only existing semantic emitter — the CRM PoC harness — hand-builds the
  schema:2 envelope field by field (`crm/src/controllers/nats-sub/fake-event-emitter.ts:84-131`)
  and publishes with raw `NatsClient.publish` (`:181`).
- The envelope conventions it hand-copies were proven in vertical CRM commits
  (`b9a2490`, `1c1b565`, 2026-11-18) — never lifted into the platform.
- The canonical envelope contract in dal-pg **already anticipates** semantic
  events: `action` is documented as "the semantic event name ('changed',
  'high_value') for `on.*` events" (`primebrick-dal-v3/src/entity/events.ts:70-72`).
  The contract is ready; the machinery is missing.

Consequence if unaddressed: every module emitting a semantic event re-implements
envelope + subject + publish by hand — drift-prone vertical duplication, exactly
what the doctrine forbids elsewhere (enforcement over verification). USER_LOCKED
(first real consumer) must not become the second hand-rolled emitter.

## Part B — Census evidence (verified 2026-12-11, file:line)

### B.1 What exists and is ARCH

| fact | evidence |
|---|---|
| `.on.<name>` grammar canonical, uuid-collision-proof | `entity-events.mdx:20,27` |
| trigger bound to `events.crm.customer.>` receives lifecycle + semantic subtree — by design | `entity-events.mdx` (subject grammar section, wildcard paragraph) |
| declaration validator complete (grammar/i18n/schema-deep/entity-pointer/closed keys) | `primebrick-v3-sdk/src/service/events-declaration.ts:76-147` |
| census auto-merge: autoEmits from entityDecls + declared emits, verbatim into registry | `primebrick-v3-sdk/src/microservice/create-microservice.ts:825-847` |
| `ModuleEventsDecl` type lives in core | `primebrick-v3-core/src/page-route.ts:454` |
| lifecycle emission machinery complete: port, wiring, subject builder, schemas | `primebrick-v3-sdk/src/nats/entity-events.ts:86,95,110,246,314` |
| dal envelope contract anticipates semantic actions | `primebrick-dal-v3/src/entity/events.ts:70-72` |
| CRM declaration is zod-derived with rich descriptions (`account_manager` recipient block explicitly designed for rule targets) | `primebrick-us-v3/crm/src/events-declaration.ts:27-42,137-159,178-201` |

### B.2 What is missing or hand-rolled

| fact | evidence |
|---|---|
| no emit primitive anywhere | grep zero hits, 5 repos, 2026-12-11 |
| CRM emitter hand-builds envelope | `fake-event-emitter.ts:84-131` |
| CRM emitter publishes raw | `fake-event-emitter.ts:181` — `NatsClient.publish(request.event, payload, forwardAuthHeaders(msg))` |
| declared schemas currently descriptive-only | `crm/src/events-declaration.ts:36-37` — "payload_schema is a DESCRIPTIVE contract — event payloads are not parsed against it" |
| zod schemas discarded after conversion | `crm/src/events-declaration.ts:96,135,159,176` — `z.toJSONSchema(...)` at module scope; the zod objects never reach runtime consumers |
| BE has zero semantic emission | grep `NatsClient.publish`/`events.api.` in `primebrick-be-v3/src` — only lifecycle wiring `src/index.ts:347-420` and unrelated transport publishes |
| SDK does not depend on zod | `primebrick-v3-sdk/package.json:57-91` — no zod in deps/devDeps |
| core does not depend on zod | `primebrick-v3-core/package.json` — no zod |
| consumers carry zod themselves | `primebrick-us-v3/crm/package.json:41` — zod 4.6.7 |

### B.3 Lifecycle emission reference implementation (the shape to mirror)

`primebrick-v3-sdk/src/nats/entity-events.ts`:
- `makeNatsEntityEventPort(serviceCode)` (:95) — stamps `service`+`subject` onto
  the draft, publishes JetStream-durable via `NatsClient.publish` (:103).
- `wireEntityEventEmission(dal, code)` (:314) — composition-root, once per boot:
  ensures stream, binds port.
- `ensureEntityEventsStream` (:295 area) — idempotent, retention 72h / 100 msgs
  per subject, `discard:"old"`.
- Envelope types `EntityEventEnvelope`/`EntityEvent` (:34-67) — schema:2.

## Part C — Residual census (CLOSED 2026-12-11 16:31 UTC)

All six residual items are answered empirically. One adjacent contract anomaly
surfaced while closing them (C.7): it is part of the design surface and STOPS
the design freeze until the user ratifies Q-A9.

### C.1 `validatePayloadSchemaDeep` — what declaration time already enforces

Verdict: the existing gate validates the **declaration's structural honesty**,
never an event instance. Emission-time validation would ADD instance honesty;
it would not duplicate this gate.

Evidence:
- `validatePayloadSchemaDeep` requires `payload_schema.properties` to be an
  object when present, then walks every property with `walkSchemaProps`
  (`primebrick-v3-sdk/src/service/callables-declaration.ts:52-58`).
- The walk is recursive through nested objects and array `items`, carrying the
  parent `required` set (`primebrick-v3-core/src/field-validation.ts:1152-1174`).
- It rejects required+`x_not_editable` fields with no declared `x_inject` or
  `x_semantic` source (`callables-declaration.ts:61-70`).
- It applies the shared name→format honesty matrix: `_at`→`date-time`,
  `_by`→`uuid|actor_token`, uuid/email/phone/url/locale-shaped names must carry
  honest formats (`primebrick-v3-core/src/honest-format-hints.ts:10-18`,
  `field-validation.ts:1178-1201`).
- It closes the `x_inject`/`x_semantic`/`x_options`/`x_map_keys` vocabularies
  and rejects malformed or unknown annotation shapes (`callables-declaration.ts:77-145`).
- `validateEventsDeclaration` applies exactly this deep gate to every emit
  schema (`primebrick-v3-sdk/src/service/events-declaration.ts:105-115`) and the
  BE enrollment rejects malformed events before registry persistence
  (`primebrick-be-v3/src/controllers/nats-sub/service-lifecycle-subscriber.ts:107-113`).
- Regression proof run in-session: sdk declaration/nats specs 57/57 GREEN,
  CRM declaration specs 5/5 GREEN.

### C.2 `NatsClient.publish` — durability and stream resolution

Verdict: semantic domain events MUST use `NatsClient.publish`. It is the
JetStream-durable primitive; no stream parameter exists or is needed at the
call site because publication is by subject and the `ENTITY_EVENTS` stream
captures `events.>`.

Evidence:
- `publishEphemeralLossy` is explicitly core-NATS, no persistence/no redelivery,
  reserved for governed exceptions (`primebrick-v3-sdk/src/nats/nats-client.ts:248-267`).
- `publish` is documented and implemented as JetStream-durable: it serializes,
  injects identity/trace headers, calls `js.publish(subject, payload, …)` and
  returns the server-confirmed PubAck sequence as bigint (`nats-client.ts:435-460`;
  same contract in `docs/dev-guide/api-reference.mdx:465-472`). There is no
  stream argument in the signature.
- `ensureEntityEventsStream` creates/reconciles `ENTITY_EVENTS` with capture
  subject `events.>`, 72h max-age, 100 msgs/subject, `discard:"old"`
  (`primebrick-v3-sdk/src/nats/entity-events.ts:290-299`).
- `wireEntityEventEmission` ensures that stream before binding the lifecycle
  port (`entity-events.ts:314-320`); CRM does so in `initDal`
  (`primebrick-us-v3/crm/src/db/dal.ts:17-29`).

### C.3 Actor propagation — envelope actor vs transport auth headers

Verdict: `emitted_by` and auth forwarding are different channels. The primitive
must require an explicit actor token for the envelope and may accept explicit
headers to forward; it must never infer ambient identity.

Evidence:
- `forwardAuthHeaders` copies only configured auth header names from an inbound
  message (`primebrick-v3-sdk/src/nats/job-schedule.ts:109-128`).
- `forwardedActor` reads `x-user-id`/`x-user-locale`/`x-user-email`; on the
  system lane they are absent and “reported, never invented”
  (`job-schedule.ts:130-152`).
- JH `run_as:"originator"` refuses dispatch when the event has no auth headers
  (`primebrick-us-v3/job-handler/src/services/triggers-engine.ts:201-218`) —
  an envelope `emitted_by` alone cannot arm an originator-lane trigger.
- The hand-rolled CRM emitter derives `emittedBy` as
  `forwardedActor(msg).actor_uuid ?? "system:crm"` and separately publishes
  with `forwardAuthHeaders(msg)` (`primebrick-us-v3/crm/src/controllers/nats-sub/fake-event-emitter.ts:175-182`).
  That fallback is exactly the kind of vertical guess the primitive must not
  hide: system emission must be an explicit caller choice.

### C.4 JH consume-side validation — none at runtime

Verdict: job-handler does NOT validate incoming event payloads against the
census emit `payload_schema`. Emission-time validation is currently the only
possible honesty gate before malformed domain data enters `ENTITY_EVENTS`.

Evidence:
- `events.*` bindings are durable pull consumers whose handler goes straight to
  trigger dispatch (`triggers-engine.ts:381-391`).
- Filtering is direct dot-path comparison over the received payload
  (`triggers-engine.ts:96-115`); there is no schema parse before matching.
- Dispatch applies the payload map directly (`triggers-engine.ts:246-263`);
  `applyPayloadMap` is resolution/passthrough plus array coercion, not schema
  validation (`primebrick-v3-core/src/payload-map.ts:383-409`).
- `emitPayloadSchema` exists only as a catalog accessor
  (`primebrick-us-v3/job-handler/src/services/callable-catalog.ts:173-184`);
  grep in `job-handler/src` finds no runtime consumer. Emit schemas are used at
  trigger AUTHORING time for passthrough/map conformance (`jobs.service.ts:172-232`),
  not when an event arrives.
- Regression proof run in-session: job-handler payload-map/catalog/lane specs
  29/29 GREEN.

### C.5 Zod-less factory typing — viable, with a precise shape constraint

Verdict: zod can stay consumer-side. A zod-less SDK factory can be generic over
a minimal structural parser and still close subjects + infer payload types at
compile time — IF the authoring source is a subject-keyed zod-source map. A
loose parallel declaration+schema-map does not close undeclared subjects
reliably, and array-based extraction collapsed payload inference to `never` in
the probe.

Evidence:
- sdk dependencies have no zod (`primebrick-v3-sdk/package.json:57-91`); core is
  limited to decimal+json-bigint (`primebrick-v3-core/package.json:97-108`);
  CRM carries zod 4.6.7 itself (`primebrick-us-v3/crm/package.json:35-42`).
- The registry emit entry is a closed key set (`subject`, `label_key`,
  `description_key`, `payload_schema`, `entity`) — a zod object cannot be
  embedded in the persisted declaration without changing the validator
  (`primebrick-v3-sdk/src/service/events-declaration.ts:49,120-123`).
- In-memory TypeScript probe (no temp file), TS 6.0.3: diagnostics 0 for the
  final shape — valid payload compiled; `@ts-expect-error` markers were consumed
  for both an undeclared subject and a malformed payload field. Winning probe
  shape: object map keyed by subject, each value carrying the zod schema; the
  SDK side saw only `{ safeParse(input): … }` structurally.
- Consequence: the zod-source object must be the single authoring truth and the
  registry `ModuleEventsDecl` must be derived/stripped mechanically. Passing
  the already-widened `ModuleEventsDecl` alone cannot recover literal subject
  types.

### C.6 Other declaring modules — CRM is the only SEMANTIC emitter, not the only events declarer

Verdict: every current US service passes an `events` option, but CRM is the
only production declarer of semantic `events.<svc>.<entity>.on.<name>`
subjects. Migration surface depends on what changes: registry-format changes
touch all six US services plus BE self-enrollment; zod-source migration for
semantic payloads touches CRM only today.

Evidence:
- `createMicroservice` call sites passing `events`: AI (`ai/src/index.ts:40`),
  job-handler (`job-handler/src/index.ts:54`), CRM (`crm/src/index.ts:65`),
  webhook (`webhook/src/index.ts:40`), emailsender (`emailsender/src/index.ts:37`),
  boilerplate empty (`boilerplate/src/index.ts:64`).
- Non-CRM declarations are transport-plane or empty: AI `jobs.result.ai.*`
  (`ai/src/events-declaration.ts:18-20`), job `jobs.ctl.triggers.changed`
  (`job-handler/src/events-declaration.ts:17-24`), webhook `webhook.*.received`
  (`webhook/src/events-declaration.ts:13-15`), emailsender
  `emailsender.response.*` (`emailsender/src/events-declaration.ts:16-18`),
  boilerplate `emits: []` (`boilerplate/src/events-declaration.ts:12-14`).
- CRM alone declares production `.on.` subjects: changed/high_value/payout
  (`crm/src/events-declaration.ts:181,188,195`).
- BE does not use `createMicroservice`; it manually derives lifecycle emits and
  self-enrolls them (`primebrick-be-v3/src/index.ts:395-444`).

### C.7 ANOMALY — entity-pointer contract drift (STOP; user decision required)

Verdict: the current `entity` pointer contract is internally inconsistent for
schema:2 envelopes. This is not a design detail to improvise: it affects Q-A6,
payload-map auto-seeding, and any enforcement the primitive places on
`entity`/`uuid`.

Evidence:
- The core contract documents `entity.key` as the TOP-LEVEL payload key holding
  the snapshot and says `entity.uuid` derives `$.<key>.uuid`
  (`primebrick-v3-core/src/page-route.ts:435-443`).
- The implementation literally resolves `sourceSchema.properties[key]` and
  emits path `$.${key}.uuid` (`primebrick-v3-core/src/payload-map.ts:473-479`).
- CRM semantic payloads are schema:2-shaped: top-level `entity` contains
  `after` (`primebrick-us-v3/crm/src/events-declaration.ts:116-124,146-149`;
  runtime emitter same shape at `fake-event-emitter.ts:96,108-118`), but the
  declaration says `entity: { key: "customer", … }`
  (`events-declaration.ts:185,192,199`). There is no top-level `customer`
  snapshot in the payload schema.
- Lifecycle auto-declarations use `key:"after"`
  (`primebrick-v3-sdk/src/microservice/create-microservice.ts:831-840`,
  BE mirror `primebrick-be-v3/src/index.ts:415-422`), but the schema nests the
  snapshot at top-level `entity.properties.after`
  (`primebrick-v3-sdk/src/nats/entity-events.ts:136-145,281-283`) — also not a
  top-level `after` key as the core contract/implementation expect.
- Live probe in CRM (`bun -e`, no file): `seedPayloadMapEntries` with the real
  high_value declaration seeded only `entityTable`; `entityUuid` was absent:
  `{ entity_pointer: { key:"customer", entity:"customer", table:"customers" },
  seeded: { entityTable: { kind:"const", value:"customers" } } }`.
- Important boundary clarified by the follow-up probe: this does NOT mean the
  payload mapper cannot map the value manually. A hand-authored map resolves
  both `$.event.uuid` and `$.entity.after.uuid` correctly; the defect is only
  the semantic AUTO-SEED derivation for fields annotated
  `x_semantic:"entity.uuid"`.
- Therefore one of these was wrong: the pointer semantics, the resolver, or the
  declarations. The user ratified the repair in Q-A9: identity comes from the
  governed envelope (`$.event.uuid`); snapshots are business/template content,
  not identity.

## Part D — Design space (to freeze after census + ratification)

The primitive in one sentence: **a factory bound to the module's closed event
vocabulary that emits schema:2-enveloped domain events on the declared
subjects — undeclared subjects are impossible/rejected, payloads are
type-checked and (per ratification) validated, actor is explicit.**

TIC-sharpened constraints (evidence in Part C):
- If Q-A3-a is ratified, “the SAME object the census gets” cannot literally be
  the widened `ModuleEventsDecl`: literal subject keys are already erased there
  and a zod object is outside the registry declaration's closed key set. The
  authoring truth must instead be a subject-keyed zod-source map; the census
  declaration is derived/stripped mechanically from that same source.
- Runtime validation is not duplication of declaration validation: the existing
  gate validates schema honesty at enrollment, while the primitive would
  validate each emitted instance before the durable write.
- Actor and auth headers are separate channels: `emitted_by` is envelope truth;
  `forwardAuthHeaders` is transport propagation needed for `run_as:"originator"`.
- Q-A9 is now ratified: `entity.uuid` identity comes from `$.event.uuid`. Q-A6
  remains a separate user decision: whether the emission primitive REQUIRES
  entity/uuid whenever the declaration carries an entity pointer.

Sketch (NOT final — ratification first; zod-source variant shown only as the
leading shape if Q-A3-a is ratified):

```ts
// module scope — zod lives consumer-side; SDK sees only structural parsers
const CRM_EVENT_SOURCES = {
  "events.crm.customer.on.high_value": {
    schema: CustomerHighValueEvent, // zod object, consumer-owned
    meta: { label_key, description_key, entity },
  },
} as const;

// derived mechanically — registration receives plain JSON Schema, never zod
const CRM_EVENTS = deriveModuleEventsDecl(CRM_EVENT_SOURCES);

const emitEvent = makeDomainEventEmitter({
  serviceCode: "crm",
  events: CRM_EVENT_SOURCES,       // closed vocabulary + structural parsers
});

// inside business logic — the DECISION is vertical, the MECHANICS are ARCH
await emitEvent("events.crm.customer.on.high_value", {
  actor: actorToken,               // explicit — uuid or system:<code>
  entity: { uuid: customer.uuid }, // conditional on Q-A6/Q-A9
  headers: forwardAuthHeaders(msg),// optional explicit propagation context
  payload: { entity: { after: snapshot }, trigger: {...} },
});
```

Enforcement properties candidates:
- subject not in declaration → compile error when Q-A3-a is ratified, plus a
  runtime construction/emission error as the non-type-only enforcement seam;
- envelope stamped by the primitive: `schema:2`, `service`, `subject`,
  `emitted_at` (RFC 3339 — CRM needed a fix commit `16ddecf` for this
  exactly because it was hand-rolled), `emitted_by` from explicit actor,
  `action` derived from the `.on.<name>` segment, `entity`/`uuid` per ratified
  pointer semantics;
- payload shape per Q-A4 ratification;
- publish durable onto ENTITY_EVENTS via `NatsClient.publish` (same stream as
  lifecycle — one subscription `events.<svc>.<entity>.>` covers both, doctrine
  requirement).

## Part E — Decisioni aperte (user ratifies — mai indovinare)

- **Q-A1 — primitive location**: ✅ **CLOSED AS ARCH CONSEQUENCE 2026-12-11** —
  this was never a user-owned preference. `entity-events.mdx` defines ONE
  entity-events subsystem covering lifecycle + semantic + topic grammar,
  `ENTITY_EVENTS`, retention, payload contract and API (`entity-events.mdx:7-15,20-38,112-117`).
  The implementation surface is therefore the existing SDK/NATS entity-events
  module, concretely `primebrick-v3-sdk/src/nats/entity-events.ts` unless an
  internal split is required purely for file cohesion; the public architectural
  surface remains that module/API family. `src/service/` stays limited to
  declaration/enrollment validation and is not an emission home.
- **Q-A2 — closed-vocabulary enforcement**: ✅ **CLOSED AS ARCH CONSEQUENCE 2026-12-11** —
  factory bound to the declared vocabulary; undeclared subjects are impossible
  at compile time when typed and rejected at runtime regardless. Free-form emit
  is not a legitimate alternative under enforcement-over-verification.
- **Q-A3 — payload type safety / authoring source**: ✅ **RATIFICATA COME ARCH 2026-12-11** —
  the module author declares ONE subject-keyed zod-source map. That single
  source derives the registry JSON Schema, the TypeScript input type of the
  emitter, and the runtime parser binding. SDK remains zod-less and sees only
  a structural parser (`safeParse`); zod stays consumer-side. Hand-written
  parallel TS types and `unknown` payloads are rejected as drift/verification
  holes. Historical evidence: CRM zod was introduced in `356a0da` to stop
  hand-written JSON-schema honesty drift (`changed_at: type:"string"`),
  not as a subscriber-validation mechanism.
  Payload anatomy ratified in the same discussion:
  - `event` = platform-owned schema:2 envelope, composed/stamped by the
    primitive — not authored per event;
  - `entity` = governed entity content (see Q-A10);
  - every other top-level block (`trigger`, `account_manager`, `payout`,
    `change`, …) is a domain extra owned by the event's zod schema.
- **Q-A4 — runtime payload validation at emission**: ✅ **RATIFICATA 2026-12-11** —
  validate EVERY emission in EVERY environment before publish. The primitive
  must run the bound parser (`safeParse`) as a mandatory checkpoint; malformed
  events never enter `ENTITY_EVENTS`. Evidence: JH performs no runtime payload
  validation, declaration validation validates schemas rather than instances,
  and a bad published event is durably captured for up to 72h. Semantic events
  are business-significant rather than per-write lifecycle noise, so the cost
  is proportionate.
- **Q-A5 — actor stamping**: ✅ **CLOSED AS ARCH CONSEQUENCE 2026-12-11** —
  explicit mandatory `actor` (`uuid` or `system:<code>`), never inferred
  ambiently. Optional explicit `headers` input may carry already-forwarded auth
  headers; no hidden fallback to `system:*`. Envelope actor and transport auth
  are separate channels.
- **Q-A6 — entity/uuid in semantic envelope**: ✅ **CLOSED AS ARCH CONSEQUENCE 2026-12-11** —
  required for `events.<svc>.<entity>.on.<name>` because that grammar means the
  event is about a specific entity row; use the topic grammar
  `events.<svc>.<topic>` when no row/entity identity exists. Canonical identity
  is stamped in `event.uuid` per Q-A9.
- **Q-A7 — CRM fake-emitter refactor in scope**: ✅ **RATIFICATA 2026-12-11, con ordine corretto** —
  do NOT destroy/refactor the CRM PoC first. Required sequence: (1) SDK primitive,
  (2) USER_LOCKED consumes it and proves the ARCH wiring on the first real
  business event, (3) only after that proof CRM is migrated away from the
  hand-rolled PoC. CRM remains useful as the existing comparison/consumer
  fixture until the primitive is proven.
- **Q-A8 — naming**: ✅ **CLOSED AS SDK CONVENTION 2026-12-11** —
  factory **`makeDomainEventEmitter(...)`**, bound method **`.emit(...)`**.
  This follows the SDK `make*` factory convention (`makeNatsEntityEventPort`,
  `makeServiceRoutes`, `makeNatsRequestRoute`) and the existing event-port
  `.emit` method. A flat stateless `emitDomainEvent` is not appropriate because
  service/vocabulary binding is mandatory.
- **Q-A9 — entity-pointer drift repair**: ✅ **RATIFICATA 2026-12-11** —
  canonical `entity.uuid` = **`$.event.uuid`**, the governed schema:2 envelope
  metadata. Never derive identity from `before`/`after`: those snapshots are
  business/template content, not the identity of the row. The user's boundary
  is explicit: if it is a uuid it cannot change across snapshots, so there is
  no reason to source it from a snapshot state.
  Implementation consequences to encode in the RED spec:
  - `x_semantic:"entity.uuid"` auto-seeds as `{ kind:"path", path:"$.event.uuid" }`;
  - key-based snapshot lookup for `entity.uuid` is deprecated/removed rather
    than repaired;
  - manual payload-map paths are unaffected — the follow-up probe proves
    `$.event.uuid` and `$.entity.after.uuid` both resolve when hand-authored;
  - `entity.table` remains a declaration const;
  - `entity.id` was NOT part of the user's ratification and must not be
    silently redesigned; no production consumer was found outside tests.
- **Q-A10 — entity-section shape in semantic events**: ✅ **RATIFICATA 2026-12-11, refined by user** —
  remove the overloaded meaning of `entity` by contract:
  - **`entity`** = direct entity snapshot — the entity object itself — when the
    semantic event carries row state for business/template content;
  - **`entity_diff`** = lifecycle/write-shaped state `{before,after,delta}` —
    the audit/write-path category already emitted by automated lifecycle events.
  This is clearer than a shape union under the same key: consumers and trigger
  forms can distinguish state snapshot from write diff by contract. Identity
  remains `$.event.uuid` per Q-A9; snapshots/diffs never define identity.
  BREAKING CONTRACT CONSEQUENCE: renaming lifecycle `entity` state to
  `entity_diff` affects dal emission types, emitted payload schemas, CRM
  semantic payload migration, docs, filters/payload paths (`$.entity.after.*`
  → `$.entity_diff.after.*` where lifecycle state is intended) and persisted
  trigger definitions. The RED spec must make the versioning/migration policy
  explicit before any implementation.

- **Q-A11 — lifecycle `entity`→`entity_diff` migration timing/versioning**: ✅ **RATIFICATA 2026-12-11** —
  user decision: **migrate now**, while splitting implementation into short governed turns.
  Consequence of the wire contract, not a further taste decision: the rename is
  breaking, therefore new emissions use **`schema:3`** as a hard cutover. No
  dual-shape publisher and no compatibility shim are introduced. Historical
  schema:2 messages already present in `ENTITY_EVENTS` are not rewritten; they
  are immutable broker history and age out under the existing retention
  contract. All in-repo publishers, generated payload schemas, docs and tests
  move together on the feature branch. Persisted trigger definitions are data,
  not immutable history: the migration slice must inventory and migrate
  lifecycle paths that intend write diff state from `$.entity.*` to
  `$.entity_diff.*`; semantic-event payload paths remain governed by their own
  declaration. CRM migration remains ordered after USER_LOCKED by Q-A7, but the
  contract target is unambiguous: once USER_LOCKED proves the primitive, CRM is
  migrated onto the same schema:3/direct-`entity` semantic shape rather than
  preserved as a legacy example.

## Part F — DEFINITIVE RED SPEC (end-user result, before implementation)

This is the executable contract for the next implementation slices. “End-user”
here means the platform consumer visible outcome: a business event is emitted
through the governed primitive, is durably visible on `ENTITY_EVENTS`, and can
be used by trigger authoring/runtime without hand-built envelopes or undeclared
vocabulary. Implementation must not begin before this section exists; it now
exists.

### F.1 Scope of the first implementation slices

1. **Schema:3 hard-cutover migration slice** (dal/core/sdk, then consumers):
   lifecycle write diff state moves from top-level `entity` to top-level
   `entity_diff`; envelope `event.schema` becomes `3`; identity auto-seeding
   uses `$.event.uuid`; pointer metadata no longer relies on a snapshot key.
2. **SDK semantic primitive slice**: `makeDomainEventEmitter(...).emit(...)`
   in `primebrick-v3-sdk/src/nats/entity-events.ts` plus narrow unit tests.
3. **USER_LOCKED consumer slice** (owned by the blocked feature plan): first
   real business emission through the primitive.
4. **CRM migration slice** only after USER_LOCKED proves the primitive (Q-A7).

Topic events `events.<svc>.<topic>` are intentionally out of this slice: no
ratified first consumer exists and envelope semantics for non-entity topics
are not yet needed. The primitive initially accepts only declared
`events.<svc>.<entity>.on.<name>` subjects. Supporting topic events later must
be additive and separately ratified.

### F.2 Authoring source and registry derivation

A module authors one subject-keyed source map. The map key is the complete
literal subject. Each entry carries:

- `schema` — consumer-owned parser exposing `safeParse` (normally zod);
- `payload_schema` — JSON Schema mechanically derived from that same parser
  consumer-side (normally `z.toJSONSchema(schema)`), describing only domain
  content, never the platform `event` envelope;
- `label_key` / `description_key` — census i18n metadata;
- `entity` — `{ entity, table }` for `.on.` entity events, with no snapshot
  `key` because identity is no longer snapshot-derived.

The SDK remains zod-less. It never imports zod and never interprets zod
internals. It sees only the structural parser and the already-derived JSON
Schema. A platform helper derives the registry `ModuleEventsDecl` by composing
the canonical schema:3 `event` envelope schema around the authored domain
schema. Reserved top-level keys `event`, `entity_diff`, and `entities` are
platform-owned; a domain schema declaring them is rejected at construction /
derivation time. `entity` is allowed only as the direct snapshot object owned
by that event's schema.

### F.3 Emission input contract

```ts
const emitEvent = makeDomainEventEmitter({
  serviceCode: "crm",
  events: CRM_EVENT_SOURCES,
});

await emitEvent("events.crm.customer.on.high_value", {
  actor: user.uuid,                    // mandatory explicit actor token
  entity: { uuid: customer.uuid },     // mandatory for `.on.` grammar
  headers: forwardAuthHeaders(msg),    // optional explicit transport propagation
  payload: {
    entity: customerSnapshot,           // direct snapshot, if declared
    trigger: { metric: "annual_revenue", amount: 125000, threshold: 100000 },
  },
});
```

Compile-time requirements:

- the subject literal must be a key of the source map;
- the payload type is inferred from that subject's parser output type;
- missing/malformed payload fields are compile errors where TypeScript typing
  is preserved.

Runtime requirements even if typing is erased:

- undeclared subject ⇒ throw before validation/publish; error names subject
  and service;
- non-`.on.` or mismatched subject shape ⇒ throw before publish;
- missing actor/entity uuid ⇒ throw before publish;
- actor is copied verbatim into `event.emitted_by`; no ambient inference and
  no hidden `system:*` fallback;
- parser `safeParse` runs on every emission in every environment;
- parser failure ⇒ throw before publish; error includes subject and parser
  violation details; no message reaches NATS.

### F.4 Wire output contract

For a valid `.on.` emission the primitive publishes exactly one
JetStream-durable message through `NatsClient.publish(subject, payload, headers?)`.
The top-level payload is the parsed domain payload plus the composed platform
envelope:

```json
{
  "event": {
    "schema": 3,
    "service": "crm",
    "subject": "events.crm.customer.on.high_value",
    "emitted_at": "RFC3339 timestamp",
    "emitted_by": "explicit actor token",
    "action": "high_value",
    "entity": "customer",
    "uuid": "customer uuid"
  },
  "entity": { "uuid": "customer uuid", "...": "direct snapshot fields" },
  "trigger": { "...": "domain extras" }
}
```

`event.action` derives only from the `.on.<name>` segment; `event.entity` and
`event.uuid` come from the explicit governed input; `event.uuid` is canonical
identity. Snapshots never define identity. Publish must use the same durable
JetStream path as lifecycle events and therefore land in `ENTITY_EVENTS`.

### F.5 Lifecycle schema:3 migration contract

After the migration slice, lifecycle write events have this shape:

```json
{
  "event": { "schema": 3, "action": "update", "entity": "customer", "uuid": "…" },
  "entity_diff": {
    "before": { "…": "old row or null" },
    "after":  { "…": "new row or null" },
    "delta":  { "status": { "old": "A", "new": "B" } }
  }
}
```

The old lifecycle top-level `entity:{before,after,delta}` shape is removed from
all in-repo publishers and generated payload schemas. In semantic events,
top-level `entity` means only a direct entity snapshot. This is the explicit
contract distinction the user ratified.

### F.6 RED acceptance tests

The first implementation slice is RED until these proofs exist and fail/pass
as specified:

1. **unit/type RED — closed subject**: a typed emitter accepts a declared
   literal subject; `@ts-expect-error` is consumed for an undeclared subject.
2. **unit/type RED — payload inference**: a wrong payload field type for a
   declared subject is a compile error; a correct payload compiles.
3. **runtime RED — undeclared subject**: calling through an untyped/erased
   reference rejects before publish and `NatsClient.publish` is not called.
4. **runtime RED — malformed payload**: parser failure rejects before publish
   and `NatsClient.publish` is not called.
5. **runtime GREEN target — valid emission**: exactly one publish call, exact
   subject, schema:3 envelope, explicit actor, derived action, entity uuid,
   no caller-authored `event` input required or accepted.
6. **schema migration GREEN target**: generated lifecycle payload schema uses
   `entity_diff`, not write-state `entity`; envelope schema const is `3`.
7. **payload-map GREEN target**: `x_semantic:"entity.uuid"` auto-seeds
   `{kind:"path", path:"$.event.uuid"}`; `entity.table` remains declaration
   const.
8. **E2E prova del 9 target** (final slice, real stack): USER_LOCKED emission
   is visible on `ENTITY_EVENTS` with correct schema:3 envelope and payload;
   undeclared/malformed emission attempts fail loudly; trigger consumption is
   proven at least through stream assertion + trigger dispatch assertion.

## Part G — E2E finale (prova del 9, transcription target)

On the real dev stack, after implementation:
1. USER_LOCKED becomes the first real consumer proof after SDK implementation —
   assert the semantic user-locked message on ENTITY_EVENTS stream: envelope
   schema:3 complete, correct action/service/subject/emitted_by, payload intact.
   CRM refactor is explicitly deferred until after this proof (Q-A7).
2. Negative proof 1: emitting an undeclared subject fails loudly (thrown error
   names the subject + the declaration).
3. Negative proof 2 (per Q-A4): malformed payload rejected with the schema
   violation in the error.
4. Consumer proof: existing e2e_gate-style trigger precedent
   (`job.job_triggers` soft-deleted rows, target `emailsender.send`) — a
   trigger bound to the semantic subject fires end-to-end. If fixtures are
   heavy, scope this to stream-assertion + trigger dispatch assertion.
5. Type proof: `tsc` on CRM — a wrong payload field is a compile error
   (if Q-A3-a ratified).

## Trappole attive

- dirty foreign files in us-v3 job-handler (`docs/user-guide/generated` +
  `nav-declaration.test.ts`) — MAI stageare; commit sempre path-scoped.
- sdk/core/dal publish via GitFlow release — merging to feature branch is dev,
  consumer adoption requires the release train; plan the version bump awareness
  (FIXED versions doctrine).
- zod must NOT enter sdk dependencies.
- the primitive must not bypass the ENTITY_EVENTS stream retention contract —
  publish path identical to lifecycle events.
- entity-pointer drift (Q-A9) is a user-owned architecture decision — never
  “fix” core/sdk/CRM semantics silently while implementing the primitive.
- commit trailer: `Generated by Devin (SWE-2.1 Max)` + Co-Authored-By line.
