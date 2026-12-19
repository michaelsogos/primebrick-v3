# Analysis — CCPA readiness: compliance piattaforma e service-provider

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

- **PADRE**: `analysis-privacy-compliance-us-regulations.md` — evidence census condiviso, live DB ledger, gap trasversali, analisi scanner/marketing. Citato come `PADRE §B/D`.
- **SIBLING CRITICO**: `analysis-cpra-readiness.md` — il CPRA è l'**emendamento** del CCPA, non legge separata. Divisione del lavoro ratificata: **questo piano copre la machinery baseline** (rights intake/verification/response, notices, access/deletion, service-provider contracts, sale opt-out); **il piano CPRA copre solo i deltas** (correction, sensitive PI, sharing/GPC, minimization esplicita, audits/risk assessments). La legge in vigore è sempre il CCPA-as-amended: le due roadmap si eseguono insieme.
- **ALTRI SIBLING**: HIPAA/GLBA/FERPA/GDPR readiness.
- **Sinergia maggiore**: la machinery DSR è condivisa al ~90% con GDPR — costruita una volta serve entrambi.


## 📌 STATO DI QUESTO FILE: REFERENCE CONGELATO — non un execution ledger

Questo piano è la **gap analysis di riferimento** del framework: baseline normativo, gap matrix, roadmap primitive, RED spec target. **Non si legge linearmente e non cresce più turno per turno** — il lavoro esecutivo vive nei piani-per-blocco (`feature-privacy-*.md`) tracciati nella Parte K del padre. Questo file si aggiorna solo quando un blocco chiuso chiude gap che lo riguardano. Padre/indice: `analysis-privacy-compliance-us-regulations.md` Parte K.

---
## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:95-125` | TIC empirico, piano in ai-plans, niente implementazione senza PROCEED | questo piano è il deliverable TIC CCPA |
| `analysis-privacy-compliance-us-regulations.md` Parte B/D | evidence census + scanner/marketing overclaim analysis | base empirica della gap matrix |
| Cal. Civ. Code §1798.100-150 + 11 CCR regs | CCPA statute + regulations | baseline — interpretazione engineering, non parere legale |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 01:25 UTC | creazione piano figlio CCPA | ✅ completata | gap matrix + remediation roadmap + RED spec in questo file | utente sceglie priorità → PROCEED |

## Status: 🟠 WIP — TIC completata, awaiting prioritization/`PROCEED` — Plan date: 2026-12-16 01:25 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Baseline CCPA (statuto + regs) | ✅ done | 2026-12-16 | Parte 1 |
| 2 | Applicabilità direct/service-provider/enablement | ✅ done | 2026-12-16 | Parte 2 |
| 3 | Gap matrix con evidenza | ✅ done | 2026-12-16 | Parte 3 |
| 4 | Remediation roadmap | ✅ done | 2026-12-16 | Parte 4 |
| 5 | RED spec end-state | ✅ done | 2026-12-16 | Parte 5 |
| 6 | Esecuzione remediation | ⏳ not done | — | richiede PROCEED + priorità |

---

## Parte 1 — Baseline normativo CCPA (baseline 2018 — i deltas CPRA nel piano sibling)

### 1.1 Diritti dei consumer e obblighi business

| Requisito | Fonte | Cosa chiede in pratica |
|---|---|---|
| Notice at collection | §1798.100(b) | al momento della raccolta: categorie PI, scopi, retention, sale/share disclosure |
| Privacy policy contenuti | §1798.130(a)(5) | descrizione diritti + metodi richiesta + categorie raccolte/vendute/disclosed |
| Right to know — categories | §1798.110 | categorie PI raccolte/fonti/scopi/terzi negli ultimi 12 mesi |
| Right to access — specific pieces | §1798.110 | i dati specifici del consumer, machine-readable/portable |
| Right to delete | §1798.105 | cancellazione su richiesta con eccezioni limitate |
| Right to opt-out of **sale** | §1798.120 | meccanismo "Do Not Sell My Personal Information" |
| Non-discrimination | §1798.125 | nessun trattamento peggiorativo per chi esercita diritti |
| Metodi di richiesta (min 2) | §1798.130(a)(1) | almeno 2 canali, incl. toll-free o web |
| Response timeline | §1798.130(a)(2) | **45 giorni** + estensione 45 motivata |
| Verification standards | regs §7060-7065 | verifica identità proporzionata alla sensibilità |
| Record of requests | regs §7101 | registro richieste conservato **24 mesi** |
| Service provider contract | §1798.140(ag) + reg §7051 | termini obbligatori: uso limitato allo scopo, no combinazione, no sale/retention propria, assistance diritti |
| Reasonable security | Civ. Code §1798.81.5 + §1798.150 | security procedures ragionevoli; **private right of action per breach: $100-750/consumer/incidente** — encryption e security hanno valore finanziario diretto |
| Training | §1798.130(a)(6) | personale che gestisce richieste formato |

### 1.2 Soglie di applicabilità business (pre-CPRA, aggiornate per inflazione)

Revenue > ~$26.6M, oppure buy/sell/share PI di ≥100k consumer/households, oppure ≥50% revenue da vendita PI. **Nota**: per Primebrick l'analisi più realistica è service-provider, non business diretta — ma il sito raccoglie dati propri (contact/investor) e la soglia va rivalutata con counsel.

---

## Parte 2 — Applicabilità a Primebrick: tre lenti

| Lente | Scenario | Obblighi chiave |
|---|---|---|
| **Direct business** | sito primebrick.dev: contact form, investor flow (email/nome via Brevo/Turnstile, cookie `pb_inv` 72h) | notice at collection, privacy policy, security ragionevole. Soglia revenue incerta — ma best practice universale |
| **Service provider** | clienti business US usano la piattaforma per i loro consumer | contratto §7051, uso limitato, assistance rights requests, no sale/combination — **questo è il caso principale** |
| **Enablement** | brick customer-facing raccolgono PI di consumer | machinery DSR serve ai clienti per rispondere nei 45 giorni — selling point della piattaforma |

---

## Parte 3 — Gap matrix: requisito × stato attuale

| Requisito CCPA | Stato oggi | Evidenza | Gap |
|---|---|---|---|
| Notice at collection (sito) | 🔴 assente | contact form + investor flow raccolgono senza alcuna privacy notice trovata (`contact.ts:54-64,97-128`; `access-request.ts:79-93`) — PADRE §B1 | P0 — pubblicare notice |
| Privacy policy sito | 🔴 assente | nessuna pagina privacy trovata nelle ricerche (PADRE) | P0 |
| Rights intake (2+ metodi) | 🔴 assente | zero endpoint/form DSR (PADRE §B3.1) | machinery core |
| Verification proporzionata | 🔴 assente | nessun machinery | parte della DSR core |
| Response 45gg tracciata | 🔴 assente | nessun tracking/ticket SLA | parte della DSR core |
| Access — specific pieces export | 🟠 seme | export CSV/Excel generico esiste ma non subject-oriented né cross-store; user_profiles read-only; AI messages/storage non inclusi | orchestrazione cross-store |
| Delete | 🟠 seme debole | purge generico esiste; ma user delete = soft-delete + IdP disable (`user.service.ts:719-758`); suspended users sopravvivono; erasure orchestration zero | erasure orchestration |
| Opt-out sale/share | ⚪/🔴 | Primebrick non vende dati — ma non esiste dichiarazione né machinery per brick che vendessero | dichiarazione + hook opt-out |
| Non-discrimination | ⚪ n/a | nessun pricing differenziato | vigilare |
| Record of requests 24 mesi | 🔴 assente | nessun registro | parte della DSR core |
| Service provider contract §7051 | 🔴 assente | nessun artifact (PADRE §B3.10) | P1 — template contrattuale |
| No-sale/no-combine enforcement tecnico | 🔴 assente | niente impedisce a un brick di combinare PI cross-customer — tenant isolation assente la rende non verificabile | tenant isolation + contract |
| Reasonable security | 🟠 parziale | primitive forti (MFA/RBAC/FLE parziale) ma gap noti: object bytes plaintext, email api_key plaintext, PII nei log export (`export/index.ts:789`), TLS deployment-dependent | remediation security PADRE §B3 |
| Marketing claims CCPA "implemented at code level" | 🔴 overclaim | `translations.ts:278-288`; scanner score 91.7 è regex-count non assessment (PADRE §D) | P0 — correggere claims |
| Data inventory categorie PI | 🔴 assente | nessun inventario categorie | privacy-core |

---

## Parte 4 — Remediation roadmap

**Fase 0 — Scoping (TIC)**: counsel review su direct applicability (soglie) + ratifica scope.

**Fase 1 — P0 immediate (indipendenti dalla machinery)**:
1. Privacy notice/notice-at-collection sul sito (categorie, scopi, retention, diritti, contatti, sub-processor: Cloudflare Turnstile, Brevo).
2. Privacy policy completa con metodi di richiesta.
3. Correzione marketing overclaim CCPA ("supports"/"provides primitives", mai "implements/satisfies").
4. Security hygiene: emailsender api_key encryption, rimozione log PII export.

**Fase 2 — DSR machinery core** (condivisa con GDPR/CPRA):
1. Intake: endpoint/form per richieste con tipo (access/delete/correct), identità, scopo.
2. Verification workflow proporzionato.
3. Orchestrazione cross-store: access export aggregato (auth/CRM/AI/storage/audit), delete orchestrato con eccezioni.
4. Tracking SLA 45gg + registro 24 mesi.
5. Status page per il richiedente.

**Fase 3 — Service-provider readiness**:
1. Template contratto §7051 con le clausole obbligatorie.
2. Assistance procedure documentata (come rispondiamo quando un cliente business ci gira una request).
3. Tenant isolation (privacy-core) come enforcement tecnico del no-combine.

**Fase 4 — Opt-out machinery**: dichiarazione no-sale di piattaforma + hook per brick che implementino sale/share opt-out (interfaccia con CPRA plan per sharing/GPC).

**Fase 5 — Verification**: RED spec GREEN.

---

## Parte 5 — RED spec end-state (verificabile end-user)

| # | Prova end-user | Canale |
|---|---|---|
| 1 | sito: pagina contatti/investor mostra link notice at collection prima del submit | browser |
| 2 | consumer invia richiesta access via web form → riceve conferma con ticket-id | browser/HTTP |
| 3 | richiesta access verificata → export machine-readable completo cross-store (profile, CRM, AI conversations, storage metadata) | HTTP |
| 4 | richiesta delete → dati eliminati/anonimizzati in tutti gli store, con eccezioni documentate e prova nel registro | DB |
| 5 | ogni richiesta nel registro con stato/timeline; SLA 45gg visibile; registro conservato 24 mesi | HTTP+DB |
| 6 | template contratto service-provider §7051 esiste come artifact revisionato | artifact |
| 7 | sito: footer/privacy policy descrive diritti CCPA e 2 metodi di richiesta funzionanti | browser |
| 8 | claim marketing corretti: nessun "implements/satisfies", solo "supports" — verificato nel build del sito | browser/HTTP |
| 9 | `api_key` emailsender ciphertext nel DB; export logs senza row data | DB+log |
| 10 | simulazione: cliente business inoltra consumer request → procedure assistance eseguita e documentata | drill |

Stato attuale: **RED — nessuna prova passa oggi**.

---

## Parte 6 — Decisioni aperte per l'utente

| # | Domanda |
|---|---|
| 1 | Counsel review sulle soglie direct-business: confermare se Primebrick è business CCPA diretta o solo service provider? |
| 2 | La DSR machinery la costruiamo una volta sola per GDPR+CCPA+CPRA insieme? (suggerimento: sì — estrarla come privacy-core trasversale nel padre) |
| 3 | Chi è il contatto privacy/DPO-like per le richieste (ruolo organizzativo)? |
| 4 | Timeline ambition: le Fasi 1-2 sono settimane di lavoro — priorità rispetto a GDPR? (i due condividono machinery) |

---


## ⚠️ RESCOPE BINDING 2026-12-16 round 2 (decisioni utente — SOSTITUISCE roadmap/RED originarie dove in conflitto)

1. **MISSIONE — PrimeBrick è piattaforma abilitante.** Il lavoro compliance è costruire **primitive di piattaforma** senza le quali un brick non può essere conforme. Non è "entrare in un mercato": è **non chiuderselo**. **Fuori scope permanente**: artifact organizzativi/legali — appartengono a chi opera il deployment, non sono prodotto.
2. **NON SIAMO IN PRODUZIONE — zero utenti oggi.** Le docs sono il **CONTRATTO** (target behavior); i gap sono code-vs-contract da chiudere prima del lancio. **Non si va in produzione finché non è tutto chiuso**.
3. **DIVIETO ASSOLUTO: non toccare docs né website**. Ogni task originario che li modificava è **VOID**.
4. Fasi/RED-spec originarie con artifact organizzativi o modifiche docs/website: **SUPERSEDED**.

### CCPA rescope — da compliance-aziendale a primitive per brick operator

La lettura corretta in assenza di produzione: PrimeBrick oggi non ha consumer né raccolta attiva — il lavoro prodotto è costruire le **primitive che rendono un brick operator capace di rispondere ai consumer** (intake/verify/export/delete/registry). Website notice/privacy-policy/marketing corrections/contratti §7051: **VOID** (divieto docs/website; non c'è produzione; i contratti sono dell'operatore).

### CCPA — roadmap primitives-only (sostituisce Fasi 0-5)

| # | Primitiva piattaforma | Perché CCPA la richiede (per l'operatore del brick) | Stato |
|---|---|---|---|
| C1 | **DSR intake primitive** — endpoint con tipo richiesta (access/delete/correct), identità, stato | 2+ metodi submission, timeline 45gg | assente |
| C2 | **Verification workflow** proporzionato | regs §7060-7065 | assente |
| C3 | **Cross-store subject export** — aggregatore profile/CRM/AI/storage/audit machine-readable | right to access specific pieces | export generico esiste, non subject-oriented |
| C4 | **Orchestrated deletion** con eccezioni dichiarate + evidence | right to delete | soft-delete only; erasure zero |
| C5 | **Request registry** con SLA tracking 45gg + retention 24 mesi | regs §7101 | assente |
| C6 | Opt-out plumbing — hook brick per sale/share + propagation | §1798.120 | assente (GPC nel piano CPRA) |
| C7 | Tenant isolation come enforcement tecnico no-combine | §7051 service-provider | privacy-core |
| C8 | Secret hygiene + no-PII-in-logs enforcement | reasonable security / §1798.150 private action | `api_key` plaintext, log export PII |

### CCPA — RED spec primitives-only

| # | Prova end-user | Canale |
|---|---|---|
| 1 | richiesta access via intake → ticket-id + stato queryabile | HTTP |
| 2 | access verificato → export aggregato cross-store machine-readable | HTTP |
| 3 | delete → dati eliminati/anonimizzati in tutti gli store, evidence nel registry | DB |
| 4 | registry mostra timeline/SLA 45gg; retention 24 mesi configurata | HTTP+DB |
| 5 | hook opt-out: brick può registrare e propagare opt-out consumer | HTTP |

---

---

> **Lifecycle rules**: plans live here; only fully-done plans move to `COMPLETED/`. PADRE: `analysis-privacy-compliance-us-regulations.md`.
