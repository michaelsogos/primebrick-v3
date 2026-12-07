# AI module vertical stream — architecture alignment TIC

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
| `primebrick-be-v3/docs/ai/workflow.md:35-61` | Documentation deep-dive is mandatory before TIC/TOC; docs first, code second; TIC cites file paths. | This plan was opened only after reading the governing docs across BE/US/SDK/DAL/FE; code census comes after these receipts. |
| `primebrick-be-v3/docs/ai/workflow.md:95-125` | TIC modifies no source; every census/probe belongs to TIC; TOC contains zero discovery. | This turn is empirical analysis + user decisions only; no product source edits. |
| `primebrick-be-v3/docs/ai/workflow.md:170-192` | Every turn is empirical, uses persistent specs, avoids workarounds, and stops on anomalies. | AI service startup/list/meta/DB claims must come from live evidence, never assumptions. |
| `primebrick-us-v3/docs/ai/dev-server.md:18-30` | The stack must survive the turn and services are managed detached through `dev-stack.ps1`/`dev-stack.mjs`. | AI must be started/reused through the governed dev-stack path, never duplicated. |
| `primebrick-us-v3/docs/ai/dev-server.md:46-57` | AI lives in `primebrick-us-v3/ai` on port 3004; FE 5173 and BE 3001 are the rest of the stack. | Live probes target `:3004` directly and/or the BE proxy on `:3001`. |
| `primebrick-us-v3/docs/ai/dev-server.md:107-128` | Startup diagnosis requires canonical logs; fatal output is STOP. | After start/reuse, inspect the AI log before trusting the port. |
| `primebrick-us-v3/docs/ai/api-path-conventions.md:26-73` | Database-backed CRUD lifecycles belong under `/api/v1/entities/:entity`, singular, with `{entity}` write envelopes. | Determines whether `ELENCO MODELLI` is standard CRUD or an RPC/action surface. |
| `primebrick-us-v3/docs/ai/api-path-conventions.md:74-89` | Non-CRUD business actions belong under `/api/v1/actions/:action`. | Gives the contrast case for AI chat/runtime orchestration. |
| `primebrick-us-v3/docs/ai/api-path-conventions.md:167-188` | Microservices must wire routes through `makeServiceRoutes`; entity CRUD is the default, deviations need explicit approval. | Any hand-written AI entity route/meta is architectural drift to census. |
| `primebrick-v3-sdk/docs/dev-guide/entity-router.mdx:15-40` | US entity routes exist iff permissions are declared; `meta.actions` is derived from registered ops. | The AI model list should expose standard list/meta/get/write ops only through the entity factory. |
| `primebrick-v3-sdk/docs/dev-guide/entity-router.mdx:91-107` | US write envelope is `{entity}` only; no translations sibling; guards replace middleware. | Meta/service declarations must be checked against the microservice-specific contract, not the BE one blindly. |
| `primebrick-dal-v3/docs/dev-guide/entities.mdx:59-96` | Module entities use `@Entity` in the service primary schema; schema is `OWNED_SCHEMAS[0]`, never env/module pins. | Entity declaration census checks schema/table naming and schema-domain compliance. |
| `primebrick-dal-v3/docs/dev-guide/entities.mdx:150-181` | `aliveOnly` is default for deletable entities; opt-outs use named class-level unique declarations; invalid declarations throw at construction. | `ai_models`/`ai_cerebellum` unique identity semantics are a key architecture checkpoint. |
| `primebrick-us-v3/docs/ai/dal-usage.md:35-104` | Consumers use `DomainService`/`svc`; no per-entity DAL/repo wrappers or raw SQL; writes go through the entity service pipeline. | Entity declaration and service implementation must be checked for non-standard data access. |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:107-136` | `routes` is the complete census; `/api/v1/modules` is the single discovery document powering nav/census/entity-service map. | `ELENCO MODELLI` must be interpreted as a module-owned list route backed by service discovery, not as a hardcoded FE page. |
| `primebrick-v3-sdk/docs/dev-guide/service-registration.mdx:87-133` | Nav declaration is validated at enrollment; entity paths derive through `entityPaths`; list leaves plural. | AI nav/routes declarations are checked as registration-time contracts. |
| `primebrick-fe-v3/docs/ai/entity-list-pages.md:38-49` | Entity table pages need `/meta` and `/list`; FE uses `EntityTablePage`. | The list page is standard only if the remote/host page resolves through the standard entity-list machinery. |
| `primebrick-fe-v3/docs/ai/entity-list-pages.md:91-121` | CTAs/actions dispatch fail-closed from `meta.actions` and declared endpoints; service-owned entities prepend `/svc/<svc>`. | The real meta response must carry actions/endpoints coherent with the registered AI routes. |
| `primebrick-be-v3/docs/dev-guide/entity-metadata.mdx:24-31` | Static meta declares identity/display/columns; runtime assembly injects display/collaboration and derived actions. | Meta declaration census separates static authoring from runtime-derived fields. |
| `primebrick-be-v3/docs/ai/db-patches.md:28-54` | Never edit shipped patches; entity drift becomes a new signed patch with manifest/keys/snapshots. | Any DB correction found in TIC becomes a signed patch task, never an in-place edit. |
| `primebrick-us-v3/ai/docs/dev-guide/index.mdx:158-176` | The AI module owns its UI end-to-end via `AI_NAV`, remote pages/sheets, and module assets. | The list page may be host-standard or remote-custom; this doc defines the intended ownership model to verify. |
| `primebrick-us-v3/ai/docs/user-guide/generated/ai_models.mdx:1-17` | The generated user doc says `/system/ai/ai_models` is the list route for entity `ai_model`. | This is the documentation claim the live stack must prove or disprove. |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-07 17:36 UTC | documentation pass across BE/US/SDK/DAL/FE + AI service docs | ✅ done | receipts above cite exact doc lines | open empirical code/DB/live census |
| 2026-12-07 17:36 UTC | `gitflow audit` in `primebrick-workspace` | ✅ clean | current branch `feature/nav-virtual-groups-red-specs`; one open work branch only | plan file may be committed on current branch |
| 2026-12-07 17:42 UTC | dev-stack start + AI canonical log | ✅ AI healthy, ⚠️ dev-stack bookkeeping anomaly | `temp/logs/ai.log`: standards/vendor/typecheck clean; DB/NATS/Redis connected; drift check clean; registered twice successfully; listening on `:3004`. dev-stack first printed `ai FAILED — powershell -File never appeared`, yet the governed `ai.ps1` process tree exists (`powershell → cmd → pnpm → dev-hot → bun`) and port 3004 listens: detection/bookkeeping false negative, not service failure | reuse running AI; report anomaly |
| 2026-12-07 17:45 UTC | live HTTP probes | ✅ expected auth boundaries | `GET :3004/health` = 503 because db/nats ok but LLM unavailable; `GET :3004/api/v1/openapi.json` = 401 `AUTH_SIGNATURE_MISSING`; `GET :3001/svc/ai/api/v1/entities/ai_model/meta` without session = 401 `AUTH_TOKEN_MISSING` | authenticated end-user proof belongs to TOC/browser session |
| 2026-12-07 17:45 UTC | live DB probes | ✅ done | registry `ai` nav contains `/system/ai/ai_models` kind list entity `ai_model` plus `/create`; entities `[sequence, ai_model, ai_cerebellum]`; `ai_models` 181 rows/27 alive/154 deleted, `ai_cerebellum` 57 rows/0 deleted; `ai_models_model_id_dtype_uq` lacks `NULLS NOT DISTINCT`; cerebellum index has it | record drift and user questions |
| 2026-12-07 17:46 UTC | `pnpm test -- src/__tests__/nav-declaration.test.ts src/__tests__/nav-derivation-enrollment.test.ts` | ✅ green | standards clean, vendor-drift clean, docs check clean, 2 files/8 tests passed | no source changes in TIC |

> New vertical stream for “sistemare AI” after CRM/JH. Related prior open plans:
> `ai-module-rework-future-plan.md`, `feature-ai-models-entity-plan.md` (stale/BE-era),
> `feature-ai-assistant-model-config-plan.md` (historical), plus AI UX/tooling plans.
> This plan is the governing vertical-stream plan for architecture alignment before any TOC.

## Status: 🟠 WIP — Plan date: 2026-12-07 17:36 UTC / 18:36 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC documentation pass: canonical workflow/dev-server/API/entity/meta/nav/DAL docs across touched repos | ✅ done | 2026-12-07 | receipts above |
| 2 | TIC code census: AI entity declarations (`ai_model`, `ai_cerebellum`), route/service declarations, nav declaration, meta declarations, migrations/seeds | ✅ done | 2026-12-07 | findings in Part C |
| 3 | TIC live census: governed dev-stack status/start for BE/FE/AI; inspect AI canonical log; verify health/OpenAPI/meta/list through real HTTP; verify registry/DB shape where useful | ✅ done | 2026-12-07 | AI running detached on 3004; authenticated end-user probes deferred to TOC because unauthenticated probes correctly 401 |
| 4 | TIC drift report: documentation-vs-code drift and architecture non-standard points for entity decl + meta decl, with file:line evidence | ✅ done | 2026-12-07 | findings in Part C; no silent fixes |
| 5 | TIC user decisions: close open architecture questions before any TOC | ⏳ not done | — | decision list in Part D; never guess |
| 6 | Define final TOC end-user RED spec after user decisions, in persistent canonical locations | ⏳ not done | — | implementation cannot start before this spec exists and fails for the right reason |
| 7 | TOC implementation (future PROCEED only) | ⏳ not done | — | zero discovery; transcription of approved design |
| 8 | TOC GREEN spec execution + prova del 9 end-user on real stack + docs/plan ledger + commits/pushes | ⏳ not done | — | browser/HTTP/DB result as user sees it |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — TIC questions to answer empirically

### Q1 — What should `ELENCO MODELLI` correspond to?

Working hypothesis from docs (to verify against code/live stack): `ELENCO MODELLI` is the translated composed label for the module-owned **standard entity list** of `ai_model`:

- FE route: `/system/ai/ai_models`, declared in AI nav/routes census.
- FE surface: standard entity table/archetype unless the AI remote page deliberately overrides it.
- API base through gateway: `/svc/ai/api/v1/entities/ai_model/*`.
- DB table: `ai.ai_models` (plural) in the AI-owned schema.
- API style: standard CRUD for catalog rows, not RPC. RPC/action endpoints are appropriate only for non-CRUD operations (chat, model import/test/download/cache lifecycle, docs indexing/search, hardware probing).

The exact decision required from the user is not whether CRUD is standard — the docs already say entity lifecycle is CRUD — but which operations should be enabled/disabled for `ai_model` and which lifecycle operations are domain actions rather than entity writes.

### Q2 — Non-standard architecture census targets

TIC must census at least:

1. `ai_model` entity declaration: table name, schema ownership, audit/deletable/unique semantics, column types/defaults/nullability, constraints, indexes.
2. `ai_cerebellum` entity declaration: same checks plus the known singular-table issue from `ai-module-rework-future-plan.md`.
3. Static meta declarations: closed schema compliance, `display_field`, column ordering, duplicate/restated derived facts, custom/virtual/calculated columns, labels/i18n keys, actions overrides, create surface.
4. Route wiring: whether service uses `makeServiceRoutes` + entity declarations end-to-end or hand-composed routers/specs.
5. Nav/page wiring: whether list/create/detail routes are declared as entity routes and whether the host uses standard `EntityTablePage` or an unapproved remote/custom bypass.
6. Documentation drift: especially any doc still claiming hand-written `actions` in microservice metas while SDK docs say actions are derived.

### Q3 — Correct server verification

Per docs, use the dev-stack owner script and inspect canonical logs. Verification targets:

- process/port status for 3001/5173/3004 before touching anything;
- AI canonical log after start/reuse;
- `GET http://localhost:3004/health`;
- proxied discovery/meta/list through BE when auth permits;
- registry row for AI if DB access is available;
- browser proof only after implementation/RED spec exists — in TIC browser is optional unless needed to answer a question empirically.

---

## Part C — TIC empirical findings (2026-12-07)

### C1 — `ELENCO MODELLI`: what it is

`ELENCO MODELLI` corresponds to the **standard host-rendered entity-list archetype** for `ai_model`, not to an RPC page:

- registry/proof: `service_registry.endpoints.nav.routes` contains `/system/ai/ai_models` with `kind:"list", entity:"ai_model"` and `/system/ai/ai_models/create` with `kind:"create"`; no `component_url` on either route.
- FE/proof: `primebrick-fe-v3/src/routes/(app)/[...path]/+page.svelte:112-120` mounts `BuiltinEntityListPage` for `kind:"list"+entity`; `page-resolver.ts` treats `list` as the host `EntityTablePage` archetype when no remote component exists.
- API/proof: `primebrick-us-v3/ai/src/controllers/http/entities-route.ts:55-77` declares `ai_model` with standard `meta/list/get/create/update/delete/restore/audit` permissions; `service-routes.ts:23-45` passes the declaration to `makeServiceRoutes`, so routes + OpenAPI derive from one source.
- DB/proof: `ai.ai_models` exists with 32 columns and `ai_models_audit` with 8 columns; live census 181 rows total, 27 alive, 154 soft-deleted.
- conclusion: catalog lifecycle is **CRUD STANDARD**. RPC/action-style endpoints are for non-CRUD orchestration (`chat`, streaming, embedding, reindex, docs search, import/test/cache/hardware flows), not for the list itself.

### C2 — What is already standard/good

1. Entity routing is factory-based, not hand-written: `entities-route.ts` uses `EntityRouteDecl[]`; `service-routes.ts` uses `makeServiceRoutes` (single source for routers + OpenAPI).
2. Services use `DomainService` and hooks, not per-entity DAL/repo wrappers (`ai-models.service.ts`, `ai-cerebellum.service.ts`).
3. `ai_models` table is plural and in owned schema `ai`; `OWNED_SCHEMAS=["ai"]` in `src/db/dal.ts:20-27`.
4. Enrollment/nav tests are green: 2 files/8 tests; docs extraction check is clean.
5. `ai_cerebellum` uses `nav:false` deliberately, preventing the singular-table derived leaf from breaking enrollment (`entities-route.ts:79-85`).

### C3 — Non-standard / drift candidates requiring user decision

1. **`ai_models` identity unique index is incomplete for nullable `dtype`.** Entity declares `@UniqueIndex({ name:"ai_models_model_id_dtype_uq", aliveOnly:false })` (`ai_model_entity.ts:32-55`) but no `nullsNotDistinct`; live DB confirms plain `(model_id,dtype)`. DAL docs explicitly cite nullable `ai_models.dtype` as the `NULLS NOT DISTINCT` use case. Today multiple WebLLM rows with same `model_id` and NULL `dtype` can coexist. This looks like a real bug, not a taste issue.
2. **`dtype` length mismatch across the same logical identity.** `ai_models.dtype` is varchar(20) (`ai_model_entity.ts:53-55`), while `ai_cerebellum.dtype` is varchar(40) (`ai_cerebellum_entity.ts:64-70`; DTO max 40). One identity vocabulary, two widths.
3. **`ai_cerebellum` table name is singular.** `@Entity("ai_cerebellum")` violates table=plural doctrine; already known in the future plan, still live.
4. **Both standard CRUD metas declare `title_key`.** `ai_models.meta.ts:15-29` and `ai_cerebellum.meta.ts:15-29`; canonical meta docs say standard CRUD metas must not declare it because list/create/edit titles come from shared templates.
5. **`ai_cerebellum.display_field="assistant_key"` is weak/non-identifying.** The same assistant repeats for many tunings; `name` or a composite display is more plausible. Current pin/display semantics are therefore questionable (`ai_cerebellum.meta.ts:21`).
6. **Numeric measurements/config columns are authored as `type:"text"`.** Examples in `ai-models/list-config.ts:26-34` (`rank`, `temperature`, `top_p`, `max_tokens`, sizes) and `ai-cerebellum/list-config.ts:26-29`; canonical numeric contract says numeric columns use `type:"number"` + optional `uom`, right-aligned/locale-formatted.
7. **Create form auto-exposes harness/internal JSON/measurement fields.** Derived registry `page_props.form` includes `test_scores`, `kv_cache_bytes_per_token`, `flops_per_token`, `working_set_*`, `execution_config` because auto derivation treats non-hidden physical columns as editable. These look harness-owned or specialized-widget fields, not plain admin create inputs.
8. **DTO write validation for JSONB is `z.record(..., z.any())`.** `dto.ts` accepts unstructured JSON for `test_scores`, `working_set_detail`, `execution_config` although domain classes exist in `domain/jsonb-contracts.ts`; enforcement is weaker than the declared contract.
9. **RPC path taxonomy is non-standard vs current US rule.** AI exposes `/api/v1/ai/chat`, `/conversations`, `/feedback`, `/telemetry`, `/embed`, `/reindex` and `/api/v1/system/docs/*` (`composite-route.ts`, `docs-search-route.ts`); current microservice convention says non-CRUD actions belong under `/api/v1/actions/:action`. This may be grandfathered scope, but it is drift to classify explicitly.
10. **Documentation drift:** `primebrick-us-v3/docs/ai/api-path-conventions.md:55-60` still says microservice `meta.actions` is hand-written; SDK docs and implementation derive actions from registered routes. This doc is stale.
11. **Generated user-doc anomaly:** `ai_models.mdx` says update is DISABLED even though the declaration includes `update: writePerms`. Either the generator/meta interpretation is wrong or the declaration/user doc diverges; needs live authenticated meta proof in TOC before deciding.
12. **Translation/nav tension:** registry leaf still carries `label_key:"ai.ai_models.nav"`, but DB has no `ai.ai_models.nav` translation rows (only `.nav.create`). Prior cleanup removed redundant composed labels. Page-header code prefers `routeDecl.label_key` before entity templates, so the real user-visible title must be browser-verified before choosing the fix.
13. **Broken code comment reference:** `ai_model_entity.ts` points to `docs/modules/ai-models.md`; that file is absent.
14. **Operational anomaly:** dev-stack printed `ai FAILED — powershell -File never appeared`, but the governed process tree and canonical log prove AI started successfully and port 3004 listens. This is dev-stack detection/bookkeeping drift, not an AI boot failure.

### C4 — Open decisions for the user (no guessing)

1. Should `ai_model` list remain the standard host entity list (recommended by architecture), or should it become the planned custom combined models+cerebellum page? If custom, what exactly justifies bypassing the standard archetype?
2. Confirm bug fix scope for `ai_models_model_id_dtype_uq`: add `nullsNotDistinct:true` + signed migration? Should existing duplicates be censused first? (TIC did not dedupe rows.)
3. Normalize `dtype` width to 20 or 40 across both entities?
4. Is `ai_cerebellum` rename to plural in scope for this vertical stream now, or deliberately deferred?
5. Which fields are user-editable on `ai_model` create/update vs harness/system-owned (`rank`, `test_scores`, `working_set_*`, `execution_config`, `kv/flops`)?
6. Should `power_level` be purely derived when `working_set_mb` exists and manually editable only for WebLLM/unknown working set? If yes, meta/form must express that instead of today's implicit service hook.
7. What is the correct `display_field` for cerebellum: `name`, composite display template, or another key?
8. Do we migrate AI RPC paths to `/api/v1/actions/*` in this stream, or classify them as legacy/grandfathered for a separate taxonomy plan?
9. Remove `title_key` from standard metas and repair the nav/page-title label path together, after browser proof of the actual current regression?
10. Are conversation/feedback/telemetry domain objects meant to become standard entities in the long-term architecture, or remain RPC lifecycles?

---

## Part B — TOC verification spec placeholder (NOT final until user decisions)

The final RED spec will be written only after the user closes Q1/Q2 decisions. It must encode the end-user result, not the mechanism. Minimum shape already constrained by the docs:

1. Open `/system/ai/ai_models` as an admin: the page title/labels are localized, rows come from `ai.ai_models`, and no raw translation keys render.
2. The network surface uses `/svc/ai/api/v1/entities/ai_model/meta` and `/list` for the entity table; non-standard lifecycle operations use explicit declared endpoints.
3. CTAs match `meta.actions`: disabled operations are absent for every user; enabled operations work end-to-end and return the `RETURNING` entity.
4. DB proof confirms writes/audit/deleted state in `ai.ai_models` and `ai.ai_models_audit` (if auditable), never just UI smoke.
5. OpenAPI and registered routes agree because both derive from `makeServiceRoutes`; no hand-maintained parallel spec.

This placeholder is **not** the RED spec required for implementation. It becomes final only after the user answers the open questions.
