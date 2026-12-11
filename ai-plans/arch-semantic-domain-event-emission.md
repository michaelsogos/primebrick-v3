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

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-11 | TIC census in parent session (user-locked plan) | 🔍 census done — gap confirmed, doctrine confirmed | see § Census evidence — every claim file:line | residual TIC items § Residual census, then user ratification Q-A1…Q-A8 → PROCEED |

> Extracted from `feature-user-locked-event-transactional-email.md` — during its
> TIC emit-side census (2026-12-11) the missing primitive surfaced: semantic
> events are ARCH doctrine (grammar + declaration + census), but emission
> mechanics are hand-rolled vertical code in the only existing emitter (CRM PoC).
> USER_LOCKED must be the first real consumer of the ARCH primitive, not another
> hand-rolled emitter. This plan owns the primitive; the user-locked plan is
> BLOCKED on it for slice S-B (emission).
> Related plans: `feature-user-locked-event-transactional-email.md` (blocked consumer).

## Status: ⚪ TODO — Plan date: 2026-12-11 UTC

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC residual census — 6 items in § Residual census, all evidence-closable | ⏳ not done | — | exact files listed; zero user input needed |
| 2 | User ratifications Q-A1…Q-A8 (design decisions) | ⏳ not done | — | § Decisioni aperte — mai indovinare |
| 3 | S-A spec RED — emission contract end-user: declared subject emits valid schema:2 envelope onto ENTITY_EVENTS; undeclared subject impossible; malformed payload rejected per ratified validation policy | ⏳ not done | — | spec before implementation — stop-gate |
| 4 | S-B SDK primitive implementation + unit tests | ⏳ not done | — | location per Q-A1 ratification |
| 5 | S-C CRM fake-event-emitter refactor onto primitive (dogfood proof) + GREEN | ⏳ not done | — | the only existing emitter — proof the primitive serves reality |
| 6 | S-D docs: entity-events.mdx API section + authoring guidance | ⏳ not done | — | docs are the contract — the primitive does not exist until documented |
| 7 | E2E finale prova del 9 — real stack: emit → message visible on ENTITY_EVENTS with correct envelope → negative proofs (undeclared/malformed) fail loudly | ⏳ not done | — | live dev stack, never mechanism-only |
| 8 | Exit review + ledger closure + unblock note into user-locked plan | ⏳ not done | — | re-home or close |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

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

## Part C — Residual census (TIC — close BEFORE design freeze)

All evidence-closable, zero user input. Exact files:

1. **`validatePayloadSchemaDeep` full behavior** — `primebrick-v3-sdk/src/service/callables-declaration.ts`:
   what structural honesty is already enforced at declaration time. Determines
   what emission-time validation would ADD vs duplicate.
2. **`NatsClient.publish` semantics** — `primebrick-v3-sdk/src/nats/nats-client.ts`:
   JetStream-durable vs ephemeral; confirm the semantic emit path must use the
   durable publish (events land on ENTITY_EVENTS — verify publish resolves the
   stream by subject, no explicit stream param needed).
3. **Actor propagation contract** — `forwardAuthHeaders`/`forwardedActor` in
   `primebrick-v3-sdk/src/nats/job-schedule.ts` (~:114/:138) and msg-headers:
   how `emitted_by` should be derived when emission happens inside a
   NATS-handler context vs a plain service call. CRM passes
   `forwardAuthHeaders(msg)` on publish — decide whether the primitive takes
   explicit actor/headers params, never guesses.
4. **JH consume-side validation** — does job-handler validate incoming event
   payloads against the census payload_schema? (`primebrick-us-v3/job-handler/src/services/triggers-engine.ts`
   + filter application). If JH never validates, emission-time validation is
   the ONLY honesty gate — weighs on Q-A4.
5. **zod-less factory typing** — SDK must not gain a zod dependency (closed
   dep tree). Verify structural typing suffices: the factory accepts the
   declaration object; IF ratified zod-source (Q-A3-a), the zod schemas live
   consumer-side and the factory is generic over a minimal structural
   interface (`{ safeParse? }` or type-only generics). Prove with a compile
   probe before committing to the design.
6. **Other declaring modules** — grep `events:` in all us-v3 services + be
   `createMicroservice` call sites: is CRM the only declarer today? Determines
   migration surface of any declaration-format change (Q-A3).

## Part D — Design space (to freeze after census + ratification)

The primitive in one sentence: **a factory bound to the module's own events
declaration that emits schema:2-enveloped domain events on the declared
subjects — undeclared subjects are a construction error, payloads are
type-checked and (per ratification) validated, actor is explicit.**

Sketch (NOT final — ratification first):

```ts
// module scope, next to the declaration — SAME object the census gets
const emitEvent = makeDomainEventEmitter({
  serviceCode: "crm",
  events: CRM_EVENTS,          // the declaration — closed vocabulary
});

// inside business logic — the DECISION is vertical, the MECHANICS are ARCH
await emitEvent("events.crm.customer.on.high_value", {
  actor: actorToken,            // explicit — uuid or system:<code>
  entity: { uuid: customer.uuid },
  payload: { entity: { after: snapshot }, trigger: {...} },
});
```

Enforcement properties candidates:
- subject not in declaration → throw at emit time (or compile-time if Q-A3-a
  gives typed keys);
- envelope stamped by the primitive: `schema:2`, `service`, `subject`,
  `emitted_at` (RFC 3339 — CRM needed a fix commit `16ddecf` for this
  exactly because it was hand-rolled), `emitted_by` from explicit actor,
  `action` derived from the `.on.<name>` segment, `entity`/`uuid` per pointer;
- payload shape per Q-A4 ratification;
- publish durable onto ENTITY_EVENTS (same stream as lifecycle — one
  subscription `events.<svc>.<entity>.>` covers both, doctrine requirement).

## Part E — Decisioni aperte (user ratifies — mai indovinare)

- **Q-A1 — primitive location**: recommendation `primebrick-v3-sdk/src/nats/domain-events.ts`
  (owns the transport + stream; mirrors entity-events.ts). Alternative: `src/service/`.
- **Q-A2 — closed-vocabulary enforcement**: recommendation YES — factory bound
  to the declaration object; emitting undeclared subject impossible.
  Alternative: free-form emit with a lint. (Enforcement doctrine says closed.)
- **Q-A3 — type safety of payloads**: recommendation (a) declaration keeps zod
  schemas consumer-side (parallel structure or zod-source with derived JSON
  schema), so `emitEvent` payload type is inferred — compile-time typecheck.
  Alternatives: (b) hand-written TS types; (c) `unknown` payload, no checking.
  Note migration surface: CRM currently pre-converts with `z.toJSONSchema` at
  module scope.
- **Q-A4 — runtime payload validation at emission**: recommendation: validate
  in non-production always + production cheap-mode (required-structure only) OR
  validate always — user decides the perf/honesty tradeoff. Current doctrine
  (CRM header) says schemas are descriptive — that doctrine predates the
  primitive and may be exactly what this feature revises.
- **Q-A5 — actor stamping**: recommendation explicit `actor` param mandatory
  (uuid or `system:<code>`), never inferred from ambient state; optional
  helper to extract from NATS msg headers for handler contexts.
- **Q-A6 — entity/uuid in semantic envelope**: recommendation: required when
  the declaration carries the `entity` pointer (uuid of the row the event is
  about — CRM high_value carries the customer uuid); optional for topic-shaped
  events `events.<svc>.<topic>`.
- **Q-A7 — CRM fake-emitter refactor in scope**: recommendation YES — it is the
  only existing emitter; dogfooding proves the primitive serves reality and
  deletes the hand-rolled reference the next developer would copy.
- **Q-A8 — naming**: recommendation `makeDomainEventEmitter` (factory) /
  `emitEvent` (bound method). User may prefer `emitDomainEvent` flat function.

## Part F — E2E finale (prova del 9, transcription target)

On the real dev stack, after implementation:
1. CRM emits `events.crm.customer.on.high_value` via the refactored emitter —
   assert message on ENTITY_EVENTS stream: envelope schema:2 complete,
   `action="high_value"`, correct service/subject/emitted_by, payload intact.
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
- commit trailer: `Generated by Devin (SWE-2.1 Max)` + Co-Authored-By line.
