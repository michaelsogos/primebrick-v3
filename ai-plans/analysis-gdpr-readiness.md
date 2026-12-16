# Analysis — GDPR readiness: il framework più direttamente applicabile oggi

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

## ⚠️ DOTTRINA BINDING — PIANO AGGIORNATO + COMMIT/PUSH OGNI TURNO (decisione utente 2026-12-16, vincolante)

1. **Ogni turno governed — TIC o TOC — aggiorna QUESTO piano prima di chiudere**: task table, verification ledger, decisioni prese. Nessuna eccezione.
2. **Ogni turno governed — TIC o TOC — termina con commit + push** dei file prodotti, piano incluso, SEMPRE. Il commit del piano in TIC non è "execution": è la persistenza del ledger of record. Lo halt TIC vieta SOLO modifiche implementative ai repo di prodotto, mai il commit del piano.
3. Stop-gate meccanico alla chiusura: spec RED mancante → stop; spec non eseguita GREEN → stop; prova end-user mancante → stop; ledger non aggiornato → stop; commit mancante → stop.
4. Domande aperte → l'utente decide, mai indovinare. Anomalia → STOP → report (max 2 retry).

## PIANO PADRE E CORRELAZIONI

- **PADRE**: `analysis-privacy-compliance-us-regulations.md` — evidence census, live DB ledger, **analisi overclaim GDPR nelle docs pubbliche** (Parte D del padre — qui centrale). Citato come `PADRE §B/D`.
- **SIBLING**: HIPAA/GLBA/FERPA/CCPA/CPRA readiness.
- **Perché questo piano è speciale**: GDPR è l'unico framework dei sette **direttamente applicabile a Primebrick oggi** (società EU, clienti EU, sito che raccoglie dati personali) ed è l'unico per cui esistono **già claim pubblici di compliance — in parte falsi**. Il rischio non è solo tecnico: è enforcement + inganno verso i clienti (direttiva pratiche commerciali sleali, oltre al GDPR stesso).


## 📌 STATO DI QUESTO FILE: REFERENCE CONGELATO — non un execution ledger

Questo piano è la **gap analysis di riferimento** del framework: baseline normativo, gap matrix, roadmap primitive, RED spec target. **Non si legge linearmente e non cresce più turno per turno** — il lavoro esecutivo vive nei piani-per-blocco (`feature-privacy-*.md`) tracciati nella Parte K del padre. Questo file si aggiorna solo quando un blocco chiuso chiude gap che lo riguardano. Padre/indice: `analysis-privacy-compliance-us-regulations.md` Parte K.

---
## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:95-125` | TIC empirico, piano in ai-plans, niente implementazione senza PROCEED | questo piano è il deliverable TIC GDPR |
| `primebrick-v3-docs/pages/getting-started/gdpr-data-protection.mdx:15-18,30,48-53` | claims pubbliche GDPR: stripping automatico, audit "indefinitely", tenant scoping automatico | **verificate false/parziali nel padre — P0 correzione** |
| `analysis-privacy-compliance-us-regulations.md` Parte B/D | evidence census + overclaim analysis | base empirica della gap matrix |
| Regulation (EU) 2016/679 | GDPR | baseline — interpretazione engineering, non parere legale |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 01:35 UTC | creazione piano figlio GDPR | ✅ completata | gap matrix + remediation roadmap + RED spec in questo file | utente sceglie priorità → PROCEED |

## Status: 🟠 WIP — TIC completata, awaiting prioritization/`PROCEED` — Plan date: 2026-12-16 01:35 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Baseline GDPR per articolo | ✅ done | 2026-12-16 | Parte 1 |
| 2 | Applicabilità controller/processor/enablement | ✅ done | 2026-12-16 | Parte 2 |
| 3 | Gap matrix con evidenza incl. overclaim pubblici | ✅ done | 2026-12-16 | Parte 3 |
| 4 | Remediation roadmap | ✅ done | 2026-12-16 | Parte 4 |
| 5 | RED spec end-state | ✅ done | 2026-12-16 | Parte 5 |
| 6 | Esecuzione remediation | ⏳ not done | — | richiede PROCEED + priorità |

---

## Parte 1 — Baseline normativo GDPR (per articolo)

| Requisito | Fonte | Cosa chiede in pratica |
|---|---|---|
| Principi: lawfulness, purpose limitation, minimization, accuracy, **storage limitation**, integrity/confidentiality, accountability | Art. 5 | ogni trattamento ha base+scopo+durata dichiarati e rispettati |
| Lawful basis | Art. 6 | contratto/consenso/interesse legittimo/obbligo legale per ogni trattamento |
| Consent conditions | Art. 7 | prova del consenso, revoca facile quanto il conferimento |
| Notice Arts. 13/14 | Art. 12-14 | informazioni complete al momento della raccolta |
| Access | Art. 15 | copia dei dati + informazioni, entro **1 mese** (est. 2) |
| Rectification | Art. 16 | correzione dati inaccurati |
| **Erasure ("right to be forgotten")** | Art. 17 | cancellazione quando applicabile — non soft-delete |
| Restriction | Art. 18 | blocco del trattamento mantenendo storage |
| Portability | Art. 20 | export strutturato machine-readable |
| Object | Art. 21 | opposizione incl. marketing diretto (assoluta) |
| Automated decisions | Art. 22 | safeguards su decisioni automatizzate — **rilevante per l'AI module!** |
| **Data protection by design/default** | Art. 25 | minimization e protezione integrate nel design — il cuore architetturale |
| Processor contract | Art. 28 | termini obbligatori controller→processor + sub-processor approval |
| **RoPA** | Art. 30 | registro delle attività di trattamento — **non è l'audit trail!** |
| Security of processing | Art. 32 | encryption, pseudonimizzazione, resilience, restore, testing |
| **Breach notification 72h** | Art. 33 | al Garante entro 72 ore; comunicazione interessati se alto rischio (Art. 34) |
| DPIA | Art. 35 | valutazione d'impatto per trattamenti rischiosi (profilazione, larga scala, dati particolari) |
| DPO | Art. 37-39 | obbligatorio in alcuni casi — da valutare |
| Transfers Chapter V | Art. 44+ | SCC/garanzie per trasferimenti extra-UE — **rilevante: Brevo/Cloudflare/AI cloud** |
| Sanzioni | Art. 83 | fino a 4% fatturato globale o €20M |

---

## Parte 2 — Applicabilità a Primebrick: tre ruoli distinti

| Ruolo | Scenario | Obblighi |
|---|---|---|
| **Controller diretto** | sito (contact/investor forms, cookie), account utenti della piattaforma cloud, dati dipendenti/business | Arts. 5-22, notice, breach 72h verso Garante — applicabili **ORA** |
| **Processor** | clienti EU usano la piattaforma per i loro data subject | Art. 28 contract, sub-processor disclosure, assistance diritti, sicurezza Art. 32, breach notice al controller "without undue delay" |
| **Enablement** | brick costruiti dai clienti | primitive Art. 25 by-design: il selling point architetturale |

---

## Parte 3 — Gap matrix: requisito × stato, con focus overclaim pubblici

### 3.1 Claims pubbliche GDPR già verificate FALSE o PARZIALI (dal PADRE §D — rischio immediato)

| Claim pubblico | Realtà verificata | Gravità |
|---|---|---|
| "Every query automatically scoped to the user's organization" (`gdpr-data-protection.mdx:48-53`) | ❌ falso — tenant feature futura (`arch-object-storage.md:362`) | **ingannevole verso clienti che ci basano la loro compliance** |
| "Audit trails retained indefinitely" (`:30`) | ❌ live DB: 12 mesi con deletion automatica | contraddizione pubblica |
| "Soft-delete supports right to erasure" (`:35-46`) | ❌ soft-delete non è erasure; hard delete esiste ma non orchestrata | claim legalmente errato |
| "Implements GDPR requirements at the code level" (`translations.ts`) | ❌ nessun rights lifecycle esiste | overclaim marketing |
| "Audit logging satisfies Art. 30" | ❌ audit CRUD non è un RoPA | errore concettuale pubblico |
| Scanner GDPR score 95 | ⚠️ keyword-count regex, non assessment (PADRE §D1) | presentato in pubblico |

### 3.2 Gap tecnici per requisito

| Requisito GDPR | Stato oggi | Evidenza | Gap |
|---|---|---|---|
| Notice Art. 13 (sito) | 🔴 assente | contact/investor forms senza notice (PADRE §B1) | P0 |
| Lawful basis mapping | 🔴 assente | nessun inventario trattamenti | RoPA |
| Consent management Art. 7 | 🟠 seme | `customer_consents` entity con seal — **ma nessun flow scrivente** (`entities-route.ts:585-596`) | completare machinery |
| Access Art. 15 | 🔴 assente | zero DSR workflow (PADRE §B3.1) | DSR core |
| Erasure Art. 17 | 🔴 assente | soft-delete only per users; crypto-shredding mai invocato (0/99 keys live); `anonymized_at` senza writer | **il gap più grave per GDPR** |
| Portability Art. 20 | 🟠 seme | export CSV/Excel generico non subject-oriented | DSR core |
| Object/restriction | 🔴 assente | nessun flag restriction/objection su entities | machinery |
| Automated decisions Art. 22 | 🟠 attenzione | AI module esiste; nessun safeguard human-in-the-loop documentato per decisioni automatizzate | valutare in DPIA |
| DPbD Art. 25 | 🟠 parziale | FLE/RBAC/permission-design sono by-design reali; ma minimization incoerente (auth_events infiniti, sender_log payload) | completare |
| Processor contract Art. 28 | 🔴 assente | nessun DPA artifact (PADRE §B3.10) | P1 |
| RoPA Art. 30 | 🔴 assente | nessun registro | P1 |
| Security Art. 32 | 🟠 parziale | primitive forti + gap noti (object bytes plaintext, email api_key plaintext, PII logs) | remediation PADRE |
| Breach 72h | 🔴 assente | nessun detection/notification workflow | P1 |
| DPIA Art. 35 | 🔴 assente | nessun template/registro — necessaria per AI module e profilazione | P1 |
| Transfers extra-UE | 🟠 da mappare | Brevo/Cloudflare/hf-ai cloud: sub-processor non dichiarati; `redact_pii=false` live su LLM | disclosure + decisione architecture |
| Retention incoerente | 🔴 | auth_events/telemetry/sender_log senza retention vs audit 12 mesi | storage limitation Art. 5 |

---

## Parte 4 — Remediation roadmap

**Fase 0 — P0 truthfulness (immediata, piccola, indipendente)**:
1. Correggere `gdpr-data-protection.mdx` e marketing claims — rimuovere o qualificare ogni claim non verificabile. **Questa è la singola azione più urgente di tutto il programma compliance: oggi inganniamo i clienti.**
2. Privacy notice sito Arts. 13/14 + cookie disclosure.
3. Secret hygiene: emailsender api_key encryption + rimozione log PII export.

**Fase 1 — Accountability artifacts**:
1. RoPA compilato per i trattamenti di Primebrick (controller) + template per clienti.
2. DPA template Art. 28 + sub-processor list pubblicata (Cloudflare, Brevo, hosting, AI providers).
3. DPIA template + primo DPIA sull'AI module.
4. Breach response procedure con timeline 72h.

**Fase 2 — DSR machinery core** (condivisa con CCPA/CPRA — stessa slice): intake, verification, access export cross-store, erasure orchestrata, restriction/object flags, portability machine-readable, tracking 1-mese.

**Fase 3 — Erasure architecture** (condivisa — privacy-core padre): `OwnershipEdge` consumer, crypto-shredding operativo, `anonymized_at` writer, restriction enforcement.

**Fase 4 — Consent machinery completion**: flow scrivente consensi, double-opt-in, revoca facile, prova Art. 7.

**Fase 5 — Data minimization**: retention matrix uniforme (auth_events, telemetry, sender_log), minimization review del modello dati.

**Fase 6 — Verification**: RED spec GREEN.

---

## Parte 5 — RED spec end-state (verificabile end-user)

| # | Prova end-user | Canale |
|---|---|---|
| 1 | docs/sito aggiornati: nessuna delle 6 claim false/parziali di Parte 3.1 presente nel build pubblicato | browser |
| 2 | form contatti/investor → link notice Art. 13 visibile prima del submit | browser |
| 3 | data subject invia access request → entro workflow tracciato riceve export completo machine-readable cross-store | HTTP+DB |
| 4 | erasure request → verifica live: nessun plaintext residuo in user_profiles/crm/ai/storage; chiavi FLE destroyed; `anonymized_at`/evidence popolati | DB |
| 5 | consenso marketing registrato via flow con prova (seal, timestamp, doc_version); revoca in 1 click come richiesto da Art. 7(3) | browser+DB |
| 6 | RoPA pubblicato/artifact compilato e coerente col data inventory reale | artifact |
| 7 | DPA Art. 28 template + sub-processor list pubblicati sul sito | browser |
| 8 | simulazione breach → detection-to-notification workflow produce notifica bozza entro timeline 72h documentata | drill |
| 9 | DPIA AI module compilato con mitigazioni tracciate | artifact |
| 10 | retention enforcement: auth_events/telemetry/sender_log purgati secondo matrice dichiarata, verificato live | DB |

Stato attuale: **RED — nessuna prova passa oggi**.

---

## Parte 6 — Decisioni aperte per l'utente

| # | Domanda |
|---|---|
| 1 | GDPR è il framework più urgente (applicabile ora + claim falsi pubblici). Confermi priorità #1 su tutti gli altri? |
| 2 | DPO: serve nomina? Dipende da scala/monitoraggio sistematico — decisione con counsel. |
| 3 | Trasferimenti extra-UE: l'architettura AI usa provider cloud esterni? Se sì, SCC + redaction diventano bloccanti — confermare architettura target. |
| 4 | La Fase 0 (truthfulness) è piccola e indipendente: la estraiamo come primo slice TOC appena dai PROCEED? |

---


## ⚠️ RESCOPE BINDING 2026-12-16 round 2 (decisioni utente — SOSTITUISCE roadmap/RED originarie dove in conflitto)

1. **MISSIONE — PrimeBrick è piattaforma abilitante.** Primitive di piattaforma senza le quali un brick non può essere conforme — è **non chiudersi mercati**, non entrarci. **Fuori scope permanente**: artifact organizzativi/legali.
2. **NON SIAMO IN PRODUZIONE — zero utenti oggi.** Docs = CONTRATTO target; gap = code-vs-contract da chiudere prima del lancio. **Non si va in produzione finché non è tutto chiuso**.
3. **DIVIETO ASSOLUTO: non toccare docs né website**. Task che li modificavano: **VOID**.
4. Fasi/RED-spec originarie con artifact organizzativi o modifiche docs/website: **SUPERSEDED**.

### GDPR rescope — CORREZIONE FRAMING COMPLETA

Il framing originario di questo piano ("claim falsi", "inganniamo i clienti", "rischio enforcement attivo") era **sbagliato nel contesto reale**: zero produzione, zero utenti, docs = contratto target non ancora tutto implementato. Registrato come correzione binding. I gap restano gap reali code-vs-contract — ma sono **lavoro di chiusura prima del lancio**, non emergenza legale. Void: correzione docs/website, privacy notice sito, DPO/counsel, marketing claims — non prodotto/non scope.

I comportamenti descritti nelle docs ma non ancora implementati diventano **target di chiusura** tracciati qui — è esattamente lo scopo di questo piano: individuare cosa c'è e cosa manca.

### GDPR — roadmap primitives-only (sostituisce Fasi 0-6)

| # | Primitiva piattaforma | Perché GDPR la richiede (per l'operatore) | Stato |
|---|---|---|---|
| D1 | **DSR machinery core** (intake/verify/orchestrate/track) — condivisa con CCPA | Arts. 15-22, risposta 1 mese | assente |
| D2 | **Erasure orchestration** — OwnershipEdge consumer (decorator esiste mai usato: `entity-decorators.ts:1076-1081`), crypto-shredding operativo, `anonymized_at` writer | Art. 17 — soft-delete non basta | primitive esistono inutilizzate |
| D3 | **Consent machinery completion** — flow scrivente, prova Art. 7, revoca facile | Arts. 6-7 | entity-seme esiste, zero flow |
| D4 | **Restriction/object flags** su entities con enforcement read/write | Arts. 18/21 | assente |
| D5 | **Retention minimization machinery** — matrice uniforme auth_events/telemetry/sender_log | Art. 5 storage limitation | incoerente |
| D6 | **Data-inventory machinery** — catalogo data-category/entity/campi (rende producibile il RoPA dell'operatore; il RoPA stesso è dell'operatore) | Art. 30 enablement | assente |
| D7 | Encryption/audit-integrity/tenant/backup | Art. 32 | privacy-core |
| D8 | **AI-module safeguards hook** — human-in-the-loop pattern per decisioni automatizzate | Art. 22 | da progettare |

### GDPR — RED spec primitives-only

| # | Prova end-user | Canale |
|---|---|---|
| 1 | access request → export completo machine-readable cross-store entro workflow tracciato | HTTP+DB |
| 2 | erasure → nessun plaintext residuo verificato live; chiavi destroyed; evidence popolata | DB |
| 3 | consenso registrato da flow con seal/timestamp/doc_version; revoca immediata | browser+DB |
| 4 | restriction flag → read/write bloccate come da Art. 18, verificato su rotta reale | HTTP |
| 5 | retention matrix: auth_events/telemetry/sender_log purgati secondo policy, verificato live | DB |
| 6 | inventory machinery → query elenca data categories per entity | HTTP/DB |

---

---

> **Lifecycle rules**: plans live here; only fully-done plans move to `COMPLETED/`. PADRE: `analysis-privacy-compliance-us-regulations.md`.
