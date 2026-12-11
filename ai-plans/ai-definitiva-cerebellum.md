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
| primebrick-v3-ui/src/lib/icons/custom-icons.ts:1-80 | Current custom icon registry and geometry rules | Base for DynamicIcon and Cerebellum logic |
| primebrick-workspace/ai-plans/ai-definitiva-cerebellum.md:1-60 | Current plan structure | Governs all Cerebellum work |
| primebrick-v3-sdk/docs/ai/workflow.md (implied) | TIC-TOC workflow | Mandatory execution protocol |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-11 13:20 | npx tsc --noEmit + pnpm build + extract-docs (sdk) | ✅ GREEN | build rotta riparata da sessione licensing: registry.ts TS2835 import senza .js + types.ts mcp_endpoint null non in type — fix 2 righe, extract-docs exit 0, tsc zero errori | la sessione owner riprende da scaffold compilabile |


> Continuation of <none> - Initial session.

## Status: ?? WIP - Plan date: 2026-12-10 18:30 UTC / 19:30 CET

| # | Task (detail level - one row per task, not per topic) | Status | When | Notes |
|---|---|---|---|---|
| 1 | Define Cerebellum Core Data Models & Registry | ? not done | - | Define Brain vs Cerebellum types |
| 2 | Implement `DynamicIcon` Svelte component | ? not done | - | Foundation for "Rendering what the AI wants" |
| 3 | Build `Brain_Registry` for model selection | ? not done | - | Support L1/L2/L3 model logic |
| 4 | Prototype `@vectorize` decorator for Data Sheets | ? not done | - | Vector search "know-how" integration |
| 5 | Integration: Cerebellum Orchestrator → MCP | ? not done | - | The "Proxy" logic to handle complex intents |
| 6 | **PHASE 0: Data Sheet Generator - Sottotask 1.1:** Definire Interfaccia `DataSheet` | Not started | - | Struttura prosa deterministica |
| 7 | **PHASE 0: Data Sheet Generator - Sottotask 1.2:** Implementare Decoratore `@vectorize` | Not started | - | Punto di ancoraggio per l'Entity Class |
| 8 | **PHASE 0: Data Sheet Generator - Sottotask 2.1:** Sviluppare Servizio `DataSheetGeneratorService` | Not started | - | Logica di trasformazione Entity → Prosa |
| 9 | **PHASE 0: Data Sheet Generator - Sottotask 2.2:** Implementare Logica Generazione Prosa | Not started | - | Template engine/Trasformazione dei campi |
| 10 | **PHASE 0: Data Sheet Generator - Sottotask 3.1:** Collegare Decoratore $\rightarrow$ Servizio | Not started | - | Autowiring dei dati Entity |
| 11 | **PHASE 0: Data Sheet Generator - Sottotask 3.2:** Prototipo Pipeline Ingestion & Verifica | Not started | - | Test Empirico: DataSheet $\rightarrow$ Embedding $\rightarrow$ DB Vettoriale |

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

## Part B — Execution Constraints
- No "Copy-Paste" from other frameworks. We use native Svelte/TS.
- Every new "Cerebellum" capability must be documented in the local `docs/` before implementation.
- All MCP calls must be traceable via a `traceId` in the Cerebellum log.

---
> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive - nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` - it is the normative doc.
