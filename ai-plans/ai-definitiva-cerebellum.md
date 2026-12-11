# AI Definitiva — Cerebellum Foundation

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution - probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis - an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-v3-sdk/docs/ai/workflow.md:17-33 | `RIPRENDERE` is re-orientation + verified summary only; `PROCEED` is the only execution unlock | This turn is TIC/status takeover: no product-source implementation |
| primebrick-v3-sdk/docs/ai/workflow.md:35-64 | Documentation deep-dive is mandatory before TIC/TOC; docs first, code second | Canonical workflow/AI/MCP/dev-server docs were read before the code census |
| primebrick-v3-sdk/docs/ai/workflow.md:102-150 | TIC is empirical; open questions are resolved in TIC, never deferred to TOC; every TOC ends on real-stack E2E | This update records probes/tests/live state and moves all contradictions to user decisions |
| primebrick-v3-sdk/docs/ai/workflow.md:180-232 | Governed tasks run under an open plan; ledger/status must be reconciled before new TOC | This file is the governing plan and is being reconciled with actual repo state |
| primebrick-us-v3/docs/ai/dev-server.md:7-30 | Stack lifecycle is governed; services must survive the turn; never duplicate/migrate ports | Live probes were read-only; no duplicate service was started |
| primebrick-us-v3/docs/ai/dev-server.md:41-57 | AI runs on port 3004; BE on 3001; FE on 5173 | Ports used for the live-stack probes |
| primebrick-us-v3/ai/docs/dev-guide/index.mdx:13-17 | The AI service is inference-only; the caller owns the agentic tool loop through the BE MCP gateway | Directly conflicts with the plan's current "Cerebellum Orchestrator → MCP proxy" wording |
| primebrick-us-v3/ai/docs/dev-guide/index.mdx:24-25 | AI service declares `llm_orchestrator`, `chat_orchestrator`, `vectorizing_engine` capabilities | Existing capability boundary census for the "AI definitiva" target |
| primebrick-us-v3/ai/docs/dev-guide/index.mdx:57-78 | Caller-driven loop: FE fetches tools, AI emits `client-tool-call`, FE executes via `/system/mcp/call`, resubmits; only `search_docs` is server-side | Canonical architecture any Cerebellum design must either preserve or the user must explicitly replace |
| primebrick-be-v3/docs/dev-guide/mcp.mdx:8-18 | `/mcp` and `/api/v1/system/mcp/*` expose the same tool catalog | MCP already has a governed internal/external surface |
| primebrick-be-v3/docs/dev-guide/mcp.mdx:33-48 | AI microservice is inference-only; FE owns the loop; MCP calls use the same entity machinery, permissions, validation and audit as UI actions | A server-side/proxy orchestrator is not a neutral implementation detail: it is an architecture change requiring user decision |
| primebrick-fe-v3/docs/ai/smart-components.md:18-25 | Smart components use browser-only inference, lazy loading, progress, cleanup, graceful degradation | Separates browser-local Smart component doctrine from server-side AI chat/orchestration doctrine |
| primebrick-fe-v3/docs/ai/icon-conventions.md:36-45 | Field-mapped icons render only when data exists; no invented fallback icons | Governs any future AI-driven rendering surface built on `DynamicIcon` |
| primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:21-35 | Statuses must be honest; done requires verification; stale plans are defects | The task table below is reconciled instead of copying the stale all-`not done` state |
| primebrick-workspace/ai-plans/ai-module-vertical-stream.md:149-160 | A sibling AI vertical-stream plan already carries unresolved user architecture decisions | Prevents duplicate guessing and makes cross-plan dependency explicit |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-11 13:20 | npx tsc --noEmit + pnpm build + extract-docs (sdk) | ✅ GREEN | build rotta riparata da sessione licensing: registry.ts TS2835 import senza .js + types.ts mcp_endpoint null non in type — fix 2 righe, extract-docs exit 0, tsc zero errori | la sessione owner riprende da scaffold compilabile |
| 2026-12-11 15:00 UTC | gitflow audit workspace/sdk/ui/us/fe/be | ✅ clean-with-note | one open work branch per repo; workspace has unrelated dirty files owned by parallel work; no orphan branch reported | commit only this plan file, never unrelated dirt |
| 2026-12-11 15:00 UTC | implementation census (`grep` across sdk/us/be/fe) | ✅ done | `BRAIN_REGISTRY`/`SKILL_REGISTRY` only in `primebrick-v3-sdk/src/cerebellum/registry.ts:7-66`; core types only in `src/cerebellum/types.ts:7-55`; `DataSheet` only in `src/types/datasheet.ts:9-33`; zero hits for `DataSheetGeneratorService`, `@vectorize`, `vectorize(`; no SDK package export beyond `.` and `./json` in `primebrick-v3-sdk/package.json:22-33` | classify scaffold as partial/orphan, not usable foundation |
| 2026-12-11 15:00 UTC | `pnpm exec tsc --noEmit` in `primebrick-v3-sdk` | ✅ GREEN compile-only | exit 0; proves compilation, not behavior or public API usability | write real specs only after user closes architecture decisions |
| 2026-12-11 15:00 UTC | `pnpm exec vitest run test/custom-icons.test.ts test/icon-qualifiers.test.ts` in `primebrick-v3-ui` | ✅ GREEN | 2 test files / 16 tests passed | paired with export evidence for DynamicIcon status |
| 2026-12-11 15:00 UTC | `pnpm check` in `primebrick-v3-ui` | ✅ GREEN | svelte-check 0 errors / 0 warnings | compile gate for existing `DynamicIcon` |
| 2026-12-11 15:00 UTC | live HTTP probes | ⚠️ partial — LLM runtime down | FE `http://localhost:5173` = 200; BE `/api/v1/health` = 200 with db/idp/redis/nats ok and llm false; AI `:3004/health` = 503 with db/nats ok and llm error `Unable to connect`; `docker ps` has postgres/redis/nats/casdoor but no `primebrick-ai-llm`; `ai.config_entries.llm_base_url=http://localhost:8080/v1` | user decides local LLM startup/repair vs cloud endpoint before any AI end-user proof |
| 2026-12-11 15:00 UTC | live DB probes | ✅ done | pgvector extension present; `ai.docs_kb` = 6874 chunks / 667 docs; only one embedding column; `docs_kb.embedding` is `vector(1024)`; no datasheet/data_sheet tables; `ai_models` alive 27; `ai_cerebellum` alive 57; service registry AI capabilities `[llm_orchestrator,chat_orchestrator,vectorizing_engine,docs_pack]` | DataSheet scope/store must be decided before design |
| 2026-12-11 15:00 UTC | browser probe FE root on real stack | ✅ partial end-user probe | real browser reached FE; session-expired login dialog rendered; DOM probe found 24 SVGs, 23 lucide-classed SVGs, 0 `Icon not found` markers; repeated 401s are expected because the session is expired | authenticated prova del 9 belongs to post-RED TOC, not this status turn |
| 2026-12-11 15:00 UTC | TIC ownership verdict | 🔴 BLOCKED for TOC | scaffold exists but plan semantics conflict with canonical architecture; open questions in Part D require user decisions | user decides; no implementation without explicit PROCEED after decisions |

> Continuation of <none> - Initial session. Ownership resumed by Devin / SWE-2.1 Max on 2026-12-11 15:00 UTC.

## Status: 🔴 BLOCKED — TIC ownership resumed; TOC blocked on user decisions — Plan date: 2026-12-11 15:00 UTC / 16:00 CET

| # | Task (detail level - one row per task, not per topic) | Status | When | Notes |
|---|---|---|---|---|
| 1 | Define Cerebellum Core Data Models & Registry | ⏳ partial | 2026-12-11 | Scaffold exists (`types.ts`, `registry.ts`) and compiles, but is orphan/unexported, has no behavioral spec, and its hardcoded MCP endpoints conflict with the real MCP topology |
| 2 | Implement `DynamicIcon` Svelte component | ✅ done | 2026-12-11 | Verified covered pre-existing implementation: exported at `primebrick-v3-ui/src/lib/index.ts:108`; implementation resolves semantic/custom/composed/lucide icons in `DynamicIcon.svelte`; UI check green + 16 icon tests green + browser probe found no missing-icon markers |
| 3 | Build `Brain_Registry` for model selection | ⏳ partial | 2026-12-11 | Hardcoded `BRAIN_REGISTRY` scaffold exists, but there is no L1/L2/L3 logic; existing AI catalog uses `power_level` 1-5 (`ai/src/modules/ai-models/power-level.ts:20-43`) plus `ai_cerebellum` tuning presets |
| 4 | Prototype `@vectorize` decorator for Data Sheets | ⏳ not done | - | Zero implementation hits for `@vectorize`/`vectorize(` |
| 5 | Integration: Cerebellum Orchestrator → MCP | 🔴 blocked | - | Canonical docs say AI is inference-only and FE owns the agentic loop; a server-side/proxy orchestrator is an architecture replacement requiring explicit user decision |
| 6 | **PHASE 0: Data Sheet Generator - Sottotask 1.1:** Definire Interfaccia `DataSheet` | ⏳ partial | 2026-12-11 | Interface exists in `primebrick-v3-sdk/src/types/datasheet.ts:9-33`, but it is not exported, not documented as public API, and has no spec/consumer |
| 7 | **PHASE 0: Data Sheet Generator - Sottotask 1.2:** Implementare Decoratore `@vectorize` | ⏳ not done | - | No implementation or canonical design exists |
| 8 | **PHASE 0: Data Sheet Generator - Sottotask 2.1:** Sviluppare Servizio `DataSheetGeneratorService` | ⏳ not done | - | Zero implementation hits |
| 9 | **PHASE 0: Data Sheet Generator - Sottotask 2.2:** Implementare Logica Generazione Prosa | ⏳ not done | - | No template/prosa transformation exists |
| 10 | **PHASE 0: Data Sheet Generator - Sottotask 3.1:** Collegare Decoratore → Servizio | ⏳ not done | - | No decorator/service/autowiring exists |
| 11 | **PHASE 0: Data Sheet Generator - Sottotask 3.2:** Prototipo Pipeline Ingestion & Verifica | ⏳ not done | - | Existing KB is documentation/API-only; no business-entity DataSheet ingestion/table exists |
| 12 | Close TIC user decisions (Part D) and ratify scope/architecture | ⏳ not done | - | Mandatory before any RED spec or implementation |
| 13 | Write definitive end-user RED spec after user decisions | ⏳ not done | - | Must encode the user-visible result, not the mechanism; cannot be final while Part D is open |
| 14 | TOC implementation after explicit `PROCEED` | ⏳ not done | - | Zero discovery; transcription of the ratified plan only |
| 15 | TOC GREEN spec + prova del 9 end-user + ledger + commits/pushes | ⏳ not done | - | Requires live LLM runtime or ratified cloud endpoint |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Architecture Analysis

### Cerebellum vs Brain
The "Brain" (LLM) provides the cognitive capacity, but the "Cerebellum" (Cerebellum.ts) provides the **motor control**.
- **Brain:** Handles Intent Parsing, Plan Generation, and Synthesis.
- **Cerebellum:** Handles state persistence, tool execution sequencing, "Procedural Memory" (how to do X), and "Reflexes" (pre-defined safety/business rules).

### Dynamic Rendering Strategy
Instead of hardcoded components, we will implement a "Render-Registry". The AI will return a JSON schema describing the required view (e.g., `type: "chart", data: [...]`). The `DynamicIcon` component will be the first step in this — a component that can render any glyph from our registry based on a name.

### The Vector/DataSheet Integration
We will implement a hybrid "Semantic-Relational" query system.
- **Relational (SQL):** For "What are the sales of Client X?".
- **Semantic (Vector):** For "What is the best way to handle a refund for a client who is angry?".
- The `@vectorize` decorator will allow us to tag entities in the BE for automatic embedding into a "Knowledge Graph" (Vector + Relational).

---

## Part C — TIC empirical findings (ownership session 2026-12-11)

### C1 — What exists today

1. **SDK scaffold exists but is orphan.** `primebrick-v3-sdk/src/cerebellum/types.ts:7-55` defines `Brain`, `Skill`, `SessionState`, `PlanningStep`, `CerebellumAction`; `src/cerebellum/registry.ts:7-66` defines hardcoded `BRAIN_REGISTRY` and `SKILL_REGISTRY`; `src/types/datasheet.ts:9-33` defines `DataSheet`.
2. **The scaffold is not a public SDK capability.** `primebrick-v3-sdk/package.json:22-33` exports only `.` and `./json`; `src/index.ts` has no cerebellum/datasheet export hit. There are no cerebellum/datasheet tests.
3. **The scaffold points at the wrong endpoint class.** `SKILL_REGISTRY` uses `http://localhost:8080/mcp` (`registry.ts:43,52`), but `infra/docker-compose.ai-llm.yml:47-50` binds port 8080 to the LLM runtime; the MCP protocol lives on the BE (`/mcp`, port 3001) per `docs/dev-guide/mcp.mdx:8-18`.
4. **`DynamicIcon` is real and already consumed.** It is exported at `primebrick-v3-ui/src/lib/index.ts:108` and implements semantic/custom/composed/lucide resolution in `DynamicIcon.svelte:108-147,150-235`; UI typecheck and icon tests are green.
5. **The production AI architecture already exists and is different from the draft plan.** `primebrick-us-v3/ai/src/services/orchestrator.ts:1-17` states inference-only/caller-driven; `composite-route.ts:116-119,209-239` streams `client-tool-call`; FE loop ownership is implemented in `use-ai-chat.svelte.ts:138-160,350-388`.
6. **The name `ai_cerebellum` is already taken by a different concept.** `ai_cerebellum_entity.ts:1-20` defines per-assistant tuning presets overriding model defaults — not a motor-control orchestrator.
7. **Vector infrastructure exists only for documentation/API knowledge.** Live DB: pgvector present, `ai.docs_kb` has 6874 chunks/667 docs, embedding type `vector(1024)`, no DataSheet table. Current content types are conceptual/reference/api/tutorial, not business entities.
8. **The live LLM runtime is down.** AI service and BE both report `llm.ok=false`; no `primebrick-ai-llm` container is running. This blocks any authenticated end-user AI proof until resolved or replaced by a ratified cloud endpoint.

### C2 — Contradictions/anomalies that must not be silently absorbed

1. **Proxy orchestrator conflict.** Task 5 says Cerebellum Orchestrator → MCP proxy, while canonical MCP docs and AI service docs say inference-only + FE-owned loop. This is a fundamental architecture fork, not implementation detail.
2. **Terminology collision.** "Cerebellum" in the plan means motor-control/procedural memory; `ai_cerebellum` in production means tuning preset. Reusing the same unqualified name guarantees drift.
3. **Undefined L1/L2/L3.** The plan requires L1/L2/L3 model logic, but no such model-tier vocabulary exists in the AI domain. Existing capacity semantics are `power_level` 1-5 plus measured machine rank.
4. **Vector-doc drift.** AI dev-guide still describes MiniLM/384 in places, while live DB/config use `lmo3/multilingual-e5-large-instruct` and `vector(1024)`; DataSheet design must target the real vector contract, not stale prose.
5. **Governance overlap.** `ai-module-vertical-stream.md` already governs AI module architecture alignment and has unresolved user decisions. This plan must not become a parallel competing source of truth.
6. **Branch semantic mismatch.** The SDK scaffold commits are already pushed on `feature/nav-virtual-groups-red-specs`, shared with unrelated nav work. Gitflow audit is clean, but whether this work should remain on that branch is a user/branch-hygiene decision, not something to rewrite silently.

---

## Part D — Open decisions for the user (no guessing)

1. **Architecture fork:** should AI Definitiva preserve the canonical caller-driven loop (FE executes MCP tools) or replace it with a server-side Cerebellum/proxy orchestrator? If replacement is intended, what is the governing migration boundary and why is the current doctrine insufficient?
2. **L1/L2/L3 meaning:** what exactly are L1/L2/L3 in “Support L1/L2/L3 model logic”? Are they local/cloud tiers, quality/cost tiers, power-level buckets, or something else? Must be mapped explicitly to or distinguished from existing `power_level` 1-5.
3. **Cerebellum boundary/name:** is the target a new motor-control layer named Cerebellum, or an evolution of the existing `ai_cerebellum` tuning-preset concept? If new, what non-colliding name/boundary do we ratify?
4. **DataSheet store and scope:** should business-entity DataSheets ingest into existing `ai.docs_kb`, a new AI-owned table, or a separate vector store? Which entities are phase-0 scope?
5. **SDK scaffold disposition:** complete/export/test the orphan scaffold, redesign it after the architecture decision, or drop it as a false start? Should it stay on the current `feature/nav-virtual-groups-red-specs` branch or be moved to a dedicated branch through a user-approved gitflow path?
6. **Runtime for proof:** start/repair local `primebrick-ai-llm` for the eventual prova del 9, or use a ratified cloud LLM endpoint?
7. **Plan governance:** should this plan remain the strategic “AI Definitiva” umbrella while `ai-module-vertical-stream.md` remains the module-alignment child, or should the scopes be merged/re-homed to avoid dual sources of truth?

---

## Part B — Execution Constraints
- No "Copy-Paste" from other frameworks. We use native Svelte/TS.
- Every new "Cerebellum" capability must be documented in the local `docs/` before implementation.
- All MCP calls must be traceable via a `traceId` in the Cerebellum log.
- No TOC implementation before Part D is answered, the final RED spec exists, and the user explicitly sends `PROCEED`.

---
> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive - nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` - it is the normative doc.
