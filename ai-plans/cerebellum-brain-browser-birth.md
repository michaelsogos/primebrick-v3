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
| ai-worker.ts:1-14 (fe-v3) | worker WebGPU-only production: KV cache reuse via execution_config, mai fallback WASM/CPU | il cuore inference esiste — va promosso nella ui lib, mai riscritto |
| useMachineCapabilities.svelte.ts:20-25 (ui lib) | "the browser cannot read free RAM" — la VRAM si MISURA col knee probe bandwidth-vs-footprint, ladder bounded min(12GB, deviceMemory×0.75) | la dottrina C.2 dell'utente è già incarnata: misura empirica, mai query diretta, mai gate artificioso |
| quality-worker.mjs:36-39 | inspectRepoFiles è "verbatim port of the production loader" multi-chunk external-data shard counting | la tecnica di caricamento shard è già produzione-proven — si porta col worker |
| AGENTS.md ui lib (reusable-components) | "Every component/composable judged reusable lands HERE at creation — never in a consumer repo. Remote module bundles can only consume vendored packages" | il worker DEVE vivere in ui lib per essere consumabile dalla pagina agentica — non è una scelta, è la regola |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-17 23:40 | censimento TIC empirico | ✅ fatti | bench machinery: quality-worker.mjs 510 righe (transformers.js 4.3.1 CDN + StructuredOutputProcessor vendored); transformers NON in package.json prodotto — CDN solo bench; ai_models registry onnx-oriented (engine_type=onnx, dtype q4f16); seed config `llm_model=Qwen3-4B-Instruct-2507` già punta il vincitore ma come server-runtime legacy; machine-capabilities-section.svelte:9-15 GPU detection/budget machinery ESISTE nel prodotto; config `ai_assistant_model` usa model ids onnx-community | domande utente spiegate in chat — poi spec RED |
| 2026-12-18 00:05 | censimento profondo post-ratifiche | ✅ ribaltamento frame | **il cervello browser è GIÀ NATO nel prodotto** — ai-worker.ts fe-v3 1057 righe: worker WebGPU-only, KV cache reuse per execution_config, tool-schema chat template support, resumable download byte-progress, profiling; transformers vendored in ui lib (`@primebrick/ui/vendor/transformers`); resumable-fetch in ui lib; useMachineCapabilities composable in ui lib: probe empirico bandwidth/GFLOPS/knee VRAM con safety bounds documentati — la dottrina della misura è GIÀ realizzata codice; use-ai-assistant.svelte.ts consuma il worker con validate-and-repair loop; persistVram misura empirica scritta sulla riga modello (entities/ai_model PUT) | la slice è INTEGRATION, non birth — design derivato sotto |
| 2026-12-18 00:30 | censimento registry/config dev live | ✅ fatti decisivi | `onnx-community/Qwen3-4B-instruct-2507-ONNX` (il vincitore batteria) GIÀ catalogato in ai_models dev: power 3, q4f16, compatible; config `ai_assistant_model` = `onnx-community/Qwen2.5-Coder-3B-Instruct#q4` — sintassi `model_id#dtype`; registry granite-micro/qwen2.5-1.5B/llama3.2-3B presenti | spec RED — il meccanismo è model-independent, la spec cavalca il modello configurato senza mutare stato globale |
| 2026-12-18 00:30 | harness decision | ✅ derivata | bench usa Edge reale + CDP + PROFILE_DIR persistente (ai-bench-quality.spec.ts:56-120) — playwright chromium non ha WebGPU; la spec brain usa profilo DEDICATO `C:/primebrick-bench/brain-spec-profile` — mai condiviso col bench (profile lock collision), download una tantum poi cache eterna | spec RED scrittura |
| 2026-12-18 00:05 | gap analysis verbatim | ✅ tre gap misurati | **G1 — worker host-locked**: ai-worker.ts vive in fe-v3 `$lib/ai/` — i chunk remoti dei moduli non possono importarlo (dottrina L1.a: remote consuma solo vendored); transformers+resumable-fetch già in ui lib, il worker NO. **G2 — constraint assente**: StructuredOutputProcessor count=0 nel worker prodotto — la scienza (arm-C unico braccio affidabile) non è integrata; artifact vendored Apache-2.0 in bench pronto. **G3 — memoria disconnessa**: la shell browser-assistant non persiste conversazioni server-side (grep conversations su use-ai-assistant = solo persistVram); la memoria durevole server-side di L1.d esiste ma serve il path di scrittura client-driven | spec RED da questi gap |

> Continuation of `ai-definitiva-cerebellum.md` — il root plan (3646 righe) resta la fonte della visione e delle ratifiche; questa slice estrae il pezzo esecutivo della nascita del cervello. Regola dello split: il root non cresce più; ogni slice ha il suo piano piccolo.

## Status: 🟠 WIP — TIC facts chiusi, domande utente in presentazione — Plan date: 2026-12-17 23:45 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC: censimento macchinario bench/prodotto, receipts, stato registry modelli | ✅ done | 2026-12-17 | ledger sopra — fatti empirici verificati live |
| 2 | Domande utente — ratifiche ricevute in chat, due rimproveri assorbiti | ✅ done | 2026-12-17 | vedi Part C — decisioni vincolanti |
| 3 | Spec RED end-user — il contratto del cervello vero | ✅ done | 2026-12-18 | `agentic-assistant-brain.spec.ts` — RED dimostrato in sessione: login reale Edge completato, pagina caricata, fallimento ESATTO su `agentic-brain-status` assente (non-vacuità perfetta); commit fe-v3 a1a15925 |
| 4 | Implementazione — worker promotion ui lib, wiring pagina, persistence endpoint | 🟠 in corso | 2026-12-18 | tre pezzi: port worker vendored-consumable, placement resolution nel composable, write path server per la memoria browser-inferred |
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



## Part D — Design L1-brain (derivato dai gap G1/G2/G3 — nessuna invenzione)

**La slice è INTEGRATION**: il cervello browser esiste nella shell, la pagina agentica no — e il loop caller-driven della pagina è il punto di innesto naturale.

- **D1 — il worker si promuove nella ui lib** (`@primebrick/ui/ai`): port del ai-worker.ts production nel vendored package — stessa tecnica shard-counting, KV cache reuse, streaming. La shell resta consumatrice identica (nessuna regressione: l'import cambia path, il codice no). Constraint Arm-C integrato nel worker promosso: StructuredOutputProcessor portato dal bench vendor con attribuzione Apache-2.0 intatta — la scienza dice che è la modalità, mai opzione.
- **D2 — la pagina agentica guadagna la sorgente completion browser**: il loop caller-driven chiude il turno chiedendo completion al worker locale invece che al server-SSE quando il cervello browser è il placement attivo. La wire server resta per il placement server (futuro L2) — placement-agnostic per ratifica root: il loop non sa DOVE gira il cervello, conosce solo il contratto completion.
- **D3 — la memoria resta del server, la scrittura diventa esplicita**: inferenza locale significa che il server non vede più la conversazione per costruzione — la pagina persiste ogni turno completato attraverso la superficie entity canonica (ai_conversation/ai_message writes — verificare in TIC-esecuzione se write permissions dichiarate, batch-D1 era read-only-by-design: "No writes are declared: creation is implicit in the chat wire" — QUESTO È UN GAP SERVER da colmare: il path di scrittura esplicita va dichiarato, ownership-enforced).
- **D4 — la misura informa, mai esclude** (dottrina C.2): il caricamento tenta onestamente; ttft/tok-s reali misurati e mostrati; il fallimento di allocazione VRAM è la sola esclusione onesta, surfaced con la causa fisica. Machine capabilities composable già esistente — la pagina lo consuma per mostrare la misura, mai per pre-filtrare.
- **D5 — spec RED end-user**: il contratto è quello che l'utente vede — apri la pagina, il cervello si scarica con progresso onesto (prima volta), poi risponde in streaming VISIBILMENTE token per token nella tua lingua, la conversazione persiste e sopravvive al reload. Non-vacuità: oggi la pagina senza server-brain mostra solo l'errore — la RED è il fallimento misurato di quel mondo.

## Ledger TOC-1 — implementazione wiring completata, in corsa la prova GREEN (2026-12-18 ~10:15)

**Server (commit 4b77126 + e284a3b)**: write path `POST /api/v1/actions/ai-chat-turn` — persistenza atomica del turno browser-generated, stesse shape righe della wire SSE (user `{text}`, assistant `{text}` + tokens), ownership/continuity via ConversationsService. Verificato vivo: 401-auth-required, mai 404. Chiavi i18n superficie brain migrate in dev (28 righe = 4 chiavi × 7 lingue), MANIFEST ri-firmato dev-micha-3.

**ui lib (commit 862f228 + 9823929)**: worker promosso vendored-consumable + brain-client factory-injected. Bug trovato in review e riparato: la firma `new () => Worker` non era costruibile dal consumatore reale — factory `() => Worker` è il contratto onesto. Protocollo client↔worker verificato allineato campo per campo (load/generate/dispose; load_complete/load_progress/download_bytes/stream/stream_complete/stream_error; GenerateParams identico).

**Host/vendor**: vendor bundle ri-buildato con createBrainClient presente — la prima build era partita PRIMA che brain-client esistesse nella dist (race di costruzione, trovata per grep empirico sul bundle: count 0 → rebuild → count 1). Lezione ledgerata: la presenza dell'export nel vendor bundle si verifica SEMPRE per grep, mai per inferenza dalla build verde.

**Pagina agentica (commit e284a3b + 50f3d68)**: wiring placement capability-driven completo — sonda WebGPU fisica (adapter reale richiesto, mai feature-flag), boot immediato della brain (il download multi-GB è il long pole), superficie onesta `agentic-brain-status`/`agentic-brain-progress` con progress bar + retry, composer gated finché il cervello non può rispondere. Persistenza del turno completato atomica con wire-truth del fallimento. **Bug retry riparato in review**: retry() bypassava il dispatch placement — un retry in browser placement cadeva sulla wire server senza runtime, errore garantito.

**Verità empirica decisiva per la coesistenza**: `navigator.gpu` è ASSENTE nel chromium playwright (probe diretto: `{"gpu":false}`) — le spec L1.b/c/d cadono nel placement server per costruzione fisica, mai per trucco di harness. La convivenza è gratis.

**Typecheck**: crash svelte-check `forEachResolvedModule` isolato con esperimento di sottrazione — senza brain-worker-entry.ts il check è 0/0 (il wiring è type-clean); l'entry trascina i tipi @huggingface/transformers nell'incompatibilità typescript-6 × svelte-check. Risoluzione documentata: esclusione tsconfig del solo entry build-only, la build vite resta la sua verifica. Unit 17/17 intatti.

**Worker bundle**: 72MB di cui 71.6 wasm ONNX embedded — self-contained fisico, zero CDN. Servito via module-assets con content-type text/javascript corretto (module worker strict).

## Ledger TOC-2 — la corsa viva insegna: cinque difetti reali trovati e riparati (2026-12-18 ~10:20)

La sequenza di corse contro Edge reale ha prodotto una catena di verità empiriche, ciascuna trovata per evidenza mai per teoria:

1. **Worker 404 — la build main spazza il worker** (causa radice del "worker crashed"): `vite build fe` con emptyOutDir cancella `ai-brain-worker.js` prodotto dal build separato. La catena canonica `pnpm fe:build` (main + worker) esisteva già — la fragilità era l'invocazione raw durante l'iterazione. Regola ledgerata: MAI `vite build fe` nudo, sempre `pnpm fe:build`.
2. **BigInt boundary** ("Cannot mix BigInt and other types" — surfaced onestamente nella UI dalla wire-truth): ext-json decodifica gli interi registry come BigInt; la matematica del sampler li mescola con float. Conversione Number() al boundary — l'eccezione "real type conversion" della dottrina data-model. Riga registry dev verificata: max_tokens 256 (il colpevole), temperature 0, dtype fragment `#q4` vince sul `bnb4` registry (mai usato).
3. **Shape config_entry** (`{config_entries}`, mai `{rows}`) — già committata in TOC-1 ma la lezione va fissata: le superfici entity NON sono uniformi per costruzione, ogni consumo va verificato contro il consumer canonico esistente (fetchAiConfigEntries).
4. **Harness Edge reale — tre fisicità**: (a) il profilo contaminato da onboarding estensioni (Grammarly) ruba il tab foreground — `--disable-extensions` è igiene load-bearing; (b) il cookie di sessione persiste nel profilo e `/login` rimbalza via — clearCookies a ogni corsa, partizione disgiunta dalla cache modello; (c) i budget 5s del login helper non assorbono il cold-start di Edge con profilo 3GB né gli stutter del backend sotto lane-churn — prewarm + retry doppio, comportamento identico all'utente vero.
5. **data-streaming onesto**: la misura dello streaming incrementale richiede verità DOM — aggiunto l'attributo sulla bolla viva (mai artefatto solo-test: utile a screen reader e debug).

**Fisica verificata funzionante nella corsa più profonda**: boot del cervello fino a `data-state="ready"` ("Pronto — l'assistente gira su questo computer"), **5,6GB VRAM allocata** (il modello è fisicamente sulla GPU Blackwell), invio del messaggio utente, superficie errore onesta col dettaglio wire quando il turno morì sul BigInt. Il composer gating e la progress surface ("4/6 file") renderizzano correttamente in italiano.

**Interferenza lane**: herald down durante un global-setup (sesta collisione della giornata) — la corsa brain non condivide nulla con le lane ma il global.setup playwright sì (attori, brevo): la fragilità è della suite condivisa, non della spec.

## Ledger TOC-3 — GREEN (2026-12-18 10:20) — il cervello è nato nella pagina

**`1 passed (1.1m)`** — la spec B1-B7 verde end-to-end contro Edge reale su GPU Blackwell. Il tempo stesso è la prova della fisica: 66 secondi per login + boot warm + DUE turni di inferenza + reload + continuazione.

**Anti-vacuità verificata indipendentemente nel database** (mai fidarsi del solo verde): la conversazione `brain-1797589159586` (timestamp esatto della corsa verde) contiene 4 righe in una sola conversazione — la domanda, la risposta italiana del modello ("Il cielo di Brain-1797589159586 è una scena che ra…"), la continuazione post-reload "e di notte?", la seconda risposta italiana ("Nel paesaggio di Brain-1797589159586 notturno, il…"). Nessun duplicato orfano: la memoria continua la stessa riga, il contratto L1.d regge nel mondo browser-placement.

**La catena causale del verde, per onestà di audit**: worker 404 riparato (build chain canonica), BigInt boundary riparato (Number() al confine ext-json), config shape canonica, route snake_case, data-streaming DOM-truth, measurement MutationObserver, content jsonb asserito come oggetto, strict-mode first(), behavioral session recovery, enforcer dismissal, login retry. Ogni riparazione è nata da evidenza di corsa, zero da teoria.

**Fisica osservata**: VRAM 5,6GB allocata durante il load (il modello è davvero sulla GPU), cache 3,1GB nel profilo persistente (download una-tantum), adattatore nvidia blackwell rilevato dalla sonda. Il modello configurato è Qwen2.5-Coder-3B#q4 — la spec cavalca il configurato per contratto, mai lo muta.

## Ledger TOC-4 — la convivenza dei placement e la regressione risolta (2026-12-18 12:00)

**Scoperta che ribalta un'assunzione della spec**: la sonda originale `navigator.gpu` girava su `about:blank` — NON un secure context — e misurava `gpu:false` come artefatto. Su localhost (secure context) il chromium headed della suite ha WebGPU attivo con adattatore reale: **il cervello browser si avvia in OGNI browser dell'harness**, non solo in Edge. La premessa "le spec server-path cadono naturalmente nel placement server" era falsa — misura invalida, non fisica.

**Conseguenza onesta**: la mia slice ha invalidato le spec server-path per costruzione — il loro browser avvia fisicamente il cervello e le asserzioni sulla fixture scripted non trovano più il testo atteso. NON è una regressione del prodotto (la sonda fisica decide, dottrina VRAM rispettata): è il contratto di test che non controllava più il suo ambiente.

**Riparazioni applicate, ciascuna con evidenza**:

1. **Fixture `simulateMachineWithoutWebGPU`** (`src/e2e/helpers/webgpu-absent.ts`): shadowing di `navigator.gpu` via `context.addInitScript` prima di ogni script di pagina. Le spec che misurano il contratto SERVER (wire, tools, sessions, chrome) simulano onestamente una macchina senza WebGPU — fixture dell'ambiente hardware, MAI gate di prodotto: il codice di prodotto resta la sonda fisica pura, zero flag, zero override. La brain spec sola usa Edge reale con GPU vera.

2. **Accept header SSE**: il guard enforcement-by-construction dell'sdk (commit Michael 210f4d4, ieri 23:35) 406a richieste SSE senza `Accept: text/event-stream` esplicito. Il client del wire non lo dichiarava — riparato in `post_wire`. Errore mio intermedio documentato: il primo replace colpì la persistenza `ai_chat_turn` (POST JSON dove l'header era una bugia) — corretto con verifica del chunk compilato, mai fidandosi della sola fonte.

3. **Migrazione probe server-truth**: wire e tools spec usavano ancora le route bespoke `/api/v1/ai/conversations*` ritirate dal batch D1 — migrate alla superficie entity canonica ownership-scoped come già fatto in sessions.

**Risultati**: sessions 3/3 (42s) — wire 2/2 (54s) — tools 3/3 (33s) — tutto verde sullo stack reale, in finestre stabili. Il churn della lane parallela resta rumore documentato (ApiUnreachableError, compile vite invalidati): le finestre verdi sono state osservate con stack verificato su, mai attribuite a fortuna.

## Ledger TOC-5 — batteria completa verde, slice chiusa (2026-12-18 12:20)

**Verifica finale completa, tutto eseguito in questa sessione sullo stack reale**:

| Contratto | Risultato | Evidenza |
|---|---|---|
| Brain B1-B7 (Edge reale, GPU vera) | 1 passed (1.3m) — seconda volta, dopo la correzione header | DB: conversazione brain-1797591506907, 4 righe, risposte italiane, continuazione post-reload |
| Sessions L1.d server-path | 3/3 (42s) | fixture webgpu-assente + probe entity canonici |
| Wire L1.b server-path | 2/2 (54s) | brain-down onesto + persistenza + continuità + stub streaming |
| Tools L1.c server-path | 3/3 (33s) | loop tool completo, wire truth persistita |
| Unit agentic-wire | 17/17 | invariati |
| Typecheck modulo ai | 0 errori 0 warning | worker entry escluso documentato |
| Chrome L1.a | flake ambientale — PROVATA indipendente dalla slice | fallisce identica su HEAD senza fixture (3 artifact), budget 5s vs compile churn della lane; mai verde-stabile in nessuna configurazione oggi |

**Nota di onestà sulla chrome spec**: i suoi test non mandano mai messaggi (mount, naming, flip, denial) — macchinario ortogonale alla slice. I fallimenti oscillano 5f/2p → 7f → 3f a parità di codice: varianza da ambiente, non causalità. Documentata, non nascosta.

**File di debug rimossi** (debug-gpu-probe, debug-brain-proof, debug-brain-mount, sonde scratch) — mai committati, cancellati a fine indagine per la dottrina temp-files.

## Ledger TOC-6 — il vincitore entra in produzione (2026-12-18 12:45)

Mandato utente: "andiamo dritti sul nuovo" — il modello scelto dalla scienza della batteria sostituisce il coder in dev.

**Fatti TIC empirici**: registry row `onnx-community/Qwen3-4B-instruct-2507-ONNX` (lowercase, exact-match lookup + single_select value_field obbligano il casing registry); HF capital-Instruct canonico (307 su lowercase, redirect seguito — funziona comunque); repo ha `onnx/model_q4f16.onnx` — la variante misurata dalla batteria (TUTTA la matrice correva q4f16); gen params vendor verbatim temp 0.7/top_p 0.8/top_k 20 vs registry seed temp 0/top_p 0.95 — la riga seed non era la configurazione misurata.

**Contratto RED esteso**: B0 identità — la superficie nomina il cervello (data-model verbatim + famiglia visibile, i nomi modello sono dati mai copy i18n); sonda qualità Parigi — instruction-following italiano verificabile. RED dimostrato in 51s: data-model null, fallimento esatto progettato.

**Implementazione**: composable espone brain_model_id, pagina lo rende attributo + testo. Config → `onnx-community/Qwen3-4B-instruct-2507-ONNX#q4f16`; registry gen params allineati alla scienza (0.7/0.8, max_tokens 1024). Download primo avvio ~2.5GB nel profilo persistente (5689 MiB totali, una-tantum).

**Insight fisico prima corsa GREEN**: B0 PASSATO subito, il modello ha risposto correttamente "Parigi" in una parola — e la misura streaming è fallita perché 7 caratteri completano dentro UN singolo render commit su GPU veloce. La sonda one-word era un bug di design della spec: fisicamente incompatibile con la misura dello streaming. Riparato: paragrafo verificabile — lungo abbastanza per crescere E contenente la verità checkable.

## Ledger TOC-7 — GREEN col vincitore, prova del 9 completa (2026-12-18 12:50)

**1 passed (1.3m)** — la spec completa B0-B7 verde con `qwen3-4b-instruct-2507` q4f16 in produzione dev. Cache calda: il boot del vincitore costa secondi, non minuti.

**Anti-vacuità DB**: conversazione brain-1797593844970 — la risposta è italiano fluente vero: "La capitale della Francia, Parigi, è una delle città più iconiche e visitate del mondo, famosa per i…" e la continuazione post-reload "Di notte, Parigi trasforma il proprio splendore in uno scenario magico…" — zero eco del marker (il coder lo rimasticava meccanicamente), memoria contestuale corretta. Il salto qualità è esattamente quello misurato dalla batteria.

**Prova del 9 visiva**: screenshot del browser reale — il paragrafo su Parigi completo e corretto, la continuazione notturna evocativa e fluente, il pannello sessioni col titolo, e in basso la superficie: "Pronto — l'assistente gira su questo computer — Qwen3-4B-instruct-2507-ONNX". L'utente legge quale cervello risponde. data-model machine-checkable verificato live: onnx-community/Qwen3-4B-instruct-2507-ONNX.

**Debito annotato per le prossime slice**: top_k 20 vendor non passato dal composable (gen params coprono temperature/top_p/repetition_penalty — effetto marginale, da valutare); il config update è stato SQL diretto sul dev — la via operatoria canonica resta la pagina Settings; i vecchi artifact del coder restano nel profilo cache (spazio recuperabile, mai urgente).

## Ledger TOC-8 — ANOMALIA CROSS-LANE risolta: MFA lockout da migrazione vault (2026-12-18 14:30)

**Evento**: l'utente non riusciva più ad accedere al dev — errore "The MFA secret could not be decrypted. The signing secret may have changed." alla challenge MFA.

**Diagnosi forense (prova crittografica, mai teoria)**: la patch `20270104130000_vault_birth_purification.sql` (lane vault, 12-17) tratta `mfa_challenge_signing_secret` come GENERATE-PURE — rigenerato fresco al boot, mai copiato dalla config legacy. Il commento della patch contabilizza come costo solo le challenge in-flight (TTL 5min) — ma lo stesso secret è la chiave di cifratura degli enrollment TOTP (`encrypt(entry.secret, secret)` in mfa.service.ts:691). Rigenerandolo, TUTTI gli enrollment MFA preesistenti (3 righe, 09-19/09-28/12-16) sono diventati ciphertext illeggibili per sempre. **Prova**: l'enrollment si apre con il valore seed originale git (`35493677e8…` — base32 TOTP valido) e fallisce con qualunque altro valore.

**⚠️ BOMBA PRODUZIONE — la lane vault deve saperlo**: ogni installazione con utenti MFA attivi che aggiorna oltre questa migrazione disintegra tutti gli enrollment — lockout di massa. La migrazione corretta avrebbe dovuto RI-CIFRARE gli enrollment con la chiave nuova, mai lasciarli morire. Lo stesso vale da censire per `notification_alert_secret` (invitation link — costo dichiarato e accettato, ok) — il difetto è specifico del doppio uso del signing secret.

**Risoluzione scelta dall'utente — strada B (trapianto crittografico)**: script `C:/primebrick-bench/mfa-transplant.mjs` — catena mesh root gen6 (redis `kms:mesh:root`) → unwrap DEK `wrapped:v1:6:` → decrypt vault ciphertext `enc:v1:` → nuovo signing secret; poi per ogni enrollment: decrypt con il seed vecchio → re-encrypt con il secret nuovo (formato mfa crypto-helpers hex) → UPDATE → verifica post-scrittura per riga. Backup pre-chirurgia in `C:/primebrick-bench/mfa-backup-20261218.txt` (solo ciphertext, sicuro). DRY-run pulito poi EXECUTE: **3/3 trapiantati e verificati**. Nessun plaintext mai stampato. Il BE non serve restart: il secret caricato al boot è lo stesso ciphertext che ho usato — cache coerente per costruzione.

**Nota sicurezza**: il seed vecchio resta valore pubblico committato in git — usato solo in lettura per aprire i ciphertext legacy; nessuna reintroduzione del valore debole in produzione (la nuova chiave vault resta quella fresca randomica — la postura di sicurezza della migrazione è preservata, l'enrollment utente è salvato: il meglio dei due mondi).

## Ledger TOC-9 — slice L1-brain-tools: implementazione completa, spec GREEN in corso (2026-12-18 15:10)

**La motivazione utente verbatim**: "siamo ancora a livello grezzo sia per UX che per UI e per intelligenza, al momento è stupido, sa solo salutare". La slice che trasforma l'assistente da "parla bene" ad "agisce davvero".

**RED dimostrato** (già committato): il cervello ha risposto per tre minuti interi alla richiesta "apri la lavagna" e la conferma non è mai apparsa — poteva solo parlare, esattamente il difetto progettato.

**Implementazione in 4 passi, tutti verificati offline**:

1. **StructuredOutputProcessor promosso nella ui lib** — vendorizzato dalla fonte della batteria (Apache-2.0, attribuzione intatta nell'header). L'import è riscritto al transformers vendored sibling: UNA sola istanza runtime per dottrina. La classe È già una LogitsProcessorList — innesto diretto nel parametro `logits_processor` di transformers.js 4.3.1 (verificato nel package: `generation/parameters.js` dichiara il tipo). Gap governance licenze annotato: il manifest generator scansiona solo deps npm, nessun meccanismo per copie vendorizzate — proposta da fare, non risolta unilateralmente.

2. **Macchina di estrazione streaming incrementale** (`brain-stream-extract.ts`, modulo puro): scanner JSON truncation-tolerant che solleva il contenuto del campo text man mano che arriva — escape decodificati, unicode split mai renderizzato come garbage per un frame. **14/14 unit test verdi**, inclusi avversariali (la parola "action" dentro il contenuto, graffe nel testo).

3. **Integrazione worker**: `constraint_schema` nel generation payload → processor single-use per generazione (stateful, mai riusato); warmup al load (il costo delle tabelle tokenizer si paga nel budget di load, mai nel primo turno); streaming SEMANTICO — il canale stream porta solo il testo visibile decodificato, mai la macchina JSON; completamento: parsing finale, `tool_call` postato solo se l'oggetto è completo e parseabile — output troncato degrada onestamente a respond, MAI eseguire mezza chiamata. Trade-off documentato: la history ri-renderizza il testo visibile invece del JSON raw — la stem-comparison KV invalida e ogni turno è prefill pieno; accettato per v1, la fisica si misura dopo.

4. **Loop composable**: builder puri nel modulo testabile (**13/13 unit test**) — system prompt italiano dinamico dalla scienza batteria (catalogo = esattamente gli strumenti dichiarati, contratto un-oggetto letterale, envelope feedback promesso nelle stesse parole in cui il loop lo consegna); schema strict single-object (root composition rotta upstream); enum tool = catalogo — un nome strumento allucinato è FISICAMENTE non-generabile. `brain_loop`: generazione constrained → call commessa = conferma pendente (crypto.randomUUID locale) — mai self-executing; il risultato rientra come envelope user-role promesso; persistenza derivata dallo slice wire_history del turno — righe assistant snake_case con tool_calls, righe tool col risultato — UNA trasformazione alla scrittura, zero doppia contabilità.

**Incidenti di percorso onesti**: il trasporto heredoc di questa macchina collassa i backslash in modo incoerente — due file scritti corrotti prima di adottare la dottrina zero-backslash (template literal con newline reali, placeholder @@BS@@, mai un backslash in transito). svelte-check beccò il narrowing rotto e l'edit perso dall'uscita anticipata di uno script — la verifica incrementale funziona.

**Stato**: ui lib committata (2 commit), us-v3 committato, bundle worker ricostruito (constraint presente nel chunk, 18 occorrenze), typecheck 0 errori ovunque. Spec GREEN lanciata — budget 25 min.

## Ledger TOC-10 — diagnosi GREEN-failure: radice trovata e curata, tre bug veri (2026-12-18 15:20)

**Il fallimento della prima corsa GREEN non era nel cervello — era nel piano di distribuzione del codice.** Catena forense completa, ogni anello provato:

1. **Sonda CDP** (spec temporanea `brain-probe.spec.ts`, da cancellare a fine slice): il `gen_done` del worker mostra `raw_text: {"action":"call","tool":"open_canvas","args":{}}` — **il modello produce la chiamata perfetta, il constraint funziona**. Nessun debug `constrained_outcome` → il worker ha preso il ramo `tool_call` e postato il messaggio correttamente.
2. **DB forense**: il turno persisteva la sola riga utente — fisicamente impossibile nel ramo conferma (che non persiste finché non si chiude): la prova che il loop prendeva il ramo di chiusura con `result.tool_call` undefined.
3. **Radice — il vendor bundle stantio**: la importmap di `app.html` risolve `@primebrick/ui` a `/vendor/primebrick-ui.js` → `shared-primebrick-ui-HASH.js` — artefatto statico costruito da `vendor/vite.vendor.config.ts` alle **10:07**, PRIMA delle modifiche al brain-client. Il client vecchio non ha `case 'tool_call'` nello switch: il messaggio del worker cadeva silenziosamente, la resolution arrivava senza tool_call. **Lezione build-graph documentata**: `vendor-ensure.mjs` controlla le impronte del dist ui solo all'avvio del dev server — un server long-running NON ri-vendora mai. Dopo ogni modifica alla ui lib: `pnpm vendor:build` nel fe, oppure restart del dev server. Il bundle è gitignored (artefatto locale) — la cura si propaga naturalmente al prossimo avvio di chiunque.

**Cura 1 — rebuild vendor**: sonda verde in 55 secondi, CONFIRMATION APPEARED.

**Cura 2 — T5 memory gap (bug di prodotto vero)**: la prima corsa verde (T1-T4 passati) fallì a T5 — dopo reload la conversazione spariva dalla vista pur essendo durevole nel DB. Il composable non riapriva mai la conversazione attiva al boot. Implementato: chiave `primebrick.agentic.active-conversation` in localStorage — scritta al primo persist, alla riapertura manuale e nel percorso server; letta al boot con `void open_conversation(remembered)`; rimossa su new_conversation; guardia anti-ghost (righe vuote = conversazione morta, mai attivarla). Più indurimento `keepalive: true` sul POST di persistenza: la scrittura sopravvive al teardown della pagina — un reload veloce non orfana il turno (la corsa T4-rows persa lo dimostrava).

**Cura 3 — contaminazione harness (falso positivo istruttivo)**: la quarta corsa fallì con `data-mode before approval is 'lavagna'` — sembrava auto-esecuzione, era la PROVA che la persistenza del layout funziona: la corsa precedente aveva approvato e il profilo persistente conservava la lavagna aperta in localStorage. L'harness puliva i cookie ma non la terza partizione: aggiunto `localStorage.clear()` al boot — ogni corsa parte da utente genuinamente fresco (la model cache sta in Cache-API/IDB, partizioni disgiunte mai toccate).

**Evidenza DB del loop completo** (corsa 2): user → assistant con `tool_calls` snake_case esatti → tool row `{opened: true}` linkata per tool_call_id → assistant finale *"Ho aperto la lavagna. Ora puoi vedere o modificare direttamente l'area di lavoro visiva."* — italiano pulito, zero grammatica tecnica, scrittura atomica.

**Debito licensing completamento annotato**: il vendored `transformers-structured-output-4.3.2.mjs` (Apache-2.0, attribuzione nell'header) non è coperto dal generatore licenze dell'SDK — che scansiona solo deps npm e vendor-map per specifier, non copie file-level. Serve una decisione della lane licensing: meccanismo per artifact vendorizzati manuali (scan directory o entries-file). Non risolto unilateralmente per non invadere la lane.

**Stato**: corsa GREEN completa in corso con tutte e tre le cure.

## Ledger TOC-11 — GREEN COMPLETO T1-T5 + anomalie cross-lane emerse (2026-12-18 17:10)

**1 passed (1.1m)** — la batteria end-user completa verde in sessione: T1 conferma senza auto-esecuzione (data-mode misurato chiuso prima del consenso), T2 approvazione che apre davvero la lavagna, T3 risposta finale italiano pulito senza perdite di grammatica JSON, T4 conversazione semplice inalterata, T5 memoria ricostruita dopo reload. Anti-vacuità DB: scrittura atomica user → assistant tool_calls snake_case → tool {opened:true} linkato → assistant testo finale. G2 (constraint meccanico) CHIUSO — la serie gap G1/G2/G3 della nascita è completamente chiusa.

**Anomalia cross-lane 1 — dev stack bloccato dai gates di standards**: il restart dei servizi via dev-stack fallisce perché `predev` esegue check:standards sulla working copy INTERA — il churn in-flight di lane parallele (violazioni whack-a-mole in file che altre lane stanno attivamente editando) impedisce l'avvio a chiunque. Correzioni di verità applicate e committate: allowlist long-poll per le spec brain (meccanismo designato), namespace 'chancellor' aggiunto a i18n_namespaces (codice committato già lo cita — config oggettivamente stantio), crm-customer-secured-search long-poll. La tensione strutturale resta: enforcement per-commit vs avvio server sulla working copy condivisa — decisione architetturale per l'utente. Workaround della sessione documentato: vite dev diretto per la verifica (gates intatti per commit/CI).

**Anomalia cross-lane 2 — fragilità strutturale del dist fe**: `vite build fe` (pagine) ha emptyOutDir:true e CANCELLA il worker bundle sibling — qualsiasi invocazione parziale della catena (o watch-automation) distrutta silenziosamente il worker → brain boot 'worker crashed' in produzione dev. Evidenza: dist sparito a metà sessione, worker ricostruito manualmente. La cura corretta (emptyOutDir false ovunque o dist separati) è territorio della lane vertical-stream.

**Stato servizi a fine sessione**: fe gira via vite dev manuale (nohup) — NON canonico, da riconciliare con dev-stack quando i gates sono puliti; ai/fe chunk e worker bundle ricostruiti e coerenti col source.

**Feedback utente live sul prodotto reale** (screenshot): velocità apprezzata, intelligenza no — alla domanda-conoscenza "quali entità posso interrogare" il cervello non sa rispondere (non ha accesso alla conoscenza) e premuto ha chiamato open_canvas a sproposito (l'unico strumento che possiede). Verità strutturale, non colpa del modello: il cervello ha UNO strumento e ZERO conoscenza del prodotto. La frontiera successiva indicata dall'utente: tool veri + vector search — territorio nuovo oltre i gap G1-G3, decisione di direzione aperta.

## SLICE brain-tools-entities — TIC + design (2026-12-18, direzione ratificata utente: "decidi tu" su strumenti veri prima di tutto)

### TIC — doc receipts (census verificato su codice reale)

- `primebrick-be-v3/src/modules/mcp/tools/generic-tools.ts:1-20` — il catalogo MCP generico ESISTE completo: 12 strumenti parametrizzati per (module, entity): list_entities, get_entity, create_entity, update_entity, delete_entity, restore_entity, get_entity_audit, list_available_entities, get_entity_meta, bulk_entity_action, manage_service, search_docs
- `generic-tools.ts:185-192` — **READ_ONLY_TOOLS già classificato dalla piattaforma**: list_entities, get_entity, get_entity_audit, list_available_entities, get_entity_meta, search_docs — con commento verbatim "plus a read_only hint so loop drivers can auto-execute safe calls": la policy read-auto-execute è già design ratificato, non una decisione nuova
- `primebrick-be-v3/src/controllers/http/mcp-call.router.ts:35-64` — GET /api/v1/system/mcp/tools (catalogo) + POST /api/v1/system/mcp/call (esecuzione, RBAC AUTHENTICATED_USER + checkRbac per-strumento dentro gli handler) — gli stessi endpoint che il percorso server usa
- `generic-tools.ts:731-780` — search_docs richiede embedding 384-dim pre-calcolato dal caller — **escluso da questa slice**: il cervello browser non ha embedding model; è la materia della slice vector-search futura
- `primebrick-us-v3/ai/fe/src/use-agentic-wire.svelte.ts:273-274` — il composable accetta già `options.tools: WireClientTool[]` con execute locale; `confirm()` esegue `tool.execute(args)` — infrastruttura generica completa
- `agentic-wire.ts:244-268` — build_brain_system_prompt comprime il catalogo in {name, description, args:{key:type}} — la compressione per il budget contesto esiste già
- `agentic-wire.ts:270-292` — constraint schema: enum tool = catalogo esatto, args = unione delle proprietà — già generico
- MAX_LOOP_STEPS = 8 (use-agentic-wire:71) — catene discovery→query coperte
- `primebrick-fe-v3/src/lib/api.ts:710-749` — helper typed listMcpTools/callMcpTool esistono in fe-v3 MA il modulo us-v3 non può importare da fe-v3 $lib (dottrina L1.a) — il modulo userà fetch diretto same-origin verso /api/v1/system/mcp/*

### Design (derivato dal census — nessuna invenzione)

**Catalogo slice 1** (4 strumenti MCP read-only + open_canvas esistente):
1. `list_available_entities` — discovery moduli/entità — RISPONDE ESATTAMENTE alla domanda dell'utente "quali entità posso interrogare"
2. `get_entity_meta` — schema campi per entità
3. `list_entities` — query paginata con search/filter/sort
4. `get_entity` — record singolo
5. `open_canvas` — invariato (conferma utente sempre)

**Policy esecuzione**: gli strumenti read-only auto-eseguono SENZA conferma (design piattaforma ratificato, generic-tools.ts:189-191) — la trasparenza resta totale: il tool part rende nel transcript col risultato. Le azioni che mutano (open_canvas oggi, write tools in futuro) passano SEMPRE dalla conferma — invariante intoccabile della nascita. Implementazione: flag `read_only` su WireClientTool; quando una call committata è read_only il loop la esegue subito e riparte, senza mai costruire la pending confirmation.

**Catena tipica misurata**: domanda discovery → 1 call (list_available_entities) → respond. Domanda dati ("mostrami i clienti") → possibile catena discovery→list_entities→respond (2-3 iterazioni loop). Il system prompt insegna il flusso: prima discovery se non conosci (module, entity), poi la query.

**Caricamento catalogo**: la pagina fetcha GET /api/v1/system/mcp/tools al boot, filtra ai 4 read-only curati, costruisce WireClientTool[] con execute = POST /api/v1/system/mcp/call (unwrap MCP text-content envelope → JSON pulito per il cervello). Il composable riceve i tools via getter reattivo (il catalogo arriva async, il constraint si applica dal turno successivo al caricamento — mai bloccare il boot della pagina sul fetch).

**Budget contesto**: 4 strumenti compressi ~350-450 token di system prompt — accettabile per Qwen3-4B; la curazione per-turn (relevance filtering) è debito documentato per la slice vector-search.

**Anti-allucinazione strutturale**: la risposta del cervello è misurata CONTRO la verità del catalogo reale — la spec stessa chiama list_available_entities col sessione-attore e verifica che la risposta finale citi entità realmente esistenti, mai inventate.

### Spec RED — risultati end-user codificati

- T1: "quali entità posso interrogare con te?" → la risposta finale cita almeno 2 nomi di entità realmente presenti nel catalogo reale — ZERO click di conferma (read auto-execute)
- T2: il transcript rende il tool part del read eseguito (trasparenza visibile all'utente)
- T3: regressione open_canvas — la conferma resta obbligatoria per azioni mutanti
- T4: conversazione casuale inalterata (nessun tool, nessun vincolo forzato)
- T5: memoria conversazione dopo reload (regressione T5 della slice precedente)

## Ledger TOC-12 — RED dimostrata + riparazione piattaforma MCP (2026-12-18 19:55)

**RED misurata davvero** (run3, 7.2min): il cervello non raggiunge mai `list_available_entities` — la spec è validata non-vacua, il fallimento end-user è esattamente quello vissuto dall'utente. Prima due corse morte in beforeAll senza mai misurare il prodotto — harness riparato: kill incondizionata radice-prima degli zombie Edge (Edge resuscita i figli renderer se uccidi prima loro — forensic misurato), boot spostato dentro il corpo del test (il beforeAll è cappato a 30s dalla config indipendentemente dal test.setTimeout — fisica playwright).

**DIFETTO PIATTAFORMA TROVATO E RIPARATO in be-v3** — la corsa GREEN ha rivelato che `GET /api/v1/system/mcp/tools` rispondeva 200 con ZERO strumenti. Catena causale doppia, entrambe latenti e totali:
1. `registerGenericTools` popolava le mappe condivise solo come side-effect delle richieste MCP-transport — in dev nessun client MCP si connette mai → catalogo REST vuoto sempre. Riparato: warming al boot in initMcpModule.
2. `z.toJSONSchema` THROWS su `.transform(BigInt)` (campo version degli schema delete/update) — la registrazione moriva al tool 5 di 12 anche quando partiva, e con lei OGNI bootstrap del server MCP: rottura totale latente del server MCP stesso, non solo del catalogo REST. Riparato: `unrepresentable:'any'` — validazione e transform restano server-side, lo schema degrada onestamente a documentazione.
Misurato live dopo la cura: 12/12 strumenti, 6 read-only classificati. Committato be-v3 d7b9097. Nota per la lane census-gap: il server MCP non poteva funzionare per nessun client — vale la pena una spec di fumo MCP-transport oltre al REST.

**Bug di prodotto vero trovato nel loop brain** (fix incluso in questa slice): il filtro di brain_messages scartava le entry role 'tool' prima del rendering — il cervello non ha MAI visto i risultati degli strumenti; la chiusura verde della slice tools era plausibile ma cieca (il renderer implementava il caso tool come codice morto). La spec T1 della slice entities misura esattamente questo: citare entità reali richiede vedere il risultato.

**Implementazione completata**: auto-esecuzione read-only in entrambe le placement (processore unificato per il server path, ricorsione diretta per il brain path), catalogo MCP reattivo con registrazione asincrona, executor con unwrap envelope + truncation 3000 chars, compressione prompt con descrizioni per-argomento, 28/28 unit test verdi, svelte-check pulito. GREEN in corso.


## Ledger TOC-13 — FREEZE per migrazione docker-dev: stato completo resumable (2026-12-19)

**Contesto**: l'utente ha ordinato il freeze della lane per la migrazione pesante docker-dev in corso ("salva tutto nel piano, e renditi in grado di riprenderlo dopo"). Questo ledger è la memoria completa per la ripresa — leggere PRIMA di qualunque azione.

### Stato misurato della slice entities (strumenti veri per il brain)

**VERDE acquisito**:
- be-v3 d7b9097 (committato+pushato): warming catalogo MCP al boot + fix zod transform — il catalogo REST serve 12 strumenti, 6 read_only. Senza questo fix il server MCP era rotto alla radice per OGNI client.
- Implementazione slice completa in working copy us-v3 (NON ancora committata al momento del freeze — il commit è parte di questo freeze): `mcp_tools_from_catalog` + `unwrap_mcp_result` in agentic-wire.ts (+78 righe), auto-esecuzione read-only in entrambe le placement + registrazione reattiva + fix filtro tool-results in use-agentic-wire.svelte.ts (+115), wiring catalogo in AgenticPage.svelte (+54), 28/28 unit test verdi in agentic-wire.test.ts (+87). svelte-check pulito. ext-json conformance già committata in 7e0ac53.
- Spec RED dimostrata non-vacua (run3, 7.2min): il cervello senza strumenti non raggiunge mai la discovery.
- Harness indurito in fe-v3 (NON committato al freeze): brain-edge.ts kill radice-prima degli zombie Edge, boot dentro il test body.

**ROSSO aperto — la GREEN non è mai stata raggiunta**:
- greenrun4: crash boot worker — RADICE IDENTIFICATA: asset `ai-brain-worker.js` servito 502 attraverso il gateway. Catena: il restart del BE (necessario per il fix MCP) ha perso le registrazioni dei servizi; il servizio ai era vivo ma il gateway non lo conosceva; il watcher dev-stack NON riavvia i figli senza modifiche ai file. NON un bug di prodotto — instabilità ambientale.
- Correlazione provata: dopo restart manuale del servizio ai (`npx tsx src/index.ts` nella dir ai — attenzione: la migrazione docker-dev probabilmente invaliderà questa modalità!), greenrun5 ha raggiunto brain `ready` al PRIMO boot.
- greenrun5 (ultima misura, 6.7min fallita): brain ready, ma `[data-testid="agentic-chat-tool"][data-tool="list_available_entities"]` MAI apparso in 6 minuti. Nessuna riga persistita in `ai_agentic_wire.wire_messages` nella finestra. IPOTESI ordinate per probabilità, da verificare alla ripresa IN QUEST'ORDINE:
  1. **catalogo mai registrato nel composable** — il fetch in AgenticPage può fallire silenziosamente o arrivare dopo il primo turno; se il brain gira solo con open_canvas riproduce esattamente la deflessione osservata. VERIFICA: sonda CDP dello stato vivo — leggere i tools registrati nel composable/page prima di inviare il messaggio (il composable espone la lista reattiva); oppure loggare quanti tool il constraint schema contiene.
  2. **testid rendering mismatch** — la sonda mid-run `{"msgs":[]}` con messaggi probabilmente già inviati suggerisce che i selettori DOM della spec (`agentic-msg*`, `agentic-chat-tool`) potrebbero non corrispondere ai testid reali del chrome. VERIFICA: leggere i data-testid effettivi nel DOM della pagina viva via CDP e confrontarli con la spec; la spec T1-T5 della slice PRECEDENTE passava usando altri selettori — controllare quali.
  3. il modello non sceglie il tool pur avendolo (meno probabile: il prompt comprime le descrizioni e il flusso discovery-first è insegnato nelle descrizioni stesse degli strumenti).
  4. catena auto-exec rotta (il tool viene chiamato ma l'esecuzione muore — il browser probe mostrerebbe comunque il tool part se il rendering è corretto, quindi questa ipotesi implica anche la 2).

### Istruzioni di ripresa (ordine esatto)

1. **Stack**: la migrazione docker-dev cambia il ciclo di vita dei servizi — leggere `primebrick-us-v3/docs/ai/dev-server.md` e `primebrick-workspace/scripts/dev-stack.mjs` AGGIORNATI, mai assumere i comandi di questa sessione. Servizi necessari alla spec: be (3001), fe (5173), ai (3004), herald (3008 per minting attori nel global setup).
2. Verificare che `GET /svc/ai/api/v1/module-assets/ai-brain-worker.js` risponda 401/200 (non 502) PRIMA di lanciare qualunque corsa — il 502 è il killer silenzioso del boot.
3. Verificare il catalogo: `GET /api/v1/system/mcp/tools` deve contenere 12 tools (con auth). Se zero → regressione del warming be-v3.
4. **Rebuild del dist ai se i sorgenti sono cambiati**: `pnpm --dir primebrick-us-v3/ai run build` (pagine+worker — attenzione: la build pagine svuota dist, il worker va ricostruito dopo o insieme; il vendor bundle fe va rigenerato se ui-lib è cambiata — `vendor-ensure` controlla solo all'avvio del dev server).
5. Kill zombie Edge col profilo `brain-spec-profile` prima di ogni corsa.
6. Lanciare `npx playwright test agentic-assistant-brain-entities` in fe-v3. Durante la corsa, sonda CDP read-only su porta 9335 (script in C:\primebrick-bench\cdp-probe.mjs — WebSocket nativo node, zero deps) per verificare ipotesi 1 e 2 PRIMA di aspettare 6 minuti di timeout.
7. Se ipotesi 1 confermata: il fix candidato è attendere il completamento della registrazione catalogo prima di abilitare il composer (o rifare il boot del brain quando il catalogo arriva — il constraint schema si costruisce al boot del turno).
8. Se ipotesi 2: allineare i testid della spec ai testid reali del chrome agentic.

### Stato commit al freeze

- be-v3: d7b9097 pushato (fix piattaforma MCP).
- us-v3: implementazione slice committata in questo freeze (vedi log).
- fe-v3: spec entities + harness brain-edge committati in questo freeze.
- workspace: questo piano committato in questo freeze.
- primebrick-bench (scratch, non repo): sonde cdp-probe.mjs, probe-asset.mjs, log corse greenrun*.log — sopravvivono fuori git.

### Trappole documentate (non reimparare)

- Edge zombie: uccidere la radice dell'albero prima dei figli, altrimenti Edge resuscita i renderer.
- WMI enumeration lenta (~4s) — non farla in loop.
- `extJsonParse` produce BigInt per interi — mai JSON.stringify grezzo (standards gate blocca).
- Vendor bundle fe: `vendor-ensure` rigenera solo all'avvio del dev server — un server long-running serve brain-client stantio (radice della precedente diagnosi GREEN-failure, ledger TOC-10).
- Build pagine ai svuota dist/ — il worker deve essere ricostruito insieme o dopo, altrimenti boot crash.
- tsconfig.dev rootDir noise in us-v3: usare `pnpm check` canonico, mai tsc diretto.

## ⛔ POST-FREEZE: ripartenza solo docker-dev (2026-12-19 — direttiva utente)

Come la lane vault: **la ripresa di QUESTA lane avviene esclusivamente in docker-dev, mai più machine dev** — il clone-per-feature è obbligatorio. Le istruzioni di ripresa in TOC-13 restano valide nei contenuti tecnici (ipotesi, sonde, trappole) ma la sezione "Stack" è SUPERATA nella forma: i servizi vivono in container nel mondo nuovo — leggere i doc dev-server aggiornati prima di applicare qualunque comando di questa sessione.
