# Cerebellum — Brain birth: il cervello vero nel browser (slice L1-brain)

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
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| ai-definitiva-cerebellum.md:75-82 (V2 transcript verbatim) | L1/L2/L3 = inference PLACEMENT tiers: L1 WebGPU browser-local, L2 Docker-LLM API, L3 external API — NON model-size tiers | lo slice è il tier L1 — il cervello nel browser, mai un tier diverso mascherato |
| ai-definitiva-cerebellum.md:268 (D3 ratifica 2026-12-12) | "D3: thinking swap yes but L2-postponed — FOCUS L1: WebGPU substrate EXISTS (transformers.js 4.3.1, worker inference running); browser-resident loop, native-RBAC tool path, thin server persistence API, L2 deferred" | la direzione è ratificata e vincolante: browser-first, L2 docker rimandato — non si riapre senza contro-decisione utente |
| ai-definitiva-cerebellum.md:269 (J.6) | "orchestration is the work, L1 birth + L2 reuse via placement-agnostic design" | il loop deve nascere placement-agnostic: il cervello è una sorgente di completion intercambiabile, mai hardwired |
| cross-family-final-report.md §4 (C:/primebrick-bench/results/) | raccomandazione produzione: qwen3-4b-instruct-2507 riferimento (99% totale, arm-C 100%, ttft 338ms, 57.5 tok/s, IT97/EN100); gemma-4-e2b-nothink candidato leggero (arm-C 100%, 2B); integrazione = arm-C constraint meccanico | la scienza ha già deciso il modello e la modalità — non è una domanda aperta, è un receipt |
| cross-family-final-report.md §3.1 | il constraint meccanico (StructuredOutputProcessor) rende la struttura incondizionata indipendentemente dal training — arm-C unico braccio affidabile | il machinario del constraint è parte del prodotto, non opzione |
| transformers-structured-output-4.3.2.mjs:1-8 (bench vendor) | Apache-2.0 (c) Hugging Face — vendored artifact, "bench-only measurement glue, not shipped product code" | licenza compatibile col prodotto; va promosso da bench-glue a codice prodotto con la stessa attribuzione |
| ai-definitiva-cerebellum.md:2961 | la lavagna agentica e l'AI Dashboard sono la stessa superficie concettuale | nessun attrito con questa slice — il cervello serve entrambe |
| use-agentic-wire.svelte.ts (as-built L1.c) | il loop è CALLER-DRIVEN: la pagina possiede il loop, il server fa una completion alla volta | il cervello browser si innesta naturalmente: la sorgente di completion si scambia, il loop resta |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-17 23:40 | censimento TIC empirico | ✅ fatti | bench machinery: quality-worker.mjs 510 righe (transformers.js 4.3.1 CDN + StructuredOutputProcessor vendored); transformers NON in package.json prodotto — CDN solo bench; ai_models registry onnx-oriented (engine_type=onnx, dtype q4f16); seed config `llm_model=Qwen3-4B-Instruct-2507` già punta il vincitore ma come server-runtime legacy; machine-capabilities-section.svelte:9-15 GPU detection/budget machinery ESISTE nel prodotto; config `ai_assistant_model` usa model ids onnx-community | domande utente spiegate in chat — poi spec RED |

> Continuation of `ai-definitiva-cerebellum.md` — il root plan (3646 righe) resta la fonte della visione e delle ratifiche; questa slice estrae il pezzo esecutivo della nascita del cervello. Regola dello split: il root non cresce più; ogni slice ha il suo piano piccolo.

## Status: 🟠 WIP — TIC facts chiusi, domande utente in presentazione — Plan date: 2026-12-17 23:45 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC: censimento macchinario bench/prodotto, receipts, stato registry modelli | ✅ done | 2026-12-17 | ledger sopra — fatti empirici verificati live |
| 2 | Domande utente — ratifiche ricevute in chat, due rimproveri assorbiti | ✅ done | 2026-12-17 | vedi Part C — decisioni vincolanti |
| 3 | Spec RED end-user — il contratto del cervello vero | ⏳ not done | — | dopo ratifiche |
| 4 | Implementazione | ⏳ not done | — | |
| 5 | Spec GREEN in sessione + prova del 9 browser | ⏳ not done | — | |
| 6 | Ledger + commit + push | ⏳ not done | — | ogni turno, TIC incluso |

---

## Part A — Lo stato misurato del mondo (perché questa slice esiste)

La pagina agentica è completa e provata end-to-end (L1.a-d verdi): wire, tool loop governato, memoria durevole. **Ma non ha mai parlato con un cervello vero** — ogni verifica usa uno stub OpenAI-compatible scripted perché in dev non esiste runtime di inferenza attivo. La batteria qualità (conclusa 2026-12-16, 17 righe × fino a 72 celle) ha misurato in-browser, sullo stesso stack che il prodotto userebbe, quale modello regge il tool-use agentico: **qwen3-4b-instruct-2507 vince con margine** e il constraint meccanico è la modalità di integrazione. La scienza è chiusa — resta la nascita nel prodotto.

## Part B — I macchinari che già esistono (censimento TIC)

1. **quality-worker.mjs** (bench, 510 righe): caricamento modello ONNX q4f16 via transformers.js 4.3.1 in Web Worker WebGPU, generazione con constraint strutturale, streaming token. È il cuore del cervello browser — ma è glue da laboratorio: CDN import, zero gestione errori prodotto, zero progress UI.
2. **StructuredOutputProcessor** vendored: il constraint meccanico della scienza — Apache-2.0 HF, promovibile.
3. **ai_models registry** (canonica entity): già onnx-oriented con dtype/vram/download_size/kv arithmetic — la pagina AI Models esiste con import sheet.
4. **machine-capabilities-section**: detection GPU + budget power-level nel prodotto.
5. **La pagina agentica possiede già il loop** (caller-driven L1.c): la sorgente completion è il punto di innesto — server-SSE oggi, browser-inference domani, stesso loop.

## Part C — DECISIONI VINCOLANTI (ratificate in chat 2026-12-17 23:50 — mai riaprire senza contro-decisione)

**C.1 — Distribuzione**: i browser scaricano da HuggingFace direttamente. Verbatim utente: "è già così da sempre, che me lo chiedi a fare" — la domanda era una non-domanda: il bench ha sempre lavorato così, il prodotto eredita. Rimprovero assorbito: mai chiedere ciò che il sistema già è.

**C.2 — Vincolo hardware — la dottrina della misura (verbatim utente, vincolante)**: "non è una regola, non ci sono constraints se non dati dalla FREE VRAM". Espansione del primo giro: "abbiamo un misuratore di potenza della macchina! miglioriamo quello con altre misurazioni (t, tk/s, etc.) se serve ma potenza macchina e potenza modello sono ortogonali, nella teoria un modello 4 va su una macchina 5 ma non il contrario". Sintesi operativa vincolante:
- **NESSUN gate artificioso**: mai "serve una GPU di classe X", mai power-level come blocco, mai feature-detection come rifiuto.
- **L'UNICO vincolo duro è fisico**: la VRAM libera. Se il modello ci sta, gira — magari lento, ma gira, e la lentezza è un dato misurato mostrato all'utente, non un divieto.
- **La potenza si MISURA, non si presume**: ttft, tok/s — il misuratore di macchina esistente (machine-capabilities) va migliorato con misurazioni reali se serve. La misura informa l'utente, non lo esclude.
- Conseguenza di design: il caricamento deve provare onestamente — se l'allocazione fallisce per memoria, l'errore onesto dice quello ("il modello non entra nella memoria video libera"), mai una pre-esclusione a priori.

**C.3 — Scope**: "si lavora comunque a turni" — la scomposizione in turni è il metodo, non una decisione. Rimprovero assorbito: lo scope non si chiede, si esegue a turni governed.

## Part C.bis — Implicazioni di design derivate (dalle ratifiche, mai inventate)

1. Il worker prodotto tenta il caricamento del modello scelto SENZA pre-gate; il fallimento di allocazione è la sola esclusione onesta, surfaced all'utente con la causa fisica.
2. La misura di potenza (ttft/tok-s reali) è parte dell'esperienza: l'utente vede quanto è veloce il suo cervello sulla sua macchina — informazione, non giudizio.
3. WebGPU assente del tutto (browser senza API): non è un "computer lento", è l'impossibilità fisica della classe — il messaggio onesto è diverso ("il browser non supporta WebGPU") e resta degradazione senza fallback (L2 deferred per ratifica root).

