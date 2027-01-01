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

## Status: ⚪ SEED — da aprire dopo la chiusura di B2 — Plan date: 2026-12-18

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Seed creato da spin-out B2 Q3 — visione utente ratificata | ✅ done | 2026-12-18 | prodotto mai thin-slice; framing enabling-binding |
| 2 | TIC-1 empirica all'apertura | ⏳ not done | — | censimento asset, architettura moduli, KPI list |
| 3 | TIC-2 spec esaustive slice-1 + RED | ⏳ not done | — | — |
| 4 | TOC slice-1 + prova del 9 | ⏳ not done | — | — |

---

## TIC-1 — CENSUS CLOSURE empirica (2027-01-01, security-lane) — censimento completo: SÌ

Ordine utente verbatim 2027-01-01: "serve un cruscotto da far vedere con la postura,
le operazioni immediate e critiche — dobbiamo disegnarlo DA DIO. Non una lista di log
recente — non li guarda nessuno — ma le CRITICITÀ IN ALTO E EVIDENTI (box, charts, KPI,
small list) e l'elenco delle COSE FUORI POSTO. Quando una cosa è ALTAMENTE POSITIVA,
VERDE! — va messo in evidenza al posto della sua corrispettiva FAIL/RED, ma non serve
dare ulteriori dettagli: se è OK è OK, se è KO servono tutte le giuste evidenze per
immediatamente capire come operare, che sia SECURITY, CONFORMITY o PRIVACY o
ACCESSIBILITY. Indipendente da prime-infra-observability (Wazuh/OpenObserve/GlitchTip):
rende SEMPLICE quello che quei cruscotti rendono COMPLESSO. L'anomaly detection deve
diventare dato leggibile, aggregabile e temporale."

### Fonti lette con ricevute

| fonte | ricevuta | fatto |
|---|---|---|
| seed visione | questo file :22-40 | dashboard KPI auditor-driven, drill-down, workflow eventi con stati, reports, framework massimo comun denominatore |
| security plan — casa superficie | arch-security-detection-alerting-breach-response.md:43 | "la superficie UI/workflow degli allarmi vive lì — questo piano produce gli EVENTI e le REGOLE" |
| security plan — confine overlap | arch-security-detection-alerting-breach-response.md SCAN-OSSERVABILITY frame | sensori dentro/analisi fuori ratificato R-D6; detection mass-export/anomaly-store/breach-workflow NON delegabili; NON si costruisce storage long-term/indexing/correlazione/dashboard investigation |
| security plan — componenti osservabilità | arch-security-detection-alerting-breach-response.md TASK 15 TIC | Wazuh SIEM + OpenObserve APM + GlitchTip error-tracking su K3s Debian — scelte utente CHIUSE; esterni e opzionali |
| anomaly entity | bedivere/src/domain/entities/security_anomaly_entity.ts:23-90 | taxonomy chiusa 6 tipi, severity 4-scale, detected_at instant, actor/ip/subject, evidence jsonb — TEMPORALE E AGGREGABILE PER COSTRUZIONE; workflow states esplicitamente NON qui ("this plane produces, conformity governs") |
| incident entity | bedivere/src/domain/entities/security_incident_entity.ts | state machine legale, awareness_at, authority_deadline, affected_records, subjects_required, timestamp macchina x4 — verde 11/11 spec |
| rate measurement/recommendation | bedivere/src/modules/security/rate-limit-*.meta.ts + entities | machinery continua output: measurement + recommendation entities esposte |
| quarantine entity | avalon/src/domain/entities/quarantine_case_entity.ts | stati open/..., infected/clean, lifecycle antivirus — piano proprio |
| pagina conformity esistente | bedivere/fe/src/ConformityPage.svelte:1-200 | slice-1 compliance-lane P6-M5: archivio artifact download + privacy posture counts + anomaly counts — client-side aggregation su max 500 righe, ZERO custom RPC (contract item 9 slice-1) |
| meccanismo module-page | bedivere/fe/src/index.ts:1-40 + compliance plan :1430-1440 | nav leaf kind:"page" esm-mount, PAGES dispatch su ctx.nav.route, bindRemoteCtx service api — collaudato |
| contratto P6 item 9 | arch-compliance-center-document-generation.md:1433 | "la pagina compone da entity API standard, ZERO RPC custom slice-1" — vincolo DI SLICE-1, non legge permanente (da ratificare evoluzione) |
| componenti KPI/charts | primebrick-v3-ui stat-card/stat-card.svelte:1-50 + SparklineBars.svelte:1-40 + ai/ScoreGauge + state-hero | StatCard KPI (NumberTicker, icon, sub), SparklineBars stacked mini-histogram temporal buckets, StateHero — esistono, quasi mai usati |
| meccanismo sparkline list-engine | primebrick-v3-core/src/entity-meta.ts:267,1072-1180 | type:"sparkline" colonna meta — batch POST per rows load, bucket hour/day/week/month — consumer chancellor jobs; per-row non aggregate |
| entity custom actions | primebrick-v3-core/src/entity-meta.ts:1228,1268 + fe-v3 TableRow.svelte:283 / CardActions.svelte:149-150 | framework bottoni azione su righe — cablato end-to-end, MAI usato per incidenti |
| placement ratificato | DECISIONS 2026-12-26 D1-A | bedivere = casa della conformità — la Q1 del seed è CHIUSA: la superficie vive in bedivere |
| asset seed | questo file :44-53 | scanner compliance (overclaim-risk), VPAT, licensing engine (lane parallela), vault/kms, audit 12mo, quarantine, auth_events 13k |

### GAP misurati (non opinioni)

1. **Workflow states anomaly/eventi: entità inesistente** — il vocabolario PRESO IN CARICO/NON APPLICABILE/RISOLTO è ratificato ma nessuna tabella lo porta (security_anomaly_entity.ts:18-20 lo esclude per design).
2. **Aggregazione server-side inesistente** — la slice-1 conta client-side su ≤500 righe; KPI e bucket temporali a scala reale richiedono aggregation endpoint governed (evoluzione contract item 9 — era vincolo slice-1, compliance plan:1433).
3. **Countdown/urgenza inesistenti** — authority_deadline è timestamp nudo; nulla calcola ore-mancanti né semantica rosso/verde.
4. **Bottoni workflow inesistenti** — framework custom actions cablato ma zero dichiarazioni in security-incident.meta.ts.
5. **Traduzioni incident non seedate** — debito wave B-1 (precedente patch anomaly 20261223160000).
6. **A11y posture data sottile** — il deposito scan bedivere è ratificato (DECISIONS 2026-12-26 VPAT pipeline) ma coverage census consumabile come dato non censito oltre questo perimetro: dichiarato parziale.
7. **Vault/KMS rotation state — superficie di lettura non censita in questa sessione** (zero entity files in vault/src per grep entity; il seed lo dichiara substrato costruito M10) — perimetro dichiarato parziale.

### DESIGN TIC — il cruscotto (proposta per disegno insieme, in chat)

Vedi sezione dedicata sotto — il design evolve la pagina esistente, mai una pagina nuova scollegata (security plan:61 — "la casa degli allarmi è già ratificata").

---

## TIC-ROUND 2 (2027-01-01) — scomposizione sezioni RATIFICATA dal seed + inventario rivelatori

Correzione di rotta per rimprovero utente: la scomposizione in sezioni era già nel seed
(:30-40, sei aree esplicite utente 2026-12-18) e io l'avevo compressa in 4 accorpando —
errore. La struttura binding è la scomposizione PIENA. Input utente aggiuntivo verbatim:
"voglio dire TUTTO, trovare e scoprire anomalie OGNI DOVE, renderle evidenti nella SUA
sezione. Se servono cruscotti diversi per tipo, serve una MASTER DASH super sintetica
(sta bene o sta male?) per ogni sezione, e ogni sezione è una pagina dash dedicata.
COMPLETA ma facile da leggere a colpo d'occhio, esaustiva, di elevato livello."

### Le 9 sezioni proposte (in attesa di conferma/aggiustamenti utente)

| # | sezione | domanda | origine |
|---|---|---|---|
| 1 | SICUREZZA | attacco o abuso in corso? | seed + detection plane |
| 2 | IDENTITÀ E ACCESSI | chi entra/esce/viene creato è sano? | esempi utente 2027-01-01 |
| 3 | PRIVACY E DATI PERSONALI | trattamento dati in regola GDPR? | seed "privacy dei dati" |
| 4 | INTEGRITÀ E AUDIT | catena evidenze intatta e viva? | seed "integrità dei dati" |
| 5 | CHIAVI E CRITTOGRAFIA | chiavi ruotano, vault sano, cifratura copre? | seed "stato delle chiavi e rotazioni" |
| 6 | FILE E ANTIVIRUS | file scansionati, quarantena curata? | seed "antivirus/quarantena" |
| 7 | DISASTER RECOVERY | se brucia tutto, cosa perdiamo? | seed "disaster recovery" |
| 8 | ACCESSIBILITÀ | prodotto usabile da tutti, misurato? | VPAT pipeline |
| 9 | DOCUMENTI ED EVIDENZE | pacchetto per l'auditor | seed punto 4 — assorbe pagina download attuale |

### Architettura a due piani di segnale per sezione

- PIANO POSTURA: stati continui valutati da controlli (regola OK/KO) — condizioni misurate adesso
- PIANO EVENTI: anomalie rilevate instradate nella sezione di appartenenza — la tabella
  security_anomalies accetta tipi nuovi per aggiunta (ratificato 2026-12-23); ogni tipo
  dichiara la sua sezione in mappa dichiarativa: rivelatore nuovo → eventi appaiono nella
  pagina giusta SENZA toccare il cruscotto. Detection produce, conformity smista e mostra.

### INVENTARIO RIVELATORI (registrato per non perderlo — ordinabile per fattibilità)

IDENTITÀ E ACCESSI (auth_events 13k righe pronte):
- MASS_USER_PROVISIONING — creazione/modifica massiva utenti (insider/admin compromesso) — dati pronti (audit user_profiles)
- PASSWORD_RESET_CADENCE — reset troppo frequenti per utente — dati pronti
- LOGIN_FAILURE_CHRONIC — fallimenti ripetuti lenti e costanti (≠ bruteforce) — dati pronti
- Dormant account revival — zombie che si risveglia — dati pronti
- MFA disattivato / copertura MFA in calo — postura + evento
- Crescita anomala numero admin — privilege escalation silenziosa
- Machine identity: credenziali mai usate, mint a raffica, rotazione scaduta

SICUREZZA (oltre ai 6 tipi esistenti):
- Creeping exfiltration — tanti export piccoli sotto soglia che sommano tanto (risposta onesta alla ratifica "tetto righe MAI, la risposta è osservabilità")
- Impossible travel — stessa identità luoghi incompatibili nel tempo
- Sessione da IP mai visto per quell'utente — first-seen per-attore
- Attività in orari insoliti per attore (baseline comportamentale)
- Abuso API per machine identity — volume fuori baseline

INTEGRITÀ E AUDIT (la sezione anti-disastro):
- AUDIT_WRITE_CESSATION — nessuna scrittura audit in X ore dove attese: avrebbe trovato il buco silenzioso 6 settimane (24/11→30/12) il primo giorno — IL rivelatore più importante dell'inventario
- Audit chain gap — buchi nella catena
- Schema drift — dichiarato vs fisico
- Fallimenti scrittura audit — il catch fire-and-forget produce segnale

CHIAVI E CRITTOGRAFIA:
- Rotazione in countdown / scaduta — seed esplicito ("quanto manca alla prossima rotazione")
- Vault sealed/unsealed — stato e transizioni
- Cerimonia incompleta — rotazione iniziata mai finita
- Regressione copertura cifratura — colonne sensibili nuove senza cifratura

FILE E ANTIVIRUS (dati pronti: quarantine_cases con tipo/namespace/engine/sha256):
- Casi aggregati per classificazione infected/scan_error + namespace + countdown retention — esempio utente esatto
- Scan coverage drop — file non scansionati accumulati (AV morto in silenzio: misurato 2026-12-30, 495 versioni stranded)
- Scan error spike — motore AV rotto/malconfigurato
- Reinfezione ripetuta — stesso utente/namespace infetta di continuo
- Upload burst — volumi upload anomali per attore

PRIVACY:
- Retention violata — oggetti oltre retention ancora presenti
- File senza retention — segnalazione obbligatoria ratificata 2026-12-23
- Crescita superficie dati personali — minimizzazione direzione
- Accesso massivo a entità ricche di dati personali per attore

DISASTER RECOVERY:
- Oggi: verità onesta (nessun backup implementato — seed gap :64) + reminder test DR periodici (calendar-driven, seed esplicito)
- Futuro: staleness ultimo backup, test restore mai eseguito

ACCESSIBILITÀ:
- Regressione scan — pagina prima pulita ora violazioni (delta tra scan)
- Finding critici irrisolti per gravità
- Copertura stagnante — denominatore onesto che non cresce

DOCUMENTI ED EVIDENZE:
- Documento consegnato mai aperto — click-tracking ratificato 2026-12-28: mai-aperto = segnale compliance
- Generazione fallita / richieste incastrate

### Master geometry — readability con 9 sezioni

Strip criticità cross-dominio in cima (tutto l'urgente ovunque, in ordine); card per sezione
con solo: colore worst-case + UNA headline + sparkline opzionale. Verde compresso zero dettagli
(dottrina utente). Grid 5 colonne wide → 3/2 schermi minori. Pagina sezione: controlli estesi,
anomalie del dominio, small-list lavoro, trend.

### Raccomandazioni D1/D2/D3 round-1 prese per ratificate (dal "tutto giusto" utente — da confermare)

- D1 registro lavoro unico conformity_event (PRESO IN CARICO/NON APPLICABILE/RISOLTO)
- D2 permessi dedicati ruolo compliance officer non-admin
- D3 sezione DR onesta vuota finché backup non esiste

### In attesa di: conferma utente lista sezioni (aggiungi/togli/rinomina) → poi design TIC definitivo completo nel piano

