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

## ⚠️ THE VISION — user's own words (transcript 2026-12-10, opencode session `ses_d9f52a0a8`, extracted verbatim — NEVER re-interpret, NEVER lose)

### V1 — The founding message (19:00)
> "Lo scopo di tutto è quello di creare una AI definitiva, ovvero capace di
> sostituirsi all'end-user (non al dev !!!). Significa che io posso dire una
> cosa come, 'Voglio creare il cliente La mia azienda' e l'ai grazie a tool
> specifici e mcp serviti dal BE deve ottenere che si apre una pagina NUOVO
> CLIENTE con la form compilata per tanto che è riuscito a estrarre dal
> prompt e poi chiedere tipo 'Vuoi che ti aiuti a compilare i campi
> richiesti?' […] oppure chiede 'mi fai vedere l'andamento delle vendite
> dell'anno diviso per mese', e l'ai capisce da solo quale entità serve,
> come fare la query richiesta e come presentare il dato nella chat visto
> che una pagina non c'è — a meno di non creare una pagina vuota in cui
> l'ai 'disegna' quello che vuoi […] la cosa che più mi attrae è fare la
> cosa più banale del mondo, 'mi cerchi la piva 1234546', 'mi apri la
> fattura 00012/234', 'chi è l'utente/client asdsdf@sdfsdf.it', ovvero
> interagire anche per le piccole cose."

Also in V1: the **command palette** in the topbar is aesthetically correct
but useless — it will get a purpose. The AI CTA opens a sheet panel
("GLOBAL ASSISTANT") **totally fuori standard** vs every other AI assistant
sheet — one job is bringing it back to standard WITHOUT copy-paste (DRY).
Deadline dream: **"ci facciamo questo regalo ENTRO NATALE?"**

### V2 — Engine placement tiers + why current engine is not enough (19:19)
> "l'attuale motore/orchestrazione è pensato per VELOCITÀ di reazione con
> fine tuning dell'orchestratore. Per questa AI si era pensato ad un RAG
> vero per il thinking o reasoning […] Questo vuol dire che l'attuale
> motore non sembra essere in grado di gestire la complessità che sto
> cercando. […] il motivo del non usare RAG è perché i test dei modelli
> hanno evidenziato troppa lentezza, loop, e cose del genere [ma il modello
> gemma-4-12B-it-qat testato in quella sessione era veloce e preciso —
> dimostrazione che funziona]"

> **"L1 - WebGpu local totally · L2 - Docker LLM - rivisto e aggiornato, API
> BASED (capiamo se openai o anthropic) · L3 - external API (futuro)"**

**L1/L2/L3 = inference PLACEMENT tiers** (where the brain physically runs),
NOT model-size tiers. The docker LLM runtime itself is up for revision
("Niente esclude che rivediamo la nostra docker LLM e ci mettiamo dentro un
modello come questo [gemma-4-12B-it-qat] che sembra funzionare bene, e
nella AI module ci mettiamo la logica alla open code — ovvero un
orchestratore che veramente abilita l'AI — magari si può embeddare o magari
esiste qualcosa di già fatto").
> "il punto di tutto è FARLO DA DIO, FARLO TROPPO BENE"

### V3 — Corrections on cerebellum, rendering, tools, vector (19:50)
1. **Cerebellum = pure tuning**: "non credo tu abbia capito a cosa serve
   cerebellum, è puro tuning che potrai usare e options per orchestratore,
   se ti servono. non è logica. La logica è data dalla entità assistenti a
   cui farai corrispondere il nuovo motore fatto da dio e se vediamo, per
   assurdo, che è veloce e copre tutto, gli altri assistenti li portiamo su
   questo engine."
2. **Rendering**: not DynamicIcon. Look at form builders with widgets for
   runtime-rendered construction + **TABLE CELL** (the read-only
   counterpart). Invent a **flex grid 12/24 columns** for positioning
   elements on the grid. The canvas page is called **AI Dashboard**.
3. tools, mcp? — question left open.
4. vector search — what can we do with it, is it fine as is? — question left open.
> "se leggi la doc vedrai che c'è un mondo dietro!"

### V4 — The core doctrine + the DataSheet bomb (20:20)
1. **"i mattoni sono i servizi in US, le micro app, non i componenti UI"** —
   the grid is Tailwind (it exists, don't invent it). The Layout Engine
   concept is right: AI positions form-field/table-cell on a dynamic grid.
2. **"crea utente" is a leaf nav of the crm module — AI must NOT recreate
   forms!** Complex forms will NOT be done with the AI dashboard (maybe
   read-only mostly — understood along the way). Never lose the autowired
   architecture from entity declaration. Correct example: "fammi vedere
   l'andamento sales annuale" → no dedicated page exists → AI dashboard →
   it's an aggregation/trend → line chart → widget from the table-cell
   family (histogram already exists), OR a dedicated library for the AI
   canvas, more defined, more dashboard/report-like.
3. **"il sistema core di tutto è ENTITY CLASS e il suo METADATA, con questo
   facciamo il 95% di TUTTO!! tanto che viene usato per creare delle DOC
   GENERATED che spiegano benissimo come è fatta la entity e cosa puoi
   fare, fa parte del sistema DOCS KB del modulo AI […] quella è GIA TUTTA
   LA CONOSCENZA DI DOMINIO ED E GIA ECCEZIONALE, e andrà riutilizzata, il
   modulo AI espone le API."**
4. **The DataSheet bomb (the open question):** a record of an entity
   decorated `@vectorize` → write-paths autowired (like redis cache) →
   GENERATE A DATASHEET → embed it → INGEST into the PG vector table.
   Taking THE DATA and making it vector-searchable.
   > "questa cosa che potere ci da? è una cazzata, sii onesto, brainstorming
   > open mind!! è over engineering, ha del valore?"
5. **The prose-report case study:** user asks a prose report telling the
   story-line of something — after data collection it is pure LLM putting
   it into prose — nothing technically exceptional "ma hai presente che
   bomba??? potrebbe essere un caso di studio", deterministic thanks to the
   MCP queries involved.
6. **What a DataSheet IS in the user's mind:** "creare un file MD in
   memoria che contiene una prosa deterministica costruita
   sull'interpolazione del dato, ma fatto in modo che sia ben embeddabile
   ottimizzato; o se esiste un modo per prendere i dati della query, o
   l'oggetto entity materializzato già in memoria e farlo diventare un
   embedded direttamente, ma che abbia senso e valore per la vector search
   poi, parliamone."

### V5 — Process ratifications (scattered, binding)
- TIC until the plan is explored "fino al midollo"; pyramidal plans — if
  too big, subordinate to dedicated sub-plans (20:24).
- **No product code in TIC** — but test code YES (read doc tests), API
  calls YES (read doc dev servers), PoC in `temp/` YES (19:50, 22:14).
- Exploit `.gitignore` knowledge to avoid useless search paths (22:23).
- "fermati quando hai domande" — but never stop for meta-communication.

## ⚠️ MANDATORY READING CHAIN — the "primi post" (foundational docs, in order)

1. **THE TRANSCRIPT VISION ABOVE** — primary source, user-verbatim.
2. **`feature-ai-chat-plan.md`** (2026-07, v1.2) — POST ZERO. Original
   architectural vision: server-side AI orchestrator executing MCP tools as
   the user, RAG over pgvector `docs_kb`, pluggable LLM, constrained tool
   calling (mistral.rs), navigate as client tool, AI inside user RBAC.
3. **`guide-agentic-tool-loop-plan.md`** (2026-10) — the model-driven loop
   doctrine: the loop is driven by the model, not by a stage graph; tools
   as bounded deterministic executors; selection-not-generation.
4. **`guide-procedural-knowledge-and-stage-fusion.md`** (2026-10) —
   deterministic procedural knowledge generated into docs: the doctrinal
   base for DataSheet prose generation.
5. **`COMPLETED/ai-ownership-migration-and-nats-transport.md`** task **B3**
   (2026-10-11, commit `4fa2ac0`) — the pivot record: inference-only
   `/ai/chat`, tools stay in BE domain, callers drive the loop via
   `POST /system/mcp/call`. Production reality = governance pivot, not a
   repudiation of post zero.
6. **`ai-model-cerebellum-options-analysis.md`** — what `ai_cerebellum` IS:
   per-assistant tuning presets consumed by the loops.
7. **Entity/metadata + docs-KB doctrine** — the AI module dev-guide
   (`primebrick-us-v3/ai/docs/dev-guide/index.mdx`) and the generated-docs
   pipeline: 95% of everything is ENTITY CLASS + METADATA (V4.3).

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-v3-sdk/docs/ai/workflow.md:17-33 | `RIPRENDERE` = re-orientation only; `PROCEED` is the only execution unlock | This turn is TIC reconciliation + questions, zero implementation |
| primebrick-v3-sdk/docs/ai/workflow.md:102-150 | TIC is empirical; open questions resolved in TIC | Transcript mining + probes below are the TIC evidence |
| transcript 2026-12-10 19:00 (V1 above) | The founding vision: AI replaces the end-user; form prefill flow; chart rendering; banal lookups; @vectorize idea; Christmas dream | The scope of the whole plan |
| transcript 19:19 (V2) | L1/L2/L3 = WebGPU-local / Docker-LLM-API / external-API placement tiers; current engine too shallow for complexity; gemma-4-12B-it-qat proved fast+precise | Corrects the earlier wrong tier hypothesis; drives Brain_Registry redesign |
| transcript 19:50 (V3) | cerebellum = pure tuning, NOT logic; assistants own the logic; AI Dashboard = flex grid 12/24 + form-builder/table-cell widgets | Fixes the plan's original wrong cerebellum-as-logic framing |
| transcript 20:20 (V4) | mattoni = US services/micro-apps; entity+metadata = 95% of everything; docs-generated = the domain knowledge; DataSheet bomb open question | The core doctrine of the engine |
| transcript 22:14 (V5) | no product code in TIC; test code + API probes + temp PoC allowed | Governs what TIC may produce |
| ai-plans/feature-ai-chat-plan.md:124-131 | Orchestrator executes tools via MCP forwarding user JWT; navigate is a client tool | Original execution model |
| COMPLETED/ai-ownership-migration-and-nats-transport.md:B3 | Inference-only pivot; tools in BE domain; callers drive via `/system/mcp/call` | Production substrate the engine extends |
| ai-plans/ai-model-cerebellum-options-analysis.md:42-53 | cerebellum panel writes per-assistant tuning (assistant_key+model+knobs) | Confirms cerebellum-as-tuning (V3.1) |
| primebrick-us-v3/docs/ai/dev-server.md:41-57 | AI :3004, BE :3001, FE :5173 | Live-probe ports |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-11 13:20 | sdk tsc+build+extract-docs | ✅ GREEN | registry/types foreign-fix landed by licensing session; compiles | scaffold compiles but is guessed content |
| 2026-12-11 15:00 UTC | implementation census | ✅ done | cerebellum/datasheet ONLY in sdk `src/cerebellum/*` + `src/types/datasheet.ts` — orphan, unexported, untested; zero `@vectorize`/generator/orchestrator anywhere | redesign after Part D (spike was written by the 12B local model pre-vision) |
| 2026-12-11 15:00 UTC | sdk tsc · ui icon tests + check | ✅ GREEN compile/test-only | sdk exit 0; ui 16/16, svelte-check 0/0 | behavioral proof post-decisions |
| 2026-12-11 15:00 UTC | live HTTP+DB probes | ⚠️ LLM runtime down | FE 200; BE 200 llm:false; AI :3004 503 llm unreachable; no `primebrick-ai-llm` container; pgvector ok; docs_kb 6874 chunks/667 docs vector(1024); no datasheet tables; ai_models 27 alive; ai_cerebellum 57 alive | runtime decision in Part D |
| 2026-12-11 15:00 UTC | browser probe FE root | ✅ partial | 24 svg/23 lucide/0 missing; 401s expected (session expired) | authenticated proof post-RED |
| 2026-12-11 16:30 UTC | vision-chain reconstruction round 1 | ✅ done | posts read; B3 pivot commit `4fa2ac0` verified; assistant keys in DB: guide(19) regex(18) json_config(16) translation(1) — **no `ai_assistants` table exists** | plan rewritten |
| 2026-12-11 16:30 UTC | embedding scope verification | ✅ facts | runtime default e5-large-instruct consumed at `embedding-provider.ts:199`, dim auto-detected 1024 = column; original ratified v1 decision MiniLM/384 (`feature-ai-chat-plan.md:23`); **switch undocumented in every plan**; `embedding_dim=384` seed dead for transformers provider (`embedding-provider.ts:193` openai-path only) | user decision: ratify+fix-doc or revisit |
| 2026-12-11 16:30 UTC | JEV identification | ✅ candidate | TypeSafe **Jev**: system-1 judgment model, typed questions (choice/score/noul/box) with probabilities at agent-loop decision points; execution stays in application code | user confirms reference+intent |
| 2026-12-11 17:15 UTC | transcript mining (905KB opencode session) | ✅ done | full extraction at `temp/transcript-ai-definitiva.txt` (1607 lines); vision verbatim embedded in this plan (V1-V5); L1/L2/L3 confirmed = placement tiers; cerebellum=tuning ratified; AI Dashboard doctrine captured; agent's open questions + user answers linked below in Part D | questions re-asked to user (this turn's output) |

> Continuation of <none> - Initial session. Ownership: Devin / SWE-2.1 Max since 2026-12-11 15:00 UTC.

## Status: 🔴 BLOCKED — vision locked verbatim; TIC open on user decisions — Plan date: 2026-12-11 17:15 UTC / 18:15 CET

| # | Task (detail level - one row per task, not per topic) | Status | When | Notes |
|---|---|---|---|---|
| 0 | GLOBAL ASSISTANT sheet standardization (DRY, no copy-paste) | ⏳ not done | - | From V1: the AI CTA sheet is "totalmente fuori standard" vs other assistant sheets — census + realign. Was missing from the original plan tasks! |
| 1 | Cerebellum core data models & registry | ⏳ partial | 2026-12-11 | SDK orphan spike exists; content guessed pre-vision (cloud models, wrong endpoints); redesign after Part D — cerebellum = TUNING layer consumption, not logic |
| 2 | `DynamicIcon` component | ✅ done | 2026-12-11 | Exists and verified — BUT transcript V3.2 says it is NOT the rendering path for this vision; keep as library asset, descope from the critical path |
| 3 | Brain registry + L1/L2/L3 placement-tier model selection | ⏳ not done | - | L1=WebGPU local, L2=Docker LLM API-based, L3=external API (V2). Must build on `ai_models` entity reality, not hardcoded cloud guesses; runtime revision question in Part D |
| 4 | `@vectorize` decorator + DataSheet write-path autowiring | ⏳ not done | - | The bomb (V4.4); value/over-engineering analysis in Part D.1 — user demanded honest open-mind evaluation |
| 5 | Engine (orchestrator) per-assistant binding | ⏳ not done | - | Assistants own logic (V3.1); the new engine is built for one assistant first, others migrate if it wins. Binding model question in Part D |
| 6 | AI Dashboard (lavagna): flex-grid canvas + widget library census | ⏳ not done | - | flex 12/24 grid (Tailwind exists), table-cell-family widgets (histogram exists), form-builder widgets for runtime construction; census of "fin dove puoi spingerti" rendering options |
| 7 | DataSheet interface (1.1) | ⏳ partial | 2026-12-11 | `src/types/datasheet.ts:9-33` orphan spike — content predates V4.6 definition; redesign: in-memory MD deterministic-prose interpolated from data, embedding-optimized |
| 8 | `@vectorize` decorator impl (1.2) | ⏳ not done | - | Must hook the dal entity-decorators/extraction chain (`primebrick-dal-v3/src/meta/entity-decorators.ts` + `entity-annotation-extract.ts` — identified in transcript) |
| 9 | DataSheetGeneratorService (2.1) | ⏳ not done | - | Entity → deterministic prose transformation |
| 10 | Prose generation logic (2.2) | ⏳ not done | - | Doctrine base: procedural-knowledge post #4 |
| 11 | Decorator→service autowiring (3.1) | ⏳ not done | - | Write-path hooks like redis cache pattern (V4.4) |
| 12 | Ingestion pipeline prototype + value verification (3.2) | ⏳ not done | - | Empirical test: does datasheet-vector retrieval beat MCP-query for the target use cases? (the honesty test of the bomb) |
| 13 | Command palette purpose definition | ⏳ not done | - | From V1: currently useless, "gli daremo uno scopo" — scope TBD |
| 14 | Close TIC user decisions (Part D) | ⏳ in progress | 2026-12-11 | Questions re-asked this turn with full explanations |
| 15 | Definitive end-user RED spec after decisions | ⏳ not done | - | Encodes user-visible result |
| 16 | TOC implementation after explicit `PROCEED` | ⏳ not done | - | Zero discovery; transcription only |
| 17 | TOC GREEN + prova del 9 end-user + ledger + commits/pushes | ⏳ not done | - | Requires live LLM runtime or ratified endpoint |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Architecture Analysis (rewritten 2026-12-11 from transcript evidence)

### What AI Definitiva IS
**Un motore RAG per reasoning e thinking che risolve compiti end-to-end e
può sostituirsi all'end-user** (V1). Not a chatbot: an agentic operating
layer. LLM necessary (Brain). Vector enables. MCP tools exist. Internal
tools TBD. AI dashboard per la resa. EXTENDS the current architecture.

### The doctrinal pillars (transcript-derived, binding)
1. **ENTITY CLASS + METADATA = 95% of everything** (V4.3). The generated
   docs in the AI module's docs-KB are already the domain knowledge —
   exceptional and complete. Reuse, never rebuild.
2. **Cerebellum = pure tuning** (V3.1): temperature/budgets/retrieval knobs
   per assistant. NOT logic. `ai_cerebellum` entity is correct as-is.
3. **Assistants own the logic** (V3.1): the new engine is built for one
   assistant first; if it proves fast and complete, the other assistants
   (guide/regex/json/translation) migrate onto it.
4. **Mattoni = US services/micro-apps** (V4.1), wired through the BE-governed
   MCP catalog (RBAC+audit per call, user-JWT identity).
5. **Placement tiers** (V2): L1 WebGPU local · L2 Docker LLM API-based ·
   L3 external API future. The brain is pluggable across tiers.
6. **AI Dashboard = the resa surface** (V3.2/V4.2): a lavagna page with a
   12/24 flex grid where the engine positions widgets (table-cell family —
   histogram exists — form-builder lineage) when no dedicated page exists.
   When a page DOES exist (leaf nav), the engine navigates/prefills instead —
   NEVER recreates entity forms.
7. **Selection-not-generation** for anything structural (guide-loop
   doctrine): the model selects entities/actions/widgets from censuses,
   never invents them.

### The DataSheet bomb (V4.4/V4.6) — the central open design question
Write-path autowired generation (like redis cache) of a deterministic-prose
in-memory MD datasheet for `@vectorize`-decorated entities → embedded →
ingested into the PG vector table. The user demands an honest evaluation:
value or over-engineering? Analysis in Part D.1.

---

## Part C — TIC empirical findings (consolidated)

1. **SDK scaffold = orphan spike written by the local 12B model BEFORE the
   vision was understood** — compiles, unexported, untested, content guessed
   (cloud brains, wrong `:8080/mcp` endpoints). Redesign, don't extend.
2. **Production substrate (what we extend):** inference-only AI microservice
   (:3004) streaming SSE; caller-driven loop (FE `use-ai-chat`) executing
   BE-governed MCP tools with user RBAC/audit; `search_docs` server-side
   over pgvector (6874 chunks/667 docs). Browser-local assistants run their
   own loops on WebGPU models with cerebellum tuning.
3. **No `ai_assistants` registry exists** — assistants are string keys +
   hardcoded loops. The entity that "defines its own orchestrator" (V3.1)
   is to be designed.
4. **Embedding reality:** e5-large-instruct/1024 runtime (undocumented
   switch from ratified MiniLM/384 — user never discussed it); dev-guide
   drifted; `embedding_dim=384` config dead for the transformers provider.
5. **LLM runtime down** — no `primebrick-ai-llm` container; blocks any
   end-user AI proof. AND the runtime itself is under revision question
   (V2: mistral.rs+Qwen3-4B today; gemma-4-12B-it-qat impressed the user).
6. **Global assistant sheet is fuori standard** (V1) — census needed
   against the standard assistant-sheet pattern.
7. **Rendering assets that exist:** histogram widget in the table-cell
   family (V4.2 mentions it), Tailwind grid utilities, form-builder
   machinery for runtime construction. No AI-canvas dashboard library yet.

---

## Part D — THE QUESTIONS, re-asked with full explanation (2026-12-11)

The transcript shows the 12B agent never actually got answers to several of
its own open points — and the user explicitly demanded honesty on some.
These are the decisions that close TIC. Each is explained with stakes and
evidence in the chat output of this turn; the answers get transcribed here.

1. **DataSheet bomb — value or over-engineering?** (user's own question
   back, with my honest analysis + the empirical verification design: the
   ingestion prototype is itself the honesty test)
2. **L2 runtime revision:** keep mistral.rs+Qwen3-4B, or evaluate
   gemma-4-12B-it-qat-class models (and possibly a different serving
   runtime) as the new default brain? What does "API BASED (capiamo se
   openai o anthropic)" mean for the contract — which API dialect do we
   standardize on?
3. **First target assistant + engine binding:** which assistant does the
   engine serve FIRST (global chat sheet is the natural candidate — it's
   also the fuori-standard one)? And the binding model: client-driven loop
   evolution vs server-side reasoning service vs per-assistant hybrid?
4. **DataSheet store:** existing `ai.docs_kb` vs new AI-owned table vs
   separate store — and which entities are phase-0 `@vectorize` candidates
   (customer/invoice/user are the transcript examples)?
5. **AI Dashboard scope in v1:** read-only leaning (V4.2 "magari solo
   read-only, lo capiamo strada facendo") — confirm v1 = read-only widgets
   only? And dedicated canvas library vs extending table-cell family?
6. **JEV confirmation:** TypeSafe Jev (system-1 typed-judgment at loop
   decision points) — the product, the pattern, or something else entirely?
7. **Embedding status quo:** ratify e5-large/1024 + fix doc drift + clean
   dead `embedding_dim`, or revisit with documented decision?
8. **Christmas scope negotiation:** what is the minimum viable "botto" by
   Dec 25 — which single end-to-end flow must work? (candidate: the banal
   lookup "mi cerchi la piva X" → answer+navigate; or the sales-trend
   dashboard rendering?)
9. **Scaffold/branch disposition:** drop the orphan SDK spike and redesign,
   on which branch?
10. **Runtime for proof:** start/repair local LLM container now (2.5GB
    download) or defer until runtime-revision decision?

---

## Part B — Execution Constraints
- No copy-paste from other frameworks; native Svelte/TS.
- Every new capability documented in local `docs/` before implementation.
- All MCP calls traceable via `traceId` in the cerebellum log.
- The engine EXTENDS the caller-driven architecture — no silent replacement
  of the B3 doctrine; evolution requires user ratification.
- TIC may produce test code, API probes, `temp/` PoC — never product code
  (V5). No TOC before Part D answers + final RED spec + explicit `PROCEED`.

---
> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive - nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` - it is the normative doc.
