# Conformity Center — la superficie prodotto che abilita la certificazione

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. TIC verifies everything verifiable BEFORE execution. TOC transcribes the plan.
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line`.
8. Stop-gate mechanical: implementation edit without pre-existing RED
   spec / spec never executed GREEN in-session / missing commit / plan
   not updated — each BLOCKS the turn's closure.

> Nato dalla decisione utente Q3 del blocco B2 (2026-12-18): la conformity surface
> È PRODOTTO e va fatta bene, non thin-slice. Visione ratificata verbatim sotto.
> Questo file è il SEED — la TIC-1 profonda si apre dopo B2 (regola un-blocco-alla-volta).
> Padre programma: `analysis-privacy-compliance-us-regulations.md` Parte K.

## VISIONE BINDING (utente 2026-12-18 — verbatim nel significato, mai diluire)

**"Non siamo noi a certificare — noi abilitiamo la certificazione che altrimenti sarebbe difficile o non possibile. Diamo il massimo."**

Una **CONFORMITY PAGE** — superficie operatore di prima classe:

1. **Dashboard**: chart e KPI aggregate della postura — non numeri per numeri: ogni KPI risponde a una domanda che un auditor/assessor farebbe
2. **Data table con drill-down**: le evidenze a livello riga — detail page che listano proprio i log (auth events, audit, rotation events…)
3. **Workflow eventi da osservare**: security/compliance events con stati azionabili — **PRESO IN CARICO / NON APPLICABILE / RISOLTO** — il registro del lavoro di compliance, non solo la telemetria
4. **Reports e allegati scaricabili**: VPAT, compliance reports, evidence exports — l'operatore produce il pacchetto per l'auditor senza agente
5. **Copertura a massimo comun denominatore delle compliance** (GDPR/CCPA/CPRA/HIPAA/GLBA/FERPA/ISO/NIS2): ogni sezione mappa a ciò che i framework chiedono in comune

Aree esplicite citate dall'utente:
- **security posture** — stato generale controlli
- **stato delle chiavi e rotazioni** — quanto manca alla prossima rotazione, countdown, stato KMS/vault (la lane vault ha costruito il substrato!)
- **integrità dei dati** — audit chain state, drift detection
- **privacy dei dati** — retention matrix (B2!), FLE coverage, minimization state
- **disaster recovery** — RTO/RPO, stato backup, **procedure** con raccomandazioni/consigli, **reminder dei test DR** che andrebbero eseguiti periodicamente
- **antivirus/quarantena** — stato scansione, casi in quarantena, lifecycle

## Asset esistenti da censire nella TIC-1 (mai duplicare — il fixer integra)

| asset | cos'è oggi | dove |
|---|---|---|
| compliance scanner | regex-scan 5 repo, 5 framework (ISO/NIS2/GDPR/CCPA/OWASP), report JSON datato — **il master lo classifica overclaim-risk: mai presentare come prova legale** | `primebrick-v3-docs/scripts/compliance-scan.mjs` |
| VPAT | download esistente menzionato dall'utente | da censire — dove vive? |
| licensing-compliance-engine | piano aperto con J5 FE surface pending (badge VersionsPanel + service.record sheet) — **lane parallela, coordinare mai collidere** | `ai-plans/licensing-compliance-engine.md` |
| vault/kms rotation state | revision chains, seal status — substrato costruito in M10 | storage vault_entries + kms mesh |
| audit trail | 12mo retention, fact-of-change — substrato evidenza | dal-pg |
| quarantine | quarantine_cases entity esiste in storage | da censire lo stato |
| herald/security events | auth_events 13k righe — il log c'è, il workflow stati NO | public.auth_events |

## Domande di architettura da chiudere in TIC-1 (mai indovinare)

1. **Dove vive**: be-v3 module? brick dedicato? la superficie aggrega cross-service — il punto di raccolta naturale è il gateway — verifica architettura moduli esistenti
2. **Le KPI**: quali sono le domande-auditor reali? costruire la lista dal massimo comun denominatore dei framework reference (`analysis-*-readiness.md`)
3. **Il workflow eventi**: entità nuova `conformity_events` con stati? o layer su auth_events/audit esistenti? chi scrive gli eventi da osservare?
4. **DR/RTO/RPO**: cosa esiste già di backup/restore nella piattaforma? (censimento master: NESSUNA implementazione backup emersa — il gap è grande, la pagina deve dire la verità, non fingere)
5. **Il confine enabling-vs-certifying**: la pagina mostra STATO ed EVIDENZA — mai verdict legali. Il design del copy è compliance-critical
6. **scanner esistente**: integrarlo come input (con la sua natura regex dichiarata onestamente) o sostituirlo con evidence-based probes?

## Perimetro probabile a slice (da validare in TIC)

- slice 1: conformity dashboard read-only — KPI + posture aggregata dalle fonti esistenti (retention matrix B2, vault state, audit state) — la prima pagina che dice la verità
- slice 2: drill-down evidence pages (log viewers governed)
- slice 3: workflow eventi + stati
- slice 4: reports/exports (VPAT + evidence pack)
- slice 5: DR/RTO/RPO posture + reminders

## Status: ⚪ SEED — B2 chiuso 2026-12-18, il seed è APRIBILE — parziale assorbimento misurato 2027-01-01: la domanda 1 (dove vive) è RISPOSTA per ratifica D1-A — la conformity surface vive in bedivere e la prima pagina compliance center ESISTE (P6 piano compliance: spec 7/7 + prova browser + in develop, con KPI/checklist/download GDPR+VPAT). Restano aperti della visione: workflow eventi con stati (preso in carico/N.A./risolto), drill-down evidence pages, DR/RTO/RPO posture + reminders, rotation countdown, sezione antivirus/quarantena — Plan date: 2026-12-18, riallineato censimento 2027-01-01

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Seed creato da spin-out B2 Q3 — visione utente ratificata | ✅ done | 2026-12-18 | prodotto mai thin-slice; framing enabling-binding |
| 2 | TIC-1 empirica all'apertura | ⏳ not done | — | censimento asset, architettura moduli, KPI list |
| 3 | TIC-2 spec esaustive slice-1 + RED | ⏳ not done | — | — |
| 4 | TOC slice-1 + prova del 9 | ⏳ not done | — | — |
