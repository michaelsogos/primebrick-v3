# Analysis — CPRA readiness: deltas dell'emendamento sopra il baseline CCPA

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

- **PADRE**: `analysis-privacy-compliance-us-regulations.md` — evidence census condiviso.
- **SIBLING CRITICO**: `analysis-ccpa-readiness.md` — **dipendenza strutturale**. Decisione architetturale ratificata nel padre (Parte I1): CPRA è l'emendamento del CCPA (Proposition 24, 2020 — in vigore 2023), non uno statuto separato. Per evitare duplicazione incoerente, il piano CCPA copre la machinery baseline; **questo piano copre solo i deltas CPRA**. La legge effettivamente in vigore è sempre il CCPA-as-amended: le due roadmap si eseguono insieme. Se l'utente preferisce un piano unico merged, basta dirlo.
- **ALTRI SIBLING**: HIPAA/GLBA/FERPA/GDPR readiness.


## 📌 STATO DI QUESTO FILE: REFERENCE CONGELATO — non un execution ledger

Questo piano è la **gap analysis di riferimento** del framework: baseline normativo, gap matrix, roadmap primitive, RED spec target. **Non si legge linearmente e non cresce più turno per turno** — il lavoro esecutivo vive nei piani-per-blocco (`feature-privacy-*.md`) tracciati nella Parte K del padre. Questo file si aggiorna solo quando un blocco chiuso chiude gap che lo riguardano. Padre/indice: `analysis-privacy-compliance-us-regulations.md` Parte K.

---
## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:95-125` | TIC empirico, piano in ai-plans, niente implementazione senza PROCEED | questo piano è il deliverable TIC CPRA |
| `analysis-privacy-compliance-us-regulations.md` Parte I1 | decisione architetturale: CPRA = delta layer sopra CCPA | struttura di questo piano |
| Cal. Civ. Code §§1798.106/121/120 + CPRA (Prop 24) | emendamento CPRA | baseline deltas — interpretazione engineering, non parere legale |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 01:30 UTC | creazione piano figlio CPRA | ✅ completata | delta matrix + remediation roadmap + RED spec in questo file | utente sceglie priorità → PROCEED |

## Status: 🟠 WIP — TIC completata, awaiting prioritization/`PROCEED` — Plan date: 2026-12-16 01:30 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Inventario deltas CPRA vs CCPA baseline | ✅ done | 2026-12-16 | Parte 1 |
| 2 | Sensitive PI analysis sul data inventory esistente | ✅ done | 2026-12-16 | Parte 2 |
| 3 | Gap matrix deltas × stato attuale | ✅ done | 2026-12-16 | Parte 3 |
| 4 | Remediation roadmap deltas | ✅ done | 2026-12-16 | Parte 4 |
| 5 | RED spec end-state | ✅ done | 2026-12-16 | Parte 5 |
| 6 | Esecuzione remediation | ⏳ not done | — | richiede PROCEED + priorità |

---

## Parte 1 — I deltas CPRA (cosa aggiunge rispetto al baseline CCPA)

| Delta | Fonte | Cosa chiede in pratica |
|---|---|---|
| **Right to correct** | §1798.106 | il consumer può chiedere correzione di PI inaccurata — serve workflow correction con propagation |
| **Sensitive Personal Information (SPI)** | §1798.140(ae) | nuova categoria: SSN/driver license/passport, credentials, **precise geolocation**, razza/etnia/religione/union, **contenuti di comunicazioni private** (mail/messaggi), dati genetici/biometrici, salute, vita sessuale/orientamento |
| **Right to limit SPI use** | §1798.121 | consumer può limitare uso/disclosure SPI a quanto necessario al servizio — serve link/banner "Limit the Use of My Sensitive Personal Information" dove applicabile |
| **Opt-out of sharing** | §1798.120 | oltre alla vendita: opt-out da **sharing per cross-context behavioral advertising** — anche se nessun denaro cambia mani |
| **GPC obbligatorio** | regs + enforcement (Sephora settlement AG) | il segnale browser Global Privacy Control va onorato come opt-out valido — enforcement reale già avvenuto |
| **Data minimization esplicita** | §1798.100(c) | raccolta/use/retention limitati a quanto necessario e proporzionato agli scopi dichiarati — retention disclosure obbligatoria per categoria |
| **Storage limitation disclosure** | §1798.100(b) emendato | notice deve dichiarare retention per categoria o criteri |
| **CPPA enforcement agency** | §1798.199 | nuova agenzia dedicata con enforcement proprio; **niente più cure period 30gg automatico** — enforcement più aggressivo |
| **Breach private action estesa** | §1798.150 | include compromissione di **email+credenziali** — direttamente rilevante per la nostra auth/emailsender |
| **Cybersecurity audits + risk assessments** | §1798.185(a)(15) + CPPA regs (finalizzate 2025) | business il cui processing presenta rischio significativo: audit cybersecurity annuali + risk assessments presentabili alla CPPA |
| **Contractors** oltre ai service provider | §1798.140(ag) | categoria contrattuale aggiuntiva con obblighi simili |
| **Soglie aggiornate** | §1798.140(d) | sharing ora conta per la soglia 100k; exemption employee/B2B **scaduta** — employee data ora coperto |

---

## Parte 2 — Sensitive PI analysis sul data inventory reale (dal PADRE §B1)

| SPI category CPRA | Presente in Primebrick? | Dove |
|---|---|---|
| Credentials (username/password) | ✅ sì | auth/Casdoor — password hashati, ma `user_profiles` email/username plaintext |
| Contenuti comunicazioni private | ✅ **sì, in quantità** | AI conversations/messages complete plaintext; emailsender payload+message plaintext in `sender_log`; website contact message |
| Precise geolocation | 🟠 potenziale | `local_addresses` lat/lng float8 plaintext — dipende dalla precisione d'uso nel brick |
| Salute / biometrico / razza / etc. | ⚪ no oggi | non censiti nel modello attuale — ma un brick potrebbe aggiungerli |
| Government IDs / SSN | 🟠 adiacente | `customers.tax_code` (FLE ✅ — unico SPI effettivamente protetto oggi) |

**Insight critico**: le **comunicazioni private** sono la categoria SPI più esposta nella piattaforma — AI chat completa e contenuti email in plaintext sono esattamente ciò che §1798.121 permette ai consumer di limitare. Questo alza la priorità di: encryption/retention su AI messages e sender_log, redaction AI (oggi `redact_pii=false` live), e minimization disclosure.

---

## Parte 3 — Gap matrix: delta × stato attuale

| Delta CPRA | Stato oggi | Evidenza | Gap |
|---|---|---|---|
| Right to correct | 🔴 assente | update admin generico esiste ma nessun correction workflow consumer-initiated con verification/propagation | DSR core + propagation machinery |
| SPI inventory/mapping | 🔴 assente | nessuna classificazione SPI; comunicazioni plaintext diffuse (Parte 2) | data inventory con flag SPI |
| Right to limit SPI | 🔴 assente | nessun machinery | hook nella DSR core |
| Opt-out sharing | 🔴 assente | nessun advertising/sharing nella piattaforma core — ma hook brick assente | dichiarazione + hook brick |
| **GPC signal honoring** | 🔴 assente | nessuna rotta/middleware GPC censito (PADRE ledger grep) | middleware GPC + propagation opt-out — enforcement reale, prioritaria |
| Data minimization disclosure | 🔴 assente | nessuna retention disclosure per categoria; retention incoerente (PADRE §B3.5) | retention matrix + disclosure |
| Cybersecurity audit annuale | 🔴 assente | nessun artifact audit; scanner compliance è keyword-count non audit (PADRE §D1) | processo + tooling assessment reale |
| Risk assessments CPPA | 🔴 assente | nessun template/registro | artifact |
| Breach incl. credentials | 🟠/🔴 | password hashate da Casdoor ✅ ma email provider `api_key` plaintext e session/cookie security dipendono da deployment | secret hygiene P0 |
| Employee/B2B data coperto | ⚪ rilevante se direct | user_profiles/website forms | incluso nella privacy policy/notice |

---

## Parte 4 — Remediation roadmap (deltas — eseguita insieme al piano CCPA)

**Fase 0 — Scoping**: esecuzione coordinata con CCPA sibling; nessun lavoro duplicato.

**Fase 1 — SPI inventory e protection**:
1. Classificazione SPI nel data inventory privacy-core con flag dedicato.
2. Remediation comunicazioni private: encryption/retention AI messages, retention+minimization sender_log, secret hygiene email provider (P0 condiviso).
3. Redaction AI: decisione su default `redact_pii` (oggi off) + ampliamento coverage.

**Fase 2 — Deltas nella DSR core** (condivisa con CCPA/GDPR):
1. Correction workflow: verification + update propagato cross-store + log della correzione.
2. Limit-SPI request type con enforcement.
3. Registro request già previsto nel piano CCPA.

**Fase 3 — GPC + opt-out sharing**:
1. Middleware/metodo di lettura segnale GPC sulla piattaforma e sul sito.
2. Opt-out plumbing: hook brick + dichiarazione no-sale/no-share di piattaforma.
3. Link "Do Not Sell or Share" / "Limit SPI" dove applicabile (sito e pattern brick).

**Fase 4 — Audit/risk assessment machinery**:
1. Template cybersecurity audit annuale + primo assessment reale (non regex-count).
2. Risk assessment register per processing significativo.
3. Upgrade/evoluzione dello scanner o sua rimozione come fonte di claim — decisione PADRE §D.

**Fase 5 — Verification**: RED spec GREEN.

---

## Parte 5 — RED spec end-state (verificabile end-user)

| # | Prova end-user | Canale |
|---|---|---|
| 1 | browser con GPC attivo visita il sito/brick → opt-out registrato e propagato, verificabile nel DB | browser+DB |
| 2 | consumer invia correction request → dato corretto cross-store con log della correzione | HTTP+DB |
| 3 | consumer invia limit-SPI → uso SPI limitato verificabile (es. nessuna nuova elaborazione non necessaria) | HTTP+DB |
| 4 | AI conversation contenente SPI → ciphertext/retention/redaction secondo policy dichiarata, verificato live | DB |
| 5 | sender_log non contiene payload/message plaintext oltre la retention dichiarata | DB |
| 6 | sito: link "Do Not Sell or Share My Personal Information" presente e funzionante dove applicabile | browser |
| 7 | cybersecurity audit report annuale esiste come artifact con finding reali | artifact |
| 8 | risk assessment register compilato per processing significativi | artifact |
| 9 | emailsender api_key + ogni credential ciphertext — private-action exposure ridotta | DB |
| 10 | retention disclosure per categoria pubblicata e coerente con enforcement reale | browser+DB |

Stato attuale: **RED — nessuna prova passa oggi**.

---

## Parte 6 — Decisioni aperte per l'utente

| # | Domanda |
|---|---|
| 1 | GPC riguarda advertising/sharing — se la piattaforma non fa né vendita né sharing, il GPC plumbing serve comunque come brick-enablement. Confermi scope "hook per brick + implementazione sul sito se mai ci sarà tracking"? |
| 2 | Le comunicazioni private (AI/email) sono SPI-adjacenti: priorità encryption AI messages rispetto ad altre slice? |
| 3 | Cybersecurity audit: lo facciamo internamente una volta l'anno o serve assessor esterno per credibilità enterprise? |

---


## ⚠️ RESCOPE BINDING 2026-12-16 round 2 (decisioni utente — SOSTITUISCE roadmap/RED originarie dove in conflitto)

1. **MISSIONE — PrimeBrick è piattaforma abilitante.** Primitive di piattaforma senza le quali un brick non può essere conforme — è **non chiudersi mercati**, non entrarci. **Fuori scope permanente**: artifact organizzativi/legali.
2. **NON SIAMO IN PRODUZIONE — zero utenti oggi.** Docs = CONTRATTO target; gap = code-vs-contract da chiudere prima del lancio. **Non si va in produzione finché non è tutto chiuso**.
3. **DIVIETO ASSOLUTO: non toccare docs né website**. Task che li modificavano: **VOID**.
4. Fasi/RED-spec originarie con artifact organizzativi o modifiche docs/website: **SUPERSEDED**.

### CPRA rescope — deltas primitives-only

| # | Primitiva piattaforma | Perché CPRA la richiede | Stato |
|---|---|---|---|
| P1 | **SPI classification machinery** — flag sensitive-PI nel data model (estensione del marker `personal_data`) | §1798.121 right to limit SPI | assente |
| P2 | **GPC signal middleware** — lettura segnale + propagation come opt-out valido | enforcement reale (Sephora) | assente, zero middleware GPC censiti |
| P3 | **Correction workflow primitive** — update consumer-initiated propagato cross-store + log | §1798.106 | assente |
| P4 | **Communications protection** — encryption/retention/minimization su AI messages + sender_log (le "private communications" sono la SPI più esposta della piattaforma) | SPI contents of communications | AI conversations + email payload plaintext oggi |
| P5 | Retention disclosure machinery — dichiarazione per categoria coerente con enforcement reale | §1798.100(c) minimization/storage limitation | retention incoerente |
| P6 | Limit-SPI enforcement hook nella DSR core | §1798.121 | con C1-C6 sibling CCPA |

Void: cybersecurity audit annuale, risk assessment register — organizzativo operatore. Decisione scanner rinviata (fuori scope per divieto docs).

### CPRA — RED spec primitives-only

| # | Prova end-user | Canale |
|---|---|---|
| 1 | colonna marcata SPI → queryable nell'inventario data-category | DB |
| 2 | request con header GPC → opt-out registrato/propagato, verificabile | HTTP+DB |
| 3 | correction request → dato corretto cross-store con log | HTTP+DB |
| 4 | AI conversation con SPI → ciphertext/retention secondo policy, verificato live | DB |
| 5 | sender_log senza payload plaintext oltre retention dichiarata | DB |

---

---

> **Lifecycle rules**: plans live here; only fully-done plans move to `COMPLETED/`. PADRE: `analysis-privacy-compliance-us-regulations.md`.
