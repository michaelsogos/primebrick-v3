# Feature — AI governance compliance: EU AI Act, ISO/IEC 42001/23894/42005, NIST AI RMF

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

## ⚠️ DOTTRINA VERITÀ — BINDING, verbatim utente 2026-12-18 (mai riaprire)

> "tutto quello che abbiamo fatto è vero, TU DEVI SMETTERLA DI ROMPERE IL
> CAZZO, SE C'È UN PIANO O UN CODICE ALLORA È IN ROADMAP E QUINDI ASSUNTO
> PER VERO!!! NON È VERO QUANDO NON ESISTE PROPRIO O È BUCATO E NON C'È UN
> PIANO O UNA REMEDIATION IN ATTO, QUELLO SOLO È KO!"

| stato reale | verdict |
|---|---|
| esiste e funziona | VERO |
| esiste un piano o il codice (anche incompleto) | **in roadmap → ASSUNTO PER VERO** |
| non esiste proprio | KO — fabrication |
| esiste ma è bucato E non c'è piano né remediation in atto | KO — fabrication |
| esiste ma è bucato MA c'è piano/remediation attivo | in roadmap → VERO |

## ⚠️ FRAMING BINDING — PrimeBrick è l'abilitatore, mai la promessa

PrimeBrick contiene i meccanismi senza i quali il prodotto del deployer non
sarebbe nemmeno certificabile/abitabile sotto AI governance. Gli artefatti
organizzativi (policy aziendali, ruoli, processi del deployer) sono fuori
contesto: la piattaforma produce i meccanismi e l'evidenza, il deployer li
adotta. Verbatim utente 2026-12-18: "noi supportiamo cose che altrimenti
renderebbero il prodotto non certificabile !! che è peggio!"

---

## 🧭 COLD START — sessione vergine: leggi QUESTO per primo

Questo piano è un **draft seed** scritto il 2026-12-18 su richiesta esplicita
dell'utente ("approfondiamo, mi piace, portiamolo anche in un piano dedicato
per coprire il delta"). La TIC approfondita è il tuo primo lavoro.

### Reading order obbligatorio

1. `primebrick-us-v3/docs/ai/workflow.md` (canonico del repo AI) — ogni turno.
2. Questo file, tutto.
3. `primebrick-us-v3/ai/docs/dev-guide/index.mdx` — il contratto architetturale
   dell'AI service (inference-only, caller-driven loop, redaction, telemetry).
4. `primebrick-us-v3/ai/docs/user-guide/index.mdx` — il contratto utente
   (permessi, audit, privacy conversazioni).
5. `ai-plans/ai-definitiva-cerebellum.md` — il piano madre del brain/agentic
   wire (lane parallela attiva: MAI editare il suo territorio, consumare).
6. Fonti legali ufficiali fresche (la TIC le ri-legge — NON fidarti di questo
   seed per il testo di legge):
   - EUR-Lex `32024R1689` **versione consolidata corrente** — il testo è stato
     emendato dal Regolamento (UE) 2026/1744 (consolidato 27-07-2026). Leggere
     la versione consolidata, mai solo il testo 2024 originale.
   - ISO/IEC 42001:2023, ISO/IEC 23894:2023, ISO/IEC 42005:2025 (pagine ISO).
   - NIST AI 100-1 (AI RMF 1.0, gennaio 2023).

### Domande aperte che la TIC deve chiudere con l'utente (una alla volta)

Non indovinare mai. Le candidate sono in Parte C — la TIC le verifica e le
prioritizza.

---

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-us-v3/ai/docs/dev-guide/index.mdx:13-17` | AI service è inference-only; il caller possiede il loop | architettura seed vincolante — mai ridisegnare |
| `feature-website-compliance-pages.md` Part I6 | censimento AI governance completo 2026-12-18 | fonte evidence di questo seed |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 11:05 UTC | draft seed scritto nella lane website-compliance-pages su richiesta utente | ✅ done | questo file | TIC-1: applicabilità AI Act + ruolo provider/deployer |

## Status: 🟠 TIC SEED — draft pronto; TIC approfondita da fare — Plan date: 2026-12-18 11:05 UTC / 12:05 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC-1: applicabilità EU AI Act — ruolo di Primebrick (provider? deployer-enabler?), classificazione rischio dell'assistant piattaforma, date applicative correnti post-emendamento 2026 | ⏳ not done | — | leggere testo consolidato EUR-Lex, mai il 2024 originale |
| 2 | TIC-2: gap analysis ISO/IEC 42001 (AIMS) — quali meccanismi piattaforma servono perché il deployer possa costruire il suo AIMS | ⏳ not done | — | software ≠ management system: perimetro meccanismi |
| 3 | TIC-3: ISO/IEC 42005 impact assessment — machinery/artefatti che la piattaforma può produrre (assessment template vivo, evidence auto-popolata?) | ⏳ not done | — | candidato differenziante forte |
| 4 | TIC-4: delta implementativi (Parte C) ordinati e ratificati dall'utente | ⏳ not done | — | poi wrapper standard per milestone |
| 5 | Verità pubblica: contenuto AI governance per lane website-compliance-pages | ⏳ not done | — | il sito assume-per-vero ciò che questo piano copre |

---

## Parte A — Semi tecnici FORTI già esistenti (mai re-inventare)

Evidenza verificata file:line il 2026-12-18 nella lane compliance-pages.

1. **Inference-only architecture**: il servizio AI non esegue tool applicativi;
   emette `client-tool-call` SSE events e si ferma. Il caller (frontend)
   possiede il loop (`ai/docs/dev-guide/index.mdx:13-17`, `:57-77`).
2. **Human-in-the-loop per costruzione**: ogni azione diventa conferma
   pendente — "the action never executes itself: the user confirms or
   declines, always" (`primebrick-us-v3/ai/fe/src/use-agentic-wire.svelte.ts:18-27`);
   loop bounded a 8 step (`:65-68`); pending queue a stream close (`:617-628`);
   confirm esegue localmente, decline è first-class result (`:687-718`).
   E2E persistente: `primebrick-fe-v3/src/e2e/agentic-assistant-tools.spec.ts:188-242`.
3. **Ownership-scoped conversations**: `created_by` owner enforcement +
   cascade atomico (`conversations.service.ts:77-96`, `:191-210`).
4. **Sovereignty by default**: LLM default locale self-hosted (mistral.rs,
   Qwen3-4B-Instruct); endpoint OpenAI-compatible opzionale
   (`dev-guide/index.mdx:314-322`).
5. **PII redaction opzionale** pre-cloud-LLM: email/phone/card one-way
   (`ai/src/services/redaction.ts:1-18`, `:31-33`, `:47-87`). ATTENZIONE:
   live config censita `redact_pii=false` — controllo disponibile, non
   default enforced. Decisione di posture aperta per la TIC.
6. **Telemetry per-request**: model, tokens, tool steps, RAG hits, latency,
   errors (`dev-guide/index.mdx:219-235`); feedback thumbs (`:237-247`).
   ATTENZIONE: `ai_telemetry` senza retention enforcement — consuma B2
   retention-matrix (lane privacy, mai duplicare).
7. **Rate limiting** per-user, opzionalmente distribuito Redis (`:143-156`).
8. **RAG grounded** su docs prodotto via pgvector/HNSW + `search_docs`
   (`:43-77`).
9. **MCP governance** (lane separata): `/mcp` endpoint con OAuth 2.1/DCR/PKCE,
   11 generic entity tools, permessi del chiamante.

## Parte B — Il delta (cosa manca per la governance)

Nessuna evidenza first-party esistente di: EU AI Act, ISO 42001, ISO 23894,
ISO 42005, NIST AI RMF — censimento grep 2026-12-18, zero occorrenze nei
repo prodotto/docs/website fuori dai piani.

Delta candidati (la TIC li verifica/prioritizza):

### B.1 Legal/applicabilità
- Analisi ruolo: Primebrick è "provider" di un AI system? Il brick AI del
  deployer cambia la classificazione? Il modello locale di default vs cloud
  cambia gli obblighi? (AI Act Art. 3 definizioni — leggere consolidato.)
- Classificazione rischio dell'assistant piattaforma: quasi certamente NON
  high-risk di per sé, ma un brick che lo usa in dominio Annex III (es.
  HR, education, critical infrastructure) eredita obblighi — il meccanismo
  piattaforma deve essere pronto.
- Art. 50 trasparenza: sistemi che interagiscono con persone naturali devono
  informare che è un AI system. Verificare stato attuale UX disclosure
  dell'assistant (probabilmente evidente ma mai auditato come requisito).
- Date applicative post-emendamento 2026/1744: molte scadenze sono cambiate —
  la TIC legge il consolidato e produce la timeline corretta.

### B.2 Machinery candidati (perimetro piattaforma — brainstorming NON ratificato)
- **Model registry/inventory**: catalogo dichiarativo dei modelli configurabili
  con metadata (provider, versione, capabilities, data-flow locale/cloud) —
  oggi la config è libera in `ai.config_entries`.
- **AI system impact assessment machinery** (ISO/IEC 42005): template vivo +
  evidence auto-popolata dal sistema (quale modello, quale data-flow,
  conferme umane, redaction state) — differenziante potenziale enorme.
- **Transparency layer enforcement**: dichiarazione brick-level "questo brick
  espone interazione AI" → disclosure automatica uniforme, mai per-pagina.
- **Human-oversight evidence**: il confirmation gate esiste — l'evidenza
  auditata delle conferme/rifiuti come artifact queryable (chi ha approvato
  cosa, quando, con quale input del modello).
- **AI incident/misuse logging**: categoria eventi dedicata oltre telemetry.
- **Redaction posture**: default/onboarding decision — enforced per cloud
  endpoints? brick-level override? (attenzione: redaction è lossy one-way,
  la UX deve essere onesta).
- **Evaluation/bias/robustness harness**: test harness per output quality
  per brick AI — esplorare; forse fuori scope piattaforma, forse no.
- **Data governance per RAG**: provenienza/chunking/citazioni già esistono
  parzialmente — formalizzare come evidence.

### B.3 Standard/framework mapping (output documentale+machinery)
- ISO/IEC 42001: quali meccanismi piattaforma alimentano l'AIMS del deployer
  (inventory, oversight evidence, incident log, telemetry retention).
- ISO/IEC 23894: risk management integration — la piattaforma può produrre
  risk-evidence, non il risk process.
- NIST AI RMF: mappa delle 7 caratteristiche trustworthy AI verso meccanismi
  concreti esistenti/mancanti.

## Parte C — Vincoli di coordinamento

1. **Lane cerebellum/agentic attiva** (`ai-definitiva-cerebellum.md`,
   `ai-module-vertical-stream.md`): il wire, i tool, la UX chat sono SUO
   territorio. Questo piano consuma, mai edita. Cambiamenti lì → richiesta
   all'utente.
2. **Retention-matrix (B2)**: telemetry retention la consuma, non la ridisegna.
3. **Privacy hyper-compliance** (`feature-privacy-hyper-compliance.md`):
   D3 AI safeguards hook (GDPR Art. 22) è suo — coordinare, la conferma
   umana è un unico meccanismo condiviso.
4. **Mai ottimismo legale**: le risposte su applicabilità AI Act richiedono
   lettura del testo consolidato corrente. Se emerge incertezza giuridica
   sostanziale, la pagina pubblica dirà "progettato per supportare gli
   obblighi X" con i meccanismi — mai consulenza legale mascherata.

## Parte E — Acceptance target (da raffinare in TIC)

Il cerchio AI governance è chiuso quando sullo stack reale:

1. Ogni interazione AI è trasparente per costruzione (utente sempre informato,
   brick-declared, enforcement non convenzione).
2. Ogni azione consequenziale proposta dal modello ha evidenza auditata di
   decisione umana (approvata/rifiutata, da chi, quando).
3. Model inventory queryable: quali modelli, configurati dove, data-flow
   locale/cloud, redaction state.
4. Impact-assessment artifact generabile con evidence reale auto-popolata.
5. Telemetry/feedback/conversazioni con retention dichiarata ed enforced.
6. Il deployer può produrre il suo dossier ISO 42001/AI Act dai meccanismi
   piattaforma senza ricostruire evidence a mano.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
