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

## ⚠️ MANDATORY READING CHAIN — the "primi post" (foundational vision, in order)

This plan is the convergence point of a multi-month workstream. NO TIC/TOC
is legal without having read these posts — they ARE the vision:

1. **`feature-ai-chat-plan.md`** (2026-07, v1.2) — POST ZERO. The original
   architectural vision: server-side AI orchestrator (Vercel AI SDK) executing
   MCP tools as the user against BE `/mcp`, RAG over pgvector `docs_kb`,
   pluggable LLM (mistral.rs constrained tool calling), navigate as client
   tool, AI acting strictly inside user RBAC. §1-§2, §7, §13-§15.
2. **`guide-agentic-tool-loop-plan.md`** (2026-10) — the agentic-loop post:
   "in the standard architecture the model itself decides to look things up —
   the loop is driven by the model, not by our stage graph". Tools as bounded
   deterministic executors; selection-not-generation philosophy; the loop IS
   the reasoning. §B, §C, Part C of the fusion plan.
3. **`guide-procedural-knowledge-and-stage-fusion.md`** (2026-10) — the
   knowledge-substrate post: deterministic procedural knowledge generated
   into docs ("How to do X" as atomic, retrievable facts) — the precursor of
   the Cerebellum's *procedural memory* and of the DataSheet concept.
4. **`COMPLETED/ai-ownership-migration-and-nats-transport.md`** task **B3**
   (2026-10-11) — the pivot record: MCP client removed from US AI;
   `/ai/chat` inference-only; tool definitions/execution stay in the BE
   domain; callers drive the loop via `POST /system/mcp/call` "same as
   smart-guide already does". This is WHY production looks like it does
   today — a governance decision, not a repudiation of the vision in post 1.
5. **`ai-model-cerebellum-options-analysis.md`** (2026-10) — what
   `ai_cerebellum` empirically IS: per-assistant tuning presets (temperature,
   loop budgets, retrieval knobs) consumed by the assistant loops.
6. **`feature-ai-assistant-model-config-plan.md`** (2026) — the tiered model
   catalog: **Lower** (Qwen3-1.7B) / **Average** (Qwen2.5-1.5B) / **Higher**
   (Qwen3-4B) — the candidate referent for the plan's "L1/L2/L3 model logic".

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-v3-sdk/docs/ai/workflow.md:17-33 | `RIPRENDERE` is re-orientation + verified summary only; `PROCEED` is the only execution unlock | This turn is TIC reconciliation: no product-source implementation |
| primebrick-v3-sdk/docs/ai/workflow.md:102-150 | TIC is empirical; open questions resolved in TIC, never deferred to TOC | Vision-chain reads + empirical probes recorded below |
| ai-plans/feature-ai-chat-plan.md:20-37 | Post-zero consolidated decisions: Vercel AI SDK orchestrator, MCP tools executed server-side as the user, pluggable LLM, pgvector KB | The original server-orchestrator vision — the scaffold's ancestor |
| ai-plans/feature-ai-chat-plan.md:124-131 | Orchestrator executes tools via MCP client forwarding user JWT; navigate is a client tool emitted over SSE | The execution model the vision started from |
| ai-plans/guide-agentic-tool-loop-plan.md:249-256 | The model drives the loop via tool calls; harness executes; result returns into conversation | The reasoning-loop doctrine the engine must embody |
| ai-plans/guide-agentic-tool-loop-plan.md:336-342 | Out of scope then: backend-side agent loop / SSE orchestrator for the global assistant — "the global assistant keeps its own orchestrator" | Prefiguration: per-assistant orchestrators were always the design direction |
| ai-plans/guide-procedural-knowledge-and-stage-fusion.md:329-331 | What stays: cerebellum config, searchDocs, route census, docs_kb — "none of that was wrong; what was wrong is who drives the loop" | The tuning-vs-orchestration separation the user confirmed |
| COMPLETED/ai-ownership-migration-and-nats-transport.md:B3 row | Inference-only pivot 2026-10-11: tools stay in BE domain, callers drive via `/system/mcp/call` | Production reality is a governance pivot inside the vision, not a contradiction of it |
| ai-plans/ai-model-cerebellum-options-analysis.md:42-53 | `AiCerebellumPanel` writes per-assistant tuning: assistant_key+model+sliders+execution_config | `ai_cerebellum` = tuning/options — user-confirmed, no collision |
| ai-plans/feature-ai-assistant-model-config-plan.md:16-19 | Three tiers: Lower Qwen3-1.7B / Average Qwen2.5-1.5B / Higher Qwen3-4B | Candidate meaning of L1/L2/L3 — awaiting user confirmation |
| primebrick-us-v3/ai/docs/dev-guide/index.mdx:13-17 | AI service inference-only; caller owns the loop | Current production doctrine the engine EXTENDS |
| primebrick-us-v3/docs/ai/dev-server.md:41-57 | AI on 3004; BE 3001; FE 5173 | Live-probe ports |
| primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:21-35 | Honest statuses; done requires verification | Task-table reconciliation below |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-11 13:20 | npx tsc --noEmit + pnpm build + extract-docs (sdk) | ✅ GREEN | build rotta riparata da sessione licensing: registry.ts TS2835 import senza .js + types.ts mcp_endpoint null non in type — fix 2 righe, extract-docs exit 0, tsc zero errori | la sessione owner riprende da scaffold compilabile |
| 2026-12-11 15:00 UTC | implementation census (`grep` across sdk/us/be/fe) | ✅ done | `BRAIN_REGISTRY`/`SKILL_REGISTRY` only in `primebrick-v3-sdk/src/cerebellum/registry.ts:7-66`; types in `src/cerebellum/types.ts:7-55`; `DataSheet` in `src/types/datasheet.ts:9-33`; zero hits for `DataSheetGeneratorService`, `@vectorize`; SDK package exports only `.`/`./json` (`package.json:22-33`) | scaffold = orphan spike, disposition in Part D |
| 2026-12-11 15:00 UTC | `pnpm exec tsc --noEmit` sdk · vitest icon suites + `pnpm check` ui | ✅ GREEN compile/test-only | sdk exit 0; ui 16/16 icon tests, svelte-check 0/0 | behavioral proof belongs to post-decision TOC |
| 2026-12-11 15:00 UTC | live HTTP+DB probes | ⚠️ LLM runtime down | FE 200, BE health 200 (llm:false), AI :3004 health 503 llm unreachable, no `primebrick-ai-llm` container; pgvector present; `ai.docs_kb` 6874 chunks/667 docs vector(1024); no datasheet tables; `ai_models` 27 alive; `ai_cerebellum` 57 alive | user decision on runtime before any AI prova del 9 |
| 2026-12-11 15:00 UTC | browser probe FE root | ✅ partial | session-expired dialog rendered; 24 SVG/23 lucide/0 missing icons; 401s expected | authenticated proof post-RED |
| 2026-12-11 16:30 UTC | vision-chain reconstruction (user correction) | ✅ done | posts 1-6 read in full; B3 pivot commit `4fa2ac0` (2026-10-11) verified: "inference-only chat — MCP client removed, caller-driven tool loop"; assistant keys live in DB: `guide`(19), `regex`(18), `json_config`(16), `translation`(1) + e2e rows — **no `ai_assistants` table exists** | plan Part A rewritten to the real vision |
| 2026-12-11 16:30 UTC | embedding model scope verification | ✅ facts established | runtime default `lmo3/multilingual-e5-large-instruct` consumed at `embedding-provider.ts:199`; dimension auto-detected (=1024, matches column); seed row dated 2026-07-27; config wiring commit `b26506a` (2026-10-09); `embedding_dim=384` seed consumed ONLY by openai-provider path (`embedding-provider.ts:193`) = dead for transformers; original ratified v1 decision was MiniLM-L6/384 (`feature-ai-chat-plan.md:23`) — the e5 switch is **undocumented in every plan** | user decision: ratify/document or revisit; dev-guide drift fix ownership |
| 2026-12-11 16:30 UTC | JEV identification (web research) | ✅ candidate found | TypeSafe **Jev**: a system-1 judgment model answering typed questions (choice/score/noul/box) with probabilities at agent-loop decision points; execution/permissions stay in application code — matches "capire se può aiutare inserire un JEV" | user confirms whether this is the intended reference |

> Continuation of <none> - Initial session. Ownership: Devin / SWE-2.1 Max since 2026-12-11 15:00 UTC.

## Status: 🔴 BLOCKED — vision corrected, TIC open on user decisions — Plan date: 2026-12-11 16:30 UTC / 17:30 CET

| # | Task (detail level - one row per task, not per topic) | Status | When | Notes |
|---|---|---|---|---|
| 1 | Define Cerebellum Core Data Models & Registry | ⏳ partial | 2026-12-11 | Orphan spike in SDK (`types.ts`/`registry.ts`) — compiles but unexported/untested; content is a guess (cloud models, wrong endpoints) predating the vision-chain read; redesign after Part D |
| 2 | Implement `DynamicIcon` Svelte component | ✅ done | 2026-12-11 | Pre-existing mature implementation, exported `primebrick-v3-ui/src/lib/index.ts:108`; ui check + 16 icon tests green; browser probe clean |
| 3 | Build `Brain_Registry` for model selection | ⏳ partial | 2026-12-11 | Hardcoded cloud-model spike exists; real model selection must build on `ai_models` entity + tier logic — L1/L2/L3 meaning awaiting user confirmation (Part D.1) |
| 4 | Prototype `@vectorize` decorator for Data Sheets | ⏳ not done | - | Zero implementation; design depends on DataSheet scope decision (Part D.4) |
| 5 | Integration: Orchestrator ↔ MCP tools | ⏳ not done | - | Reframed per user correction: the engine EXTENDS the caller-driven architecture — per-assistant orchestrators use the BE-governed MCP tool catalog; exact binding model in Part D.2 |
| 6 | **PHASE 0: Data Sheet Generator - 1.1:** Interfaccia `DataSheet` | ⏳ partial | 2026-12-11 | Interface exists `src/types/datasheet.ts:9-33` but orphan/unexported/no consumer/no spec |
| 7 | **PHASE 0: Data Sheet Generator - 1.2:** Decoratore `@vectorize` | ⏳ not done | - | |
| 8 | **PHASE 0: Data Sheet Generator - 2.1:** Servizio `DataSheetGeneratorService` | ⏳ not done | - | |
| 9 | **PHASE 0: Data Sheet Generator - 2.2:** Logica Generazione Prosa | ⏳ not done | - | The procedural-knowledge post (reading chain #3) is the doctrinal base for prose generation |
| 10 | **PHASE 0: Data Sheet Generator - 3.1:** Decoratore → Servizio autowiring | ⏳ not done | - | |
| 11 | **PHASE 0: Data Sheet Generator - 3.2:** Prototipo Pipeline Ingestion & Verifica | ⏳ not done | - | Existing KB is docs/API-only; zero business-entity ingestion |
| 12 | Vision reconciliation: rewrite Part A/tasks against reading chain + user corrections | ✅ done | 2026-12-11 | This revision |
| 13 | Close TIC user decisions (Part D) | ⏳ not done | - | Mandatory before RED spec |
| 14 | Definitive end-user RED spec after decisions | ⏳ not done | - | Encodes user-visible result, never mechanism |
| 15 | TOC implementation after explicit `PROCEED` | ⏳ not done | - | Zero discovery; transcription only |
| 16 | TOC GREEN spec + prova del 9 end-user + ledger + commits/pushes | ⏳ not done | - | Requires live LLM runtime or ratified cloud endpoint |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Architecture Analysis (corrected 2026-12-11 after user ratification of the vision)

### What AI Definitiva IS (user correction 2026-12-11, verbatim intent)

**Un motore RAG per reasoning e thinking che risolve compiti end-to-end.**

- **L'LLM resta necessario** — the Brain: cognition, intent parsing, planning,
  synthesis. Not replaceable, not optional.
- **Il vector abilita** — retrieval is the enabling substrate: knowledge,
  procedural memory, entity data sheets.
- **I tool MCP ci sono** — the BE-governed catalog (`/system/mcp/tools`,
  RBAC+audit per call) is the external motor system. Already exists, generic
  by design (`feature-ai-chat-plan.md` §15 philosophy: parameterized tools,
  never entity-specific one-offs).
- **I tool interni sono da definire** — reflexes/procedural capabilities that
  are NOT MCP entity operations (deterministic computations, state
  persistence, planning memory, rendering primitives).
- **La AI dashboard supporta la resa** — the rendering surface: how the
  engine's results become visible artifacts for the user (dynamic rendering,
  charts, views — the Render-Registry direction).
- **JEV da valutare** — possibly a system-1 judgment layer at decision points
  (see Part D.5 — candidate identified: TypeSafe Jev pattern).
- **Estende l'architettura attuale, non la sostituisce** — the inference-only
  microservice + caller-driven loop (B3 pivot) is the substrate the engine
  builds on, not an enemy to tear down.

### The Brain/Cerebellum separation (corrected)

- **Brain (LLM):** reasoning, thinking, planning, synthesis — cognition.
- **Cerebellum:** motor control — state persistence, tool execution
  sequencing, procedural memory ("how to do X"), reflexes (pre-defined
  safety/business rules). **In the data model, `ai_cerebellum` is exactly and
  only tuning+options** (per-assistant presets: temperatures, loop budgets,
  retrieval knobs) — user-ratified, no collision, no rename needed for this
  plan's purposes.
- **`ai_assistants` (the missing piece):** assistants are the entities that
  **define their own orchestrator**. Today assistants are de-facto keys
  (`guide`, `regex`, `json_config`, `translation` in `ai_cerebellum.
  assistant_key`; plus the server-side global chat) each with a hardcoded
  loop implementation. The vision: an assistant registry/entity where each
  assistant declares its orchestration shape — the engine serves them all.
- **AI GLOBAL RAG:** will be a different, larger scope — explicitly NOT this
  plan's center of gravity; the engine must not hardcode assumptions that
  only fit the global chat.

### Dynamic Rendering Strategy
Instead of hardcoded components, a "Render-Registry": the AI returns a JSON
schema describing the required view (e.g., `type: "chart", data: [...]`).
`DynamicIcon` (done) is the first primitive — a component rendering any
glyph from the registry by name. The AI dashboard is the support surface
for this resa.

### The Vector/DataSheet Integration
Hybrid "Semantic-Relational" query system:
- **Relational (SQL):** "What are the sales of Client X?" — via MCP entity tools.
- **Semantic (Vector):** "What is the best way to handle a refund for an
  angry client?" — via pgvector knowledge retrieval.
- `@vectorize` tags BE entities for automatic embedding of generated
  DataSheets (deterministic entity→prose transformation, doctrinal base in
  the procedural-knowledge post) into the knowledge substrate.

---

## Part C — TIC empirical findings

### C1 — What exists today (verified)

1. **SDK scaffold = orphan spike.** `types.ts:7-55` (Brain/Skill/SessionState/PlanningStep/CerebellumAction), `registry.ts:7-66` (hardcoded cloud brains + 3 skills), `datasheet.ts:9-33` (interface). Compiles; zero exports, zero tests, zero consumers. Content written BEFORE the vision chain was read: cloud-model registry unrelated to the real `ai_models` catalog, MCP endpoint literals wrong (`:8080/mcp` — that's the LLM runtime port).
2. **`DynamicIcon` done and consumed** — `primebrick-v3-ui/src/lib/index.ts:108`.
3. **Production AI substrate (the thing we extend):** inference-only microservice (`ai`, :3004) streaming SSE; caller-driven loop (FE `use-ai-chat`, MAX_LOOP_STEPS=8) executing tools via BE `POST /system/mcp/call` with full RBAC/audit; `search_docs` server-side over pgvector. Browser-local assistants (guide/regex/json/translation) run their own loops on WebGPU models with cerebellum tuning.
4. **`ai_cerebellum` = tuning/options entity** — user-ratified; 57 rows keyed by `assistant_key`; consumed knobs documented in the options-analysis post.
5. **No `ai_assistants` registry exists** — assistants are string keys + hardcoded loop implementations; there is no entity declaring per-assistant orchestration.
6. **Vector infra is docs/API-only** — 6874 chunks/667 docs, zero business-entity content.
7. **LLM runtime down** — no `primebrick-ai-llm` container; AI health 503 on the llm check. Blocks any end-user AI proof.

### C2 — Embedding model scope verification (user question 4)

Facts established, no speculation:
- Runtime default is `lmo3/multilingual-e5-large-instruct` (1024-dim multilingual instruct embedder), config-driven via `embedding_model` (`embedding-provider.ts:199`), dimension auto-detected at runtime — consistent with `docs_kb.embedding vector(1024)`.
- The original ratified v1 decision (post zero, `feature-ai-chat-plan.md:23`) was `Xenova/all-MiniLM-L6-v2` **384-dim** — so a switch happened later.
- **No plan documents the switch or its rationale.** Seed row for `embedding_model` carries e5 since the squashed baseline; config wiring landed in `b26506a` (2026-10-09, "embedding config") — the exact period of the guide retrieval-quality campaign, which was fighting IT→EN cross-lingual retrieval (the problem class e5-multilingual-instruct is built for). This is circumstantial context, not documented intent — the user's memory ("non ne abbiamo parlato") is consistent with the record.
- `embedding_dim=384` seed row is consumed ONLY by the openai-compatible provider path (`embedding-provider.ts:193`) — dead config for the transformers runtime, confusing leftover.
- Doc drift: `ai/docs/dev-guide/index.mdx` still documents MiniLM/384 — stale against reality.

### C3 — JEV candidate (user question, web-verified)

**TypeSafe Jev** — a system-1 judgment model: at decision points inside an
agent loop it answers typed questions (`choice`/`score`/`noul` — plus vision
`box`) with probabilities+confidence, while execution/permissions stay in
application code. The pattern maps onto the Cerebellum metaphor precisely:
fast judgment/reflex layer (system 1) gating the slow reasoning brain
(system 2). Whether the user means THIS Jev or the pattern generically is a
Part D question — never assume.

---

## Part D — Open decisions for the user (no guessing)

1. **L1/L2/L3 meaning (explain-request answered):** the plan task says "Support L1/L2/L3 model logic" with no definition anywhere. The only three-level model vocabulary in the workstream is the tiered catalog from `feature-ai-assistant-model-config-plan.md`: **Lower** Qwen3-1.7B / **Average** Qwen2.5-1.5B / **Higher** Qwen3-4B. Hypothesis: L1/L2/L3 = those tiers, i.e. the Brain_Registry selects by tier class (cost/quality/power trade-off) rather than by hardcoded model. Confirm or correct.
2. **Orchestrator binding model:** the engine extends the caller-driven architecture. Per-assistant orchestrators use BE-governed MCP tools. What exactly is the binding: (a) assistants drive loops client-side as today, with the engine as a shared server-side reasoning/memory service; (b) selected assistants get server-side loop execution inside the AI microservice (a governed evolution of B3); (c) hybrid per-assistant declaration in the future `ai_assistants` registry? The answer shapes everything.
3. **`ai_assistants` registry:** do we design it as a new AI-owned entity (assistant_key, orchestrator kind, capabilities, rendering profile, default cerebellum)? Which assistants are phase-0 scope (guide? global chat? new task-solving assistant?)?
4. **DataSheet scope/store:** business-entity DataSheets into existing `ai.docs_kb`, a new AI-owned table, or separate store? Which entities are phase-0?
5. **JEV confirmation:** is TypeSafe Jev the reference you meant — and is the interest in the product or in the pattern (system-1 typed-judgment layer at loop decision points, implementable locally)?
6. **Embedding model:** ratify the e5-large-instruct/1024 status quo (and fix the dev-guide drift + the dead `embedding_dim` seed), or revisit the choice with a documented decision?
7. **SDK scaffold disposition:** the orphan spike was written before the vision chain was read — redesign it after Part D closes (recommended) rather than wiring exports/tests onto guessed content? And does cerebellum work stay on `feature/nav-virtual-groups-red-specs` or move to a dedicated branch?
8. **Runtime for proof:** start/repair local `primebrick-ai-llm` (first download ~2.5GB) or ratify a cloud endpoint for the eventual prova del 9?

---

## Part B — Execution Constraints
- No "Copy-Paste" from other frameworks. We use native Svelte/TS.
- Every new capability must be documented in the local `docs/` before implementation.
- All MCP calls must be traceable via a `traceId` in the Cerebellum log.
- The engine EXTENDS the caller-driven architecture — no silent replacement of the B3 doctrine; any evolution of it is a documented, user-ratified decision.
- No TOC implementation before Part D is answered, the final RED spec exists, and the user explicitly sends `PROCEED`.

---
> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive - nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` - it is the normative doc.
