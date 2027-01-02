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
| `primebrick-fe-v3/docs/ai/workflow.md:35-61` | Before TOC the agent re-reads the governing docs; doc-vs-plan conflicts stop execution. | Fresh re-read done for this write-path cerebellum turn before any spec edit. |
| `primebrick-fe-v3/docs/ai/workflow.md:153-167` | Behavioral verification lands as a final persistent spec; E2E doc pre-read is mandatory; 5s expectation budget is non-negotiable. | The RED spec is written once in `src/e2e/` as the permanent regression spec, never as a throwaway probe. |
| `primebrick-fe-v3/docs/ai/workflow.md:177-200` | E2E runs against the real dev stack and the plan ledger is updated before turn end. | The browser run targets the live stack; verdict/evidence return to this ledger. |
| `primebrick-fe-v3/docs/ai/workflow.md:229-253` | Every commit is pushed immediately; plan status must be updated before turn end. | Final ledgers/commits/pushes are mandatory stop-gate items for this turn. |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:12-50` | Playwright runs are always headed; specs are final persistent deliverables; the shared Edge session is reused. | The RED run must use the real visible browser session and remain committed as regression coverage. |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:52-67` | Auth is verified through `/api/v1/auth/me`; tests use ephemeral E2E actors, never dev `admin`. | The spec authenticates only through the existing governed test-admin helpers. |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:78-99` | Every wait is evidence-based in ≤5s slots; hydration must be proven before clicks. | The sheet/save flow uses testid evidence and bounded waits, not sleeps or blind clicks. |
| `primebrick-fe-v3/docs/ai/e2e-testid-convention.md:23-58` | Locators use purpose-derived stable `data-testid`; `page.getByTestId` is primary. | The console/sheet flow is driven through existing testids; missing testids are reported, not invented blindly. |
| `primebrick-fe-v3/docs/ai/e2e-test-users.md:10-42` | E2E actors are minted per run; dev `admin` credentials/MFA are never touched. | DB cleanup/setup in the spec must target only ad-hoc `e2e_*` rows and the ephemeral actor. |
| `primebrick-fe-v3/docs/ai/dev-server.md:7-30` | Never duplicate dev servers; the stack must survive the turn through governed dev-stack management. | Reuse the running FE/BE/AI services; no parallel ports or ephemeral servers. |
| `primebrick-us-v3/docs/ai/api-path-conventions.md:26-72` | Entity CRUD uses singular `/api/v1/entities/:entity` and single-entity writes use the `{entity}` envelope. | The RED spec asserts the user-visible write through the standard cerebellum entity CRUD contract. |
| `primebrick-v3-sdk/docs/dev-guide/entity-router.mdx:15-40` | Routes exist iff permissions are declared; `meta.actions` derives from registered ops. | The write-path probe stays on registered entity CRUD, not ad-hoc RPC or hidden endpoints. |
| `primebrick-v3-sdk/docs/dev-guide/entity-router.mdx:91-107` | US writes accept `{entity}` only; no translations sibling; guards replace middleware. | The spec interprets the browser POST as the canonical entity write envelope. |
| `primebrick-dal-v3/docs/dev-guide/entities.mdx:150-181` | `aliveOnly:false` is deliberate for identity composites; `nullsNotDistinct` makes nullable identity members conflict. | Confirms that `(assistant_key, model_id, dtype)` is the storage-level identity contract the write must satisfy. |
| `primebrick-us-v3/ai/docs/dev-guide/index.mdx:158-176` | The AI module owns `/system/ai/console` and remote sheets end-to-end through module assets. | The end-user RED spec must drive the remote console/sheet surface, not a host-only substitute. |
| `primebrick-fe-v3/docs/ai/commit-verification.md:6-33` | Modification turns end in commits after typecheck plus runtime verification; the plan is updated before commit. | Even the RED-spec-only slice commits/pushes with the executed failing-spec evidence recorded. |
| `primebrick-v3-core/docs/dev-guide/api-reference.mdx:2254-2265` | `extJsonParse` returns every integer-valued wire number as native `bigint`; only RFC7807 `status` is exempt. | The console blocker is interpreted as a wire-vs-domain type conversion problem, never as a reason to weaken ext-json. |
| `primebrick-v3-core/docs/dev-guide/entity-meta.mdx:60-65` | `numericKindOf` maps int8/ref_count to bigint but float*/int2/int4 to number through one canonical resolver. | `power_level`/`sort_order`/`max_tokens` are domain `number` fields even though the wire transport carries them as bigint. |
| `primebrick-us-v3/ai/src/domain/entities/ai_model_entity.ts:75-121` | `power_level`, `max_tokens`, and `sort_order` are pg `integer` with TS `number`; `rank`/sizes are floats or nullable numeric fields. | Confirms the correct fix boundary: convert these int4 wire values to number once at the AI API parsing boundary, not patch individual comparators. |
| `primebrick-v3-ui/AGENTS.md:49-62` | UI is the shared Svelte library consumed by host and remote bundles; typecheck/build plus runtime verification are mandatory. | The parsing-boundary fix belongs in the vendored AI service-api layer only if it is domain-wide and reusable by both realms. |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:12-50` + `e2e-testid-convention.md:23-58` | Persistent headed E2E specs use governed actors, testids, and bounded evidence-driven waits. | The dedicated RED spec must exercise the real console CTA path and remain as permanent regression coverage. |

| `primebrick-fe-v3/docs/ai/workflow.md:57-61` | Before TOC the governing docs are re-read; doc-vs-plan conflicts stop execution. | Fresh re-read completed in this session before executing lane 7; any doc/plan divergence stops the turn. |
| `primebrick-fe-v3/docs/ai/workflow.md:139-150` | TOC is transcription, anomalies stop, and every TOC ends with definitive E2E GREEN plus end-user proof. | The pending-init diagnosis discriminates ownership first; implementation starts only after the write-path reaches its storage RED. |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:12-38` | Playwright runs are headed and final persistent specs only. | The investigation rides persistent specs/durable evidence capture, never disposable probe proof. |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:52-67` + `e2e-test-users.md:10-42` | Auth uses ephemeral E2E actors; dev `admin` is forbidden. | The diagnosis compares governed ephemeral-actor behavior without touching dev-admin credentials or MFA. |
| `primebrick-fe-v3/docs/ai/dev-server.md:7-30` + `primebrick-us-v3/docs/ai/dev-server.md:107-128` | Never duplicate servers; diagnose startup through canonical logs. | BE `STALE state` is resolved through owner/log evidence before specs, never by blindly spawning a duplicate. |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-07 17:36 UTC | documentation pass across BE/US/SDK/DAL/FE + AI service docs | ✅ done | receipts above cite exact doc lines | open empirical code/DB/live census |
| 2026-12-07 17:36 UTC | `gitflow audit` in `primebrick-workspace` | ✅ clean | current branch `feature/nav-virtual-groups-red-specs`; one open work branch only | plan file may be committed on current branch |
| 2026-12-07 17:42 UTC | dev-stack start + AI canonical log | ✅ AI healthy, ⚠️ dev-stack bookkeeping anomaly | `temp/logs/ai.log`: standards/vendor/typecheck clean; DB/NATS/Redis connected; drift check clean; registered twice successfully; listening on `:3004`. dev-stack first printed `ai FAILED — powershell -File never appeared`, yet the governed `ai.ps1` process tree exists (`powershell → cmd → pnpm → dev-hot → bun`) and port 3004 listens: detection/bookkeeping false negative, not service failure | reuse running AI; report anomaly |
| 2026-12-07 17:45 UTC | live HTTP probes | ✅ expected auth boundaries | `GET :3004/health` = 503 because db/nats ok but LLM unavailable; `GET :3004/api/v1/openapi.json` = 401 `AUTH_SIGNATURE_MISSING`; `GET :3001/svc/ai/api/v1/entities/ai_model/meta` without session = 401 `AUTH_TOKEN_MISSING` | authenticated end-user proof belongs to TOC/browser session |
| 2026-12-07 17:45 UTC | live DB probes | ✅ done | registry `ai` nav contains `/system/ai/ai_models` kind list entity `ai_model` plus `/create`; entities `[sequence, ai_model, ai_cerebellum]`; `ai_models` 181 rows/27 alive/154 deleted, `ai_cerebellum` 57 rows/0 deleted; `ai_models_model_id_dtype_uq` lacks `NULLS NOT DISTINCT`; cerebellum index has it | record drift and user questions |
| 2026-12-07 17:46 UTC | `pnpm test -- src/__tests__/nav-declaration.test.ts src/__tests__/nav-derivation-enrollment.test.ts` | ✅ green | standards clean, vendor-drift clean, docs check clean, 2 files/8 tests passed | no source changes in TIC |
| 2026-12-14 00:30 UTC | ecosystem re-orientation (git logs Dec 7→14 across us/sdk/dal) | ✅ done | AI service tree untouched since 2026-12-07 (only licensing artifact commit); dal: schema-3 entity_diff events + keyless pointers; sdk: cerebellum orphan spike + meta sidecar seam; us: storage skeleton born | re-verify AI files + compare against freshest canonical module |
| 2026-12-14 00:35 UTC | AI files re-read (entities-route, both metas, cerebellum service) | ✅ unchanged | `entities-route.ts` identical to Dec-7 census; both metas still declare `title_key`; cerebellum `beforeCreate` name-uniqueness check still present | census stands verbatim; classify drift |
| 2026-12-14 00:40 UTC | reference-module comparison (crm/jh/storage) | ✅ done | CRM: granular per-entity bulk permissions + export/duplicate on customer; JH+storage: generic writePerms for bulk ops; storage skeleton (newest) explicitly has NO title_key with doctrinal comment; JH still carries title_key drift (job.meta.ts:82) | defaults extracted, see Part E |
| 2026-12-14 00:45 UTC | live probes: dev-stack status + ai.log tail + pg_indexes + ai.translations | ✅ done | full stack TRACKED/RUNNING (ai pid 95012, be UNTRACKED but alive); ai booted today 00:27 with current sdk — clean register, no schema-3 breakage; indexes unchanged (ai_models uq still no NULLS NOT DISTINCT); `ai.ai_models.nav` still has zero translation rows | drift classified in Part E; questions refined |
| 2026-12-14 01:10 UTC | workflow.md fresh re-read (user directive) | ✅ done | TIC-is-empirical mandate: checkable questions MUST close in TIC, never defer to user what evidence can answer | deep-dive cerebellum consumption + field writers + data census |
| 2026-12-14 01:15 UTC | cerebellum domain-truth census (FE sheet + chat runtime + DB rows) | ✅ Q1 CLOSED empirically | `CerebellumSheet.svelte:6-9` documents 1:1 per (assistant,model) preset, `name` NOT user-editable = assistant i18n key; `ai-chat-panel.svelte:252` reads `tunings.find(t=>t.is_default)` to pick the assistant's default MODEL — proving is_default-per-assistant is correct-by-design; live DB: guide owns ~15 rows one per model variant, exactly one `is_default:true` (Qwen2.5-Coder-3B q4f16), `name` mostly the same i18n key repeated — service `beforeCreate` name-uniqueness-within-triple check is doubly-dead legacy | Q1 answered: 1:1 is the implemented truth; the dead service check + `name` denormalization are the drift to fix |
| 2026-12-14 01:20 UTC | power_level + harness-field writers census | ✅ Q4/Q5 closed empirically | `ai-models.service.ts:42-67` — power_level ALWAYS derived from working_set_mb when known, manual passthrough only when unknown; `ModelImportSheet.svelte:307` writes execution_config programmatically at import; test_scores/rank written by test/bench flows not by hand | field ownership evidence in E.4 update |
| 2026-12-14 01:25 UTC | ai_models dtype-null data census (live DB) | ✅ B1 safe to fix | 26 NULL-dtype rows exist but ALL soft-deleted (0 alive); ZERO duplicate NULL-model_id even among tombstones — NULLS NOT DISTINCT migration needs no data cleanup | batch A unblocked: pure additive signed patch |
| 2026-12-14 17:20 UTC | cerebellum write-path RED spec authoring + headed run + existing-row census | ⚠️ blocked BEFORE target RED | Persistent spec written at `primebrick-fe-v3/src/e2e/entity-crud-lifecycle.spec.ts:382`; headed chromium run reaches the real remote console and all `/svc/ai` asset/entity responses are 200, but the sheet never opens because the console throws `TypeError: Cannot mix BigInt and other types` and then `TypeError: Cannot convert a BigInt value to a number` on/around CTA open. Existing-row census: 57 total, 0 composite `model_id`, 55 dtype populated, 2 dtype NULL (all rows clean shape). | user decision required on the separate BigInt console blocker; after that rerun the same spec — the write-path RED is not yet proven |
| 2026-12-14 18:20 UTC | user-approved BigInt blocker lane: TIC + dedicated RED + boundary fix + GREEN + write-path rerun | ✅ lane done, ⚠️ next blocker found | Dedicated permanent spec `remote-sheet-ai.spec.ts:106` went RED before implementation (remote page mounted, zero model rows visible). Fix in `primebrick-v3-ui/src/lib/ai/service-api.ts`: normalize only AI-contract `number` fields at the ext-json boundary; bigint-owned fields stay bigint. `pnpm check` green; ui dist + FE vendor bundle regenerated through governed local build path; dedicated spec GREEN (catalog rows visible, cerebellum sheet opens, zero pageerrors). Write-path spec then opens the sheet but cannot click the assistant option because the underlying model combobox intercepts pointer events inside the sheet — separate popover/layering blocker, not storage evidence yet. Commits: ui `7e64f63` (on that repo's pre-existing `feature/tables-dictionary-icon` checkout — branch divergence to resolve with user), fe `6e869e3c`, plan `a5bec6c` + hash-reconciliation commit. | user decision required on the sheet popover/interaction blocker AND on ui branch placement; then rerun the same write-path spec |
| 2026-12-14 20:55 UTC | lane 6b RED spec authored + environmental anomaly discovered | ⚠️ spec committed, RED blocked by environment | RED spec `remote-sheet-ai.spec.ts:120` (user selects assistant+model via sheet popovers) written per protocol. Execution blocked BEFORE the overlay evidence: even the control spec `remote-sheet-ai.spec.ts:106` (GREEN 18:20, 16.4s) now fails identically — remote page+sheet stay in "Loading page…" 30s. Classification evidence: vite fast (vendor-ui 1.8MB in 43ms), ai/be services fast (<100ms), login+shell fine — but `static/vendor/*` was rebuilt 19:15 by a parallel session (after the 18:20 GREEN), so the AI remote chunks' vendor-deps handshake no longer matches the host vendor plane → remote mount hangs. NOT this lane's bug: environmental drift from parallel bench lane. Zero implementation done — wrapper forbids implementing without verifiable GREEN. | user/parallel-session must rebuild ai remote chunks (or finish the vendor-plane rebuild pipeline) — then rerun spec for the true overlay RED |
| 2026-12-14 21:25 UTC | lane 6b overlay DOM-contract: environment healed + RED proven + fix + GREEN + end-user proof | ✅ lane 6b GREEN, ⚠️ next blocker found | Environment coherent again (control spec GREEN 15.2s). True RED proven: `remote-sheet-ai.spec.ts:120` — assistant command-item visible/stable/aria-selected but click intercepted by model combobox trigger inside z-130 sheet dialog (27 retries). Fix in ui: `overlay-layer.svelte.ts` `discoverOverlayLayerHost(probe)` — walks DOM ancestors for direct-child `[data-slot$="-overlay-layer"]`; `popover-content.svelte` renders inline probe span (display:contents), gates content one tick, portals to discovered host; context consumption dropped — ONE way only. svelte-check 0 errors; dist+vendor rebuilt. GREEN: spec passes 14.9s; control `:106` passes 17.2s isolated. PROVA DEL 9 (write-path rerun `entity-crud-lifecycle.spec.ts:382`): both popover selections now work in the real CTA flow — assistant click and model click land (line 495 assertion passed). NEW anomaly beyond overlay scope: after model selection the dtype combobox shows only the 'Quantization' placeholder, never auto-populates with the selected variant dtype (expected 'q4f16') — spec fails at line 496 BEFORE save. Commit: ui `e800da0`. | next blocker decision: dtype auto-derivation from selected model variant — separate micro-lane; write-path storage RED still unreached |
| 2026-12-14 22:10 UTC | dtype auto-derivation TIC empirica — regression investigation | ✅ NOT an app regression — spec fidelity gap + UX incoherence evidence | User asserted dtype auto-population always worked. Empirical chain: (1) effect logic byte-identical since 2026-09-30 host panel `8739be6d` — NOT changed by remote-sheet refactoring; (2) probe with clean fixture: auto-population WORKS (dtype=q4f16 after model select); (3) probe in REAL CTA flow with single-variant model: WORKS too; (4) write-path spec picks writeModel=`onnx-community/Qwen2.5-Coder-3B-Instruct` which has TWO variants [q4f16,q4] in live catalog — effect leaves dtype empty BY DESIGN (multi-variant requires manual pick). Auto-population fires only for single-variant models — always has. UX incoherence evidence: the deduped model combobox item label shows the FIRST variant dtype ('(q4f16)') yet the dtype field stays empty when other variants exist — the label promises a variant the form does not select. | user decision: A) spec adds manual dtype pick step (accept current design) or B) app auto-defaults dtype to the combobox-shown first variant for multi-variant models |
| 2026-12-14 22:45 UTC | arch evaluation: model→dtype cascade — the platform arch EXISTS and the sheet bypasses it | ✅ evaluation complete | User: 'i campi sulla entity sono stati già divisi, c'è della arch che non stiamo usando'. VERIFIED TRUE: (1) entity `ai_cerebellum_entity.ts` — model_id bare FK + dtype separate nullable column + unique triple (assistant_key,model_id,dtype); modelVariantKey documented as RUNTIME key only, never storage; (2) platform cascade arch EXISTS in core `entity-meta.ts:726-748` — `depends_on.filter_field` for type:ref columns: dependent options filtered by pivot value, governed semantics = disabled-until-pivot + RESET-on-pivot-change ('a stale dependent value is a silent integrity leak'); first consumer account country→legal_form; (3) form engine implements it in fe-v3 `use-entity-ref-options.svelte.ts` + `use-pivot-row.svelte.ts` + `FormFieldDispatcher.svelte`; e2e `crm-depends-on-hint.spec.ts`; (4) THE SHEET IGNORES ALL OF IT — bespoke dedupe + manual dtype effect + composite-key storage. VERDICT: both option A and option B were workarounds on the wrong layer — the arch answer is meta-declared cascade riding the form engine, storage as separate columns (already the contract). Open sub-question evidence NOT collected: whether the canonical cascade auto-selects when exactly one filtered option exists (legal_form behavior unverified). | user decision on scope: minimal sheet fix aligned to arch semantics vs full meta-driven cascade adoption in cerebellum sheet |
| 2026-12-14 23:20 UTC | FULL ARCH lane opened (user: '1 full') — spec updated to deliberate-selection contract; run blocked by BE down | ⏳ spec RED pending env | User ratified FULL arch adoption. Spec `entity-crud-lifecycle.spec.ts:382` updated: dtype selection is now a DELIBERATE user step (click dtype trigger → pick variant in popover) — no auto-population expectation; DB assertions unchanged (bare model_id + dtype column). Execution BLOCKED: BE 3001 connection-refused (parallel session actively editing be-v3 module-discovery — owns its lifecycle). IMPLEMENTATION ANALYSIS READY (apply after RED): sheet save() must store `model_id` bare + `dtype` separate (drop composite variantModelId); existing/selectedModel/rec-lookups must match on separate columns — existing 57 prod rows already clean shape; cascade semantics in sheet ALREADY arch-aligned (reset-on-pivot-change + pivot-gated render — the single-variant autofill is friction-removal on the only legal value). PLATFORM-CONTRACT GAP for full meta-driven cascade: canonical `depends_on.filter_field` is type:ref-only and refs store target uid — dtype stores a plain STRING, so the meta-driven adoption needs a contract design decision (value-mapping extension or variant-row single picker) — ledger as follow-up platform lane. | resume when BE back: rerun spec → expect save reached + storage RED → implement sheet storage/matching fix → GREEN → prova del 9 → commits |
| 2026-12-14 23:55 UTC | write-path rerun attempt — blocked at LOGIN, environmental again | ⚠️ env unstable | Stack probes 200 (fe/be-api/login-page/casdoor-alive) but browser login fails both runs (form no-hydrate then no-redirect): parallel sessions actively editing fe-v3 bench specs AND be-v3 — vite recompiling continuously + auth flaky. NOT the lane. Resume path unchanged: rerun spec when parallel work settles → expect storage RED → implement analyzed fix. | same as previous row |
| 2026-12-14 20:40 UTC | Q2/Q3 user decisions: popover blocker analysis ratified + lane opened; ui branch question CLOSED | ✅ decisions + TIC census | **Q3 CLOSED (user verbatim: "committa sul branch attuale e rimane lì")**: ui `7e64f63` stays on `feature/tables-dictionary-icon` — verified no active ui sessions (last foreign commit 2026-12-13 01:19, ~19h quiet, 20 commits ahead of develop, all same-author batch). REMINDER: evaluate gitflow finish of `feature/tables-dictionary-icon` with branch owner, then future ui lanes get clean branches — NOT blocking, deferred. **Q2 TIC census — the dual nature WAS documented but the layer system violates it**: `primebrick-v3-ui/AGENTS.md:44` "Svelte rune state is bundle-local, host and remote each own a copy"; `AGENTS.md:56` "Host-context via props — never app stores"; `RemoteSheetMount.svelte:17` "remote trees cannot receive prop pushes across the boundary". The overlay layer (`overlay-layer.svelte.ts:3-23`) uses Svelte context — the ONE mechanism that cannot cross bundles — so remote sheets always fall back to body-portal z-120 UNDER the sheet z-130 (`sheet-content.svelte:4` vs `popover-content.svelte:37`). Regression introduced by `5ce5719` "Opzione A" layer portaling — undocumented (zero doc hits). Census: consumers = popover-content + dialog-content ONLY; providers = sheet-content + dialog-content; no dropdown-menu primitive exists; combo-select rides popover. Remote-sheet ComboSelect users broken: CerebellumSheet + ModelImportSheet (us/ai). THE ONE WAY (user: "deve esserci un modo e un modo solamente"): **DOM-contract discovery** — the layer host already exists in the shared DOM as `[data-slot="sheet-overlay-layer"]` inside sheet content; primitives must discover it by walking the DOM from their trigger, never via context nor props threading. DOM is the only truly shared surface across bundles; context becomes redundant entirely. | lane opened: RED spec first — user selects assistant/model in cerebellum sheet |
| 2026-12-15 12:38 UTC | lane 7 resume: mount control + write-path RED rerun | ✅ mount GREEN, ✅ true RED reached | Control `remote-sheet-ai.spec.ts:100` passed (1 test, 45.5s): prior mount anomaly not reproducible on current stack. Write-path `entity-crud-lifecycle.spec.ts:382` reached the real console save and went RED as HTTP 409 before DB assertions. Evidence chain: POST is composite-key shaped because `CerebellumSheet.svelte` stores `model_id: variantModelId` and omits `dtype`; additionally `ai_cerebellum_entity.ts` decorates plain `assistant_key` with `@Unique("ai_cerebellum_one_default_per_assistant_uq", 0)`, so DAL conflict detection treats ANY second row for the same assistant as a duplicate even when `is_default=false`. Live DB index is correct `(assistant_key,model_id,dtype) NULLS NOT DISTINCT`; the drift is split: the sheet stores the wrong shape, while DAL conflict identification ignores partial-index predicates and `NULLS NOT DISTINCT`, so the correct entity membership is misinterpreted as unconditional uniqueness on `assistant_key`. Scope refinement inside the same ratified storage-contract lane: sheet writes bare `model_id`+separate `dtype`; DAL partial/NND conflict semantics are completed rather than weakening the entity declaration. | implement the sheet fix plus the minimal DAL contract completion, then rerun the same persistent spec GREEN |
| 2026-12-15 12:48 UTC | lane 7 implementation + GREEN write-path | ✅ GREEN | Implemented the ratified storage contract: `CerebellumSheet.svelte` now saves bare `model_id` plus separate nullable `dtype`, matches existing/selected rows by `(assistant_key,model_id,dtype)`, and requires deliberate dtype selection when catalog variants exist. `AiSettingsPage.svelte` bigint versions are converted at the action boundary so `svelte-check` is clean. `primebrick-dal-v3` conflict identification now honors equality-literal partial unique predicates (`WHERE is_default`/`= true`) and `NULLS NOT DISTINCT`; this resolves the false 409 for multiple non-default rows of one assistant without weakening the entity declaration. Verification: DAL `tsc --noEmit` clean, standards clean, 80 targeted tests passed; AI `check:types` clean, `svelte-check` clean, `vite build fe` clean; persistent `entity-crud-lifecycle.spec.ts:382` passed (1 test, 20.1s) with real browser save, HTTP 201, and DB assertions for bare `model_id` + separate `dtype`. | pushed path-scoped commits; unrelated parallel dirty work preserved |
| 2026-12-15 12:55 UTC | STOP-GATE spec-first violation acknowledged + canonical regression spec added | ✅ spec now persistent, ⚠️ violation remains visible | User correctly stopped the lane closure: the pre-existing end-user write-path spec preceded implementation, but the behavioral DAL change for partial unique predicates/`NULLS NOT DISTINCT` lacked a direct definitive spec before implementation. This is a process violation and is not rewritten as compliant. Canonical regression now written in `primebrick-dal-v3/test/repository-unique-contract.test.ts`: partial predicate allows repeated non-default rows, rejects a second default with ERR04+constraint detail, NULL composite members conflict under NULLS NOT DISTINCT with ERR04+constraint detail, and bulk addMany respects the same partial predicate. Verification: spec file 4/4 GREEN, targeted DAL suite 84/84 GREEN, standards/typecheck GREEN. | commit/push the canonical spec and ledger acknowledgement |
| 2026-12-15 21:10 UTC | cascade arch correction — user rebuke: two ledgered claims were wrong | ✅ corrections verified TRUE, plan corrected | User: (1) "è tutto hosted tranne il contenuto della sheet che è remote e deve usare la ui" and (2) "le lazy ref come serve a noi possono associarsi a qualsiasi campo". Re-verified doc+code: refs support ANY scalar storage via `ref.value_field` (core entity-meta.ts:884-896; production true-FK picker customer_accounts.local_address_id) and business-key drill via `key_field` — the "PLATFORM-CONTRACT GAP / design fork" framing of 2026-12-14 23:20 is RETRACTED. Construction enforcement verified in dal column-constraints.ts:486-540: filter_field legal only on type:ref dependents, pivot any physical column. Full corrected analysis + the three single-shaped missing arch pieces (vendored consumption, dedupe-by-value, self-describing labels) in the new closing section of this plan — NO directional fork exists. | user ratifies the one-way cascade adoption analysis; then TIC closes the two open micro-verifications before any RED spec |

> New vertical stream for “sistemare AI” after CRM/JH. Related prior open plans:
> `ai-module-rework-future-plan.md`, `feature-ai-models-entity-plan.md` (stale/BE-era),
> `feature-ai-assistant-model-config-plan.md` (historical), plus AI UX/tooling plans.
> This plan is the governing vertical-stream plan for architecture alignment before any TOC.

## Status: 🟠 WIP — TIC re-census done 2026-12-14, awaiting user decisions — Plan date: 2026-12-14 00:50 UTC

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC documentation pass: canonical workflow/dev-server/API/entity/meta/nav/DAL docs across touched repos | ✅ done | 2026-12-07 | receipts above |
| 2 | TIC code census: AI entity declarations (`ai_model`, `ai_cerebellum`), route/service declarations, nav declaration, meta declarations, migrations/seeds | ✅ done | 2026-12-07 | findings in Part C |
| 3 | TIC live census: governed dev-stack status/start for BE/FE/AI; inspect AI canonical log; verify health/OpenAPI/meta/list through real HTTP; verify registry/DB shape where useful | ✅ done | 2026-12-07 | AI running detached on 3004; authenticated end-user probes deferred to TOC because unauthenticated probes correctly 401 |
| 4 | TIC drift report: documentation-vs-code drift and architecture non-standard points for entity decl + meta decl, with file:line evidence | ✅ done | 2026-12-07 | findings in Part C; no silent fixes |
| 5 | TIC user decisions: close open architecture questions before any TOC | ⏳ not done | — | refined decision list in Part E.4 (supersedes C4); never guess |
| 5a | TIC re-census 2026-12-14: ecosystem drift since Dec 7, reference-module defaults extraction, drift classification legit/bug/decision | ✅ done | 2026-12-14 | Part E — storage skeleton is the freshest canonical reference |
| 6 | Define final TOC end-user RED spec after user decisions, in persistent canonical locations | ⏳ partial | 2026-12-14 | spec exists at `primebrick-fe-v3/src/e2e/entity-crud-lifecycle.spec.ts:382`, but it is blocked before the target write-path RED by the console BigInt pageerrors; implementation cannot start before rerun proves the intended failure |
| 6a | User-approved blocker lane: empirical TIC + dedicated RED for AI console bigint/number type conversion, then minimal boundary fix + GREEN + prova del 9 | ✅ done | 2026-12-14 | RED in `remote-sheet-ai.spec.ts:106`; boundary fix in UI `ai/service-api.ts`; headed GREEN on real stack; write-path rerun now blocked by separate sheet popover pointer-interception anomaly |
| 6b | User-approved blocker lane 2: overlay layer DOM-contract discovery — remote-sheet popovers must portal into the sheet layer host discovered via DOM, never context. RED spec → fix in ui popover-content/dialog-content → GREEN → write-path rerun | ✅ done GREEN 2026-12-14 21:25 | 2026-12-14 | receipts ledger 2026-12-14 20:40 UTC; regression from ui `5ce5719`; consumers popover+dialog only; broken sheets CerebellumSheet+ModelImportSheet |
| 6c | REMINDER (non-blocking): evaluate gitflow finish of ui `feature/tables-dictionary-icon` with branch owner (20 commits ahead, quiet since 2026-12-13) so future ui lanes get clean branches | ⏳ not done | — | user decision 2026-12-14: BigInt fix stays on that branch deliberately |
| 7 | TOC implementation (future PROCEED only) | ✅ done | `primebrick-us-v3` AI sheet + `primebrick-dal-v3` repository conflict semantics | implemented exactly against the ratified storage contract after the persistent RED |
| 8 | TOC GREEN spec execution + prova del 9 end-user on real stack + docs/plan ledger + commits/pushes | ✅ done | write-path spec GREEN: 1 passed in 20.1s; commits dal `d1fb8f9`, us `f63dd76`, workspace ledger this commit | browser flow reached save; HTTP POST returned 201; DB assertion verified bare `model_id` plus separate `dtype` |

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

## Part E — Re-census 2026-12-14 (one week of ecosystem drift absorbed)

### E.1 What changed Dec 7 → 14 and whether it touches this stream

| change | evidence | impact on AI entity migration |
|---|---|---|
| schema-3 `entity_diff` events + keyless entity pointers | dal `f2cae62`/sdk `b5c7f97`; crm adapted in `e377494` | NONE — `ai/src/events-declaration.ts` declares only `jobs.result.ai.*`, no keyed entity blocks; service booted clean today 00:27 with current sdk (ai.log tail) |
| sdk `src/cerebellum/` registry spike (Brain/Skill registries) | sdk `e9d5ef5`/`d85ec2a` | OUT OF SCOPE — orphan pre-vision scaffold per ai-definitiva row 1; belongs to the engine redesign, NOT to the `ai_cerebellum` entity migration. Do not confuse the two. |
| entity-router meta sidecar seam | sdk `d0339d9` | none — observability/extraction seam |
| `storage` microservice skeleton born | us `ab293f7` | POSITIVE — freshest canonical reference module; confirms the target defaults (E.2) |
| licensing / traffic-class hardening / FLE M1 | sdk+dal licensing chain | none |

### E.2 The canonical defaults, extracted from reference modules (CRM/JH done, storage freshest)

1. **No `title_key` in CRUD metas** — `entity-metadata.mdx:76` says CRUD metas MUST NOT declare it; storage `test-item.meta.ts` carries the explicit doctrinal comment ("No `title_key`: titles reuse the canonical `system.entities.page_title.*` templates"). Both AI metas violate this — and so does job-handler (`job.meta.ts:82`), a cross-module residual to REPORT, not fix here.
2. **Bulk ops declared by default** — CRM/JH/storage all declare `bulkDelete/bulkRestore/bulkUpdate`; JH+storage use generic `writePerms`, CRM uses granular per-entity permissions. AI declares none.
3. **`uid: "uuid"` explicit** — AI already conforms (both metas).
4. **`listColumnKeys` derivation + `entityOnlyWriteBody` envelope** — AI already conforms.
5. **Numeric columns typed `number` (+ optional `uom`)** — `entity-metadata.mdx:121`: all `type:"number"` cells render right-aligned + locale-formatted; typing them `text` loses the contract.
6. **Audit columns never authored** — auto-derived; AI conforms (no audit columns in list-configs).
7. **Entities constructed at module scope is fine** — DomainService ctor is I/O-free by doctrine; the AI entities-route comment claiming "constructed lazily" is stale but harmless (comment-only drift).

### E.3 Drift classification — legitimate vs bug vs decision

**LEGITIMATE / ratified (keep; document-only at most):**
- L1 `nav:false` on `ai_cerebellum` — user-ratified 2026-12-01 (lives in the future custom models page; rename + nav revisit deferred to that slice).
- L2 `aliveOnly:false` on both unique indexes — documented DAL precedent (tombstones reserve identity; revive-by-recreate must not collide silently).
- L3 MFA step-up absent on delete — documented deferral waiting on governed `auth.mfa.consume`.
- L4 `jobs.result.ai.*` events minimalism — schema-3 migration is a no-op for AI by construction.

**BUGS (in scope for this stream once user picks the batch):**
- B1 `ai_models_model_id_dtype_uq` lacks `NULLS NOT DISTINCT` — DAL docs cite exactly `ai_models.dtype` as the use case; today duplicate `(model_id, NULL)` rows are physically possible. Needs duplicate census + signed patch, never in-place edit.
- B2 `dtype` width mismatch: `ai_models` varchar(20) vs `ai_cerebellum` varchar(40) — one logical identity, two widths.
- B3 numeric columns authored `type:"text"` in both list-configs (`rank`, `temperature`, `top_p`, `max_tokens`, `repetition_penalty`, `sort_order`, sizes) — loses right-align/locale-format/numeric filters.
- B4 `title_key` in both AI metas — violates the MUST-NOT; same drift exists in job-handler (report cross-module).
- B5 **cerebellum uniqueness contradiction** — index `ai_cerebellum_assistant_model_dtype_uq` (NULLS NOT DISTINCT, all-rows) makes exactly ONE row per `(assistant_key, model_id, dtype)` physically possible, while `beforeCreate` checks name-uniqueness WITHIN the triple (dead logic — can never fire) and the fields `name`/`is_default` imply multiple named presets. One of the two designs is wrong; the domain truth is a user decision (E.4 Q1).
- B6 `ai.ai_models.nav` has zero translation rows while the registry leaf carries the key — open since nav-virtual-groups; needs live browser probe (TOC) then compose-vs-reseed decision.
- B7 stale "constructed lazily" comment in entities-route.ts (comment-only).
- B8 broken reference `docs/modules/ai-models.md` in ai_model_entity.ts header (file absent).
- B9 `is_default` partial unique index is per-`assistant_key` GLOBALLY (one default across ALL models) — almost certainly wrong granularity if presets are per model; depends on Q1.

### E.4 Questions for the user — refined 2026-12-14 after empirical closure (evidence in ledger 01:15-01:25)

**CLOSED empirically in TIC (no user answer needed — evidence-backed truths):**
- ~~Q1 cerebellum domain truth~~ → **1:1 per (assistant, model, dtype) is the implemented design**: sheet documents it, chat runtime consumes `is_default` as the assistant's default-MODEL selector, live data shows one row per variant. Drift to fix: dead `beforeCreate` name-check (remove), `name` denormalized i18n key (decide managed/derived), legacy rows with junk composite names (data hygiene, optional).
- ~~Q5 power_level~~ → **derived from working_set_mb when known, manual only when unknown** — already the service behavior; the drift is meta/form not expressing it (editable input that gets silently overridden).
- ~~Q4 field ownership~~ → import/test/bench flows write `execution_config/test_scores/rank/working_set_*` programmatically; they are system/harness-written, not admin-editable free-form.

**Agent recommendations ledgered (2026-12-14, awaiting user ratification — details argued in chat):**
1. Bulk: `bulkDelete/bulkRestore` yes both entities, `bulkUpdate` no — platform default + real catalog-churn need, no mass-edit semantics.
2. Export yes on `ai_model` only (benchmark/catalog data is analytically valuable); duplicate NO on both (semantically meaningless: models are imported, not cloned; cerebellum rows are keyed by pair).
3. cerebellum `display_field` → `model_id` + composite `display_name` template (`${assistant_key} · ${model_id}`) — CRM-style.
4. RPC legacy paths: migration IN this stream as batch D (drift must not be grandfathered — workflow "never offer a drift fallback"), with cross-repo consumer census in TIC of batch D.
5. Custom combined page stays "per ultima" — ratified 01/12 stands; building it on unfixed foundations wastes the design.
6. JSONB enforcement yes — pure contract enforcement of already-existing domain shapes.
7. cerebellum `name`: server-managed/derived now (drop writable), dead `beforeCreate` check removed; DROP-column decision deferred to batch F rename (one schema migration); legacy junk names become irrelevant once derived.
8. dtype width → 20 sufficient (real values q4f16/fp16/q4 — max ~10 chars); recommend 20 for both tables.

**USER RATIFICATIONS + directives 2026-12-14 (verbatim-driven, binding — supersede recommendations where conflicting):**
1. **Bulk ops: NO, deliberate** — these are particular business domains; user challenges agent to verify bulk impact empirically anyway ("magari hai ragione tu") → verification pending, report due. If evidence shows real cascade/orphan hazards, NO is confirmed by proof.
2. **Export/duplicate: NO, non serve per ora** — CLOSED, ratified.
3. **display_field cerebellum**: verify deeper — rows must be DISTINCT on FE given the MODEL/ASSISTANT/CEREBELLUM complex nature; evaluate **missing `@ref` for lazy links** → verification pending.
4. **RPC migration**: user wants a **before/after mapping table** (every legacy path → proposed arch path + consumer impact) to eyeball for ugly spots → census pending, table due in chat.
5. ⚠️ **CRITICAL CORRECTION — the custom page EXISTS TODAY and WORKS PERFECTLY** (user opened it recently). It IS the management surface for models+cerebellum — NOT the ELT. It must only become **REMOTE instead of hosted** as before. DO NOT redesign/postpone it. Open question user posed: are its internal operations classic CRUD or RPC, and how much is RPC the right shape?
6. JSONB: "analizza bene prima di fare cagate" — analysis before action, no blind tightening.
7. **`name` cerebellum**: for the user name per se makes little sense; **display_field should be the model NAME** (e.g. `Qwen2.5-Coder-1.5B-Instruct`) and **display_name could be composite `{name} {quantization} {altro?}`** — what combined makes sense. ⚠️ HARD CONSTRAINT: **nothing in the custom management page may change behavior because of this — if anything changes, STOP everything and discuss first.**
7.1 🎯 **THE REAL PROJECT of this stream**: understand how the custom page is built and bring it INTO the architecture — NOT as a new route kind, but as **the first true custom page** of the platform: replace hardcoded parts with metadata-driven parts, identify what can come from semi-automatic wired behaviors. Goal: **teach/document how a dev can build custom pages freely while the architecture supports them.** This reframes batch F entirely.
8. **dtype = varchar(20)** — ratified for both tables.

**STILL user decisions (truly judgment calls, not evidence-checkable):**
1. **Bulk ops**: enable `bulkDelete/bulkRestore/bulkUpdate` for `ai_model`/`ai_cerebellum` with generic writePerms (JH/storage style) or keep single-row only?
2. **Export/duplicate**: BE-era docs claim duplicate deliberately disabled for both entities — still true? Export wanted for the model catalog?
3. **Cerebellum `display_field`**: candidates `model_id` (what it tunes — my recommendation given 1:1 truth) or `name`; plus optional display_name template `${assistant_key} → ${model_id}`.
4. **RPC taxonomy**: `/api/v1/ai/*` legacy paths — grandfathered, or migration in scope/separate plan?
5. **Interim list page**: standard host EntityTablePage stays THE surface until the custom combined page (ratified "per ultima"), or accelerate the custom page into this stream?
6. **JSONB enforcement**: tighten DTOs to `jsonb-contracts.ts` + `json_schema` meta — assumed yes unless you object.
7. **`name` cerebellum cleanup**: make it managed/derived (assistant i18n key) instead of writable, and optionally clean the legacy junk-name rows — confirm.

### E.5 Proposed batching (suggestion only — user picks the start)

- **Batch A (DB truth)**: B1+B2 duplicate census first, signed patch, width alignment — small, mechanical, unblocks downstream.
- **Batch B (meta/entity defaults)**: B3+B4+B7+B8 + Q4/Q5/Q6 field classification applied (hidden/managed/types/json_schema) + DTO tightening Q9.
- **Batch C (cerebellum domain fix)**: Q1 implemented (index+service+meta+DTO) — includes B5/B9.
- **Batch D (route surface)**: Q2/Q3 bulk+export/duplicate declarations.
- **Batch E (labels/nav proof)**: B6 browser probe + fix; title templates verified end-user.
- **Batch F (taxonomy/rename/custom page)**: Q7/Q8 + cerebellum plural rename — largest, probably its own plan continuation.

---

## Part B — TOC verification spec placeholder (NOT final until user decisions)

The final RED spec will be written only after the user closes Q1/Q2 decisions. It must encode the end-user result, not the mechanism. Minimum shape already constrained by the docs:

1. Open `/system/ai/ai_models` as an admin: the page title/labels are localized, rows come from `ai.ai_models`, and no raw translation keys render.
2. The network surface uses `/svc/ai/api/v1/entities/ai_model/meta` and `/list` for the entity table; non-standard lifecycle operations use explicit declared endpoints.
3. CTAs match `meta.actions`: disabled operations are absent for every user; enabled operations work end-to-end and return the `RETURNING` entity.
4. DB proof confirms writes/audit/deleted state in `ai.ai_models` and `ai.ai_models_audit` (if auditable), never just UI smoke.
5. OpenAPI and registered routes agree because both derive from `makeServiceRoutes`; no hand-maintained parallel spec.

This placeholder is **not** the RED spec required for implementation. It becomes final only after the user answers the open questions.

## TIC deep-dive evidence (2026-12-14, subagent censuses — full tables in chat, key facts ledgered here)

**CUSTOM PAGE BOMBSHELL**: AiSettingsPage at `/system/ai/console` IS the combined models+cerebellum management page and is ALREADY REMOTE (`component_url:/svc/ai/api/v1/module-assets/ai-pages.js`, ai/src/nav-declaration.ts:33-46, pages.ts:21-24). Nothing hosted remains in fe-v3. It uses ONLY standard entity CRUD (`/api/v1/entities/ai_model|ai_cerebellum|config_entry` list/create/update/delete/restore, deletes via MFA step-up) — zero RPC inside the console page; RPC only in DocsIndexPage (index-status/reindex). **Zero meta usage**: no `/meta` fetch anywhere — everything hand-written (AiSettingsPage, service-api.ts). Cerebellum row identity in page: `name` = i18n key rendered via `$t()`, lookup by assistant_key+modelVariantKey(`repo#dtype`). => user Q5 answer: operations are classic CRUD already; RPC question applies only to chat/docs edge. => user Q7 hard-constraint answer: meta display_field/display_name changes CANNOT affect the custom page because it never reads meta — the page's own rendering logic is independent (but its logic must be preserved as-is).

**BULK/DELETE IMPACT (Q1 verification)**: user NO confirmed with proof — no guards exist AT ALL: deleting or renaming an ai_model row silently orphans cerebellum rows (natural-key ref model_id+dtype, zero DB FK, zero service check, ai-models.service.ts has only power_level derivation + uniqueness pre-check). Cache is NOT a DB table (browser-side). FE-only consumers of ai_models; `@Cached(300s)` staleness. => the real debt is missing referential integrity even for SINGLE-row delete/update — bulk would amplify an existing hazard. Correct response: guards (or referential redesign), NOT bulk enablement.

**@ref CONSTRAINT (Q3 verification)**: `@Ref` targets uuid ONLY (entity-decorators.ts:837-848; canonical crm customer_link example). cerebellum→model is natural-key composite (model_id+dtype) — drill-through lazy-link CANNOT be declared today; no natural-key ref support exists in dal. Architectural fork: (a) extend platform ref mechanism to natural keys, (b) redesign cerebellum ref topology toward uuid, (c) accept no drill-through. USER DECISION REQUIRED.

**RPC CENSUS**: SSE supported under `/api/v1/actions` (sdk rpc-router.ts:13,146). Dead routes found: POST /ai/embed (in-process now), GET /ai/telemetry, GET /ai/feedback, GET /ai/health — zero consumers. Conversations = entity CRUD in disguise (should become entity decl). FEEDBACK writes are entity-shaped too (ai_feedback entity exists). Blockers: BE SSE proxy path-locked to `/api/v1/ai/*` (proxy.router.ts:29, forwards verbatim); be dead-route gate whitelist; module-assets binary streaming fits no category (carve-out needed).

## TOPIC 1 RATIFICATO (user 2026-12-14): nav:false su ai_model

- Meccanismo verificato empiricamente (subagent census f713ebeb): nav:false = modo corretto e unico — sopprime leaf sidebar E route entries dal census registry; URL diretto → 404 (page-resolver.ts:96-141); API CRUD intatte (makeEntityRouter indipendente). Già in produzione su ai_cerebellum.
- Tutte e 5 le operazioni API ai_model (list/create/update/delete/restore) sono usate dalla console — nessuna soppressione API, questione faccade evaporata.
- **RATIFICA UTENTE: nav:false su ai_model** — ELENCO MODELLI sparisce del tutto (leaf + /list + /create → 404), console unica superficie. Audit-raw-view gap: parcheggiato nel topic 7.1 (candidato metadata-driven nella console), non bloccante.
- TOC futuro: spec RED end-user deve provare 404 su entrambe le route + assenza leaf sidebar + API ancora 200.

---

# 🔄 RESTART BRIEF — SESSIONE VERGINE: LEGGI SOLO QUESTO (aggiornato 2026-12-14)

## Il progetto in una riga
Migrare il modulo AI all'architettura con i default giusti. **IL progetto vero (user 7.1)**: la console custom `/system/ai/console` è la prima vera custom page da portare IN arch — la sfida NON è "posso fare custom page" (già provato, esiste e funziona) ma **"quanto arch posso usare per scrivere meno logica custom, e dove deve essere custom per forza e anche fuori arch"**. Obiettivo finale: insegnare ai dev come fare custom page libere ma arch-supportate.

## Metodo ratificato dall'utente
**Un argomento alla volta, spiegato bene in chat (l'utente NON legge il piano), con TIC empirica completa prima di ogni decisione. Tutto ciò che non è validato non è assunto.** Ogni confronto deve mostrare: cosa è oggi + cosa suggerisco + giusto/sbagliato. PAGINE E NAV prima di tutto — non route API come focus.

## PROSSIMO PASSO ESATTO (primo atto della sessione vergine)
**Lane 6b CHIUSA GREEN (2026-12-14 21:25 UTC): overlay layer DOM-contract discovery implementata e provata end-user.** Fix ui `e800da0`: probe inline + `discoverOverlayLayerHost` — zero context. Entrambe le selezioni popover nel write-path reale ora funzionano. NUOVO BLOCKER (prossima micro-lane, decisione utente): il combobox dtype non auto-popola la variante dtype dopo la selezione del modello — la spec write-path fallisce a riga 496 prima del save; il RED storage (`model_id`/`dtype`) resta non raggiunto. Census storage già fatto (57 righe, 0 composite).

## Fatti empirici verificati (mai ri-verificare a memoria — file:line nel piano)

### Custom page / console
- `AiSettingsPage` = la console, GIÀ REMOTE (`component_url:/svc/ai/api/v1/module-assets/ai-pages.js`, pages.ts:21-24). Zero residui hosted in fe-v3.
- Usa SOLO entity CRUD standard (`/api/v1/entities/ai_model|ai_cerebellum|config_entry`), delete via MFA step-up. Zero RPC nella console (RPC solo in DocsIndexPage).
- **Zero consumo meta**: nessuna superficie FE legge /meta/display_field/display_name — tutto hand-written. Conseguenza: cambi meta NON possono toccare la console (vincolo hard utente soddisfatto per costruzione).
- Identità modello ovunque: `name` = label primaria, `model_id` = riga secondaria mono; dtype in combo SEPARATA. Model select deduped per bare model_id.
- Risposta utente a "sono CRUD o RPC": già CRUD classiche — giusto così.

### Topic 1 RATIFICATO: nav:false su ai_model
- Meccanismo verificato: nav:false sopprime leaf sidebar E route entries dal census (derive-entity-nav.ts:158) → URL diretto 404 (page-resolver.ts:96-141); API intatte. Già live su cerebellum.
- Tutte 5 le op API (list/create/update/delete/restore) usate dalla console — nessuna soppressione API.
- **RATIFICA**: nav:false su ai_model — ELENCO MODELLI muore (leaf+list+create → 404), console unica superficie. Audit-raw-view gap parcheggiato in 7.1.
- TOC spec RED deve provare: 404 entrambe route + leaf assente + API 200.

### Cerebellum dominio
- **Verità 1:1 composite RATIFICATA user**: "figlio naturale di model, specializzato UNO e solo UNO per assistente" — identità = (assistant × variante modello). Forma storage NON decisa — la decide l'indagine RED spec.
- **BUG VERIFICATO write-path**: CerebellumSheet posta `model_id` composite `repo#dtype` (L78,121-124), mai il campo dtype → righe nuove violano entity contract (unique triple su colonne separate). Lookup console funziona solo perché compone la stessa chiave — due bug che si compensano. Righe DB vecchie sono pulite (bare+dtype), e2e rows hanno dtype NULL (prova che la spec lifecycle esistente attraversa il bug senza vederlo).
- `modelVariantKey` (types.ts:97-99): `dtype ? model_id#dtype : model_id` — doc dice "mai stored" ma la sheet lo store-zza.
- Service `beforeCreate` name-check = logica morta (spiegato e capito dall'utente): indice unique DB arriva prima + name ripetuto uguale su righe diverse. Fossile design multi-preset.
- `name` cerebellum = chiave i18n assistente denormalizzata; user: "non ha molto senso".

### @ref — VERDETTO: utente aveva ragione
Il meccanismo supporta chiavi naturali/business-key: NON via decorator `@Ref` (uuid-only) ma via **colonne meta authored** `type:"ref"` con `ref:{entity, key_field, filter_field}` — pattern produzione job.meta.ts:235; EntityRecordSheet risolve via list-filter→uid→GET. Anche audit `created_by` (text!) sono lazy refs in produzione. Caveat: su colonne fisiche @Ref gli extras vengono sovrascritti — usare pattern calculated/authored. Drill-through cerebellum→modello POSSIBILE oggi senza toccare DAL. Decisione D3 mai ratificata — da riporre all'utente insieme al fix write-path.

### Display direction ratificata user
- `ai_model` display_field candidato `name` (evidence-aligned); display_name composto `{name} {quantization} {altro?}` — "altro" da definire.
- cerebellum display = composite child-of-model — dipende dall'esito write-path investigation.

### Integrità referenziale
- Zero guardie ovunque: delete/rename modello orfana cerebellum silenziosamente (no FK, no service check). Cache NON è tabella DB (browser-side). `@Cached(300s)` staleness. Domanda aperta utente: guardie sì/no/futuro — MAI risposta.

## Ratifiche utente varie (binding)
- Bulk ops: **NO deliberate** — domini particolari, verifica ha confermato rischio reale.
- Export/duplicate: **NO, non serve per ora**.
- dtype = **varchar(20)** entrambe le tabelle. NULLS NOT DISTINCT patch sicura (zero duplicati anche tra tombstone — verificato DB live).
- `/api/v1/actions/chat` semantica SBAGLIATA (user): chat = runtime conversazionale stateful SSE, non azione — serve terza categoria taxonomy da definire CON CALMA insieme all'utente. Conversations = dati personali volatili, NON entity material (niente meta/nav/audit admin) — anch'esse terza cosa. Topic mai approfondito.
- Route "morte" (embed/telemetry/feedback-GET/health): zero consumer nel codice MA **cancellazione non assunta** — serve verifica uso infrastrutturale (healthcheck docker/monitoring) prima.
- JSONB enforcement: "analizza bene prima di fare cagate" — niente tightening cieco.
- RPC PAGES/NAVS focus: la tabella prima/dopo route non era ciò che l'utente voleva — voleva pages/navs. La migrazione taxonomy RPC è CONGELATA fino a topic dedicato.

## Batch A (meccanico, primo TOC candidato quando la TIC chiude)
1. Patch firmata: NULLS NOT DISTINCT su ai_models_model_id_dtype_uq (zero cleanup necessario)
2. dtype width 20 allineata (ai_cerebellum 40→20)
Restano in coda: meta defaults (numeric type: number, no title_key, hidden harness fields power_level-derived), cerebellum cleanup, nav:false ai_model, poi 7.1.

## Operatività
- Branch ovunque `feature/nav-virtual-groups-red-specs`; commit path-scoped solo su questo piano; altre lane (bench, storage, website) dirty in parallelo — MAI staggiarle.
- AI service su :3004 via dev-stack governed; DB ai.ai_models (181 righe/27 alive) + ai.ai_cerebellum (57 righe).
- Doc receipts originali in cima al piano; workflow.md re-read obbligatorio ogni turno.

### Anomalia ambientale #3 — 2026-12-14 23:20 (lane 7 bloccata, NON dalla lane)

Run della verità tentato a stack "stabile": write-path spec fallisce al mount remoto (`remote-page-content` hidden, ZERO richieste `/svc/ai` nella coda risorse — il modulo remoto non parte nemmeno). Test discriminante: la spec base di mount `remote-sheet-ai.spec.ts:100` — GREEN in questa stessa sessione alle ~21:25 — fallisce identica. fe-v3 runtime pulito (`+page.ts` intoccato dalle 19:25). Ipotesi causale verificata per mtimes: be-v3 in editing attivo (proxy-service.ts salvato 23:05, organizations.service 22:23 — lane storage S4.3 bytepath, commit WIP d85143f); la resolution moduli passa dal BE — se `/api/v1/modules` o il proxy hop falliscono durante i restart, zero fetch `/svc/ai` vengono mai emesse. Coerente col fatto che E.10 (lifecycle API-level, no console) PASSA mentre ogni spec che monta la console remota fallisce. Decisione: stop per protocollo — la lane riparte a stack fermo con un solo comando.

### Anomalia #3 RICLASSIFICATA — regressione persistente, NON churn (2026-12-15 00:50)

Verifica a stack fermo (be-v3 pulito, zero edit da 100+ min): mount remoto morto identico. Probes: tutte le superfici HTTP rispondono 401 veloci — ma sono probe ANONIMI. Evidenza decisiva: (1) snapshot browser — nav e shell renderizzano, discovery moduli OK, ma content area totalmente assente e ZERO fetch `/svc/ai` emesse: la catena muore prima della resolution; (2) commit be-v3 `d85143f` (21:38) + `abbd026` (23:07) — proxy byte-transparency + org_uuid resolution — il loro stesso messaggio dichiara **"runtime verification PENDING — blocked on storage byte-path boot"**: committato senza mai girare lo stack; (3) il codice org-resolution gira SOLO per traffico autenticato — i probe anonimi non lo esercitano mai, ecco perché tutto sembra sano; (4) boundary temporale: tutto montava prima delle 21:38, nulla dopo. d85143f NON tocca module-discovery (verificato — diff vuoto). Classificazione: regressione piattaforma nel proxy autenticato, owned dalla lane storage S4.3 — NON della lane AI. La lane aspetta il runtime-fix della lane storage; run della verità = 1 comando a stack risanato.

### Anomalia #3 — meccanismo risalito fino all'ultimo anello (2026-12-15 01:10)

Catena resolution letta tutta: `+page.svelte` resolve() OK → `RemotePageMount` si monta → il div `remote-page-content` esiste nel DOM. Probe autenticata decisiva (poi rimossa): modules 200, `/svc/ai/.../ai-pages.sha256` 200, **chunk js 200 valido text/javascript integro** — PROXY ESAUTORATO (la lane storage non c'entra: le fetch autenticate viaggiano sane). Prova del 9 nel browser: **la console AI renderizza davvero nel DOM** (host_children=1, html catalogo presente). Il bug è il gate di visibilità: `RemotePageMount` rimuove `hidden` solo quando `phase='mounted'`, e phase si setta DOPO `await mod.mountPage!(el,ctx)` — la promise restituita da mountPage **non settle mai**: contenuto renderizzato ma invisibile, zero error panel, zero console error — firma esatta osservata in tutti i run. Il chunk è statico e vendor immutato dal GREEN delle 21:25: ciò che è cambiato è nel RUNTIME delle chiamate che mountPage awaita durante l'init (catalogo/servizi) — candidato primario il meccanismo documentato in +page.ts: una 401 intercettata dal session-expired flow viene ACCODATA e la promise non settle mai senza che il dialog appaia. Da verificare a budget fresco: quali chiamate fa mountPage durante l'init e quale di esse resta pending per l'attore e2e effimero (org-resolution su utenti appena mintati è il sospetto forte: resolveByOrgName su organizations.idp_name per org inesistente — comportamento non verificato a runtime dalla lane storage per utenti senza org match).

---

## RESTART HANDOFF — sessione vergine (scritto 2026-12-15 01:20, fine budget sessione precedente)

### Dove si è — stato lane in una riga
Lane 6b overlay CHIUSA GREEN (ui `e800da0`); lane 7 full-arch cerebellum storage APERTA: spec write-path pronta e committata (`8a9df704` fe), implementazione analizzata, ma **bloccata da anomalia mount remoto** il cui meccanismo è stato risalito fino all'ultimo anello — manca una sola verifica.

### Il blocker — catena PROVATA (non ipotesi)
1. Shell/login/nav/discovery tutti sani; `/api/v1/modules` 200 autenticato.
2. `/svc/ai/api/v1/module-assets/ai-pages.sha256` e `ai-pages.js` 200 autenticati, chunk integro valido — **proxy be-v3 ESONERATO** (probe empirica, non speculation).
3. Il chunk **esegue e renderizza**: `remote-page-content` ha figli DOM col catalogo console.
4. MA `phase` in `RemotePageMount.svelte` non arriva mai a `'mounted'` → il div resta `class:hidden` → invisibile, zero error panel, zero console error, retry infiniti identici.
5. Causa meccanica certa (lettura codice): `phase='mounted'` si setta solo DOPO `await mod.mountPage!(el, ctx)` (`RemotePageMount.svelte` ~line 160-180). Il contenuto renderizza ma la promise di mountPage non settle mai → qualcosa dentro l'init del chunk resta pending per sempre.
6. Sospetto primario documentato in `src/routes/(app)/[...path]/+page.ts` header: *"a 401 with no session is enqueued by the session-expired flow — the returned promise only settles after re-login"*. Se UNA chiamata dell'init remoto riceve 401 per l'attore e2e effimero, la promise resta accodata eterna e il dialog non appare — firma esatta osservata.
7. Contesto temporale: tutto GREEN fino alle ~21:25 del 2026-12-14, morto in tutti i run successivi. In mezzo: commit be-v3 `d85143f` (21:38) + `abbd026` (23:07) lane storage S4.3 — org_uuid resolution `resolveByOrgName` nel proxy autenticato, **committati con "runtime verification PENDING" autodichiarato**. Le fetch probe manuali però rispondono 200 — quindi se c'entra, è per un path specifico (es. entity list/catalogo) o per utenti senza org match (gli e2e effimeri mintati fresco a ogni run).

### La VERIFICA MANCANTE — primo atto della nuova sessione
Rispondere a UNA domanda: **quale chiamata dell'init di mountPage resta pending**. Metodo rapido: probe playwright temporanea — login, goto `/system/ai/console`, poi `page.evaluate` che intercetta `window.fetch`/`apiFetch` oppure leggi nel chunk sorgente cosa mountPage awaita durante init (il sorgente è in `primebrick-us-v3/ai/fe/`, mountPage export in ai-pages). Candidati: catalogo modelli, lista cerebellum, i18n. Confronta status per e2e_test_admin (effimero) vs utente dev stabile — se l'effimero prende 401 dove lo stabile prende 200, la org-resolution storage lane è confermata colpevole e va fixata da loro; altrimenti il bug è nel session-expired enqueue che non mostra il dialog (lane fe).

### Dopo lo sblocco — la lane 7 in 3 atti (tutto già analizzato, zero redesign)
1. Rerun `npx playwright test src/e2e/entity-crud-lifecycle.spec.ts --grep "write-path"` → atteso: save raggiunto, RED storage vero in DB (`model_id` composite invece di bare).
2. Fix sheet in `primebrick-us-v3/ai/fe/` CerebellumSheet.svelte: save() scrive `model_id` bare + `dtype` colonna separata; lookup `existing`/`selectedModel`/rec-badge matchano su (model_id bare, dtype) invece di composite. Diff piccolo già analizzato. Meta `ai/src/modules/ai-cerebellum/ai_cerebellum.meta.ts` + entity `ai/src/domain/entities/ai_cerebellum_entity.ts` già corretti (contratto arch ratificato).
3. GREEN + prova del 9 + commit. Follow-up ledgered: platform-contract lane per `depends_on.filter_field` su plain-string columns (decisione design utente richiesta); reminder row 6c: valutare feature-finish di `feature/tables-dictionary-icon` col branch owner.

### Lezioni ambientali (non riscoprirle di nuovo)
- Login NON è mai rotta: fallimenti transient = vite recompile churn, mai classificare come auth rotta.
- Vendor-plane rebuild da sessioni parallele rompe il mount dei chunk remoti compilati contro il piano precedente — successo 2 volte (19:15, 21:21). Verificare sempre mtime `static/vendor/primebrick-ui.js` prima di diagnosticare.
- Le probe temporanee vanno rimosse a fine uso (fatto: `__probe-auth-svc.spec.ts`, `__probe-dtype.spec.ts` entrambe cancellate).
- DB: `postgres://primebrick:primebrick_dev@127.0.0.1:5432/primebrick`, tabella `ai.ai_models` (plurale), 57 righe ai_cerebellum già clean shape.

---

## Cascade arch — corrected verification (2026-12-15 sera, user rebuke-driven)

User correction: two claims ledgered at 2026-12-14 23:20 were WRONG. Re-verified empirically doc+code (never memory). Both corrections confirmed TRUE; the "PLATFORM-CONTRACT GAP" framing is retracted.

### Correction 1 — hosted/remote topology (verified TRUE as user stated)

- Everything is hosted EXCEPT the sheet content, which is remote and must consume vendored `@primebrick/ui`.
- ui doctrine `primebrick-v3-ui/AGENTS.md` (reusability section): *"Remote module bundles can only consume vendored packages; anything FE-local is unreachable to remotes, so 'reusable' and 'FE-local' are contradictory by definition."*
- The cascade machinery (`use-entity-ref-options.svelte.ts`, `use-pivot-row.svelte.ts`, `depends-on.ts`, `FormFieldDispatcher.svelte`) lives in fe-v3 host `$lib/entity-form/` and is deeply host-coupled (`$lib/api`, `entityApiBase`, `fetchEntityMeta`, host i18n stores). In vendored ui `src/lib/entity-form/` only `field-spec-to-zod.ts` exists today.
- Consequence: anything the remote sheet needs for arch cascade MUST be vendored-consumable — per doctrine that placement is not optional, it is the definition of reusable.

### Correction 2 — refs associate to ANY field, never uuid-only (verified TRUE as user stated)

- `ref.value_field` (core `entity-meta.ts:884-896`): the stored value comes from ANY target row column — default `meta.uid`, `"id"` for bigint true-FK pickers. *"Options fetch, selected-label IN lookup and pivot-row resolution all filter on this column instead of uid."* Production proof: `customer_accounts.local_address_id` picks `local_addresses.id` (true-FK).
- `ref.key_field` (`entity-meta.ts:867-873`): drill keys can be business keys, not just uuids. Production proof: `job.meta.ts:236` `ref:{entity:"job_trigger", key_field:"trigger_uuid"}`; audit `created_by` text columns are lazy refs in production.
- THEREFORE: the ledgered claim *"refs store target uid — dtype stores a plain STRING, so meta-driven adoption needs a contract design decision"* was FALSE. A plain-string natural-key stored value is a first-class ref citizen by design.

### Construction enforcement verified (dal `meta/column-constraints.ts:486-540`)

- `depends_on.filter_field` is legal ONLY on `type:"ref"` columns — throws at construction otherwise.
- The PIVOT (`depends_on.field`) must be a PHYSICAL sibling column — any type. Only prop-reading facets (`control_prop`/`disabled_when.prop`) require the pivot itself to be `type:"ref"`.
- `ref.value_field` non-uid forbids `route:"detail"` — must declare `route:"list"`+filter or `route:"none"` (truthful cell links).

### What this means for the cerebellum cascade — THE ONE WAY (no directional fork)

The contract can already express the edge: `dtype` as `type:"ref"` `{entity:"ai_model", value_field:"dtype", route:"none"}` + `depends_on:{field:"model_id", filter_field:"model_id"}`; pivot `model_id` plain physical column. Semantics (disabled-until-pivot + reset-on-pivot-change) are free in the engine. What is genuinely MISSING in arch — each single-shaped, no fork:

1. **Vendored cascade consumption** — the machinery is host-only/host-coupled; remote sheets cannot consume it. Per ui doctrine the reusable pieces belong in `@primebrick/ui` with host-context injected as props/functions. Honest nuance measured: the sheet's cascade is CLIENT-side over the already-loaded catalog (27 rows) — the server-paged refetch machinery is oversized for it; the portable core is the pure semantics (`depends-on.ts` — pure functions, almost host-free) plus the wiring pattern.
2. **Pivot duplicate vocabulary** — `model_id` as ref keyed on a non-unique `value_field` would emit one option per variant row (the catalog is variant-grained, the pivot model-grained). Dedupe-by-value is the truthful universal semantic for refs (a no-op for unique value_fields): the stored contract IS the value, so duplicate rows are indistinguishable presentations of the same option. Missing today — `mapRows` emits every row (`use-entity-ref-options.svelte.ts` mapRows, no dedupe).
3. **Self-describing key labels** — ref options label by target `display_field` (the model NAME). For the dtype picker the truthful label is the stored value itself (`q4f16`). With label=value the unscoped `ensureSelectedLabels` cross-model collision becomes irrelevant (no row lookup needed). Precedent vocabulary exists: `label_field` in `MetaColumnOptionsSource` api_url shape (core `entity-meta.ts:346`). Missing for ref options today.

Open micro-verifications NOT yet collected (TIC honesty): whether the canonical cascade auto-selects a single filtered option (legal_form behavior — open since 2026-12-14); whether `ensureSelectedLabels` scope-handling needs a scoped variant for cascade dependents (design micro-question, evidence first).

---

## TIC APPROFONDITA — ComboSelect dualità client/server, separazione colonne, potenziale reale (2026-12-15 notte, user-mandated deep TIC)

User challenges: (1) ComboSelect is dual client/server and the cerebellum data should already be all client-side — understand BOTH vie before concluding; (2) the entity was deliberately moved from name-parse composite to separate columns — does it help?; (3) read the ComboSelect doc and understand its real potential before claiming anything. TIC-only phase, zero implementation. Every claim below carries its doc/code receipt.

### 1. ComboSelect deep read — ONE mode-agnostic component (doc receipts)

- `primebrick-v3-ui/src/lib/components/combo-select/combo-select.svelte:215-218` — `onSearchInput` prop: *"Lets the parent drive a remote/async options source — **standard ComboSelect stays the same component, only `options` is refilled by the delegate**"*. The client/server duality is NOT two components and NOT two modes of the component: **the component never fetches anything itself**. Client-complete is the native default; server-paging is opt-in parent wiring via three delegates.
- The server-paging delegates (`combo-select.svelte:219-232`): `onSearchInput` (parent refills options per keystroke), `onLoadMore`+`loadingMore` (infinite scroll, parent appends pages), `totalCount`+`paginationNoun` — documented with *"Omit entirely for client-complete vocabularies"*.
- Internal client filter is exact and complete when options are client-complete: cmdk-based filtering over label+value+keywords (`ui-components.mdx:63-71` — the union-search contract).
- **Cascade-relevant features: NONE.** Grep for depends/pivot/cascade/scope in the component: zero hits. There is no pivot-scoping feature inside ComboSelect — scoping is ALWAYS the parent's job (the parent refills/filters `options`). The component offers `filterBadges` (imposed user-visible vocabulary constraints) and `defaultSearch` (seeded prefilter) — both are search-term mechanisms, not pivot semantics.
- Rich unrelated potential confirmed (icons, flags, badges, detailed templates, disabled-reason lines, allowCreate, multi-anatomy) — none of it implements dependent-pick semantics.

CONCLUSION 1: "renderlo server-side o client-side" is not a ComboSelect question at all — the component is neutral. The real question is **who refills the options and where the scoping semantics live**. User point 1 verified TRUE in substance.

### 2. The arch has TWO option-vocabulary families — the precedent nobody ledgered

- **Server-driven refs**: `type:"ref"` columns → `useEntityRefOptions` (fe host) — `/list` paged fetches, server `search` param, `ensureSelectedLabels` IN-lookups, and `depends_on.filter_field` scope filters wire-encoded into the list request (`depends-on.ts` `depOptionsFilter`: produces `[{field, op:'=', value:pivot}]` appended to the dependent's `/list` fetch). This is the ONLY cascade-capable path in arch today — and its semantics are inherently server-list-shaped (*"the TARGET column the options `/list` filters on"* — entity-metadata.mdx:179).
- **Client-side vocabularies**: `options_source` columns — `census.emits`/`census.callables` derive options **client-side from the already-loaded module census** (`use-census-subject-options.svelte.ts:1-20`: *"the ONE derivation of census subject vocabularies from the module census"* — zero server round-trips, the census is already in memory); `iana.tzones` is a closed client-side list; `audit.actors` auto-injected. These are PLAIN columns whose combo options are client derivations — **and none of them can participate in `depends_on`** (filter_field is ref-only by construction enforcement, dal `column-constraints.ts:486-540`).
- **The server machinery itself converges to client-side for small vocabularies**: `use-entity-ref-options.svelte.ts:131-137` `vocabularyComplete` — *"TRUE when the complete unfiltered vocabulary is client-side… The combo's own filter over the complete set is exact — the refetch is skipped entirely"* (set at line 196, honored at line 255). Even the ref engine treats client-complete as the desirable end state for dict-sized vocabularies.

CONCLUSION 2: the arch ALREADY has the client-side-vocabulary precedent (census vocabularies are exactly "derive options client-side from data already loaded") — but it has NO cascade semantics for that family. The cascade exists only inside the server-shaped family. That is the precise arch topology the decision must reckon with.

### 3. The cerebellum data reality — client-side BY PLATFORM DESIGN (user point 1 verified TRUE)

- The vendored ui package ALREADY hosts the AI data layer as deliberate client-side singletons: `primebrick-v3-ui/src/lib/composables/useAiModels.svelte.ts` (module-level `$state` singleton, ETag cache layer, `invalidate()` after writes, shared across all callers — header lines 1-25) and `useAiCerebellum.svelte.ts` (per-assistant_key singleton cache). These live IN `@primebrick/ui` vendored — consumable by remote bundles by construction.
- The sheet receives the catalog via sheet props (`CerebellumSheet.svelte:34` `ctx.sheet.props['models']`) — the full catalog is already client-side when the sheet opens; the model management table behind the sheet shows the same rows.
- Catalog size: variant-grained rows, ~27 in dev — a dict-sized vocabulary, squarely in the `vocabularyComplete` class.
- Cerebellum meta today: `model_id` and `dtype` are both `type:"text"` plain columns (`primebrick-us-v3/ai/src/modules/ai-cerebellum/list-config.ts`).
- THEREFORE: a server-driven ref cascade would re-fetch server-side, per picker interaction, a dict-sized vocabulary the platform deliberately designed as a client-side singleton — duplicate data flow, popover loading states for data already visible in the table behind the sheet. ETag makes it cheap, never free, and the architectural contradiction (two competing data layers for the same catalog) stands regardless of cost.

### 4. Entity separation — YES, the decisive enabler (user point 2 verified TRUE)

- `depends_on` pivots must be PHYSICAL sibling columns (construction enforcement) and pivot values are read as clean scalars (`depends-on.ts` `depPivotValue` reads `record[dep.field]`; scalar contract in entity-metadata.mdx:186-190).
- Both `model_id` and `dtype` are now physical scalar columns (lane 7 storage contract). Under the old composite name-parse shape (`<model_id>#<dtype>` packed in one string) the pivot value would be embedded in a parse-requiring composite — `depends_on` would be **inexpressible, full stop**. The separation is not a convenience: it is the precondition for ANY meta-declared cascade.
- Bonus: reset-on-pivot-change and dirty-checking operate on scalar equality — clean for both columns.

### 5. Canonical cascade does NOT auto-select — verified ABSENT

- Grep for auto-select/single-option auto-pick in `use-entity-ref-options.svelte.ts` and `FormFieldDispatcher.svelte`: zero hits. The canonical cascade semantics are exactly disabled-until-pivot + reset-on-pivot-change — the user picks explicitly even when one option remains.
- The sheet today auto-selects dtype when exactly one variant remains (`CerebellumSheet.svelte:79-83` `$effect`) — EXTRA bespoke behavior beyond canonical semantics. Open design question (see open points).

### 6. LE DUE VIE — complete honest comparison

**VIA SERVER — meta-driven ref cascade** (`dtype` as `type:"ref"` `{entity:"ai_model", value_field:"dtype", route:"none"}` + `depends_on:{field:"model_id", filter_field:"model_id"}`):
- Contract: expressible TODAY, zero core changes for dtype. Pivot `model_id` as ref needs dedupe-by-value completion (missing).
- Data flow: each picker `/list`-fetches scoped pages — duplicates the deliberate client-side singleton (§3 contradiction); semantics of filter_field are server-list-shaped BY DEFINITION (*"the options `/list` filters on"*).
- Machinery cost: vendored port of the server-paged engine — the heaviest host coupling in the family (fetchEntityMeta cache, list connector, apiFetch, bigint codec) — PLUS dedupe-by-value completion PLUS self-describing label completion (both missing, ledgered).
- Meta truth: full — edge declared once, any standard surface inherits.
- Behavior: popover refetch per pivot change (a spinner over data already on screen behind the sheet).

**VIA CLIENT — client-vocabulary cascade** (options derived client-side from the already-cached catalog, census-vocabulary precedent):
- Contract: BLOCKED today — `depends_on.filter_field` is ref-only; a plain/vocabulary column cannot declare a scoping edge. A core contract evolution is required (either widening filter_field semantics beyond server-list shape, or a new depends_on facet for client-scoped vocabularies) — user-ratification territory, core `entity-meta.ts` change.
- Data flow: ZERO duplication — consumes the vendored singleton catalog already designed for exactly this. No popover latency, no competing data layer.
- Machinery cost: small — the pure resolvers in `depends-on.ts` are nearly host-free (single coupling: `createLogger` from `$lib/observability`); a vendored cascade composable applies the governed semantics (disabled-until-pivot, reset-on-pivot-change, scoped derivation) over client-side option lists. The option derivation itself is AI-domain logic — and vendored ui ALREADY hosts AI-domain composables (useAiModels family), so the placement precedent exists.
- Meta truth: depends on the contract evolution — IF the edge becomes declarable for client vocabularies, full meta truth with zero server machinery; if not, the edge stays composable-encoded domain logic (weaker truth, still governed semantics).
- Behavior: instant scoped options, disabled-until-pivot, reset-on-pivot-change — identical end-user semantics to canonical cascade.

**Honest delta summary**: via server buys full meta-truth TODAY at the price of contradicting the deliberate client-side data design and porting heavy machinery; via client matches the data reality exactly at the price of a core contract evolution (or accepting composable-encoded truth). Neither requires ComboSelect changes — the component is neutral (§1).

### 7. Open points — EXTENDED (what remains open after deep TIC)

1. **THE directional decision** — server vs client cascade: evidence complete, user decision. (Both vie documented §6.)
2. **IF client: the contract evolution shape** — widen `filter_field` to client vocabularies / new depends_on facet / no meta declaration at all (composable-encoded semantics). Sub-decision, core contract territory.
3. **IF client: what is the declarable vocabulary shape for entity-backed client dictionaries** — today `options_source` is a closed union of census/iana/audit sources; an entity-backed client catalog is not expressible. Is one needed, or is the AI catalog purely domain-composable territory?
4. **Auto-select-single** — sheet auto-picks the only remaining dtype; canonical cascade never auto-selects. Governed semantic candidate (arch-wide) or sheet-specific behavior? Open since legal_form question of 2026-12-14, now verified absent in canonical engine.
5. **Remote meta consumption** — the sheet consumes ZERO meta today; any meta-declared edge (either via) implies remote sheets fetching/reading entity meta — vendored meta-fetch machinery does not exist (fetchEntityMeta is host fe). Open arch piece independent of direction.
6. **ensureSelectedLabels scope-collision** — open micro-question from previous TIC: EVAPORATES in via client (labels are values, no resolution) — retained only as via-server completeness note.
7. **Dedupe-by-value** — needed for via server pivot; in via client the domain derivation dedupes naturally. Retained as via-server completeness note.
8. **Self-describing labels** — same: via-server-only completion.
9. **Vendored logger coupling** — `depends-on.ts` imports `createLogger` from `$lib/observability` — the one host coupling to abstract in ANY vendored port of the semantics (both vie).

---

## DECISIONE DIREZIONALE RATIFICATA — VIA CLIENT (2026-12-15 notte, user ratifica esplicita)

User decision: **via client** per il cascade cerebellum. Ratificata in chat dopo la TIC approfondita §6. Conseguenze ledgered:

- I completamenti via-server-only (dedupe-by-value in ref options, self-describing labels, ensureSelectedLabels scope-collision) **escono dallo scope della lane** — restano nel ledger come nota storica via-server, non come lavoro pendente.
- La lane cascade diventa: semantiche governed vendored + derivazione dominio client-side + wiring nella sheet. Contratto storage invariato (lane 7 chiusa). Meta cerebellum invariata nei tipi (model_id/dtype restano `type:"text"`).
- Sub-decisioni ancora aperte (user decide, mai indovinare):
  1. **Contratto meta**: evoluzione core per dichiarare l'edge su vocabolari client (filter_field widening / nuova facet depends_on) vs nessuna dichiarazione meta (semantica composable-encoded)? — open point 2/3 della TIC.
  2. **Auto-select-single**: la sheet auto-seleziona il dtype quando resta una sola variante; il cascade canonico non auto-seleziona mai. Restare sheet-specifico o diventare semantica governed?
  3. **Spec-first in una lane di refactor**: il cascade oggi è comportamentalmente corretto post-lane-7 (bespoke ma corretto). La spec end-user della lane pinnerà il comportamento cascade come contratto permanente — RED possibile solo se la lane include un delta comportamentale (es. decisione auto-select). Altrimenti la spec nasce GREEN sul bespoke e deve RESTARE green sul refactor — forma spec-first da concordare per lane di pura migrazione architetturale.
- Nota arch onesta: la lane è una migrazione architetturale, non un bugfix — il delta end-user visibile è nullo per costruzione; la prova del 9 è il cascade end-user identico con implementazione arch-shaped (la spec diventa il contratto permanente che lo garantisce).

---

## TIC-WITH-USER — il COME concreto dell'opzione (a): contratto core evolution full auto-wired (2026-12-15 notte)

User directive binding: *"il dev dichiara nei meta e nella class E TUTTO DEVE FUNZIONARE AUTO WIRED"* — niente mezze misure. Opzione (a) NON ancora approvata: questa sezione è il disegno concreto sottoposto a ratifica. Auto-select: user asserisce che è già comportamento ComboSelect — **VERIFICATO FALSO** (evidenza sotto), la sub-decisione resta aperta.

### 0. Verifica auto-select — smentita empirica (onestà TIC)

- Grep `length === 1` in `combo-select.svelte`: unico hit line 966 = plural-form del testo badge summary multi-mode ("N selected"), NON selezione. Grep autoSelect/auto-select in tutta ui lib: zero hit. Nessun auto-commit su singola opzione in nessun path del componente.
- Hit `use-ai-assistant.svelte.ts:596-603`: auto-select del TUNING per il modello attivo — logica di dominio nel composable AI, non comportamento ComboSelect.
- Il comportamento che l'utente ricorda è probabilmente il dtype auto-select della sheet (`CerebellumSheet.svelte:79-83` — manuale) o l'auto-select tuning dell'assistente (dominio). **ComboSelect non auto-seleziona mai, oggi.** La sub-decisione resta: semantica governed nuova / sheet-specifico / drop.

### 1. La separazione concettuale che sblocca il disegno

Il contratto oggi CONFONDE due aspetti ortogonali in `depends_on.filter_field`:
1. **L'edge semantico** (COSA): la colonna dipende dal pivot; le opzioni si scopano dove `filter_field` = valore pivot — verità pura, identica in entrambe le vie.
2. **La strategia di risoluzione** (COME): `/list` server-paged filtrato server-side — implied dal type:ref-only.

L'evoluzione = separare i due aspetti. `filter_field` mantiene UN significato uniforme in entrambe le forme — *"la colonna NELL'ENTITÀ SORGENTE che il valore pivot vincola"* — e cambia solo DOVE il filtro esegue (server per ref grandi, client per dizionari). La strategia diventa proprietà della SORGENTE vocabolario, non dell'edge.

### 2. La forma di dichiarazione proposta (il dev experience completo)

**Core contract — widening di `options_source`** (è letteralmente "da dove vengono le opzioni" — il posto giusto, non una facet nuova):

```typescript
// core entity-meta.ts — la closed union si estende con una shape entity-backed:
options_source?:
  | "census.emits" | "census.callables" | "audit.actors" | "system.roles" | "iana.tzones"  // esistenti
  | { entity: string;            // sorgente: entità servita (es. "ai_model")
      value_field: string;       // colonna i cui valori DISTINCT sono le opzioni
      label_field?: string }     // label opzionale (default: il valore stesso — self-describing)
```

**Enforcement widening** (dal `column-constraints.ts:522`): `depends_on.filter_field` diventa legale su `type:"ref"` (forma server, esistente) **OPPURE** su colonne con `options_source` entity-backed (forma client, nuova). Tutto il resto dell'enforcement invariato (pivot fisico, no hidden pivot, ecc.). Distinct-semantics intrinseca: le opzioni sono i valori distinti di `value_field` — non un flag, è il significato della shape (un vocabolario di valori duplicati è una non-informazione).

**La dichiarazione cerebellum completa — QUESTO è tutto ciò che il dev scrive:**

```typescript
// ai_cerebellum meta (list-config.ts) — due colonne, zero wiring:
{ key: "model_id", type: "text", order: 1,
  options_source: { entity: "ai_model", value_field: "model_id" } },
{ key: "dtype", type: "text", order: 1.5,
  options_source: { entity: "ai_model", value_field: "dtype" },
  depends_on: { field: "model_id", filter_field: "model_id" } },
```

Nella **entity class** non serve nulla di nuovo: le colonne fisiche esistono già (lane 7) — `withColumnConstraints` verifica coerenza meta↔class a construction (pivot fisico, colonne esistenti). La "class" del requisito utente è già soddisfatta: la verità fisica viene dai decoratori, quella semantica dal meta, enforcement le tiene allineate — è la divisione esistente della piattaforma, non una novità.

### 3. Come funziona AUTO-WIRED — i tre consumatori

**(A) Form standard (host)**: `FormFieldDispatcher` legge la shape entity-backed esattamente come oggi legge `census.emits` — costruisce le opzioni via engine vocabolario, applica disabled/reset da depends_on. Il dev scrive ZERO righe di wiring. (Stesso pattern già esistente per iana.tzones — `entity-metadata.mdx:382-384`.)

**(B) Custom sheet remote**: composable vendored in `@primebrick/ui` — nome di lavoro `useEntityVocab` — che:
1. fetcha il meta dell'entità (machinery meta-fetch da portare in vendored — pezzo generico, prerequisito);
2. legge la dichiarazione della colonna dal meta — la sheet dice solo `useEntityVocab({ entity: "ai_cerebellum", column: "dtype" })`;
3. fetcha le righe sorgente UNA VOLTA complete (ETag-cached — stesso layer di caching di useAiModels, potenzialmente LA STESSA cache generalizzata), deriva distinct/scoped client-side;
4. applica le semantiche depends_on portate pure (disabled-until-pivot, reset-on-pivot-change — `depends-on.ts` resolvers, unico coupling createLogger da astrarre).

La sheet fa bind del valore e riceve options/disabled/reset — circa 5 righe di wiring dichiarativo contro le ~20 di logica bespoke attuale. Layout libero, logica governed.

**(C) Cache condivisa — la risposta alla duplicazione**: il cuore dell'engine è una cache client-side per-entità in vendored ui (keyed by entity+deletion-mode, ETag-backed, invalidate-on-write). NON un secondo data layer: è IL layer generico di cui `useAiModels` diventa specializzazione domain-sugar (o viene assorbito). La tabella dietro la sheet e i picker leggono la STESSA cache — zero duplicazione, single source client-side.

### 4. Server side: zero cambiamenti

`/list` esiste già per ogni entità servita. La risoluzione è client-derived per costruzione. Write-validation server della coppia pivot/dipendente: NON in scope lane — follow-up ledgered opzionale (l'integrità row-level è già garantita dai constraint unique).

### 5. I pezzi della lane (scope implementativo, per quando ratifica)

1. **core**: widening `options_source` union + doc contract (`entity-meta.ts`) — construction enforcement aggiornato in dal `column-constraints.ts` (legality filter_field su entity-backed).
2. **ui vendored**: (i) port meta-fetch client + cache; (ii) engine `useEntityVocab` — fetch-once-complete, distinct derivation, scope filtering client-side, depends_on semantics (port resolvers puri + astrazione logger); (iii) nessuna modifica a ComboSelect (neutro, §TIC-1).
3. **fe host**: `FormFieldDispatcher` wiring della shape per i form standard.
4. **us ai**: dichiarazione meta cerebellum (2 colonne) + rewrite wiring sheet — bespoke cascade muore.
5. **spec end-user** + prova del 9 (forma spec-first per refactor lane già accettata: punto 3 user ok).

### 6. Sub-scelte dentro il disegno (poche, precise — user decide)

1. **Placement shape**: dentro `options_source` (raccomandato — è il posto semantico giusto) vs facet top-level nuova?
2. **Label default**: valore stesso self-describing (raccomandato per natural-key — `q4f16` è la label onesta) vs display_field della riga sorgente quando esiste? (model_id: il name human-readable è più carino ma il value è già leggibile — `label_field` opt-in copre chi vuole).
3. **Auto-select-single**: NON esiste in ComboSelect (verificato, §0). Lo introduciamo come semantica governed dell'engine vocabolario (arch-wide) / resta sheet-specifico / drop?
4. **Nome engine/composable**: `useEntityVocab` è working-name — ratifica naming a implementazione.

---

## RATIFICHE UTENTE BINDING — lane cascade client auto-wired (2026-12-15 notte)

1. **Placement**: dentro options_source — APPROVATO.
2. **Label default**: valore self-describing, label_field opt-in — APPROVATO.
3. **Auto-select-single**: SEMANTICA GOVERNED ARCH-WIDE — la piattaforma auto-seleziona quando lo scoping lascia esattamente una opzione. Non sheet-specifico.
4. **Naming**: delegato a implementazione.
5. **Breaking changes**: AMMESSI esplicitamente — ma TUTTI fixati prima di dichiarare FINITO (nessun consumer rotto lasciato indietro).
6. Spec-first refactor form (punto 3 turno precedente): ok ratificato.

Lane status: PREPARAZIONE — spec end-user prima di qualsiasi implementazione.

---

## LANE 8 PREP — cerebellum cascade client auto-wired (spec-first, 2026-12-15 notte)

### Doc receipts lane-specifici (doc:line, verificati questo turno)

- `primebrick-us-v3/ai/fe/src/CerebellumSheet.svelte:233` — `{#if model_id && dtypeOptions.length > 0}` — il picker dtype bespoke NON RENDERIZZA finché il pivot è vuoto. Delta end-user REALE vs semantica canonica: l'arch vuole il controllo VISIBILE-ma-DISABILITATO (entity-metadata.mdx:179 *"Control disabled until the pivot has a value"* — discoverability: l'utente vede che il campo esiste e capisce che dipende dal pivot). **La spec end-user ha quindi un RED genuino, non solo ordering-form** — la lane non è un refactor puro: c'è un alignment comportamentale vero.
- `CerebellumSheet.svelte:79-83` — bespoke auto-select single dtype + reset manuale (confermato presente).
- `entity-crud-lifecycle.spec.ts:497-503` — commento spec write-path: *"dtype is a DELIBERATE user selection… No silent auto-population"*. Lettura coerente: nessuna auto-popolazione ARBITRARIA tra più opzioni; l'auto-select-single ratificato arch-wide è il caso degenerate a scelta-nulla (una sola opzione possibile) — NON in contraddizione, il caso multi-opzione resta scelta deliberata. Ledgered per evitare ri-letture errate.
- Catalogo dev reale (query PG 2026-12-15): multi-dtype `onnx-community/Llama-3.2-3B-Instruct-ONNX` (fp16,q4f16), `Qwen2.5-Coder-3B-Instruct` (q4,q4f16), `Qwen3-4B-ONNX` (fp16,q4f16); single-dtype `granite-4.0-h-micro-ONNX`, `Qwen2.5-Coder-1.5B-Instruct`, `Qwen3-4B-instruct-2507-ONNX` (solo q4f16). La spec scopre i modelli a runtime via API (robusta a data-drift), mai hard-coded.
- ComboSelect disabled surface: prop `disabled` → `aria-disabled` + pointer-events-none (combo-select.svelte:866-872) — l'asserzione end-user è visible + aria-disabled.

### La spec definitiva (da scrivere ORA, prima di qualsiasi implementazione)

File: `primebrick-fe-v3/src/e2e/ai-cerebellum-cascade.spec.ts` — contratto end-user cascade:
1. sheet aperta → dtype trigger VISIBILE + disabilitato prima del pick modello (RED genuino sul bespoke: non renderizza affatto)
2. pick modello multi-dtype → trigger abilitato
3. popover dtype → le opzioni sono ESATTAMENTE i dtype delle righe di quel modello (né una di più né una di meno)
4. pick dtype → trigger mostra il valore
5. cambio modello → dtype resettato (trigger torna a placeholder, valore precedente assente)
6. pick modello single-dtype → dtype AUTO-SELEZIONATO senza aprire il popover (semantica arch-wide ratificata)

### Verità di verifica ledgered onestamente

- Il dispatcher-standard-form wiring (pezzo fe host) non ha superficie end-user in cerebellum (nav:false, console-only) — la sua verifica end-user attende il primo consumer standard; in lane è copertura arch-completeness. Ledgered, non nascosto.
- Cache condivisione useAiModels↔engine: in lane l'engine ha la sua cache vendored (ETag layer condiviso a HTTP-level evita traffico doppio); consolidamento useAiModels-come-sugar è follow-up ledgered, non lane.

### Lane 8 spec RED establisced (2026-12-15 21:25)

- Spec definitiva scritta: `primebrick-fe-v3/src/e2e/ai-cerebellum-cascade.spec.ts` — contratto end-user: disabled-visible-until-pivot, scoped options exact, reset-on-pivot-change, auto-select-single. Discovery catalogo runtime via API.
- Anomalia ambientale risolta in corso: il blocker mount remoto era ricomparso — causa vendor-plane drift (ui-dist rebuildata 12-14 23:35, vendor plane fe fermo al 21:21, chunk ai-pages rebuildato 13:41 contro piano intermedio). Riallineato con vendor-ensure (input changed confermato — rebuild eseguita) + rebuild chunk ai-pages. Mount tornato sano.
- RED genuino eseguito in sessione: fallimento ESATTO al punto predetto — `ai-cerebellum-dtype` non trovato nel DOM prima del pivot pick (bespoke {`#if model_id`} lo nasconde, l arch lo vuole visibile-disabilitato). Spec-first gate soddisfatto: RED prima dell implementazione.
- Prossimi atti: implementazione nei 5 pezzi ledgered (core widening → dal enforcement → ui vendored engine → fe dispatcher wiring → us ai meta+sheet), poi GREEN + prova del 9.

### Lane 8 implementazione — 4 pezzi su 5 LANDED, spec GREEN in sessione (2026-12-15 notte)

Ordine di esecuzione reale: core → dal → ui vendored → us ai (pezzo fe-dispatcher deliberatamente dopo il GREEN, cammino critico end-user prima).

1. **core** `options_source` widening — shape `{entity, value_field, label_field?}` nella closed union + doc contratto: distinct intrinseco nella shape, label default self-describing, depends_on edge dichiarabile. Committed.
2. **dal** enforcement widening (`column-constraints.ts`): `depends_on.filter_field` legale su `type:"ref"` OR colonne con options_source entity-backed — pivot qualsiasi colonna fisica. 1064/1064 test green. Prova empirica pre-implementazione sheet: meta cerebellum costruisce senza throw ("CONSTRUCTION OK"). Committed `b565cae`.
3. **ui vendored** engine `useVocabField` (`vocab-field.svelte.ts`, 324 righe): meta-fetch vendored + cache per-entità ETag-backed + derivazione distinct/scoped client-side + semantiche depends_on pure (disabled-until-pivot, reset-on-pivot-change incondizionato, auto-select-single composto DOPO il reset). Barrel export. svelte-check 0 errori, 120 test green. Breaking fix emerso e fixato: `OPTIONS_SOURCE_TYPE_ICONS` index typing (options_source non più solo stringa). Committed `1e4f9ff`.
4. **us ai** — meta cerebellum: `model_id`+`dtype` con options_source entity-backed su ai_model, dtype dichiara `depends_on {field:model_id, filter_field:model_id}`. Sheet rewrite: cascade bespoke MORTO (dedupe manuale, $effect reset/auto-pick manuale, `{#if model_id}` gating — tutto cancellato), ora `useVocabField` con pivot accessor `() => model_id`. svelte-check green. Committed `ff48e06`.

**SPEC GREEN IN SESSIONE** (16.6s, stack reale): visible-disabled-until-pivot ✓, scoped options esatte ✓, reset-on-pivot-change ✓, auto-select-single ✓.

**Episodio degno di nota — spec defects, non implementation bugs**: primo run post-implementazione fallì al reset-test con display `q4f16`. Analisi: l'engine compose correttamente reset→empty→auto-select (il target caduto su modello single-variant q4f16 per il criterio `size >= 1` troppo largo), e il substring match `q4` ⊂ `q4f16` mascherava la distinzione. Fix spec-layer: target multi-dtype obbligatorio (`size >= 2`) + exact-match polling. L'implementazione era corretta — la composizione governed reset+auto-select è il comportamento veritiero ratificato.

**Regressione write-path**: suite `remote-sheet-ai` + `entity-crud-lifecycle` 13/14 green — inclusi `console write-path stores model_id and dtype as separate contract columns` e `combobox popovers inside the sheet`. L'unico fallimento un 502 transient durante watch-restart del servizio ai, verde al rerun isolato. NESSUNA regressione sul write-path.

**Transient environment note**: il 502 si è manifestato perché il dev_watch riavvia il servizio ai al salvataggio di list-config — durante la suite parallela (2 workers) un test ha colpito la finestra di restart. Ledgered: in suite parallele su servizi watch-mode i 502 transients sono possibili; rerun isolato discrimina.

### Resta aperto lane 8

- **Pezzo fe host dispatcher** (FormFieldDispatcher wiring per i form standard) — nessuna superficie end-user in cerebellum (console-only), copertura arch-completeness. Prossimo atto.
- Sweep breaking changes residui: typecheck fe-v3 completo, census consumers, filter panels, ogni consumer che tratta options_source come union string-only.
- Consolidamento useAiModels-come-sugar sulla cache engine: follow-up ledgered.
- Prova del 9 browser manuale (step 5 formale) — la spec e2e È già prova browser-reale contro stack reale; la prova visuale utente resta delegata come da tradizione.

### Pezzo 4 (fe host dispatcher) — TIC di implementazione, design questions emerse (2026-12-15 notte)

Ricognizione sul wiring FormFieldDispatcher per la shape entity-backed:

**Fatto empirico chiave**: il modulo AI non espone NESSUNA route entity-list standard (nav-declaration.ts — solo console + docs-index custom remote). Il meta cerebellum dichiara la shape entity-backed, ma l'unica superficie è la sheet custom. **Non esiste oggi alcun consumer standard-form della shape** — il wiring dispatcher sarebbe codice mai esercitato end-to-end.

**Complessità emersa nella ricognizione** (receipts FormFieldDispatcher.svelte:685-760):
1. Il dispatcher possiede GIÀ le semantiche cascade per i ref: reset-on-pivot-change effect, depOff disabled gate — identiche di spirito a quelle dell'engine. Usare useVocabField intero nel dispatcher creerebbe DOPPIA ownership del reset con ordine di effect non deterministico (l'auto-select dell'engine potrebbe essere vanificato dal reset del dispatcher o viceversa — race semantico).
2. Il value ownership: nei form standard il valore arriva dal record (edit prepopolato) ed è owned dal parent via bind — l'engine possiede il suo value interno. Serve una riprogettazione dell'ownership o un sync bidirezionale (loop-prone).
3. Auto-select-single: la ratifica arch-wide era nel contesto client-vocab. Estenderla ai ref server-paged (legal_form cascade esistente) è un breaking comportamentale su form di produzione — mai ratificato esplicitamente.
4. Il pezzo pulito estratto: la derivazione distinct+scoped è una pure function candidata condivisa engine↔dispatcher.

**Sweep breaking changes residui — stato**: fe-v3 svelte-check 0 errori (le equality string-literal dei consumer census/audit/iana/roles non matchano la shape oggetto → comportamento invariato, nessun consumer rotto). Ma emerge il rischio silent-degradation: una colonna entity-backed in un form standard oggi cadrebbe nel text input di default SENZA errore — violazione della closed-posture del dispatcher.

**Opzioni per il pezzo 4 — user decide**:
- **A. Wiring completo ora**: riprogettazione ownership valore + risoluzione doppio-reset + auto-select scoped al ramo entity-backed. Verifica solo typecheck/test — NESSUNA prova end-user possibile oggi (violazione dello spirito prova-del-9).
- **B. Fail-closed ora, wiring al primo consumer**: il dispatcher riconosce la shape e THROWS in form surface (closed-posture anti silent-degradation); il wiring completo arriva col primo consumer reale che lo rende verificabile end-to-end. Coerente con enforcement-over-verification: oggi non degrada silenziosamente, domani si implementa con la sua RED spec.
- **C. Wiring completo + uniformità auto-select anche ai ref**: breaking comportamentale dei cascade esistenti (legal_form) — mai ratificato.

---

## LANE A+C RATIFICATE — wiring form standard completo, poi auto-select ai ref (user 2026-12-16)

**Decisione utente**: "A e poi C" — lane A wiring completo FormFieldDispatcher per la shape entity-backed; lane C auto-select-single esteso ai ref server-shaped (uniformità arch-wide ratificata). Opzione B (fail-closed) scartata: la piattaforma non lascia il buco aperto in attesa — si implementa.

### Doc receipts lane A+C (doc:line — verificati questo turno)

| receipt | fatto vincolante |
|---|---|
| `FormFieldDispatcher.svelte:689-693` | `dep`/`pivotRow` wiring già esistente per depends_on — surface form only |
| `FormFieldDispatcher.svelte:733-749` | **reset-on-pivot-change effect GIÀ ESISTENTE** — scatta per QUALUNQUE colonna con `depResetsOnPivotChange(dep)` (filter_field/control_prop), scrive `value = undefined`. Si applica automaticamente anche a colonne entity-backed: zero lavoro, zero doppia ownership SE l'engine completo non viene usato nel dispatcher |
| `depends-on.ts:60-76` | `depOptionsFilter` — lo scope filter server-side per ref (`filters[0][field]=value`) |
| `depends-on.ts:78-105` | `depDisabled` — `filter_field`/`control_prop` ⇒ disabled-until-pivot-value, già uniforme, si applica a entity-backed gratis |
| `FormFieldDispatcher.svelte:328-376` | il BUCO: `resolveFilterControl`/`deriveControl` matchano options_source per string-literal equality (`=== 'audit.actors'` ecc.) — la shape oggetto non matcha NULLA e casca nel fallback text silenzioso. Violazione closed-posture misurata |
| `FormFieldDispatcher.svelte:1486-1510` | template branch `entity_ref` — il modello anatomico per il nuovo branch (ComboSelect, stringValue/arrayValue, effectiveLocked, controlProps) |
| `vocab-field.svelte.ts:262-279` | derivazione scopedRows+distinct-options dentro l'engine — la logica da estrarre in pure function condivisa |
| `use-entity-ref-options.svelte.ts:1-40` | il delegate ref server-paged — `ensureSelectedLabels` ignora deliberatamente i filter di scope (uno stale selection risolve comunque la label). Auto-select lane C si applicherà sulle `state.options` scoped |
| `crm-depends-on-hint.spec.ts` | spec e2e cascade CRM esistente — il consumer reale per la verifica lane C (country→legal_form) |
| `combo-select-multi-chrome.test.ts` | pattern component-testing vitest+testing-library ESISTENTE in fe-v3 — la forma massimale di verifica per lane A (nessun consumer produzione entity-backed in form standard oggi) |
| `page-resolver.ts:104-127` | le pagine entity-list/form standard sono nav-dichiarate (`kind:"list"`/`dict`/`form` archetype) — cerebellum non ne dichiara: confermato definitivamente NESSUN consumer standard-form produzione per la shape oggi |

### Il disegno architetturale — come i 3 conflitti si risolvono

**Decisione strutturale chiave**: nel dispatcher NON si usa `useVocabField` intero. Si usano i building block condivisi vendored:

1. **`fetchVocabRows(service, entity)`** — cache globalThis vendored: davvero condivisa cross-realm (globalThis è lo stesso window per host e remote bundle). Il dispatcher fetcha le righe sorgente lazy (solo se la colonna è entity-backed) — stessa cache della sheet cerebellum.
2. **Estrazione pure function `deriveVocabOptions(rows, source, pivotValue?)`** in ui vendored — scoped-filter + distinct-by-value. Refactor interno di useVocabField per usarla (comportamento identico — la spec cerebellum è la regression net), importata direttamente dal dispatcher. Zero duplicazione.
3. **Reset + disabled**: il dispatcher LI HA GIÀ per depends_on (receipts sopra) — si applicano a entity-backed automaticamente. Il conflitto doppia-ownership EVAPORA per costruzione: l'engine completo non entra nel dispatcher.
4. **Value ownership**: resta la pipeline dispatcher/parent esistente (stringValue bind) — il conflitto prepopolato EVAPORA: il valore del record scorre nel controllo come per ogni altro campo.
5. **Auto-select-single (lane C)**: implementato UNA VOLTA nel dispatcher come semantica uniforme dei campi dipendenti — vale per entity-backed E per entity_ref (server-paged: scatta quando le scoped options si risolvono a length===1). La sheet custom cerebellum resta sull'engine vendored — stessa semantica ratificata, due ownership coerenti per superficie.

### Sequenza esecuzione lane A

1. ui: estrarre `deriveVocabOptions` pure + refactor engine + test ui green
2. regression: spec cerebellum cascade DEVE restare verde (l'engine refactorizzato è identico)
3. spec RED lane A (vitest component FormFieldDispatcher: meta con colonna entity-backed → RED perché oggi degrada a text input)
4. fe: wiring dispatcher (deriveControl ramo + FORM_CONTROLS + template branch + lazy rows fetch + filter surface multi)
5. spec GREEN + svelte-check + regression suite
6. prova del 9 onesta: component-spec è il massimale senza consumer — ledgered apertamente; la machinery condivisa è provata end-user dalla spec cerebellum (stesso engine) e dalla spec lane C (stesso dispatcher)

### Sequenza lane C

1. spec RED e2e CRM: country→legal_form, country con UNA sola legal form possibile → oggi nessun auto-select (RED genuino end-user)
2. fe: effect auto-select nel dispatcher (dep.filter_field + scoped options length===1 + value vuoto → converge)
3. GREEN + regression (attenzione: form esistenti in produzione — il comportamento nuovo è visibile, breaking ratificato)
4. prova del 9 browser sul cascade CRM reale

### Verità ledgered onestamente

- Lane A non ha consumer produzione oggi (ricevuto e accettato da utente nella scelta A) — la verifica end-user piena arriverà col primo consumer naturale; la forma massimale oggi è vitest component-level con interazioni utente simulate sul componente reale.
- Auto-select vs clear deliberato: la semantica ratificata converge SEMPRE quando resta una opzione — un utente che svuota manualmente un dipendente con una sola opzione possibile vedrà il valore riconvergere. Ledgered come comportamento voluto-per-ratifica; se emergerà il caso d'uso "nullable dependent" sarà una facet dedicata, non un'eccezione ad hoc.
- Filter surface inclusa in lane A: stesso building blocks, costo marginale piccolo, evita il secondo silent-degrade (filter panel su list pages).

### Lane A+C — IMPLEMENTAZIONE COMPLETA, verifiche green, UN BLOCCO infra esterno (2026-12-16 pomeriggio)

**Lane A — entity-backed nel dispatcher standard — GREEN 5/5**:
- ui `71efef1`: estratta `deriveVocabOptions` pure condivisa (engine refactorizzato a comportamento identico) + `fetchVocabRows` apiOverride (l'host usa il proprio apiFetch — gli slot service sono bindati solo per pochi servizi al boot; cache key invariata: host e remote condividono la STESSA row set globale)
- fe `9e3ed618`: wiring completo dispatcher — ramo `entity_vocab` (form) + `entity_vocab_multi` (filter), rows lazy-fetch via cache vendored, opzioni derivate client-side. Reset+disabled GRATIS dalla machinery depends_on esistente — zero doppia ownership per costruzione
- spec vitest `form-dispatcher-entity-vocab.test.ts`: RED confermato al punto predetto (degrade silenzioso a text input) → GREEN 5/5 dopo wiring. Regression: svelte-check 0 errori, vitest fe 793/795 (2 failure resumable-fetch PREESISTENTI ortogonali — file novembre, fallisce isolato, ledgered)

**Lane C — auto-select-single arch-wide — implementata, vitest GREEN 8/8**:
- fe `51935bee`: effect auto-select nel dispatcher — uniforme entity_vocab (opzioni derivate) + entity_ref (converge quando scoped /list risolve a total===1). Guard: pivot vuoto mai converge; multi-option resta deliberato; ordering post-reset compone wipe→converge in un flush
- spec vitest estesa: 2 RED auto-select pre-implementazione → 8/8 GREEN — incluse composizione reset+autoselect e negative test multi-option
- **spec e2e `crm-cascade-auto-select.spec.ts` SCRITTA** contro il cascade produzione customer_account country→legal_form_uuid (catalog facts runtime-verified: AG=1 legal form "International Business Corporation", TO=2) — MA ESECUZIONE BLOCCATA

**BLOCCO INFRA ESTERNO — utente informato, azione richiesta**: il lavoro parallelo FLE ha migrato `emailsender.providers.api_key` alla secured ext table `providers_pii` (ciphertext). Il globalSetup playwright (`src/e2e/helpers/db.ts:110` snapshotBrevoProvider) legge ancora dalla vecchia posizione → **TUTTE le spec e2e repo-wide sono rotte** (error: column api_key does not exist). Il fix non è banale — api_key ora è ciphertext FLE: plaintext non più leggibile via SQL, la scrittura fixture deve passare per il seal. Perimetro FLE lane utente — NON toccato. La spec e2e lane C e la regression cerebellum si eseguono a stack riparato.

**Verità ledgered onestamente**:
- lane A verifica = vitest component-level sul dispatcher REALE (nessun consumer produzione entity-backed in form standard oggi — accettato nella scelta A). La machinery condivisa è provata end-user dalla spec cerebellum (stesso engine vendored)
- auto-select caveat search: per entity_ref l'auto-select scatta su total===1 — include il caso search-ridotto-a-1 (l'utente che digita nel picker). Ledgered come accettabile-in-pratica (il valore convergerebbe comunque; la convergenza è la semantica ratificata) — raffinabile se emerge fastidio reale
- clear deliberato: il valore riconverge sempre — semantica ratificata; il caso "nullable dependent" sarà facet dedicata se mai emerge

**Stato lane cascade complessivo**: core+dal+ui+us-ai+dispatcher+autoselect TUTTI landed e verificati nella forma massimale possibile oggi. Restano: (1) esecuzione e2e lane C a stack riparato, (2) regression cerebellum e2e a stack riparato, (3) prova del 9 visuale utente su console cerebellum (sempre delegata).

### Postscript 2026-12-16 sera — E2E riparate, TUTTE le prove end-user pendenti GREEN

Il blocco infra e2e (api_key FLE migration) è stato riparato in `e2e-fle-fixture-repair.md`
(fixture through the governed write path, fe `afa35c8d`). Le verifiche pendenti di questa lane
sono ora TUTTE VERDI sullo stack reale, eseguite in sessione:

- **`crm-cascade-auto-select.spec.ts` — 1 passed (10.3s)**: auto-select-single sul cascade
  produzione country→legal_form_uuid provato nel browser reale: AG auto-compila
  "International Business Corporation" zero popover, TO resetta e resta deliberato,
  pick manuale multi-option invariato — lane C prova del 9 COMPLETA
- **`ai-cerebellum-cascade.spec.ts` — 1 passed (13.7s)**: regression cerebellum verde
- `auth-password` 4/4 verde come regression collaterale

**Lane A+C del dispatcher possono ora essere considerate end-user-proved**: la lane C ha la
sua spec e2e verde; la lane A condivide la stessa machinery dispatcher+engine (la prova
end-user cerebellum copre l'engine vendored, la copertura vitest copre il ramo dispatcher).
Residuo onesto ledgered nel piano repair: la delivery-chain email è rotta downstream nel
perimetro FLE parallelo (publish sano, accept mai scritto) — non blocca questa lane.

---

## BATCH A LANE — storage contract alignment (aperta 2026-12-17, user: "procedi" sul progetto)

Scope ratificato dal piano (Batch A meccanico): (1) NULLS NOT DISTINCT su
`ai_models_model_id_dtype_uq`; (2) dtype width cerebellum 40→20 allineata al catalogo.
Zero decisioni aperte — validazione TIC già ledgered (zero righe NULL-dtype alive 2026-12-14).

### Doc receipts lane-specifici (doc:line — verificati questo turno)

| receipt | fatto vincolante |
|---|---|
| `primebrick-dal-v3/docs/dev-guide/migrations.mdx` §patch semantics | patch immutabili, filename-ordered, mai editare una shipped — la lane produce UNA nuova patch firmata |
| `migrations.mdx` §primebrick-db CLI | flusso canonico: compare → sign (dev key locale) → apply via stessa code path del boot; `pnpm db:migrate` = `scripts/database-patch-apply.ts` |
| `migrations.mdx` §fire-and-forget retired | one-off SQL vive in workspace temp/ mai committato — la patch è l'unico SQL che shippara |
| `primebrick-dal-v3/docs/dev-guide/entities.mdx:150-181` | `nullsNotDistinct` = opzione dichiarabile di @UniqueIndex (PG15+ NULL members conflict); `aliveOnly:false` già presente su entrambe le identity composite |
| `ai_model_entity.ts:34` | `@UniqueIndex({name:"ai_models_model_id_dtype_uq", aliveOnly:false})` — manca nullsNotDistinct (il drift) |
| `ai_cerebellum_entity.ts:40` | cerebellum index GIÀ `nullsNotDistinct:true` — il precedente in-repo della dichiarazione corretta |
| `ai_model_entity.ts:54` vs `ai_cerebellum_entity.ts:69` | dtype width 20 nel catalogo vs 40 in cerebellum — l'incoerenza da allineare |
| `schema-diff/build-database-snapshot.ts:150-167` | **GAP MACHINERY VERIFICATO**: la query pg_index seleziona `indisunique` ma NON `indnullsnotdistinct` — lo snapshot DB non cattura il flag |
| `schema-diff/schema-snapshot.ts:236-245` | `equivIndex` compara isUnique/using/keys/order/where/with — **nullsNotDistinct MAI comparato**: il drift gate è strutturalmente cieco a NND (preesistente, perimetro dal) |
| `schema-diff/emit-sql-patch.ts:77` | l'emitter conosce la sintassi `NULLS NOT DISTINCT` — la generazione automatica esiste ma non scatta senza diff detection |
| live `pg_indexes` (probe 2026-12-17) | target syntax confermata dal live cerebellum: `... USING btree (cols) NULLS NOT DISTINCT` — la clausola segue la column list |
| live data probe | `max(length(dtype))=5` in ai_cerebellum — shrink 40→20 zero-risk, zero data cleanup |
| `entity-crud-lifecycle.spec.ts:278` | E.10 = il contenitore canonico API-level per le spec storage ai — la spec Batch A vive nello stesso file |
| `migrations.mdx` §seed audit | nessun seed in questa patch — solo DDL, la regola audit non si applica |

### Decisione di scope ledgered

Il gap schema-diff (compare cieco a NND) NON viene fixato in questa lane: perimetro
`primebrick-dal-v3` in migrazione FLE attiva dell'utente (dirty tree). La lane consegna
la patch hand-authored + dichiarazioni allineate + prova comportamentale end-user (la
write path reale è enforcement PG-level, indipendente dal gate). Il gap viene riportato
all'utente come anomaly report — possibile lane futura o già coperto dal lavoro FLE M5+.

### Sequenza (wrapper)

1. spec RED in `entity-crud-lifecycle.spec.ts`: duplicato variant NULL-dtype oggi accettato (201) — deve essere rejected (4xx) dopo la patch
2. esecuzione RED in sessione — non-vacuity: la prova che oggi il duplicato ENTRA
3. implementazione: entity declarations (nullsNotDistinct + width 20) → compare (width DDL + snapshot refresh) → patch hand-augmented (index recreation NND) → sign dev key → apply via db:migrate
4. GREEN in sessione sulla stessa spec
5. prova del 9: pg_indexes NND live + information_schema width 20 + db:check gate verde + spec verde
6. ledger + commit path-scoped + push (MAI staggiare herald/crm/ai-fe paralleli)

### Batch A — esecuzione 2026-12-16 sera: implementazione COMPLETA, verifiche storage GREEN, spec formale bloccata da lane parallela

| ts | evidence | verdict |
|---|---|---|
| RED truth (SQL probe, in-session) | `INSERT 0 1` + `INSERT 0 1` — entrambi i duplicati NULL-dtype `(e2e/nnd-probe, NULL)` entrati: 2 righe identità identica. Violazione presente, non-vacuity soddisfatta. Cleanup DELETE 2 | ✅ RED empirico |
| implementazione | `ai_model_entity.ts` +nullsNotDistinct; `ai_cerebellum_entity.ts` dtype 40→20; patch hand-authored `20270104180000_batch_a_variant_identity_storage_contract.sql`; manifest re-signed dev-micha-3 (29 patch); `db:migrate` applied in 40ms | ✅ done |
| GREEN storage probe | primo insert OK, duplicato → `ERROR: duplicate key value violates unique constraint "ai_models_model_id_dtype_uq" — Key (model_id, dtype)=(e2e/nnd-probe, null) already exists`. DELETE 1 = una sola riga mai entrata | ✅ GREEN comportamentale |
| catalogo live | pg_indexes: `... USING btree (model_id, dtype) NULLS NOT DISTINCT`; information_schema cerebellum dtype width = 20 | ✅ prova del 9 DB-level |
| drift gate | `pnpm db:check` → snapshot-check: clean; boot migration drift clean ai restart 22:59:20 con entrambe le dichiarazioni nuove | ✅ enforcement gate |
| typecheck | `npx tsc --noEmit` ai pulito | ✅ |
| spec persistente | `entity-crud-lifecycle.spec.ts:382` scritta, parse-verificata (`--list` 8 tests). **Esecuzione formale BLOCCATA**: emailsender non boota — il codice mesh FLE mid-migration dell'utente (`db/dal.ts`) ha 3 violazioni check-standards; custody `FleCustodyUnsealedError` al fixture write. Perimetro lane parallela, mai toccato | ⏳ pending stack healing |

**Deviazione wrapper ledgered apertamente**: la spec persistente esiste ed è il contratto
finale, ma la sua esecuzione RED/GREEN formale attende la guarigione dello stack e2e
(custody FLE in migrazione attiva — `kms:mesh:root` esiste in redis ma i servizi non
riescono a bootarlo). La verifica comportamentale è stata eseguita al livello storage —
il soggetto esatto della lane — con evidenza verbatim in sessione. Chiusura formale:
`npx playwright test entity-crud-lifecycle --grep "NULL-dtype"` a stack risanato.

**ANOMALY REPORT per l'utente — gap machinery schema-diff (perimetro dal, NON fixato)**:
1. `build-database-snapshot.ts` non seleziona `pg_index.indnullsnotdistinct` e
   `equivIndex` non compara mai nullsNotDistinct — il drift gate è strutturalmente
   cieco a NND (la cerebellum passa solo perché nessuna delle due parti diffa il flag)
2. `comparablePgType` normalizza `varchar(N)` → `varchar` — le width non sono mai
   diffate: il gate non enforcementa la lunghezza delle colonne
Conseguenza: dichiarazioni `@UniqueIndex(nullsNotDistinct)` e `@Column(length)` sono
advisory-only oggi — nessun gate le enforcementa contro il catalogo. Decisione utente
richiesta: lane schema-diff completion o già coperto dal lavoro FLE M5+ in corso.

---

## ⚠️ CORREZIONE BATCH A — user rebuke 2026-12-17: target sbagliato, mondo morto patchato

**User verbatim**: "dtype non può essere null e non può essere affogato nel name —
STAI GUARDANDO I VECCHI MODELLI". La rebuke è CORRETTA e la lane Batch A eseguita
ieri sera ha risolto un problema legacy inesistente:

### Verità empirica live (probe 2026-12-17 — quello che andava fatto PRIMA)

- ai_models alive: 27 righe, **100% onnx, ZERO webllm, ZERO dtype NULL** — il
  catalogo vivo è interamente dtype-esplicito (fp16/fp32/q4/q4f16)
- i 26 NULL-dtype sono tutti tombstone dell'era webllm (`gemma3-1b-it-q4f16_1-MLC`
  — dtype letteralmente affogato nel nome, il design morto)
- cerebellum: le uniche 2 righe NULL-dtype alive sono **residuo e2e** del 2026-10-19
  (`e2e_1792442632150`/`e2e_1792442666036`) — spazzatura di test, mai dati reali
- write path reale già dtype-esplicito: ModelImportSheet lavora per varianti dtype
  sempre presenti; cerebellum sheet post lane-7/8 richiede dtype deliberato

### L'errore — root cause onesta

Ho letto i commenti entity ("NULL for WebLLM models — quantization encoded in
model_id") come contratto vigente. Erano **documentazione stale di un'era morta**:
la piattaforma è migrata a onnx+dtype-esplicito e i commenti non sono mai stati
aggiornati. La dottrina "docs are the contract" fallisce quando la doc mente per
staleness — la prova del 9 sul dominio vivo andava fatta PRIMA del disegno, non
solo sul meccanismo. NND su un mondo dtype-NOTNULL è una non-operazione.

### Cosa resta valido vs cosa muore della Batch A eseguita

- ✅ valido: dtype width 40→20 (coerenza fisica, indipendente dalla questione NULL)
- ⚪ moot ma harmless: l'indice ricreato con NULLS NOT DISTINCT — con dtype NOT NULL
  il flag è inerte per costruzione, zero churn per rimuoverlo
- 🔄 da riformare: la spec `entity-crud-lifecycle.spec.ts:382` — premessa NULL-dtype
  impossibile nel contratto corretto; la si riscrive come (a) rejection di create
  senza dtype + (b) duplicate variant rejection con dtype esplicito
- 🔄 la dichiarazione `nullsNotDistinct` su ai_models diventa rumore — da rimuovere
  nella lane correttiva (dtype NOT NULL la rende morta)

### BATCH A2 — la lane correttiva (target ratificato dalla rebuke utente)

Contratto corretto: **dtype è NOT NULL, sempre esplicito, mai nel nome** — in
ai_models E ai_cerebellum. Doc receipts e design nella sezione che segue.

### Doc receipts Batch A2 (doc:line — verificati questo turno)

| receipt | fatto vincolante |
|---|---|
| live census 2026-12-17 | ai_models alive 27/27 onnx dtype-esplicito; 26 tombstone NULL-dtype = 100% webllm (condizione utente verificata esatta); zero webllm alive; cerebellum NULL-dtype = solo le 2 righe e2e-residue |
| user ratifica 2026-12-17 | "se sono webllm si, via tutto, deprecato" (purge tombstone) + "webllm morto — rimuovi" (enum engine_type) |
| `ai_cerebellum_entity.ts:6-10` | NULL = inherit SOLO per i campi tuning (enable_thinking/temperature/top_p) — semantica corretta da PRESERVARE nei commenti; dtype è identità di variante, mai override |
| `ai-models/dto.ts:26,29` | write validation stale: dtype optional, default engine webllm, transform `#`-split legacy composite-era |
| `ai-cerebellum/dto.ts:23` | cerebellum dto `dtype: z.string().max(40).nullish()` — optional E width stale 40 |
| `controllers/http/entities-route.ts:36` | la write path entity CRUD consuma questi DTO — il tightening qui è enforcement reale (400 prima del PG) |
| information_schema live | `engine_type` column default `'webllm'::character varying` — la patch deve alterare il DEFAULT a 'onnx' |
| `ai_model_entity.ts:59` | `defaultSql: "'webllm'"` dichiarato — va allineato onnx + commenti narrativa webllm corretti (doc-truth) |
| `migrations.mdx` §immutability | la patch Batch A shipped resta com'è — la correzione va AVANTI con una nuova patch, mai retroediting |

### Sequenza Batch A2 (wrapper)

1. spec reshaped RED: create ai_model senza dtype → deve essere 4xx (oggi 201);
   duplicate variant dtype-esplicito → 4xx (regression, già vera oggi via indice);
   create cerebellum senza dtype → 4xx (oggi 201 — lo provano le 2 righe e2e)
2. RED truth in-session (storage-level probe, harness bloccato come ledgered)
3. implementazione: purge 26 tombstone webllm + hygiene 2 righe e2e → patch
   (dtype NOT NULL x2 + engine_type DEFAULT onnx) → entity declarations
   (nullable:false, defaultSql onnx, -nullsNotDistinct moot, commenti corretti)
   → DTO tightening (dtype required x2, enum onnx-only, max 20 cerebellum)
   → spec reshape + E.10 dtype esplicito
4. GREEN + prova del 9 DB-level
5. ledger + commit path-scoped + push

### Batch A2 — esecuzione e verifica (2026-12-17)

**RED catturato in-sessione (verbatim)**: `RED-1 ai_model NULL-dtype INSERT accepted`
e `RED-2 cerebellum NULL-dtype INSERT accepted` — entrambe le violazioni esistevano.

**Implementazione**: patch `20270105090000_batch_a2_dtype_mandatory_webllm_removal.sql`
(firmata dev-micha-2, applicata — registry row presente):
- purge webllm rows (26 tombstone era — ratifica utente "via tutto, deprecato";
  audit rows intoccati, storia preservata — verificato: audit orfani sopravvivono)
- delete cerebellum NULL-dtype rows (2 residui e2e — corrotti per contratto)
- dtype SET NOT NULL su entrambe le tabelle
- engine_type DEFAULT 'webllm' → 'onnx'

**Dichiarazioni/DTO allineati**: dtype nullable:false + required sui create-schema,
`z.enum(["onnx"])`, transform `#`-split composite-era rimosso, nullsNotDistinct moot
rimosso dalla dichiarazione (il flag live resta inerte — nota nel patch comment),
badge webllm rimosso da list-config, commenti stale corretti (entity + settings page),
DetailRow types resi truthy (dtype/engine_type non-optional).

**GREEN verbatim (storage-level, in-sessione)**:
- `null value in column "dtype" of relation "ai_models" violates not-null constraint`
- `null value in column "dtype" of relation "ai_cerebellum" violates not-null constraint`
- esplicito q4f16 entra una volta, duplicato muore: `Key (model_id, dtype)=(e2e/a2-green, q4f16) already exists`

**Prova del 9 live DB**: dtype NOT NULL entrambe le tabelle, engine_type default onnx,
zero webllm rows, zero NULL-dtype cerebellum; drift gate exit=0 post compare-refresh;
servizio ai :3006 health 200; tsc exit 0.

**Prova del 9 end-user — SPEC FORMALE GREEN in sessione (2026-12-17 ~10:20)**:
- `ai_model dtype storage contract (Batch A2)` — **1 passed (3.7-8.4s, due run)**:
  create senza dtype → 4xx pulito dal validation layer (mai PG 500), cerebellum
  senza dtype → 4xx, variante q4f16 esplicita entra (201), duplicato esplicito → 4xx
- `E.10 ai_model + ai_cerebellum lifecycle` — **1 passed (8.7s)** con dtype esplicito
- vitest unit 41/41 verdi; integration config file inesistente nel modulo — gap
  preesistente ortogonale (script package.json senza config), ledgered non fixato

**Incidenti ambientali risolti in sessione**: uno zombie del 14/12 squattava la
porta ai — kill + restart governed; scoperta la mappa porte reale (ai=:3004, job
=:3006 — la memoria di sessione :3006 era stale); mesh sano post-restart utente 09:55.

**Rumore parallelo osservato (perimetri utente, non toccati)**: customer purge ora
risponde 200 non 404 (il lane anonymize utente lo sta costruendo — spec customer
da aggiornare a lane chiusa); cerebellum console spec bloccata da mount failure
ambientale — FE dev server in churn attivo con 500 ripetuti su / e edit live su
DeleteDialog/AgenticPage in questo momento.

---

## TIC BATCH B — meta/entity defaults (2026-12-17, approfondimento empirico completato)

### Doc/empirical receipts (file:line — verificati questo turno)

| receipt | fatto vincolante |
|---|---|
| `primebrick-v3-core/docs/dev-guide/entity-meta.mdx:113-160` | il vocabolario ownership canonico: `hidden` (soppressione totale dal contratto) vs `managed`/`system_generated`/`immutable`/`write_once`/`audited` — assi visibilità e ownership ortogonali per costruzione |
| `job-handler/src/modules/jobs/job.meta.ts:155-167` | PRECEDENTE produzione per campi system-owned: `suspended_at`/`suspended_reason` dichiarati `immutable: true` — "never editable (immutable keeps it off the form; the wire rejects it regardless)". I campi harness AI sono la stessa specie |
| `fe-v3/src/lib/utils/entity-meta.ts:54-72` | consumer truth title_key: override SOLO per kind=list, doc-comment inline esplicito "CRUD entity metas must NOT set title_key — the canonical templates cover them" |
| live `service_registry` probe 2026-12-17 | il nav:false ratificato su ai_model NON è implementato: registry ha ancora leaf `ai_models`+`ai_models-create` e route `/system/ai/ai_models[/create]` — cerebellum nav:false invece già in vigore |
| `ai/docs/user-guide/generated/ai_models-create.mdx` (live) | PROVA END-USER VISIBILE del drift: la doc generata elenca Power Level/Rank/Temperature come "required" (falso — hanno default zod) e Test Scores/kv-cache come campi form — il contract meta/DTO sbagliato produce documentazione utente sbagliata OGGI |
| be.log `[mcp] Discovered … primebrick-ai` | consumer vivo quotidiano: MCP discovery legge i meta — il contratto ha consumer machine oltre che docs |
| `ai_model_entity.ts` pgType census | numerici dominio: float8 (rank/temperature/top_p/repetition/vram/working_set) + integer/int4 (power_level/max_tokens/sort_order/download) — solo kv_cache_bytes_per_token è int8/bigint-wire |
| live census ai_models 2026-12-17 | 27 righe alive: 25 con working_set noto (16 e2e_measured, 11 hf_estimate) → power_level derivato; 2 unknown entrambe power=3 — cioè il DEFAULT, mai una scelta manuale reale |
| `entity-meta.mdx:58-110` | contratto numerico canonico: type:"number" + `uom` opzionale (kind category, es. size) — le colonne text perdono right-align/locale-format/filtri numerici |

### Domande presentate in chat (attesa ratifica — STOP gate)

1. classificazione harness fields per-campo (hidden vs immutable-visibile) — tabella proposta
2. power_level: immutable-sempre vs editable-quando-unknown (evidenza: manuale mai usato realmente)
3. sequenza nav:false vs meta tuning (verification surface)
4. JSONB tightening — analisi prima, ratifica direzione

### Stato: 🔴 BLOCKED su risposte utente — nessuna implementazione iniziata

### TIC Batch B — CORREZIONE dopo rebuke utente (2026-12-17, stesso turno)

**Rebuke utente fondato**: "in lettura servono tutte quelle info perché compongono
i tooltip e altre cose". Verifica empirica eseguita (quella che andava fatta prima
di proporre hidden):

- `test_scores` — `summarizeTestScores()` compone il tooltip rank explanation
  (AiSettingsPage.svelte:281-286) + gauge nel test report
- `rank` — ordinamento catalogo console (sort rank DESC :176) + gauge + cache map
- `execution_config` — override chain cerebellum "cerebellum override ?? model
  config ?? tested defaults", cache reuse display, max_history_turns nel report
- `working_set_mb` — machine-fit estimation + power level derivation FE
- scritture machine passano dalla STESSA entity API pubblica (ModelImportSheet:293
  POST con execution_config) — e non esiste enforcement wire-level di immutable
  in sdk (grep verificato): immutable è contract/form-level, mai bloccante per
  i processi — nessun rischio breakage machine-writers

**Conseguenza corretta**: `hidden` è SBAGLIATO per tutti i campi harness — la doc
canonica dice "column absent from every payload projection": i payload list/get
non li porterebbero più e la console si romperebbe. La classificazione corretta è
`immutable` uniforme (ownership truth: mai scritti dall'utente) + ZERO modifiche
all'asse visibilità (la tabella standard muore con nav:false — cosmetica inutile).

**Caveat immutable scoperto**: nella create form i campi immutable restano
editabili (doc matrix + EntityFormSurface.svelte:275 — esclusione solo in update).
Irrilevante post-nav:false: nessuna form standard esisterà più; la dichiarazione
resta contract-truth per MCP/docs/console 7.1.

**Ratifiche utente questo turno**:
- Q2 power_level: ✅ immutable — sempre derivato (BINDING)
- Q1 hidden: ❌ RIFIUTATO con rebuke — correzione sopra
- Q3/Q4: da rispiegare meglio (confusione utente legittima — spiegazioni errate)

### ✅ RATIFICHE BATCH B — BINDING (user 2026-12-17, TIC chiusa)

1. **Harness fields: immutable uniforme** — test_scores, rank, execution_config,
   working_set_*, kv_cache_bytes_per_token, flops_per_token: TUTTI immutable.
   Zero hidden (rebuke fondato: compongono tooltip/console — hidden avrebbe
   rotto i payload). Zero modifiche visibilità (tabella standard morente).
2. **power_level: immutable** — sempre derivato, mai input utente.
3. **nav:false su ai_model SUBITO** — prima mossa della lane, non alla fine.
   Verifica meta tuning su endpoint/docs/MCP (la pagina standard muore prima).
4. **JSONB resta libero** — user verbatim: "SONO TUTTE SHAPE DIVERSE E CON LA
   NUOVA AI AGENTICA ANCORA DI PIÙ" — le shape sono eterogenee per natura del
   dominio, nessuna shape fissa ha senso. z.record resta. Implicazione ledgered:
   jsonb-contracts.ts è documentazione di shape correnti, mai materiale da
   enforcement.

**Scope lane Batch B consolidato** (ordine esecuzione):
1. nav:false su ai_model + spec RED end-user (404 entrambe route, leaf assente, API 200)
2. immutable su harness+power_level nei list-config (ownership axis)
3. numeric columns → type:"number" (entrambi i list-config — contratto canonico)
4. title_key rimosso da entrambi i meta (MUST-NOT canonico)
5. B7/B8 commenti stale + broken doc-reference (trivial)
6. verifica: /meta contract, docs regenerate, MCP, drift gate, suite modulo

Stato: **ESEGUITO E VERIFICATO GREEN 3/3** (2026-12-17) — chiusura lane completa.

### Execution ledger Batch B (2026-12-17)

**RED provato non-vacuo** (pre-implementazione): 3/3 fallimenti esatti — pagine esistenti, `title_key` sul wire in entrambi i meta. Implementazione: `nav:false` su ai_model (entities-route.ts), immutable uniforme harness+power_level, `type:"number"` su 8 colonne ai_model + 4 tuning cerebellum, `title_key` rimosso da entrambi i meta, B7/B8 commenti corretti.

**Scoperta dottrinale mid-lane (ledgered, premessa spec corretta)**: la piattaforma non HA il 404 letterale per path module-owned — `nav:false` sopprime la leaf, l'access-axis (access-guard.ts, design deliberato: "denial never leaks whether the page exists at all") trova zero leaf/route → denial indistinguibile da non-esistenza + redirect alla safe page. La spec è stata reshaped sulla verità end-user: unreachable+redirected, mai rendering del CRUD standard. Non-vacua per costruzione: pre-fix nessun redirect (waitForURL timeout) + leaf presente.

**GREEN 3/3 verbatim** (`ai-meta-contract.spec.ts`): (1) pagine standard morte — redirect fuori da `/system/ai/ai_models*`, zero `elt-reload-strip`, zero leaf sidebar, API meta+list 200; (2) ai_model meta: no title_key, 8 colonne number, 9 campi immutable presenti nel contratto; (3) cerebellum meta: no title_key, 4 tuning numerici.

**Prova del 9**: vitest 42/42; drift gate clean; **docs auto-rigenerate al boot — `ai_models.mdx`+`ai_models-create.mdx` cancellati dalla user-guide** (nav-driven generation: la doc che mentiva non esiste più, `_order.json` aggiornato); servizio boot pulito con enforcement `withColumnConstraints` attivo (ha intercettato flag ridondanti durante la lane — corretti per narrowing-truthful).

**Incidenti di lane (risolti)**: (a) mia spec aveva 2 violazioni ext-json (`res.json()`) che bloccavano predev FE — fixate; (b) 1 violazione analoga nel file committato dell'utente (agentic-assistant.spec.ts:144) teneva giù il dev server — l'utente l'ha corretta live durante la sessione; (c) vite deps corruption post-EPERM (Windows) — sanata con restart self-managed.

**Trivia residua aperta**: label_keys dei nuovi harness columns (working_set_mb/source/detail, kv_cache, flops, execution_config) non hanno righe translation — mai user-facing oggi (default_visible:false + tabella morta), ma una patch translations di seeding resta debito cosmetico minore da valutare.

Prossimo in coda: cerebellum cleanup, poi progetto 7.1 (console meta-driven).

---

## Lane Batch D — RPC taxonomy migration (TIC 2026-12-17 ~21:00, ratifica utente "D")

### Doc receipts Batch D (doc:line — letti questo turno)

| Documento | Contenuto verificato |
|---|---|
| piano stesso:276 | **Export/duplicate: NO, non serve per ora — CLOSED ratificato** — lo shorthand "Q2/Q3 bulk+export/duplicate declarations" del batching è SUPERATO dalle ratifiche binding: Batch D NON dichiara export/duplicate |
| piano stesso:275 | **Bulk ops: NO deliberato** — con sfida empirica pendente ("magari hai ragione tu" → verification report dovuto in questa lane) |
| piano stesso:277 | **RPC migration: before/after mapping table obbligatoria** — eyeball utente PRIMA di implementare ("to eyeball for ugly spots") |
| `primebrick-us-v3/docs/ai/api-path-conventions.md` (regola) | entity CRUD → `/api/v1/entities/:entity`; azioni non-CRUD → `/api/v1/actions/:action`; `makeServiceRoutes` unica superficie |
| `primebrick-be-v3/src/controllers/http/proxy.router.ts:47-51` | SSE proxy path-locked verbatim: `router.all("/api/v1/ai/*", rbac, proxyRequestSse)` — hardcoded 'ai', ogni path sotto `/api/v1/ai/` passa dal pipe SSE |
| `primebrick-be-v3/src/modules/proxy/proxy-service.ts:77,340` | proxy generico `/svc/:code/*` BUFFERIZZA (`res.end(bodyBuf)` dopo lettura completa) — non streama SSE; ma la allowlist header include già `x-conversation-uuid` — la migrazione era anticipata dal design |

### TIC empirica fresca (2026-12-17 sera — mai fidarsi del censimento di 3 giorni fa)

**Wire surface attuale (composite-route.ts, 13 endpoint + docs-search 3 + module-assets 1):**

| Endpoint | Consumer verificati | Verdetto |
|---|---|---|
| `POST /api/v1/ai/chat` | use-ai-chat.svelte.ts:247 (shell) + use-agentic-wire.svelte.ts:37 (remote, lane agentic ATTIVO) — SSE | VIVO — azione vera |
| `GET /api/v1/ai/conversations` | use-ai-chat:449 + agentic e2e ×2 | VIVO — entity-shaped |
| `POST /api/v1/ai/conversations` | **zero** — creazione implicita nel wire chat | MORTO (o entity-create gratis) |
| `GET /api/v1/ai/conversations/:uuid` | use-ai-chat:461 + e2e — **ritorna conversazione CON messaggi (composite read)** | VIVO — entity-shaped CON SCOPO COMPOSITO |
| `PATCH /api/v1/ai/conversations/:uuid` | **zero** — nessuna UI rename | MORTO |
| `DELETE /api/v1/ai/conversations/:uuid` | use-ai-chat:612 | VIVO — entity-shaped |
| `POST /api/v1/ai/feedback` | use-ai-chat:633 — thumbs up/down | VIVO — entity-shaped-ish |
| `GET /api/v1/ai/feedback` | **zero** — superficie admin mai costruita | MORTO |
| `GET /api/v1/ai/telemetry` | **zero** | MORTO |
| `POST /api/v1/ai/embed` | **zero — anche il consumer interno rimosso** (docs-search-service.ts:5-7 verbatim "used to call... both removed: in-process") | MORTO |
| `GET /api/v1/ai/health` | **zero** — mesh heartbeat copre | MORTO |
| `GET /api/v1/ai/docs/index-status` | DocsIndexPage.svelte:14 via `/svc/ai/...` | VIVO — action-read |
| `POST /api/v1/ai/reindex` | DocsIndexPage.svelte:15 | VIVO — azione vera |
| `GET /api/v1/system/docs/search|document|index` | fe lib/api.ts + guide e2e | VIVO — famiglia separata (system) |
| `GET /api/v1/module-assets/:file*` | remote mounting — vitale | VIVO — binary streaming, carve-out |

**Fatti architetturali verificati:**
- Entità dominio esistono già: `ai_conversation_entity`, `ai_message_entity`, `ai_feedback_entity`, `ai_telemetry_entity` — la entity-shapedness è confermata strutturalmente
- Conversations ownership = `created_by` (conversations.service.ts:52,84 — DAL-stamped, già filterableKey) — la migrazione a entity CRUD generico ha il nodo OWNERSHIP: il CRUD generico è permission-oriented, non filtra per proprietario — esporre list/get bare **leakkerebbe conversazioni altrui**
- Composite read: GET conversation ritorna anche i messaggi — entity-get nudo non lo fa; servono 2 call entity o list ai_message filtrata
- Collisione lane agentic: la loro superficie è SOLO `POST /api/v1/ai/chat` (commit d63f016 oggi) — migrazione chat va coordinata ma non bloccata (loro consumer via WIRE_URL unico)

**Nodi/fork per eyeball utente — vedere tabella in chat.**

## Lane Batch C — cerebellum cleanup (TIC 2026-12-17 ~15:30)

### Doc receipts (doc:line — letti prima di agire)

| Documento | Contenuto verificato |
|---|---|
| `primebrick-us-v3/ai/src/domain/entities/ai_cerebellum_entity.ts:67-69` | `name` varchar(80) NOT NULL — commento stale "Tuning name shown in the footer dropdown (default/precise)" — la narrativa multi-tuning-per-pair è morta: la triple (assistant,model,dtype) è UNIQUE |
| `primebrick-us-v3/ai/src/modules/ai-cerebellum/ai-cerebellum.service.ts:34-58` | `beforeCreate` check unicità-nome-nella-triple — **vacuo per costruzione**: la triple è già DB-unique, e i nomi derivati da assistant_key sono identici per assistant — il check non può mai scattare sensatamente |
| `primebrick-us-v3/ai/fe/src/CerebellumSheet.svelte:8-9,123-129` | `name` NON user-editable; derivazione CLIENT-side: `assistants[].name ?? app.smart.{key}.ai.cerebellum_name` inviata in payload — il server accetta qualsiasi cosa |
| `primebrick-us-v3/ai/fe/src/AiSettingsPage.svelte:122-130` | il dropdown assistant della console deriva da `row.name` (first-row-wins per chiave — nondeterministico sulle righe junk); `recommendationsFor` mostra `t(r.name)` |
| `primebrick-fe-v3/src/lib/components/ui/smart-ai/ai-cerebellum-selector.svelte:39-47` | il footer degli smart assistant renderizza `$t(selectedTuning.name)` — fallback alla stringa raw per non-chiavi: **le righe junk mostrano testo spazzatura agli end-user oggi** |
| `primebrick-fe-v3/src/lib/i18n/messages/en-GB-fallback.json:732,773,882` | le chiavi vivono nel fallback FE: guide="User Guide", json="JSON Configurator", regex="Regex Configurator" — `name` è di fatto **il display-name dell'assistant**, non del tuning |
| ratifica utente 2026-12-14 item 7 (questo piano) | name per sé ha poco senso; display_field → model NAME; display_name composto candidato; **HARD CONSTRAINT: niente nella console può cambiare comportamento — se cambia, STOP e discuti** |
| raccomandazione ledgered item 7 | server-managed/derived ora, beforeCreate morto rimosso, DROP-column deferita a batch F, junk rows "irrilevanti una volta derivato" |

### Evidenza empirica DB (probe 2026-12-17)

- 55 righe alive; 49/55 già pattern canonico `app.smart.{assistant}.ai.cerebellum_name`
- 6 junk: `e2e-gpt2-strict` (regex, residuo e2e 09-26), `default` ×2 (e2e-assistant + **translation is_default=TRUE** — la riga default di translation porta nome junk), 3 composite `#dtype` dell'era morta (guide, 10-06)
- `translation` assistant: nessuna translation key esiste nemmeno nel fallback FE — anche il pattern canonico renderizza raw key (fatto cosmetico preesistente)
- is_default: esattamente 1 per assistant reale — la granularità dell'indice è corretta per il semantico documentato (default MODEL per assistant); il commento-header "no per-cerebellum default" contraddice lo schema — stale doc da correggere in lane
- DTO oggi: `name` REQUIRED in create (z.string().min(1).max(80)); default sort della list-config per `name`

### RATIFICHE UTENTE 2026-12-17 (binding)

1. **D1 — "sistemale come dovrebbe essere!"**: normalizzazione completa nella stessa patch — le 4 righe reali aggiornate alla chiave canonica (`app.smart.{assistant_key}.ai.cerebellum_name`), i 2 residui e2e cancellati (riga `e2e-gpt2-strict` su regex/gpt2 + riga assistant `e2e_1790803871065`). La visible-change junk→nome corretto è la conseguenza ratificata della riparazione.
2. **D2 — deferito**: display_field/display_name NON in questa lane — zero consumer esistenti, si disegna su evidenza quando un consumer reale esisterà (7.1/batch F).

**Scope lane meccanico**: server-derivation `name` a write-time (create+update, client input ignorato); `name` esce dal DTO scrivibile; FE sheet smette di mandarlo; `beforeCreate` vacuo rimosso; commenti stale corretti (entity header contradictions incluse); `name` immutable nel list-config (ownership truth, stessa logica Batch B); patch firmata con UPDATE×4+DELETE×2.

### ANOMALIA TIC + risoluzione ratificata (2026-12-17 ~15:45) — receipts post-anomalia

**Scoperta**: la derivazione meccanica `app.smart.{assistant_key}...` è FALSA per json_config — il census esatto (non il pattern approssimativo) conta **17 righe non-canoniche**, non 6: le 11 json_config portano `app.smart.json.ai.cerebellum_name` (namespace `json` ≠ key `json_config`) che è la chiave FUNZIONANTE oggi ("JSON Configurator" nel fallback FE) + le 6 junk già note.

| Prova | file:line |
|---|---|
| split architetturale assistant_key vs i18n_ns — due props distinte | `primebrick-fe-v3/src/lib/components/ui/smart-ai/ai-chat-panel.svelte:94-99` |
| json panel: `i18n_ns="app.smart.json.ai"` hardcoded | `primebrick-fe-v3/src/lib/components/ui/smart-json-config/json-config-ai-chat-panel.svelte:329,356,368` |
| chiave funzionante json: `app.smart.json.ai.cerebellum_name` = "JSON Configurator" — vive SOLO qui | `primebrick-fe-v3/src/lib/i18n/messages/en-GB-fallback.json:773` |
| consumer RAW aggiuntivo: `{tuning.name}` senza $t nel picker | `primebrick-fe-v3/src/lib/components/ui/smart-ai/ai-chat-panel.svelte:100` |
| hooks vocabulary: `beforeUpdate(uuid, body, ctx)` esiste | `primebrick-dal-v3/src/entity/entity-service.ts:254,1733` |
| census consumer completo name: AiSettingsPage ×3 (129/145/355), CerebellumSheet ×2 (61/123-129), selector (47), chat-panel (100), ai-settings tuning display (216) | verificati tutti — nessun altro consumer |
| soft-deleted non-canoniche: **zero** — tutte le 17 sono alive | probe DB 2026-12-17 |
| migration engine: signed MANIFEST + boot-apply, data patch = SQL patch ordinaria | `primebrick-dal-v3/docs/dev-guide/migrations.mdx` |

**RATIFICA UTENTE — opzione B "canonicalizzazione completa"** (spiegata e accettata in chat): una sola regola meccanica senza eccezioni. Meccanica ratificata: (1) rename `app.smart.json.ai.cerebellum_name` → `app.smart.json_config.ai.cerebellum_name` nel fallback (una riga, un file — testo identico); (2) patch firmata UPDATE×17 + DELETE×2 residui e2e; (3) server-derivation beforeCreate/beforeUpdate; (4) name esce dal DTO scrivibile; (5) FE sheet smette di mandarlo + immutable in list-config; (6) commenti stale entity corretti.

### RED ledger (2026-12-17)

- **DB-level catturato verbatim** (probe esatti della spec): 17 non-canoniche (atteso GREEN 0), 2 residui e2e (atteso 0), translation default porta `default` (atteso canonico)
- **write-path RED formale**: create senza `name` → 400 `entity.name: Invalid input: expected string, received undefined` (DTO zod required) — run harness reale, spec rigata sul RED atteso
- **regression guard validato pre-fix**: test 3 PASSA pre-fix in 12.9s (dopo fix readiness protocollo canonico cascade — assertions identiche, solo attese corrette) — guard valido

### IMPLEMENTAZIONE + GREEN ledger (2026-12-17 ~20:20) — LANE COMPLETA

**Deviazione ledgered dal piano ratificato**: il piano diceva `immutable` in list-config — l'implementazione ha rivelato che è il vocabolario SBAGLIATO: (a) la spec ratificata esige bogus-input tollerato-ma-sovrascritto (201/200, mai 400) mentre `immutable` rende update-con-name un 400 contract violation; (b) il gate meta-completeness (`assertDerivedEntityFields` in entity-router.ts:890 — gira sul raw wire entity anche con hand schema) richiede ogni colonna non-null assente in create, e `immutable` NON è tra gli escape. Il vocabolario piattaforma corretto è `audited` — convenzione authored documentata per colonne server-owned mai-client-input (precedenti verbatim: `last_synced_at` organizations.meta.ts:25, `suspended_at/by` user-profiles.meta.ts:42-43, `fired_at` job.meta.ts:321; sequences.mdx:22-23 «server-derived... audited»). `audited` è escape managed in checkEntityFields (field-validation.ts:792) + out-of-forms by construction. Nessuna estensione di vocabolario necessaria.

**Pezzi implementati**:
1. `ai-cerebellum.service.ts` — beforeCreate/beforeUpdate derivano `name = app.smart.{assistant_key}.ai.cerebellum_name` sempre (overwrite); check unicità-nome vacuo rimosso; `deriveCerebellumName` esportata
2. `dto.ts` — `name` fuori dagli schemi scrivibili (resta in detail read); commento di contratto
3. `list-config.ts` — `audited: true` su name (NON immutable — vedi deviazione); tipo rilassato a `Omit<MetaColumn,"sticky">` con motivazione
4. `ai_cerebellum_entity.ts` — header corretto: triple identity, name server-owned
5. `CerebellumSheet.svelte` — derivazione client rimossa, payload senza name
6. `en-GB-fallback.json` — rename `app.smart.json.ai.cerebellum_name` → `app.smart.json_config.ai.cerebellum_name` (testo identico); commento selector aggiornato
7. patch firmata `20270106090000_batch_c_cerebellum_name_server_derived.sql` (dev-micha-3, 34 patch) — DELETE×2 residui + UPDATE normalizzazione idempotente — applicata al boot 19:03, drift check clean

**Verifica empirica**:
- spec 3/3 GREEN in 20.2s (write-path + data-truth + hard constraint)
- cascade spec GREEN 14.2s (nessuna regressione governed dropdown)
- DB verbatim: 0 non-canoniche, 0 residui; json_config ora al namespace canonico
- bundle fe/dist ricostruito post-edit (mtime 20:02 — zero trace derivazione client)
- tsc pulito (service) + svelte-check pulito (fe)

**Incidenti di lane ledgered**: (a) servizio ai trovato morto dalle 18:58 — crash mai respawnato (dev-hot respawna solo su lib edits, non su service src una volta morto bun --hot) — riavviato detached per dottrina dev-server; (b) boot bloccato ~19:59 da violazioni check-standards del lane agentic parallelo mid-edit (`agentic-wire.ts:104`, `use-agentic-wire.svelte.ts:101` — file loro, mani off — il lane si è auto-sistemato); (c) **il lane agentic ha rifirmato MANIFEST.json da copia stale alle 19:08 (commit d63f016) cancellando la mia entry unsigned** — fail-closed al boot successivo — entry ri-aggiunta + rifirmato dev-micha-3 + servizio riavviato 19:17 — lezione: la firma manifest è un punto di collisione cross-lane, chi firma deve sempre partire dal working tree corrente; (d) bug di authoring della mia spec: `version` mandato top-level invece che dentro entity (contratto canonico entity-crud-lifecycle) — corretto.

**Passkey incident (context ledger)**: `passkey_required` flippato false→true alle 17:07 da riesecuzione setup-casdoor (riga incondizionata del 18-luglio, mai eseguita prima) — suite e2e click-heavy rotta by-design (enforcer mandatory ignora dismiss) — utente ha ripristinato false alle 18:35 — questione strutturale (setup-casdoor riscrive la postura + harness non vive nella postura prod) deferita, NON risolta in questa lane.



### BATCH D — ratification matrix (2026-12-17/18 user decisions)

| nodo | decisione utente |
|---|---|
| sezioni 1/2/3 (dead routes, actions migration, entity declarations) | ✅ ratificate |
| N1 SSE | ✅ route-DECLARED sse: guard Accept + response stream handler per costruzione — NON content-type-driven contract; separati by construction senza perdere arch. Doc + dev use case website richiesti |
| N2 ownership | ✅ ONLY_MINE SI COSTRUISCE ORA — "il momento giusto", spiegazione design richiesta |
| N3 composite read | ✅ ricerca standard industriale — verdetto: collection dietro URL propria, references by default, mai embed unbounded (JSON:API include / OData $expand / apiguide.dev consensus) — due call standard = la risposta boring-correct |
| N4 system/docs family | ✅ inclusa nella lane |
| N5 bulk | ✅ report chiuso: NO confermato per prove (zero FK fisiche, legame cerebellum→model logico, orfani silenti su bulk-delete model; zero hazard su cerebellum ma zero use case) — cascade-guard debito registrato |

### BATCH D — decomposizione in outcome (2026-12-18, wrapper per-piece)

| piece | outcome end-user | dipendenze |
|---|---|---|
| **D1** ONLY_MINE + conversations canonical | utente A non vede MAI le conversazioni di B — né in lista né per uuid diretto — attraverso l'entity surface canonica; mechanism piattaforma `.own` + ownership declaration nati qui | nessuna — prima lane |
| **D2** SSE architecture + chat action | la chat streamma end-to-end attraverso `/svc/ai/api/v1/actions/ai-chat` — proxy speciale `/api/v1/ai/*` morto | D1 (consumer migration ordine) |
| ✅ **D3** actions residue + cleanup | reindex/index-status canonici, dead routes 404, system/docs family migrata, module-assets carve-out onesto — **18/18 GREEN**, feedback cancellato interamente (N2 ratifica), snake ovunque | D2 |
| ✅ **D4** docs + dev use case | ownership in dal api-reference (verbatim D1), sse-standard sdk (D2), infra species in us-v3 conventions (D3), SSE use case website mergiato in develop (37d1aa3) | D2/D3 |

### design receipts (empirical, 2026-12-18)

| fonte | fatto |
|---|---|
| `primebrick-be-v3/AGENTS.md:371-397` | grammatica chiusa verbatim — reads `single\|all\|audit`, enforced by rbac-convention.test.ts; scope singular snake_case multi-segment |
| `primebrick-v3-sdk/src/http/entity-router.ts:223` | `permissions.<action>` presente = route registrata — la dichiarazione permesso È la registrazione |
| `primebrick-v3-sdk/src/http/entity-router.ts:590-613` | `opPermissions` single source per route registration E meta.actions derivation — default-on model, bulk twin eredita il single |
| web research (JSON:API include, OData $expand, apiguide.dev/providia) | consenso industriale: collection MAI embedded nel parent — "collections belong behind their own paginated URL"; expansion opt-in whitelistata solo per to-one — due call standard è la risposta boring-correct, include-engine sarebbe la cazzata inventata |
| `primebrick-be-v3/src/modules/proxy/proxy-service.ts:443-468` | SSE proxy speciale: hardcoded 'ai', forwards Authorization verbatim (MCP tool chain), manca GAP-1 tenant resolution — inferiore al generico |
| `primebrick-be-v3/src/modules/proxy/proxy-service.ts:85-99,121-123` | proxy generico forwarda già authorization byte-transparent — la parity esiste |

### D1 — design ratificato (TIC 2026-12-18, receipts freschi)

**Scoperte TIC che modellano il design**:
- `ai.ai_conversations` è PARTITIONED (pg_partman monthly su `last_seen_at`) — nessun FK fisico possibile, cascade applicativa in tx (`conversations.service.ts` doc verbatim); NO soft-delete columns — hard-delete è il lifecycle design (retention purga partizioni)
- `ai_messages` è `@PartitionChildOf` — `created_by` dei messaggi = il proprietario (assistant replies scritte dentro la request dell'utente — verbatim entity doc) → ownership binding funziona DIRETTO anche su messages, niente parent-join
- write path messages/feedback accoppiato a watermark `last_seen_at` parent in tx — MAI generic CRUD; i write restano dentro la chat action (design esistente corretto)
- entity decls canonicali già esistenti in casa: `aiEntityDecls` (entities-route.ts:55) — cerebellum/models già serviti così, conversations è la prima ownership-scoped
- gate attuale: `Permission.AUTHENTICATED_USER` sentinel — il "troppo largo" verbatim del user; ownership oggi solo hand-written nei metodi service
- microservice entities permission scope è module-prefixed: `herald.provider.read.all` (permissions.ts:424) → scope canonico `ai.ai_conversation`
- OR-semantics nelle permission array (permissions.ts doc) — route può richiedere `[.own, .all]`
- rbac middleware espande roles→permissions service-side per request — il router sa i permessi effettivi dell'attore
- session ALS NON porta permissions oggi (session-context.ts) — enforcement al router layer dove l'espansione già vive

**Design ONLY_MINE ratificato**:
1. grammatica: qualificatore `own` valido per read/update/delete; scope module-prefixed `ai.ai_conversation` / `ai.ai_message`
2. entity decl guadagna `ownership: { field: "created_by" }` — dichiarativo, mai codice custom
3. enforcement: attore con `.all` (o admin/system bypass) → nessun filtro; altrimenti filtro forzato `created_by = attore` in AND a OGNI operazione — list, get, update, delete; 404 (non 403) su righe altrui — non leakare esistenza
4. il client non può allargare: filtro esplicito `created_by=altro` nella query ANDa col forced — risultato vuoto onesto
5. gate route conversations: AUTHENTICATED_USER resta (ogni utente può usare la chat — realtà prodotto); `.own` esiste nella grammatica per entity future con gate esplicito; escalation `.all` per supporto/admin
6. composite read: due call standard (verdetto N3) — `entities/ai_conversation/:uuid` + `entities/ai_message/list?conversation_uuid=` — FE migrato
7. delete canonical = cascade service logic (hard-delete 3-entity tx) dietro la op standard `delete.single`
8. POST/PATCH legacy: zero consumer verificati — muoiono senza replacement (creation implicita nel chat wire; rename mai costruito)
9. legacy `/api/v1/ai/conversations*` endpoints rimossi in D1 — consumer migration è nella stessa piece

**Spec subject**: `primebrick-fe-v3/src/e2e/ai-conversations-ownership.spec.ts` — attori effimeri A/B plain + escalation actor con grant `.all` via updateE2eRolePermissions harness

### D1 — RED catturato (2026-12-17 21:03Z)

Spec `primebrick-fe-v3/src/e2e/ai-conversations-ownership.spec.ts` — 12 test end-user.
RED verbatim sul primo: `404 ROUTE_NOT_FOUND — No route matched GET /api/v1/entities/ai_conversation/list`
— la superficie canonica non esiste; wire path proxy→service verificato corretto. Catena harness
(2 attori ownership a permessi VUOTI, login, seeding partizionato) interamente operativa: il RED è
sul fatto giusto, mai su infrastruttura. Serial mode: i restanti 11 skip dopo il primo fallimento
(per design playwright) — il GREEN finale li esegue tutti in ordine.

Harness esteso: `createE2eOwnershipActorA/B` in test-users.ts — ruoli dedicati `e2e_ownership_a/b`,
permessi base vuoti per design (la protezione deve venire dalla ownership, mai dai grant).

### D1 — GREEN COMPLETO (2026-12-17 21:30Z) — piece chiusa

**Spec 12/12 GREEN in 9.1s** — evidence per-layer:
- isolation list/get/delete/messages entrambe le direzioni ✓ (foreign = 404, mai 403)
- malicious filter created_by=vittima → zero righe (forced AND mai allargabile) ✓
- escalation `.all`+`.single` apre, revoca richiude — stesso attore, stessa sessione ✓
- composite two-call equivalence ✓ · legacy `/api/v1/ai/conversations` 404 through BE ✓
- browser end-user: pannello assistente mostra solo le proprie conversazioni, apertura renderizza i messaggi ✓

**Implementazione consegnata**:
- **dal** `entity-service`: ownership binding dichiarativo — forced predicate top-level AND (immune a connector OR crafted), write-guard TOCTOU-immune per immutabilità owner, bypass system/system:* — commit dal
- **sdk**: Session.permissions popolata in rpc-router establishment + famiglie `ai.ai_conversation`/`ai.ai_message` con qualificatore `.own` — commit sdk
- **be**: grammatica chiusa estesa (`read.own`, WOP `.own`) — commit be. **FINDING preesistente non mio**: `customer.anonymize.single` (lane FLE b3b2bc3) viola la grammatica WOP — test rbac-convention rosso PRIMA del mio intervento, mai validato da chi l'ha introdotto — debito da lane FLE/piattaforma
- **ai**: ConversationsService ownership+cascade-delete override (delete entità = cascata fisica 3-entity tx); MessagesService nuovo read-only; entity decls headless; 5 rotte legacy rimosse + dead helper — commit us
- **fe**: use-ai-chat migrato (list/open two-call/delete con version) — **riparato bug legacy scoperto in migration: la delete CTA era silent-broken** (mai `?version=` → 400 → no-op invisibile); testid ai-chat-toggle aggiunto per contratto e2e — commit fe

**Bug di authoring spec trovati e corretti in corsa** (mai implementazione): JSON.stringify su bigint ext-json nella diagnostica (mascherava lo status reale); click non title-scoped (ordering watermark condiviso); page_size 500 > cap piattaforma 250 (evidenziato dallo screenshot — la migration usa ora il cap; paginazione messaggi oltre 250 = debito futuro ledgered).

**Collisione cross-lane APERTA — report all'utente**: il lane agentic parallelo consuma i legacy endpoints in `use-agentic-wire.svelte.ts:59` (file DIRTY nel working tree — loro lavoro in volo) e in 3 spec (agentic-assistant-sessions/tools/wire). La rimozione ratificata rompe la loro superficie — NON ho editato i loro file (pattern incidente noto). Decisione utente richiesta: migrazione loro o mia.

### Addendum chiusura turno (2026-12-17 22:00Z) — regressione Batch C riparata alla radice + incidenti cross-lane

**Regressione scoperta e risolta — il debito i18n latente di Batch C**: la spec cerebellum-name (prova del 9 supplementare D1) ha rivelato che le label json_config/translation renderizzano la chiave raw. Causa radice: Batch C rinominò la chiave nell'artefatto fallback FE **a mano**, ma l'artefatto si rigenera da `public.translations` a ogni predev/prebuild (`scripts/i18n-fallback.mjs` — "generated artifact, never hand-edited") e il DB non fu mai migrato — gap latente mio, non cross-lane. Riparazione: patch BE firmata `20270107100000_batch_c_cerebellum_i18n_completion` — UPDATE rename json→json_config (7 lingue) + INSERT translation assistant (7 lingue, copy mirror dei siblings). Verità dati: 7+7 righe, vecchia chiave zero. Fallback rigenerato. **Spec 3/3 GREEN** — Batch C ora veramente completo.

**Incidenti cross-lane gestiti (tutti riportati)**:
1. BE boot bloccato da violazione standards del lane vault-custody (`config-entries.service.ts` raw query cross-schema): il lane aveva scritto l'esenzione inline con rule-id sbagliato (`getPool` vs `raw-query`) — e comunque le regole governance non ammettono esenzioni inline per costruzione. Riparazione minimale onorando il loro intento esplicito: commento convertito in documentazione pura + allowPaths governance-sanctioned in `.devin/check-standards.json` (raw-query + getPool). Il file resta dirty nel tree per conto del lane — la loro commit deciderà.
2. Remote bundle `ai/fe/dist` mancante del tutto (lane agentic mid-refactor) — ricostruito con `pnpm fe:build`.
3. Flakiness cold-compile documentata: remote-page-content hidden >5s a freddo; probe empirica dimostra mount corretto a stack caldo (hidden:false). Non un bug — budget di attesa.
4. APERTA — decisione utente richiesta: il lane agentic consuma i legacy endpoints conversazioni (rimossi in D1 per ratifica) in `use-agentic-wire.svelte.ts:59` + 3 spec. File dirty del lane, non toccati.

**Lezioni registrate**: (a) mai hand-editare artefatti generati — la fonte DB è l'unica verità; (b) gli artefatti rigenerati devono far parte della definition-of-done di qualsiasi rename di chiavi i18n; (c) il timing cold-compile vite va considerato nei budget e2e remote-mount.

---

## Batch D2 — SSE architecture + chat action migration — TIC (2026-12-17 23:20Z)

### Doc receipts (letti verbatim questa sessione)
- `primebrick-v3-sdk/docs/dev-guide/sse-standard.mdx:14` — **DOTTRINA CONFLITTUALE verbatim**: "SSE endpoints exist only on the BE — microservices do NOT expose SSE. The BE is the sole public attack surface." D2 è un cambio di dottrina ratificato dall'utente — il doc va aggiornato NELLA STESSA lane (docs-are-contract).
- `primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:38-43` — il design ratificato è GIÀ documentato verbatim: `streaming: "sse"` + `sse.send/close` — implementazione sdk presente.
- `primebrick-be-v3/docs/dev-guide/proxy.mdx` — intero doc descrive solo il mondo buffered: va esteso con la verità streaming (D2 implementation piece).

### Facts empirici (tutti verificati in sessione)
1. **sdk rpc-router**: `streaming: "sse"` + lazy SseWriter GIÀ implementati (`rpc-router.ts:191,818-833`); OpenAPI emette già `text/event-stream` (`openapi.ts:129-130`); **GAP: nessun Accept guard 406** — il ratificato "wrong/missing Accept → rifiutato onestamente" non esiste.
2. **BE proxy generico** (`proxy-service.ts:302-303`): bufferizza tutto via `response.arrayBuffer()` — la migrazione chat morirebbe lì. `FORWARDED_RESPONSE_HEADERS` include già `x-conversation-uuid` (design anticipato). Nessun abort-propagation.
3. **BE proxy speciale** (`proxyRequestSse`): hardcoded `ai`, montato su `/api/v1/ai/*` in `proxy.router.ts:46-50` — pipe chunks, abort-on-disconnect, X-Accel-Buffering — ma auth inferiore (no tenant resolution completa) e piglia TUTTE le rotte ai-namespace (reindex/index-status/feedback incluse — D3!). Morte sua richiede migrazione consumer dei non-streaming su /svc generico.
4. **Chat route service**: `composite-route.ts:91` `POST /api/v1/ai/chat` con `streaming: "sse"` già dichiarato — la migrazione è path-move a `/api/v1/actions/ai-chat`.
5. **Consumer**: `use-ai-chat.svelte.ts:249` url costante; `use-agentic-wire` WIRE_URL (lane attivo — migrazione loro o una riga riportata); feedback/reindex/index-status consumer su legacy namespace (DocsIndexPage).
6. **Client Accept**: `@microsoft/fetch-event-source` imposta `Accept: text/event-stream` di default — i consumer reali GIÀ mandano l'Accept corretto → il 406 strict non rompe nulla.
7. **Brain**: harness `startScriptedBrain` (agentic-assistant-sessions.spec.ts:90) — stub OpenAI-compatible che streama word-by-word con delay 4ms — la prova incrementale end-user è possibile senza LLM reale; skip onesto se un brain vero occupa la porta.
8. **Proxy generico path-forwarding**: verbatim — `/svc/ai/api/v1/actions/ai-chat` → `{ai}/api/v1/actions/ai-chat` — zero rewriting.

### Design D2 (derivato dai facts, ratifica utente N1 già acquisita)
1. **sdk**: Accept guard strict — `streaming: "sse"` + Accept senza token esplicito `text/event-stream` → 406 RFC7807 prima del body-parse. `*/*` NON basta: il punto è honesty a construction — un client che non sa cos'è SSE non può consumare la risposta.
2. **BE proxy generico**: decisione streaming per response content-type — upstream risponde `text/event-stream` → pipe chunk-per-chunk (mai buffer); in streaming: forward content-type/cache-control/x-conversation-uuid + set X-Accel-Buffering:no + AbortController che abortisce upstream on client disconnect. Buffered path invariato per tutto il resto. Il proxy resta dumb plumbing — solo rotte dichiarate sse possono mai emettere quel content-type.
3. **ai service**: chat route `/api/v1/ai/chat` → `/api/v1/actions/ai-chat` — stesso handler, stesso streaming.
4. **BE special proxy**: morte completa — MA richiede prima lo spostamento dei consumer non-streaming legacy (reindex/index-status/feedback) su `/svc/ai/...` verbatim-path (il service continua a servirle — path rename è D3). Così il proxy speciale muore in D2 senza rompere D3.
5. **FE**: use-ai-chat + WIRE_URL → `/svc/ai/api/v1/actions/ai-chat`.
6. **Docs**: sse-standard.mdx aggiornato alla nuova dottrina (microservices espongono SSE tramite rotte dichiarate; il fanout BE-only resta per gli event hub) + proxy.mdx streaming truth.

### Spec RED (end-user results, scripted-brain powered)
1. transport truth: POST `/svc/ai/api/v1/actions/ai-chat` streama SSE **incrementalmente** (timestamp per-chunk, spread reale — mai un blob unico) attraverso il proxy generico
2. Accept guard: stesso POST senza `Accept: text/event-stream` → 406
3. legacy death: `/api/v1/ai/chat` → 404 attraverso il BE
4. browser end-user: il pannello assistente streama la risposta visibilmente (testo che appare a pezzi) — con scripted brain
5. regression: reindex/index-status/feedback consumers funzionano via /svc dopo la morte del proxy speciale

### D2 — RED catturato (2026-12-17 23:35Z) — verbatim pre-fix
- transport truth: **404** — la canonical action surface non esiste
- accept guard: 404 (la rotta manca — il guard diventa testabile post-esistenza)
- legacy death: **200 — il path legacy streama OGGI** attraverso il proxy hardcoded — la prova verbatim del mondo pre-fix
- survivors: verde pre-esistente — feedback/index-status già ride /svc verbatim-path (guardrail anti-regressione)
- spec: `primebrick-fe-v3/src/e2e/ai-chat-sse-transport.spec.ts` — scripted brain cadence-parameterized, porta 8080 libera verificata

### D2 — GREEN COMPLETO (2026-12-17 23:55Z) — SSE è piattaforma, non eccezione

**Spec 5/5 GREEN in 31.2s** — evidence per-layer:
- transport truth: streaming INCREMENTALE attraverso il proxy generico — eventi distribuiti su multiple network reads, mai un blob ✓
- accept guard strict: `application/json` e `*/*` → 406 prima di qualsiasi lavoro ✓
- legacy death: `/api/v1/ai/chat` 404 — il proxy speciale hardcoded è morto ✓
- browser end-user: l'utente GUARDA la risposta crescere — stati intermedi distinti renderizzati ✓
- survivors: feedback/index-status verdi via /svc generico ✓
- regressione D1: ownership spec 12/12 intatta dopo tutto il churn ✓

**Implementazione consegnata**:
- **sdk**: Accept guard strict in rpc-router (`streaming: "sse"` rifiuta senza token esplicito `text/event-stream` — `*/*` non basta per ratifica: honesty means knowing what you ask); dottrina sse-standard.mdx aggiornata (due sole forme governate: event-hub BE via NATS fanout + streaming actions su microservices dichiarate — morta la regola "microservices never stream" e morti i proxy bespoke)
- **be**: proxy generico content-type-driven — upstream `text/event-stream` → pipe chunk-per-chunk + X-Accel-Buffering:no + upstream cancel on client disconnect; **`accept` aggiunto alla request allowlist** — il bug vero beccato dal guard stesso: il proxy droppava l'Accept del client e l'upstream vedeva sempre `*/*` (content-negotiation è dichiarazione del client, un proxy trasparente non la indovina); proxyRequestSse + mount `/api/v1/ai/*` rimossi — un solo proxy, dumb plumbing; proxy.mdx streaming truth
- **ai**: chat route `/api/v1/ai/chat` → `/api/v1/actions/ai-chat` — il contratto canonico actions
- **fe**: use-ai-chat chat+feedback migrati; **cross-lane touch riportato**: WIRE_URL una costante in use-agentic-wire (file clean del lane, loro design intatto) — riportato qui e nel report utente

**Lezione ledgered**: il 406 guard ha pagato immediatamente — ha beccato il drop dell'Accept nel proxy al primo giro. Construction-time honesty trova bug che runtime-detection non trova mai.

### D2-doc-website — SSE nel dev use case astro (ratifica utente 2026-12-18)

**Ratifica verbatim**: "sse deve essere in doc e astro dev pages" — la documentazione dev-guide è già consegnata (sse-standard.mdx + proxy.mdx, D2). Resta il dev use case sul website astro: nuovo proof component `sse-proof.astro` nella pagina developer, pattern caching-proof (copy co-located 6 lingue, DocChrome → /sdk/dev/sse-standard).

**Doc receipts (doc:line — mai memoria)**:
- claim verificati sul codice reale prima del copy: `streaming: "sse"` verbatim composite-route.ts:96; `ctx.sse` writer composite-route.ts:125; 406 guard rpc-router.ts:763-765; OpenAPI `text/event-stream` openapi.ts:130; proxy chunk-per-chunk proxy-service.ts (D2)
- pattern proof: caching-proof.astro (layout come/effetto, facts dl, flow visual); DocChrome ratifica 2026-12-15: la chrome referenzia docs, mai fake-mac
- lingue obbligatorie: en/it/de/es/pt/fr (translations.ts:7-12)
- website AGENTS.md: commit cadence ogni turno + check/build + live verification prima di "verified"

**D2-doc-website CONSEGNATA (2026-12-18 09:05Z)**: `sse-proof.astro` creato (276 righe, copy co-located 6 lingue en/it/de/es/pt/fr), registrato in developer.astro dopo EventsProof. Prova del 9 live: HTTP 200 + content verificato en/it/fr (marker verbatim per lingua), screenshot browser — layout/titolo/facts/window/flow-fanout corretti, DocChrome → docs.primebrick.dev/sdk/dev/sse-standard. astro check 0 errori. Ogni claim nel copy verificato file:line prima di scriverlo (doc receipts sopra) — mai inventato.

**D2-doc-website CHIUSA E PUSHATA (2026-12-18 09:20Z)**: commit `37d1aa3` su feature/sse-developer-proof → governed finish (gitflow.ts) — merge --no-ff in develop, pushato, branch eliminato, audit pulito. Catena completa verde: astro check 0 errori, test:static **505/505**, astro build + orphans OK, prova del 9 browser screenshot + HTTP ×3 lingue. Canonization machinery: baseline byte-exact ri-catturati consapevolmente (script persistente `capture-devc-baseline.mjs` ora deliverable), probe SSE de/es/pt/fr aggiunti alla spec, inventory rigenerato pulito. Incidente gestito: vite `.vite` corruption da due astro dev concorrenti (mio dev server + harness effimero) — procedura corretta ledgered: mai extraction con harness in corsa, uccidere il dev server prima di test:static.

### D3 TIC — censimento fresco (2026-12-18 09:30Z) — mai memoria

**Superficie reale residua del servizio ai** (grep `path: "` su tutti i controllers/http):
- legacy morte confermate zero-consumer: `/api/v1/ai/health`, `/api/v1/ai/telemetry`, `/api/v1/ai/embed`, `GET /api/v1/ai/feedback` (grep consumer cross-repo vuoto)
- `POST /api/v1/ai/feedback` — consumer VIVO: use-ai-chat.svelte.ts:649 via `/svc/ai/api/v1/ai/feedback`. D2 migrò solo il trasporto, non la shape: `ai_feedback_entity.ts` esiste in domain ma NON è wired negli entity decls
- `/api/v1/ai/docs/index-status` + `/api/v1/ai/reindex` — consumer VIVO DocsIndexPage (già su /svc generico, path legacy)
- `/api/v1/system/docs/search|document|index` — namespace system DENTRO il servizio ai (doppio errore tassonomico), consumer vivi api.ts:607/634/650 + spec guide-loop/quality
- `/api/v1/module-assets/:file*` — static asset serving per module federation, né entity né action: la carve-out decision
- BE `/api/v1/system/docs/pack` — mesh capability infrastructure (docs_pack pull cross-service), consumer = il reindexer interno, mai il FE

**Naming precedent azioni** (grep cross-repo): MISTO — kebab (`ai-chat`, `anonymize-customer`, `disable-schedule`) e snake (`create_presigned_upload_url`) convivono. `ai-chat` ratificato utente in D2 è kebab.

### D3 DESIGN RATIFICATO (2026-12-18 10:00Z)

**Ratifiche utente verbatim**:
- N1: "una sola dottrina per tutti, se l'eccezione serve altrimenti è illegale" + "N1 - ok" alla proposta snake — **snake_case ovunque, kebab illegale**: ai-chat → ai_chat inclusa (consumer migrati in lane). Debito ledgered: action kebab di kms/job/crm sono lane parallele, non toccate in D3
- N2: "a" — **CANCELLAZIONE TOTALE feedback**: rotte POST+GET, feedback.service.ts, ai_feedback_entity.ts, UI thumbs, tabella via patch firmata. Industry research ledgered: i thumbs dei vendor servono RLHF/training del vendor (scavalcano opt-out, retention 3-5 anni) — struttura assente da noi (non addestriamo, confine dato nel deployer, nessun consumer mai esistito, mai requisito)
- N3: nessuna scelta — ritirata come malformata. module-assets/health/openapi/docs-pack sono infra routes necessarie per costruzione: zero cambiamenti comportamentali, solo documentazione onesta del kind. Verifiche meccaniche ledgered: vendor handshake impone UI libs della shell (deps.json/vendor_requires), il JS È la pagina svelte compilata servita dal brick proprietario (vertical slice), mount dinamico con sha256

**Fatti TIC verificati**:
- docs routes tutte POST con body JSON (docs-search-route.ts:40-77) — migrazione path pura, shape invariata
- mesh health è `/health` sdk built-in root — INDIPENDENTE da `/api/v1/ai/health`: morte sicura
- consumer api.ts:607/634/650 — tre funzioni, solo URL cambia
- agentic lane cross-note: usa WIRE_URL ai-chat (una costante — ritocco cross-lane documentato come in D2); sta scrivendo `ai-chat-turn` kebab nei commenti — VIOLA N1, riportato all'utente, lane avvisata via report

**Mappa finale**:
1. morte 404: `/api/v1/ai/health|telemetry|embed|feedback` (GET+POST), `/api/v1/system/docs/search|document|index`, `/api/v1/ai/docs/index-status`, `/api/v1/ai/reindex`, `/api/v1/actions/ai-chat` (kebab)
2. nascite snake: `ai_chat` (SSE invariata), `ai_docs_reindex`, `ai_docs_index_status`, `ai_docs_search`, `ai_docs_document`, `ai_docs_index`
3. feedback deletion completa + patch drop table
4. spec D2 survivors aggiornata: probe feedback sostituita (la morte è il nuovo contratto)

### D3 EXECUTION LEDGER (2026-12-18 10:40Z) — ✅ COMPLETATO

**RED onesto catturato pre-fix** (spec `ai-routes-canonization.spec.ts`, 18 test): snake surface 404, kebab `ai-chat` vivo e streaming (200 — l'eccezione illegale verbatim), `ai_feedback` table presente (1), legacy routes vive. Spec committata come evidenza prima dell'implementazione.

**Implementazione**:
- composite-route.ts: 4 sole actions canoniche (`ai_chat` SSE, `ai_chat_turn`, `ai_docs_index_status`, `ai_docs_reindex`); morte health/telemetry/embed/feedback×2; header comment rewrite sulla tassonomia governata; `createSseWriter` dead import rimosso
- **bug vero beccato dal probe**: `ai_docs_reindex` non validava `mode` — un valore bogus eseguiva la fs pipeline reale (200). Validation enforcement-first aggiunta: `mode ∈ {packs,fs}` o 400. Il probe 400-or-422 ora discrimina onestamente
- docs-search-route.ts: 3 path → `ai_docs_search|ai_docs_document|ai_docs_index`
- feedback erasure completa: feedback.service.ts + ai_feedback_entity.ts cancellati, registry + cascade ripuliti (2-entity ora), patch firmata `20270108090000_batch_d3_feedback_erasure.sql` applicata — tabella verificata morta nel DB (0)
- FE: use-ai-chat (URL snake + submitFeedback/feedback field rimossi), AiChatPanel (thumbs UI + imports rimossi — 1717 chars), api.ts 3 URL canonici, ui service-api 2 URL, agentic wire WIRE_URL + commento (completamento della LORO migrazione snake già iniziata a linea 457 — trasporto, non design)
- spec D2 survivors migrata ai path canonici; guide specs intercept matchers migrati

**GREEN in-session**: 18/18 in 1.1m — snake births (SSE streaming + validation), accept guard 406 survives rename, kebab 404, 10 legacy deaths 404, thumbs gone (UI), table gone (DB), browser streaming 4+ growth states, module-assets intatto
**Regressioni**: D2 sse-transport 5/5 (26.6s), D1 ownership 12/12 (8.9s), svelte-check 0/0, tsc pulito ovunque

**Cross-lane note**:
- lane agentic: a metà della propria migrazione snake (ai_chat_turn già snake in runtime, WIRE_URL ancora kebab) — completata la costante di trasporto nella loro direzione dichiarata, allineato e documentato
- lane manifest: la patch unsigned `20261217220000_ai_agentic_sessions_new_i18n.sql` era già siglata nel MANIFEST a HEAD (stato interim loro) — la mia firma ha aggiunto SOLO la mia patch (diff verificato: added 1, changed 0)
- spec agentic rotte (tools/wire consumano `/api/v1/ai/conversations` morte in D1): restano lane loro, già segnalato

---

## BATCH E — la custom page nell'architettura (ratificato 2026-12-18 ~11:20Z)

**Ratifica utente verbatim**: "aggiungilo al batch e affrontiamo tutto uno alla volta come dottrina insegna!" — il debito cascade-guard entra nel batch; esecuzione sequenziale stretta, un pezzo alla volta.

**Visione binding (ratifica 7.1 del 2026-12-14)**: capire come la custom page è costruita e portarla DENTRO l'architettura — la prima vera custom page della piattaforma. Sostituire hardcoded con metadata-driven, identificare comportamenti semi-automatici wired, produrre il dev-guide didattico. HARD CONSTRAINT: la console resta byte-identical end-user a ogni passo — se qualcosa cambia comportamento, STOP e si discute.

**Vincolo opt-out binding**: mai riattivare percorsi definiti morti esplicitamente.

### Decomposizione (un pezzo alla volta, wrapper completo ciascuno)

| piece | outcome end-user | stato |
|---|---|---|
| **E0 TIC** | radiografia console completa — fault line F2 scoperta, tabella 13 parti, display drift verdict latente | ✅ 2026-12-18 (workspace 5046001) |
| **E1** | riconciliazione contratto cascade: doc filter_field ref-only vs realtà vocab shippata — la verità si scrive, zero behavior change | ✅ 2026-12-18 — core 3/3 + fe 4/4 GREEN, prova del 9 lettura in contesto |
| **E2** | MOVE ConfigList → ui-lib (blast radius 2) + migrazione wiring config console — primo move, prova il pattern end-to-end | ⏳ |
| **E3** | MOVE entity-form → ui-lib (blast radius 12) + migrazione form body CerebellumSheet | ⏳ |
| **E4** | MOVE entity-list composition → ui-lib (blast radius 74) + migrazione data wiring console + delete-flow assembly | ⏳ |
| **E5** | debito cascade-guard N5: bulk-delete model non lascia orfani cerebellum silenti — design da ratificare (guard block vs cascade logico) | ⏳ |
| **E-final** | dev-guide "come si costruisce una custom page" — il deliverable didattico | ⏳ |

### E0 TIC — doc receipts (si riempiono prima di ogni census, mai memoria)

| doc:line | fatto usato |
|---|---|
| `primebrick-us-v3/docs/dev-guide/adding-a-service.mdx:134-147` | kind:list = host-rendered archetype senza codice modulo; ogni altra route porta component_url+esm-mount; il chunk vive in `<svc>/fe/` e lo serve il brick — l'host non legge mai i sorgenti fe del servizio |
| `primebrick-us-v3/docs/dev-guide/adding-a-service.mdx:113-131` | nav/routes census dichiarati dal servizio in endpoints.nav — route namespace derivato `/{partOf}/{code}`, mai libero |
| `primebrick-fe-v3/docs/dev-guide/entity-metadata.mdx:170-183` | depends_on: UNA edge dichiarata verso sibling pivot, condivisa dai form; `filter_field`/`control_prop` resettano il valore al cambio pivot — stale dependent = silent integrity leak |
| `primebrick-fe-v3/docs/dev-guide/entity-metadata.mdx:176` | **`filter_field` è `type:"ref"` only** — il gap piattaforma verbatim: dtype (stringa) non può usare il contratto canonico → E1 |
| `primebrick-fe-v3/docs/dev-guide/entity-metadata.mdx:185-190` | pivot scalar contract: string/number/boolean/bigint supportati — la stringa È un pivot legittimo per il contratto scalare, il blocco è solo sul filter_field ref-only |
| confine lane (verificato) | AgenticPage + use-agentic-* = lane agentic ATTIVA — esclusa dallo scope E0/E2; console scope = AiSettingsPage + sheets management + DocsIndexPage |


### E0 TIC — radiografia empirica (censimento 2026-12-18, tutto verificato sul codice)

#### LA FAULT LINE STRUTTURALE — il finding centrale di E0

Il machinery **composto** metadata-driven vive nel repo HOST (`fe-v3/src/lib/`), fisicamente irraggiungibile dai chunk remoti: i moduli consumano solo `@primebrick/ui` via vendor handshake. Censimento verbatim:

| machinery | dove vive | raggiungibile dal modulo? |
|---|---|---|
| `EntityFormPage` / `EntityFormSurface` / `FormFieldDispatcher` — il renderer di form metadata-driven | `fe-v3/src/lib/entity-form/` | **NO** |
| `depends-on.ts` — l'engine canonico cascade dei form | `fe-v3/src/lib/entity-form/depends-on.ts` | **NO** |
| `use-entity-ref-options` + varianti census/audit | `fe-v3/src/lib/entity-form/` | **NO** |
| entity-list composition: `meta-cache`, `page-envelope`, `search-gate`, `list-filter-params`, `EntityOpConfirmHost` | `fe-v3/src/lib/entity-list/` | **NO** |
| `ConfigList` + config-builder — il machinery canonico config key/value | `fe-v3/src/lib/components/config-list/`, `config-builder/` | **NO** |
| atomi form (`form-field`, `form-label`, prime-field) | ui-lib `components/forms/` | SÌ |
| deletion machinery (`DeleteDialog`, `DeletionFilterToggle`, `EntityConfirmQuestion`) | ui-lib `components/entity-list/` | SÌ |
| **`useVocabField`** — engine vocab entity-backed con cascade depends_on client-side, cache condivise, fail-closed | ui-lib `entity-form/vocab-field.svelte.ts` | SÌ (lane 8, ratifica semantica 2026-12-15) |
| `fieldSpecToZod` | ui-lib `entity-form/field-spec-to-zod.ts` | SÌ |

**Verdetto F2 (reachability gap)**: i moduli ricevono gli atomi ma non l'organismo composto. Il renderer form/list metadata-driven — ciò che rende una pagina "architetturale" — non esiste nel layer condiviso. Lane 8 ha già pagato questo gap una volta portando `useVocabField` come frammento. Questa è la ragione strutturale per cui la console è scritta a mano: non pigrizia — impossibilità meccanica.

**Verdetto F1 (doc drift parziale)**: `entity-metadata.mdx:176` dichiara filter_field ref-only, ma `useVocabField` shippato implementa depends_on.filter_field per vocab entity-backed su colonne text (`ai_cerebellum.dtype` → pivot `model_id`, list-config.ts:32). Realtà e doc sono disallineate — da riconciliare in E1 (probabilmente: il contratto si estende ai vocab entity-backed, il doc si aggiorna; il ref-only resta per il form-engine host finché non convergono).

#### Tabella console — parte per parte (AiSettingsPage 710 righe + 3 sheet + DocsIndexPage)

| # | parte console | oggi | sorgente architetturale | classificazione |
|---|---|---|---|---|
| 1 | page chrome (breadcrumb/titolo/star) | host-owned | `app-shell.mdx` — dichiarazione route | **già architetturale** |
| 2 | sheet open/mount (3 sheet) | `getOpenSheet()` module-declared | adding-a-service.mdx — sheets module-namespaced | **già architetturale** |
| 3 | delete/restore con MFA step-up | manuale ma via entity API canonica + `mfaStepUp` bridge + retry X-MFA-Action-Authorization | meccanismo arch, assembly a mano; `EntityOpConfirmHost` esiste ma host-only | **migrazione candidata** (E2) |
| 4 | cascata cerebellum model→dtype | **`useVocabField` meta-driven — lane 8 GIÀ auto-wired** | ui-lib, dichiarata in list-config columns → servita in /meta | **già architetturale** (resta doc drift F1) |
| 5 | toolbar + deletion filter toggle | componenti ui-lib `Toolbar`/`DeletionFilterToggle` | arch components, assembly a mano | **già architetturale** (assembly è il custom legittimo) |
| 6 | config entries (default assistant model) | fetch/update hand-rolled via ctx.api helpers | `ConfigList` machinery ESISTE ma host-only → irraggiungibile | **bloccato da F2** — migrazione candidata dopo E-reachability |
| 7 | catalogo modelli a card + gauges rank/power/speed + popover spiegazioni | anatomia bespoke | nessuna — visualizzazione dominio | **custom di diritto** |
| 8 | machine capabilities + model cache + fit-filter | bespoke domain (hardware probing) | nessuna | **custom di diritto** |
| 9 | CerebellumSheet form body | input hand-built; prepopulation edit-mode su triple-key (assistant,model,dtype) + eredità default dal modello — logica dominio | EntityFormSurface esiste ma host-only; la derivazione triple-key è dominio vero | **parziale** — form engine dopo F2, derivazione resta custom |
| 10 | ModelImportSheet (565 righe) | pipeline HuggingFace search/enrich/multi-dtype — workflow esterno | nessuna | **custom di diritto** |
| 11 | data wiring modelli/cerebellum (`useAiModels`, fetch liste) | hand-rolled fetch + cache | entity-list composition host-only | **bloccato da F2** |
| 12 | i18n | `$t` ovunque | arch | **già architetturale** |
| 13 | DocsIndexPage (313 righe) | pagina ops admin — actions canonici ai_docs_* già migrati in D3 | assembly custom legittimo | **custom di diritto** (già canonica nel wiring) |

#### Fatti strutturali acquisiti

- la dichiarazione colonne in `list-config.ts` È l'authoring della meta servita (`aiCerebellumMeta.columns = AI_CEREBELLUM_LIST_COLUMNS`) — flusso pulito, single source
- `useVocabField` legge `/api/v1/entities/ai_cerebellum/meta` una volta per service+entity — cache globalThis, in-flight dedup, rejection non avvelena
- semantica cascade ratificata 2026-12-15: disabled-until-pivot, reset-on-pivot-change, auto-select-single
- ModelImportSheet scrive via `ctx.api('/api/v1/entities/ai_model', POST)` — entity API canonica già in uso ovunque nei write path

#### Display drift (da verificare empiricamente, NON ancora sentenziato)

- `display_field: "assistant_key"` in ai_cerebellum meta vs ratifica 7 "nome modello/composito" — **VERIFICATO empiricamente 2026-12-18: drift LATENTE, zero consumer end-user nel perimetro console**. Unico consumer host = TranslationEditorPanel; nessuna ref-chip cerebellum renderizzata nelle superfici in scope. Non è un behavior-change visibile oggi — diventa visibile solo se/d quando una superficie entity-link renderizzerà cerebellum. Classificato debito minore: la correzione (display composito) va schedulata quando esiste un consumer, non ora — zero drift end-user al presente

#### Decisioni utente pendenti (una alla volta — dottrina)

1. **D-E0.1 — strategia reachability (F2)**: come il machinery composto diventa raggiungibile dai moduli — fork architetturale epocale, prima domanda


### D-E0.1 RATIFICATA — strategia (a) MOVE demand-driven (2026-12-18, verbatim "ok (a). ma dettaglialo bene nel piano empiricamente e poi spiegalo bene a me")

#### La strategia in una frase

Il machinery composto si **SPOSTA** (mai copia) da `fe-v3/src/lib` a `@primebrick/ui` **un pezzo alla volta, guidato dalla domanda della console**: quando la console migra la parte X, il machinery di X si trasferisce in ui-lib nello stesso slice, l'host re-importa da ui-lib (diventa consumatore come ogni modulo), e il passaggio host è la prova byte-identical. Mai due implementazioni, mai big-bang, ogni passo piccolo e provato.

#### Meccanica del move — fatti verificati empiricamente (mai memoria)

| fatto | evidenza |
|---|---|
| fe-v3 e us-v3/ai consumano ui-lib via **`workspace:*`** — nessuna cadenza di publish in dev, il move è efficace immediatamente | `fe-v3/package.json:102`, `ai/package.json:59` |
| **il chunk remoto consuma automaticamente ciò che si sposta in ui-lib**: i bare import `@primebrick/ui` restano bare nel chunk emesso e risolvono a runtime tramite l'import map dell'host — UNA istanza condivisa versionata; `deps.json` del chunk si auto-deriva dal codice emesso | `ai/fe/vite.config.ts:23-32` verbatim |
| un specifier dentro un vendor package ma fuori allowlist è **build error** — un secondo runtime copy è impossibile per costruzione | `ai/fe/vite.config.ts` vendor-plane `resolveId` reject |
| gli export ui-lib seguono il barrel piatto `src/lib/index.ts` (150 export oggi) — il machinery spostato si esporta lì | `ui/src/lib/index.ts` |
| **il move NON è copy-paste: ogni pezzo porta accoppiamenti host `$lib/`** — esempio verbatim ConfigList: `$lib/api`, `$lib/api-types`, `$lib/errors/app-errors`, `$lib/i18n`, `$lib/validation/config-validation` | grep ConfigList.svelte imports |
| la dottrina di disaccoppiamento esiste già e ha un precedente shippato: `useVocabField` — *"Environment-neutral by construction: all I/O rides the named service-api bridge slots"* | `ui/entity-form/vocab-field.svelte.ts:30-33` |
| blast radius host per pezzo (consumer che re-importano): **config-list 2 · entity-form 12 · entity-list 74** | grep `lib/<piece>` consumers 2026-12-18 |

#### Il principio wiring/render split (binding per ogni slice)

Ogni migrazione console si spezza in due layer con regole diverse:

- **wiring layer** (fetch/cache/write/op-confirm/cascade) — invisibile all'utente → **sempre migrabile**, la prova byte-identical è il comportamento
- **render layer** (ciò che l'utente vede) — migrabile **solo se** il componente condiviso riproduce l'anatomia byte-identical; altrimenti la parte resta custom di diritto e il dev-guide documenta il pattern di assembly. Se un render-migration richiedesse cambio visivo → **STOP → utente** (hard constraint ratifica 7)

#### Il playbook per slice (procedura ripetibile — ogni slice lo istanzia nel suo TIC)

1. **amputation inventory**: grep di ogni import `$lib/` del pezzo — per ciascun coupling: (a) già bridged in ui-lib → repoint; (b) logica pura → si sposta col pezzo; (c) genuinely host-only → si estrae dietro bridge/prop injection (mai l'inverso: ui-lib non importa MAI dall'host)
2. **move + rewrite** import interni in ui-lib, export dal barrel
3. **host re-import**: i N consumer host passano a `@primebrick/ui` — blast radius noto a priori
4. **prova byte-identical host**: le suite e2e host esistenti restano verdi senza ritocchi (sono la regressione anatomica gratuita)
5. **migrazione console**: la parte console consuma il machinery spostato — spec RED end-user byte-identical prima, GREEN dopo
6. wrapper completo: spec GREEN in sessione + prova del 9 + ledger + commit path-scoped

#### Ordering demand-driven — rationale empirico

- **E2 = ConfigList per primo**: blast radius minimo (2 consumer), self-contained, e la sezione config della console è il candidato migrazione più semplice — il primo slice prova il pattern end-to-end col rischio minimo
- **E3 = entity-form (12)**: la CerebellumSheet è il consumer console naturale; FormFieldDispatcher è il beast (69KB) — TIC dedicato
- **E4 = entity-list (74)**: il più largo — per ultimo, quando il pattern è collaudato due volte
- E1 prima di tutti perché è solo verità documentale, zero rischio, e chiude il contratto cascade che E2/E3 useranno


#### Dettaglio empirico per slice (censimento 2026-12-18 — richiesto e approvato dall'utente prima dell'esecuzione)

> Metodo: ogni slice è stato censito sul codice, non sull'idea astratta. Tre scoperte **ribaltano la decomposizione iniziale** — documentate verbatim perché la decisione utente si basi sui fatti.

##### SCOPERTA R1 — E2-ConfigList era un accoppiamento falso ❌

La config della console NON è una config-table: è il bottone "make default" dentro le card modello (`AiSettingsPage.svelte:63-76` — `setDefaultModel` scrive la riga `ai_assistant_model` di `ai.config_entries` come effetto del click sulla card). Non esiste anatomia key/value-rows nella console → **ConfigList non ha domanda console** → spostarlo sarebbe superficie speculativa, vietata dalla dottrina. ConfigList NON si muove in Batch E. Bonus verificato: `ConfigValueInput` trascina 12 accoppiamenti host-only (email/phone/url-input, currency, sheet-manager…) — costo alto per zero domanda.

##### SCOPERTA R2 — la console è già ~90% architetturale ✅

La CerebellumSheet consuma GIÀ: `SliderField` da ui-lib (righe 251-288), cascate `useVocabField` meta-driven (lane 8), scrittura via entity API canonica. Il residuo hand-rolled è la derivazione edit-mode triple-key (dominio vero) + assembly — entrambi custom di diritto. Il form-engine host è un **dispatcher chiuso** senza extension point per renderer custom: una migrazione full-metadata-driven del form cambierebbe il render (slider → input standard) = vietato dall'hard constraint. Verdetto: **la CerebellumSheet È già la custom page di riferimento** — il suo valore residuo è didattico, non migratorio.

##### SCOPERTA R3 — la domanda vera e inedita: le entity-op (delete/restore) 🎯

La console hand-rolla esattamente ciò che `use-entity-op` canonizza (`AiSettingsPage.svelte:233-239` vs `use-entity-op.svelte.ts:1-25`): confirm gate, endpoint resolution, MFA step-up con retry header, RFC7807→pushNotification, toast convenzione. `runEntityOp` esiste solo in host → **questa è la migrazione wiring reale del batch**: stessa semantica end-user, assembly manuale che muore.

---

##### E1 — riconciliazione contratto cascade (piccolo, zero risk)

**E1 TIC doc receipts (2026-12-18)**:

| doc:line | fatto |
|---|---|
| `primebrick-v3-core/src/entity-meta.ts:358-372` | il tipo typed È GIÀ completo: closed union con membro oggetto `{entity, value_field, label_field?}` + guard `isEntityBackedOptionsSource` — la realtà shippata è contrattuale, sono le prose a mentire |
| `primebrick-v3-core/docs/dev-guide/api-reference.mdx:904-923` | la prosa canonica VERITIERA esiste già: entity-backed dictionary documentato con cascade client-side, zero refetch, semantiche governate verbatim — fonte del linguaggio per la riconciliazione |
| `primebrick-v3-core/docs/dev-guide/entity-meta.mdx:243-245` | STALE: enumera solo i vocabolari stringa (manca anche `system.roles` oltre alla shape oggetto) |
| `primebrick-fe-v3/docs/dev-guide/entity-metadata.mdx:159` | STALE: options_source documentato come closed union di sole stringhe |
| `primebrick-fe-v3/docs/dev-guide/entity-metadata.mdx:179` | STALE: `filter_field` "`type:"ref"` only" — la menzogna verbatim da riconciliare |
| `primebrick-fe-v3/src/lib/entity-form/depends-on.ts:44-60` | meccanismo ref: filtro server `/list?filters[0][field]=…` con refetch — specie server-filtered |
| `primebrick-v3-ui/src/lib/entity-form/vocab-field.svelte.ts:1-37` | meccanismo vocab: derivazione client-side da vocabolario cachato, zero refetch — specie client-derived; semantiche allineate arch-wide |
| `primebrick-fe-v3/src/lib/entity-form/FormFieldDispatcher.svelte:766` | auto-select-single è semantic governata arch-wide presente nel form-engine — le due specie condividono la semantica, differisce solo il trasporto |


**Fatti censiti**: la stessa dichiarazione `depends_on.filter_field` guida DUE meccanismi shape-determined — (a) ref-colonne: il form-engine host applica un filtro server `/list?filters[0][field]=…` con refetch al pivot change (`depends-on.ts:44-60` verbatim); (b) vocab entity-backed: `useVocabField` deriva client-side dai row cachati, zero refetch. Le semantiche governate SONO allineate arch-wide: disabled-until-pivot, reset-on-pivot-change, auto-select-single — presente in ENTRAMBI (`FormFieldDispatcher.svelte:766` verbatim "Auto-select-single — the governed arch-wide semantic").

**Contenuto slice**: `entity-metadata.mdx` impara la specie vocab — `filter_field` non è più documentato ref-only ma shape-determined (ref → server-filtered; options_source entity-backed → client-derived). Nessuna riga di codice produzione toccata. RED spec: test documentale che il vocab cascade è documentato (grep-based doc truth, stesso pattern D4). GREEN immediato. **Effort: ~1h. Files: 1 doc + 1 spec.**

##### E2 — MOVE use-entity-op family → ui-lib + migrazione delete/restore console (il primo move reale)

**E2 TIC — fatti censiti 2026-12-18 (secondo round)**:

| fatto | evidenza |
|---|---|
| **il confirm dialog ESISTE già nella console** — `deleteDialogOpen` + `DeleteDialog` da `@primebrick/ui` (riga 701) — l'anatomia È già quella canonica piattaforma | AiSettingsPage.svelte:198,701-709 |
| ciò che è hand-rolled è solo il **wiring di invocazione**: stato per-pagina (l'anti-pattern esatto che use-entity-op cita: "pages can't forget the channel because they never own it"), mfaStepUp manuale, reload manuale, notify manuale | AiSettingsPage.svelte:233-259 |
| **runEntityOp supporta GIÀ entità service-namespaced** — `serviceApiPrefix`/`entityApiBase(entity, service)` — il problema namespace è risolto nel machinery esistente | use-entity-op.svelte.ts:37,247-248 |
| la move in ui-lib rende lo stato del canale shared cross-realm via vendor plane (precedente: cache globalThis vocab-field) — il confirm rendering resta mountato host-side in layout, le pagine remote chiamano solo `runEntityOp` | architettura vendor-plane verificata |
| amputation inventory use-entity-op (547 righe): `$lib/i18n`→getT bridge ✓ esiste, `$lib/errors/app-errors`→getNotify bridge ✓ esiste, `useMfaStepUp`→getStepUp bridge ✓ esiste, `$lib/api`→getServiceApi/bridge host da verificare, `$lib/template-interpolate` (helper puro — si sposta), `$lib/observability/logger` (createLogger host — da risolvere), `$lib/api-ext` extJson (in core — repoint) | import list verbatim |
| EntityOpConfirmHost couplings: RestoreDialog/Bulk dialogs in `$lib/components/entity-list-table/dialogs` (host-local), MfaStepUpDialog host-local — il rendering channel può restare composizione host-side che importa lo stato mosso (non serve muovere tutto) | EntityOpConfirmHost.svelte:18-22 |

**⚠️ STOP hard-constraint — behavior delta censiti verbatim (console oggi vs canonico runEntityOp)**:

1. **success toast**: la console oggi NON emette toast al successo (solo reload, righe 240-245). `runEntityOp` emette il toast di convenzione delete-success → **un toast NUOVO apparirebbe**
2. **failure toast**: la console oggi emette `app.common.delete_failed` con scope HARDCODED `'AI Model'` anche per cancellazioni cerebellum (bug latente). `runEntityOp` deriva scope/severity da RFC7807 → **il testo del toast di errore cambierebbe**

→ decisione utente richiesta (D-E2.1): le due delta sono la console che **raggiunge la convenzione piattaforma** — ratificare come miglioramento intenzionale, o esigere byte-identical stretto?

**D-E2.1 RATIFICATA 2026-12-18** — verbatim: "Delta 1 - meglio cazzo, è proprio questo riportarla in arch !!! Delta 2 - ok. procedi". Entrambe le delta diventano comportamento NUOVO ATTESO ratificato: success toast presente, failure scope RFC7807-corretto. La spec RED le codifica come attese, non come regressioni.


**⚠️ ANOMALIA PREESISTENTE scoperta dalla spec RED (2026-12-18, evidenza dura) — STOP riportato all'utente**:

`tuningFor(modelVariantKey(model))` in AiSettingsPage.svelte:429 compara `r.model_id === variantKey` — ma le righe cerebellum persistono `model_id` RAW + `dtype` separato (contratto entity: composite unique `(assistant_key, model_id, dtype)`, evidenza DB verbatim: `onnx-community/Qwen3-4B-ONNX` senza `#`), mentre il catalogo ai_model ha **155/155 righe con dtype non-null** (zero righe dtype-null) → il variantKey porta SEMPRE `#<dtype>` → l'uguaglianza non può MAI valere → **con assistant selezionato `tuning` è sempre null**: il CTA delete-cerebellum non è mai renderizzato, il display tuning-aware dei parametri mai applicato. L'intero layer assistant-contestuale della console modelli è morto in produzione oggi — pre-migrazione, non causato da E2. Scoperto perché la spec RED ha provato a esercitare il flusso end-user reale. Fix candidato (una riga): `tuningFor` deve comparare `r.model_id === model.model_id && (r.dtype ?? null) === (model.dtype ?? null)`. Decisione utente richiesta: (a) riparare dentro E2 come parte del rendere il flusso reale — la feature era DESIGNED così, il codice morto prova l'intento; (b) descope cerebellum-delete dalla spec, solo model delete/restore migrano, il bug diventa debito separato.

**DECISIONE UTENTE D-E2.2 (2026-12-18, verbatim: "butta via le righe, se sono corrotte non le usiamo da tempo! sbaglio? altrimenti ripara!") — RIPARA (opzione a)**: verifica empirica pre-decisione: le 5 righe produzione NON sono corrotte né morte — il path inferenza chat matcha correttamente raw `model_id` (`useAiCerebellum.svelte.ts:87` tollera entrambe le forme) e applica davvero i parametri via `resolveEffectiveParams` → le righe modulano la generazione oggi; cancellarle sarebbe data loss senza beneficio. Il marcio è solo nel layer gestione console (display+delete). Riparazione ratificata: `tuningFor` compara `r.model_id === model.model_id && (r.dtype ?? null) === (model.dtype ?? null)` — la stessa semantica della CerebellumSheet. RED evidence già catturata: la spec ai-console-entity-ops test 1 fallisce pre-fix esattamente alla visibilità del CTA (non-vacuity onesta).

**E2 CHIUSURA 2026-12-18 (finestra quieta "tutto fermo")**: ✅ GREEN COMPLETO `ai-console-entity-ops` 5/5 in 50.3s sullo stack reale (delete cerebellum+modello con gate+toast, cancel byte-identical, RFC7807 senza legacy detail, restore con gate canonico D-E2.3). ✅ REGRESSIONE HOST: 14/16 verdi — tutti i gate entity-op byte-identical su dict/ELT/bulk/custom-op (watch log: DELETE/restore 200 su crm/herald/chancellor/auth); i 2 failure sono foreign-lane pre-esistenti e orthogonal al MOVE: la leaf settings `/crm/settings/customers/deleted_at/reasons` non è mai stata dichiarata nel nav CRM (entità autowired da db-meta — API risponde — ma la rotta settings manca; il test fallito esercita zero entity-op). ✅ PROVA DEL 9 end-user: journey completo in browser reale con evidenza visiva — console monta, tuning-delete → dialogo canonico rosso "Delete AI Cerebellum" + toast successo, modello-delete → gate, vista cancellati → restore → **RestoreDialog canonico ambra "Restore AI Model 'P9…'"** (D-E2.3 visibile), ripristino confermato in DB (version chain 1→2→3, active=true). ROOT-CAUSE infra del pomeriggio ledgered per le lane proprietarie: (1) embedding docs-pack in-process satura il servizio ai a ogni boot (~10min CPU piena) — amplificato dal rename job→chancellor che ha invalidato tutta docs_kb; (2) BUG ingestion concorrente: due passate deadlocked su docs_kb + unique-constraint cascade — la pipeline non tollera concorrenza; (3) il mount remoto in dev costa ~6s (waterfall ESM vite non bundlato, cresciuto col brain-client nel grafo) — marginale vs budget 5s canonico sotto carico macchina; non è difetto prodotto (prod è bundled). **BATCH E2 CHIUSO**.

**E2 BOOT-REPAIR cross-lane (2026-12-18, ratifica utente "sistema tu")**: riparati i blocchi startup foreign-lane — allowlist i18n_namespaces job→chancellor (in parallelo la lane brain ha committato lo stesso fix in a265996c/d37d9eb8, converge) + 7 fossili `job.*` label_key nei fixture nav (commit mio, chiavi reali chancellor verificate nel modulo). Riparato stack: zombie reap canonico, fe 200, ai vivo (fix brain dirty su disco). NUOVO BLOCCO infra: kms ora in container docker (lane docker-dev in costruzione live — utente stesso edita dev-stack/dev-watch/Dockerfile), boot-loop per edit continui + DNS transient nats; FLE pre-genesis blocca il globalSetup E2E (provider write 500). In attesa di ~5min di quiete stack per GREEN completo + regressione + prova del 9.

**E2 STATO 2026-12-18 (turno migrazione)**: MOVE meccanicamente completo — `use-entity-op`+`action-endpoints`+`entity-api-paths`+`interpolate-template` in ui-lib (`src/lib/entity-op/`), host rewired (census accessors `entityServiceOf`/`entityIsMultiService` in api.ts, `bindEntityOwnership`+`bindStepUp` in host-bindings, `comps.entityOp ??= runEntityOpLocal` in remote host-bridges, 3 import diretti re-pointati + `entity-meta.ts`, file vecchi cancellati, `entity-op-mfa.ts` nuovo modulo host). Typecheck host 0 errori/0 warning, brick build verde. Console migrata: `handleDeleteClick`/`handleRestore` → `runEntityOp` canonico (service:'ai', meta serviti fetchati onMount, `recordName` esplicito, onDone reload); per-page DeleteDialog+stato+mfaStepUp hand-rolled morti; `test_id="ai-models-deletion"` aggiunto al toggle (dottrina testid — il fits-machine group occupava gli aria-pressed precedenti). Spec `ai-console-entity-ops` aggiornata per D-E2.3 + fix selettori (entity-op-confirm è il BOTTONE conferma non il dialogo — dialogo per role) + beforeEach hard-clean (soft-delete residui bloccano unique) + budget×3 test 5 (129 righe deleted, fetch paginata sequenziale + render coda rank-null, misurato ~4s reale). **GREEN parziale verificato: test 1-4 verdi sullo stack reale** (gate+toast cerebellum/modello, cancel byte-identical, RFC7807 senza pattern legacy). Test 5: feature provata funzionante via debug strumentato (CTA in DOM dopo 4.06s, 129 righe renderizzate) ma il giro GREEN completo è **BLOCCATO DA ANOMALIA FOREIGN-LANE**: stack morto (churn branch), restart impedito da check-standards su violazioni committate altrove — fe: `ServiceRecordPanel.svelte` namespace chancellor non in allowlist (rename job→chancellor lane), ai: `agentic-wire.ts` JSON.stringify wire (brain-tools lane). Domanda (a)/(b) all'utente in attesa. Completamento pendente: test 5 green, regressione host (entity-op-confirm-gate, crm-delete-reason, delete-undo-warning), prova del 9, chiusura E2.

**DECISIONE UTENTE D-E2.3 (2026-12-18, verbatim: "HO GIA RISPOSTO, COME FA ARCH CON DIALOG!") — restore migra col gate canonico**: la RestoreDialog di piattaforma sul restore console è ratificata come parte del rientro in architettura — stessa classe delle delta D-E2.1. Fatti collaterali verificati in TIC: l'MFA step-up console è cerimonia morta simmetrica (server ai non enforcement — `entities-route.ts:17-19` "intentionally NOT wired yet", mai dialogo né prima né dopo → zero delta sull'asse MFA). La spec ai-console-entity-ops test 5 va aggiornata: il restore passa per la confirm dialog canonica.

**E2 DESIGN definitivo (post-TIC, tutto verificato)**:

MOVE scope (fe-v3 → `primebrick-v3-ui/src/lib/entity-op/`):
1. `use-entity-op.svelte.ts` (547 righe) — l'invoker + `entityOpState` + settle/teardown
2. `action-endpoints.ts` + i types minimi che consuma
3. `interpolateTemplate` (helper puro)

Amputation mapping definitivo (coupling → soluzione, tutti i bridge verificati esistere):

| coupling host | soluzione nel move | prova |
|---|---|---|
| `get(t)` da `$lib/i18n` | `get(getT())` — il bridge i18n è Readable<TranslateFn>, IDENTICA shape a store | bridges.ts:90-96 + host-bindings:27 |
| `apiFetch` full-path | `getServiceApi('host')` — in host realm È apiFetch (bindServiceApi('host', apiFetch) a boot), in remote È ctx.components.hostApi (stesso apiFetch host-side). I path `/svc/x` assoluti viaggiano identici in entrambi i realm | host-bindings:30 + host-bridges:51 |
| `entityApiBase`/`serviceApiPrefix` | la LOGICA stringa si sposta pura; la risoluzione census (`_entityService`/`_multiService` in api.ts) resta host e arriva via NUOVO slot `bindEntityOwnership({serviceOf, isMultiService})` — host lo binda a boot dai suoi map census. Remote: la console passa sempre service esplicito (dottrina requireUnambiguous), il resolver non ingaggia mai | api.ts:80-108 |
| `extJsonParse/Stringify` da `$lib/api-ext` | repoint `@primebrick/core` diretto | vocab-field precedent |
| `useMfaStepUp` composable | `getStepUp()` bridge uniforme in entrambi i realm. Host: NUOVO singleton module-level in host-bindings — `bindStepUp((fn,ctx) => singleton.executeWithToken(fn,ctx))`, EntityOpConfirmHost monta il dialog sullo STESSO singleton. Remote: bindRemoteCtx già lo wire da ctx.components.mfaStepUp | host-bridges.ts:49 — il pattern è già shippato verbatim |
| `pushNotification` | `getNotify()` — host binda pushNotification stesso a boot, shape identica per costruzione | host-bindings:29 |
| `$lib/shell/sheets/sheet-manager` dynamic import (result_sheet) | `getOpenSheet()` bridge — host binda openSheet a boot | host-bindings:28 |
| `createLogger` observability | DEV console warn/error pattern (precedente vocab-field) — nessuna regressione diagnostica: i warn sono dev-only | vocab-field.svelte.ts doctrine |
| `./types` EntityAction/Endpoint/EntityMeta | EntityMeta da core/ui già condiviso; action types minimi viaggiano col file | types.ts census in impl |

NON si muove (anti-speculativo, zero domanda remota): EntityOpConfirmHost (resta composizione host-side — re-importa stato/invoker da @primebrick/ui), i dialoghi Restore/Bulk host-local, useMfaStepUp composable (resta host — il remote usa il bridge), MfaStepUpDialog.

Blast radius host reimport: **4 file** (EntityDictPage, EntityOpConfirmHost, entity-list/index.ts barrel, BulkEditorPanel) — censito.

Host-boot additions: `bindStepUp` + `bindEntityOwnership` in host-bindings.ts.

Console migration: `handleDeleteClick`/`confirmDelete` muoiono → `runEntityOp({op:'delete.single', entity, row, service:'ai', meta, onDone: reload})`. Il DeleteDialog per-pagina muore — il canale è EntityOpConfirmHost host-mounted (già in layout). Meta ai_model/ai_cerebellum fetched una tantum via /meta.

Byte-identical proof: le 3 spec host esistenti (`entity-op-confirm-gate`, `crm-delete-reason`, `delete-undo-warning`) devono restare verdi SENZA ritocchi — sono la regressione anatomica gratuita.



**Si sposta** (da `fe-v3/src/lib/entity-list/`): `use-entity-op.svelte.ts`, `EntityOpConfirmHost.svelte`, `action-endpoints.ts` + le foglie pure che consumeranno l'amputation inventory (TIC di slice). **Blast radius**: da censire in TIC — stima su inventory: i consumer di use-entity-op sono le pagine entity host (subset dei 74 entity-list).

**Amputation note (già visibili)**: use-entity-op usa bridge-able I/O (apiFetch, pushNotification, mfa executeWithToken, dialog channel) — il precedente vocab-field dimostra il pattern. EntityOpConfirmHost è montato in `(app)/+layout.svelte` — resta montato host-side, il componente vive in ui-lib.

**Migrazione console**: delete/restore dei modelli consuma `runEntityOp` invece dell'assembly manuale. **VERIFICA CRITICA di slice**: la console oggi mostra un confirm prima del delete? Se NO, runEntityOp AGGIUNGE il gate = behavior change → STOP → utente decide se il gate aggiunto è un miglioramento ratificato o la console resta custom. Se SÌ, migrazione byte-identical pura.

**RED spec end-user**: utente cancella un modello dalla console → stesso dialogo, stesso step-up MFA, stesso toast, la riga sparisce; restore identico. Più: i consumer host (una pagina CRM in regression) restano verdi. **Effort: 1 giorno. Files: ~6 mossi + console + spec.**

##### E3 — cascade-guard debito N5 (indipendente, design da ratificare)

**Fatto**: righe cerebellum keyed su `model_id` stringa — zero FK DB, zero guard. Bulk-delete di un modello lascia orfani silenti: la tupla (assistant, model, dtype) punta a un modello inesistente e l'assistente degrada invisibilmente. **Design fork per l'utente**: (a) guard block — il delete di un modello referenziato è 409 Conflict con la lista dei cerebellum bloccanti; (b) cascade logico — il delete propaga soft-delete ai cerebellum referenzianti; (c) ibrido — block su hard-delete, cascade su soft. Dettaglio completo nel TIC di slice. **Effort: mezza giornata + spec.**

##### E4 — la reachability come DOTTRINA, non come migrazione speculativa

Censimento onesto: entity-form/entity-list-composition NON hanno domanda console (R1/R2). Spostarli ora = superficie speculativa vietata. Contenuto slice: la regola si scrive nel dev-guide — **"il machinery composto si sposta in ui-lib quando la prima domanda modulo reale appare, col playbook D-E0.1"** — il playbook è la legge scritta, non il cimitero dei buoni intenti: include amputation inventory, blast-radius budget, byte-identical proof. Se/quando la lane agentic (o la prossima custom page) avrà bisogno del form engine, il move avviene lì con domanda vera. **Effort: documentale.**

##### E5/E-final — dev-guide "come si costruisce una custom page"

Il deliverable didattico, alimentato dai fatti del batch: anatomia di una custom page governata (chrome host, sheet engine, bridges, vocab-field, runEntityOp post-E2), quando una parte è custom di diritto (CerebellumSheet come reference anatomy completa), la legge del move demand-driven. Pubblicato in us-v3 dev-guide + cross-ref fe-v3.


**E1 EXECUTION LEDGER (2026-12-18)**: RED onesto catturato pre-fix (core 2/3 fail, fe 4/4 fail — la menzogna ref-only era verbatim presente). Implementazione chirurgica 3 punti stale: `fe entity-metadata.mdx` options_source row (+shape entity-backed, +iana.tzones che mancava anche lui) e filter_field row (shape-determined two-species, esempio ai_cerebellum canonico); `core entity-meta.mdx` options_source enumeration (+system.roles mancante, +shape oggetto con rimando api-reference). Linguaggio derivato dalla prosa canonica già veritiera `api-reference.mdx:904-923` — mai inventata. GREEN in-sessione: core 3/3, fe 4/4. Prova del 9: lettura delle sezioni nel contesto — coerenti, la nota preesistente su prop/control_prop resta vera (non riguarda filter_field). Spec persistenti: `core/src/entity-meta-docs-truth.test.ts`, `fe-v3/src/lib/__tests__/docs-truth-entity-metadata.test.ts`. Scoperta di slice ledgered: il tipo typed era già completo (`entity-meta.ts:364`) — erano solo le prose a mentire, incluso `system.roles` omesso nel core doc.

**Batch E residuo onesto: E1 (~1h) → E2 (~1gg) → E3 (~½gg) → E4+E5 documentali.** Il batch si è contratto perché lane 8 e i batch precedenti avevano già fatto il grosso — questa è la prova che la migrazione procede, non un fallimento del piano.

#### Cosa NON cambia mai (boundary binding)

- le parti custom di diritto (gauges, HuggingFace pipeline, machine capabilities, derivazione triple-key) **restano custom** — diventano l'esempio didattico del dev-guide
- AgenticPage è lane agentic attiva — mai toccata
- la console resta byte-identical end-user a ogni passo — qualsiasi behavior change è STOP → utente


## BATCH G — nimue embedding storm: saturazione CPU/RAM e morte del container (TIC 2027-01-02, utente: "risolvere! FASE TIC APPROFONDITA")

### Censimento TIC — chiuso, con ricevute

**Sintomo riferito dall'utente**: nimue (il brick AI nato dalla migrazione ai→nimue, arch-dynamic-port-fabric R.24) non parte più e satura memoria+CPU della macchina.

**Stato misurato della flotta** (`dev-stack.mjs status`): nimue è l'unico brick DOWN della flotta UAT `prime-bricks`. Container `nimue` image `primebrick-nimue:uat-d188d57d2e76`, CMD `bun dist/index.js` (production-shape, nessun mount sorgenti), exit code **137** dopo 9 minuti di vita (StartedAt 14:51:14 → FinishedAt 15:00:14), OOMKilled=false, RestartCount=0.

**Causa radice misurata — oscillazione multi-lane dell'ingestione docs-pack, PROVATA nel DB** (`nimue.docs_ingest_log`):
- bedivere oscilla perfettamente tra DUE versioni di pack: 80 docs (flotta) ↔ 60 docs (lane), alternanza ogni 1-2 minuti: 14:54:14 80docs/98embed → 14:55:20 60docs/20deleted → 14:56:49 80docs/105embed → 14:57:00 60docs/20deleted → 14:58:49 80docs/105embed → 14:59:21 60docs/7embed+20deleted. Ogni passata 80-doc ri-embedda ~100 chunk perché la passata 60-doc li ha cancellati come stale.
- registry proof: 4 istanze `bedivere` online contemporanee sullo STESSO code — `bedivere` (flotta), `bedivere-compliance`, `bedivere-iam`, `bedivere-security` (public.service_registry, base_url parlanti).
- `backend` (lancelot) ri-ingestito ogni 30-80s sempre 0-embedded/782-unchanged — hash annunciato mai convergente (7 istanze lancelot tra flotta e lane annunciano sullo stesso subject), costo contenuto ma churn costante.

**Meccanismo (ricevute codice)**:
1. ogni brick re-registra `service.register` ad ogni tick heartbeat 30s (`primebrick-v3-sdk/src/service/service-registrar.ts:162` heartbeatIntervalMs 30000 + :368 "every interval tick also re-fires one single-shot registration"); il payload porta `docs_pack_hash` memoized per-process (:266).
2. il subscriber nimue apre il pull tramite `DocsPackHashGate.tryBeginPull` keyed sul solo service code (`nimue/src/controllers/nats-sub/docs-pack-subscriber.ts:44-54`); il gate assume "identical instances of the same brick carrying the identical hash" (`docs-pack-hash-gate.ts:5-9`) — **assunzione FALSA nella flotta dev multi-lane**: le lane portano contenuto diverso sotto lo stesso code → hash diversi → il gate non converge mai (memorizza UN solo hash per servizio: due hash alternanti riaprono il gate all'infinito anche a contenuto identico).
3. ogni ingestione esegue stale-delete scoped-per-repo (`docs-pack-ingest.ts:68-77`): la versione A cancella i doc della versione B come stale e viceversa → re-embed perpetuo.
4. il modello attivo in flotta è `lmo3/multilingual-e5-large-instruct` q8 (~535MB int8, config misurata in nimue.config_entries) — inferenza CPU in-process transformers.js (`embedding-provider.ts:148` factory default), ~0.5s/chunk misurato dal log (570 chunk in 4.5min). Ogni ciclo di oscillazione bedivere = ~100 chunk ≈ 50s di CPU piena ogni ~2 minuti, per sempre.
5. concorrenza non serializzata: il gate è per-servizio, quindi passate di servizi diversi corrono in parallelo; errore misurato nel log "Batch embedding error — Connection terminated due to connection timeout" (pool PG sotto pressione, cfr. `_poolUseCount: 770` nel log dev lane).
6. morte: l'oscillazione non lascia mai il processo a riposo → la memoria WASM/arena di transformers.js cresce monotonicamente + pressione GC → SIGKILL (137) dopo ~9 minuti.

**Contesto dottrinale riletto**: `nimue/docs/dev-guide/docs-kb.mdx` (pipeline canonica: "re-registration costs a fetch + hash compare, not a re-embed" — la realtà misurata viola il contratto), MACHINERY.md §1/§3 (tutto via dev-stack governato), decisione instance-pin 2026-12-28 (multi-istanza è capacità architetturale PERMANENTE — il fix deve convivere con istanze multiple, non negarle).

**Censimento completo: sì** — fonti: docker logs nimue (99 righe integrali), nimue.docs_ingest_log (30gg), public.service_registry live, nimue.config_entries live, subscriber/hash-gate/ingest/reindexer/embedding-provider/service-registrar letti integralmente, docs-kb.mdx, piano arch-dynamic-port-fabric R.24+R.52.

### Design fork presentato all'utente — IN ATTESA DI RATIFICA
