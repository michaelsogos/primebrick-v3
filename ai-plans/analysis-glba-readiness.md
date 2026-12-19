# Analysis — GLBA readiness: brick-enablement per future Brick su customer information finanziaria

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

- **PADRE**: `analysis-privacy-compliance-us-regulations.md` — evidence census condiviso, live DB ledger, gap trasversali. Citato come `PADRE §B1/B2/B3`, mai duplicato.
- **SIBLING**: `analysis-hipaa-readiness.md`, `analysis-ferpa-readiness.md`, `analysis-ccpa-readiness.md`, `analysis-cpra-readiness.md`, `analysis-gdpr-readiness.md`.
- **Dipendenza trasversale**: privacy-core (DSR/erasure/retention/tenant/audit-integrity/backup) consumata come prerequisito.


## 📌 STATO DI QUESTO FILE: REFERENCE CONGELATO — non un execution ledger

Questo piano è la **gap analysis di riferimento** del framework: baseline normativo, gap matrix, roadmap primitive, RED spec target. **Non si legge linearmente e non cresce più turno per turno** — il lavoro esecutivo vive nei piani-per-blocco (`feature-privacy-*.md`) tracciati nella Parte K del padre. Questo file si aggiorna solo quando un blocco chiuso chiude gap che lo riguardano. Padre/indice: `analysis-privacy-compliance-us-regulations.md` Parte K.

---
## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:95-125` | TIC empirico, piano in ai-plans, niente implementazione senza PROCEED | questo piano è il deliverable TIC GLBA |
| `analysis-privacy-compliance-us-regulations.md` Parte B | evidence census condiviso | base empirica della gap matrix |
| 16 CFR Part 314 | FTC Safeguards Rule (emendata 2021/2023) | baseline requisiti — interpretazione engineering, non parere legale |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 01:15 UTC | creazione piano figlio GLBA | ✅ completata | gap matrix + remediation roadmap + RED spec in questo file | utente sceglie priorità → PROCEED |

## Status: 🟠 WIP — TIC completata, awaiting prioritization/`PROCEED` — Plan date: 2026-12-16 01:15 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Baseline Safeguards Rule 16 CFR §314 | ✅ done | 2026-12-16 | Parte 1 |
| 2 | Modello applicabilità brick-enablement | ✅ done | 2026-12-16 | Parte 2 |
| 3 | Gap matrix con evidenza | ✅ done | 2026-12-16 | Parte 3 |
| 4 | Remediation roadmap | ✅ done | 2026-12-16 | Parte 4 |
| 5 | RED spec end-state | ✅ done | 2026-12-16 | Parte 5 |
| 6 | Esecuzione remediation | ⏳ not done | — | richiede PROCEED + priorità |

---

## Parte 1 — Baseline normativo GLBA Safeguards Rule (16 CFR Part 314)

La Safeguards Rule si applica alle **financial institutions** (definizione ampia: lending, tax prep, credit counseling, mortgage, collection, fintech...). Primebrick raramente è FI diretta; il caso realistico è **service provider di una FI** — la FI deve imporre safeguards contrattuali al service provider (§314.4(d)(2)) e il service provider deve implementarli. Dal 2021 la regola è una checklist precisa:

| Requisito | Fonte | Cosa chiede in pratica |
|---|---|---|
| Qualified Individual | §314.4(a) | una persona nominata responsabile del infosec program |
| Written risk assessment | §314.4(b) | assessment scritto con criteri, minacce, mitigazioni — ritrattato periodicamente |
| Access controls least-privilege | §314.4(c)(1) | accesso limitato al necessario + **review periodica** |
| Data inventory | §314.4(c)(2) | inventario di dati/sistemi/device/piattaforme/personnel dove risiede customer information |
| Encryption at rest + in transit | §314.4(c)(3) | customer information cifrata a riposo e in transito (o alternativa approvata dal QI) |
| Secure development practices | §314.4(c)(4) | pratiche sicure per software che tratta customer information |
| **MFA obbligatoria** | §314.4(c)(5) | MFA per **chiunque** acceda a customer information (salvo equivalente approvato dal QI) |
| **Secure disposal 2 anni** | §314.4(c)(6) | disposal sicuro dei dati **entro 2 anni dall'ultimo uso** salvo business need/legal |
| Change management | §314.4(c)(7) | processi controllati per modifiche a sistemi informativi |
| Logging + monitoring | §314.4(c)(8) | log e monitoraggio accessi non autorizzati a customer information |
| Training | §314.4(d)(1) | formazione personale |
| Service provider oversight | §314.4(d)(2) | selezione attenta + contratti + monitoraggio dei service provider |
| Written incident response plan | §314.4(e) | ruoli, contenimento, comunicazione, post-mortem |
| **FTC breach notification 30gg** | §314.4(e)(4) (2023) | notifica FTC entro 30 giorni per eventi che coinvolgono **≥500 consumatori** |
| Annual board report | §314.4(f) | report scritto annuale del QI al board |
| Continuous monitoring o pen-test+vuln scans | §314.4(c) test | monitoring continuo OPPURE pen-test annuale + vulnerability scan semestrale |

Nota sul "customer information": informazioni non pubbliche sui consumatori/clienti della FI — nome, SSN, account, saldi, transazioni, tax data. Il CRM Primebrick contiene già dati adiacenti (email, tax_code) — un brick fintech li renderebbe customer information a pieno titolo.

---

## Parte 2 — Modello di applicabilità brick-enablement

| Layer | Chi | Responsabilità GLBA |
|---|---|---|
| **Platform** | noi | primitive: MFA universale, encryption at-rest/in-transit machinery, audit/monitoring, retention/disposal enforcement, data inventory support, tenant isolation |
| **Brick** | brick builder | classificazione customer information, uso corretto primitive, workflow verticali fintech |
| **Deployment / FI cliente** | customer org | Qualified Individual, risk assessment propria, training, oversight dei service provider (incluso Primebrick!), IR plan, board reporting |

**Punto chiave**: la FI cliente chiederà a Primebrick evidenza di safeguards come condizione contrattuale. La domanda che questo piano prepara ad affrontare è il **vendor assessment** della FI: "mostrateci MFA, encryption, disposal, monitoring, IR". Oggi risponderemmo parzialmente.

---

## Parte 3 — Gap matrix: requisito × stato piattaforma

| Requisito GLBA | Layer | Stato oggi | Evidenza | Gap |
|---|---|---|---|---|
| MFA universale | platform | ✅ punto di forza | TOTP/passkeys/step-up verificati (PADRE §B2) | policy enforcement "MFA obbligatoria per ruolo/brick" da verificare; Casdoor config-dependent |
| Encryption at rest | platform+brick | 🔴 parziale | FLE solo 2 campi CRM; object bytes plaintext; emailsender `api_key` plaintext (`provider_entity.ts:23-24`); identity/contatti/indirizzi plaintext (PADRE §B1) | completamento FLE + object-body encryption + secret hygiene |
| Encryption in transit | deployment | ⚖️ deployment-dependent | `node:http` puro, TLS al proxy (PADRE §B2) | reference deployment TLS enforced |
| Data inventory system-of-record | platform | 🔴 assente | nessun artifact inventory governato (PADRE §B3) | privacy-core: inventory/RoPA machinery |
| Secure disposal ≤2 anni | platform | 🔴 assente | retention esiste solo per audit/AI partition; erasure orchestration zero; crypto-shredding mai invocato (0/99 keys live) | disposal enforcement è gap bloccante specifico GLBA |
| Logging/monitoring accessi | platform | 🟠 parziale | audit presente ma fire-and-forget, no tamper-evidence; auth_events senza retention; nessun monitoring/alerting anomalie | audit integrity + monitoring layer |
| Change management | platform/vendor | 🟠 indiretto | gitflow/CI esiste per il codice; nessun change-mgmt su configurazione dati cliente | artifact processuale |
| Service provider oversight | vendor org | 🔴 assente | nessun vendor register/contract artifact (PADRE §B3.10) | artifact organizzativo |
| Written IR plan + FTC 30gg | vendor org | 🔴 assente | nessun incident response machinery | artifact + workflow |
| Annual board report | vendor org | 🔴 assente | — | artifact organizzativo |
| Pen-test/vuln-scan cadence | vendor org | 🔴 non evidenziata | nessun artifact nei repo | processo organizzativo |
| Tenant isolation multi-FI | platform | 🔴 non implementata | feature futura (`arch-object-storage.md:362`) | prerequisito assoluto: leakage cross-FI sarebbe evento FTC-reportable |
| Training | vendor org | — | fuori scope codice | organizzativo |

---

## Parte 4 — Remediation roadmap

**Fase 0 — Scoping (TIC)**: decisione mercato brick fintech + ratifica responsibility matrix.

**Fase 1 — Privacy-core condiviso** (dipendenza dal PADRE): tenant isolation, erasure/disposal orchestration, retention matrix, audit integrity, backup.

**Fase 2 — Capacità piattaforma GLBA-specifiche**:
1. **Disposal enforcement**: retention policy dichiarativa per data category con enforcement misurabile — la regola dei 2 anni rende questo il requisito più stringente di tutti i framework.
2. MFA enforcement policy per brick profilo (impossibile disabilitare MFA dove il brick dichiara customer information).
3. Monitoring/alerting accessi anomali (oltre al semplice log).
4. Object-body encryption + FLE widening (condiviso con HIPAA).
5. Vendor/sub-processor register machinery (serve anche a GDPR/CCPA).

**Fase 3 — Artifact**: template risk assessment, IR plan template con timeline FTC 30gg, service-provider contract clauses, evidence pack per vendor assessment delle FI clienti.

**Fase 4 — Brick toolkit**: classificazione customer-information sul marker `personal_data`, guidance fintech.

**Fase 5 — Verification**: RED spec GREEN.

---

## Parte 5 — RED spec end-state (verificabile end-user)

| # | Prova end-user | Canale |
|---|---|---|
| 1 | dato customer-information dichiarato → ciphertext nel DB live | DB query |
| 2 | file nel brick → bytes cifrati nell'object store | DB+store |
| 3 | tentativo login senza MFA su brick profilo GLBA → rifiutato/bloccato | browser |
| 4 | dato oltre retention/disposal window → purgato automaticamente, prova nel ledger di retention | DB |
| 5 | accesso a customer information → audit queryabile + tamper-evidence verificata | HTTP+DB |
| 6 | vendor-assessment pack generato: encryption/MFA/disposal/monitoring evidence in un documento | artifact |
| 7 | simulazione incidente → IR workflow tracciato con timeline e decisione FTC-notification documentata | script |
| 8 | tenant FI-A non legge dati tenant FI-B su nessuna rotta | HTTP test |
| 9 | `api_key` email provider e ogni secret → ciphertext/write-only come il modello S3 | DB query |
| 10 | disposal certificato: dopo erasure, nessuna copia plaintext recuperabile né in live né nelle hot rows né nei backup documentati | DB+drill |

Stato attuale: **RED — nessuna prova passa oggi**.

---

## Parte 6 — Decisioni aperte per l'utente

| # | Domanda |
|---|---|
| 1 | Mercato brick fintech: target piccole FI (più sensibili al costo compliance) o mid-market? |
| 2 | La regola disposal-2-anni è la più stringente: vogliamo retention enforcement come capability piattaforma core anche indipendentemente da GLBA? (suggerimento: sì, serve a tutti) |
| 3 | Primebrick cloud vs self-hosted cambia chi è il "service provider" della FI — va modellato nei contratti: preferenza? |

---


## ⚠️ RESCOPE BINDING 2026-12-16 round 2 (decisioni utente — SOSTITUISCE roadmap/RED originarie dove in conflitto)

1. **MISSIONE — PrimeBrick è piattaforma abilitante.** Il lavoro compliance è costruire **primitive di piattaforma** senza le quali un brick non può essere conforme. Non è "entrare in un mercato": è **non chiuderselo** — se chi riceve il prodotto non riesce a fare conformità perché il prodotto non glielo consente, il prodotto ha fallito. **Fuori scope permanente**: artifact organizzativi/legali — appartengono a chi opera il deployment, non sono prodotto.
2. **NON SIAMO IN PRODUZIONE — zero utenti oggi.** Le docs sono il **CONTRATTO** (target behavior); i gap sono code-vs-contract da chiudere prima del lancio, non "false claims". **Non si va in produzione finché non è tutto chiuso**.
3. **DIVIETO ASSOLUTO: non toccare docs né website** in questo programma. Ogni task originario che li modificava è **VOID**.
4. Fasi/RED-spec originarie con artifact organizzativi o modifiche docs/website: **SUPERSEDED**.

### GLBA rescope — risposta alla domanda MFA dell'utente (con evidenza raccolta 2026-12-16)

**Domanda**: basta che rendere MFA obbligatorio sia un'operazione admin, o serve un meccanismo che non possa sfuggire nemmeno ad admin?

**Risposta: admin-only NON basta — e la dottrina della piattaforma stessa (enforcement over verification) lo impone.** Evidenza:

| Fatto verificato | Evidenza |
|---|---|
| Step-up MFA esiste ma è **hand-wired per singola rotta** (opt-in dello sviluppatore) | usage pattern `router.delete(..., requireMfaStepUp("delete","organizations"), handler)` nel docblock di `mfa-step-up.middleware.ts` — chi scrive la rotta deve ricordarsi di applicarlo |
| Nessuna enforcement session-level "questa sessione ha MFA" | grep `amr`/`acr` nel codice auth: zero risultati — il JWT/sessione non viene mai verificato per assurance MFA a monte delle rotte |
| RBAC invece è già declaration-first e fail-closed | rotte senza permission declaration → 403 (`protected-router.ts`) — il modello giusto esiste già in casa |

**Design proposto — security profile dichiarativo (stessa dottrina del RBAC)**:

1. Il **brick dichiara** nel modulo/manifest il security floor: `requires_mfa: true` (o `security_profile`), a declaration-time, nel codice del brick — non a runtime.
2. L'enforcement layer (protected-router/session middleware) **nega le sessioni senza assurance MFA** su ogni rotta/entity sotto quel profilo — automatico, nessuno deve ricordarsi nulla.
3. **Il floor del brick non è abbassabile a runtime**: l'admin può solo *alzare* la soglia (es. MFA obbligatorio platform-wide via policy/onboarding — il meccanismo citato dall'utente, utile come complemento deployment-level). Abbassare il floor = modificare la dichiarazione del brick = code change reviewato e tracciato in git. Così non può sfuggire nemmeno ad admin.
4. Dettaglio da verificare in TIC esecutiva: quale segnale di assurance usare (claim JWT Casdoor amr/acr vs stato MFA in user_profile/session record) — verifica empirica prima dell'implementazione, mai assumption.

### GLBA — roadmap primitives-only (sostituisce Fasi 0-5)

| # | Primitiva piattaforma | Perché GLBA la richiede | Stato |
|---|---|---|---|
| G1 | **MFA-assurance enforcement dichiarativo** (design sopra) | §314.4(c)(5) MFA per chiunque acceda a customer information | step-up esiste ma opt-in per rotta; nessun floor |
| G2 | **Disposal enforcement** — retention dichiarativa per data category con purge misurabile | §314.4(c)(6) disposal 2 anni | retention partition solo audit/AI; erasure orchestration zero |
| G3 | Data-inventory machinery — catalogo data-category/entity/campi queryabile | §314.4(c)(2) inventory | assente |
| G4 | Monitoring/alerting accessi anomali (oltre il log) | §314.4(c)(8) | audit esiste, alerting no |
| G5 | Encryption completion + secret hygiene (`api_key` emailsender plaintext — bug concreto) | §314.4(c)(3) | parziale |
| G6 | Tenant isolation | leakage cross-FI = evento reportable | privacy-core |
| G7 | Audit integrity | monitoring attendibile | privacy-core |

Void: Qualified Individual, board report, IR plan, FTC notification, vendor oversight, training — organizzativo dell'operatore/FI.

### GLBA — RED spec primitives-only

| # | Prova end-user | Canale |
|---|---|---|
| 1 | brick con `requires_mfa` dichiarato → sessione senza MFA riceve 403 su ogni rotta del profilo, anche se admin | HTTP |
| 2 | nessuna superficie runtime permette di abbassare il floor | HTTP/config |
| 3 | dato oltre il disposal-window → purgato automaticamente, prova nel ledger retention | DB |
| 4 | inventory machinery → query elenca dove risiede ogni data category | HTTP/DB |
| 5 | `api_key` emailsender ciphertext nel DB | DB |

---

---

> **Lifecycle rules**: plans live here; only fully-done plans move to `COMPLETED/`. PADRE: `analysis-privacy-compliance-us-regulations.md`.
