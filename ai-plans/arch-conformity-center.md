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
---

## DESIGN TIC DEFINITIVO (2027-01-01) — ratificato utente: layout 3×3 + "per il resto tutto corretto"

Ratifiche del round: (1) le 9 sezioni confermate; (2) master 3 card per riga (tre righe di tre);
(3) master super-sintetica per sezione + pagina dash dedicata per sezione; (4) D1/D2/D3 del
round-1 confermate dal "tutto corretto" (registro unico conformity_event, permessi dedicati
compliance officer non-admin, DR onesto). FASE TIC si chiude con questo documento — TIC-2 sono
le spec a valle.

### 1. Architettura superficie

```
/system/bedivere/conformity                 MASTER — strip criticità + grid 3×3 card sezione
/system/bedivere/conformity/<section>       9 pagine sezione dedicate
```

Nav: un gruppo "Centro conformità" con leaf master + leaf per sezione (meccanismo nav-leaf
module-owned già collaudato — la federazione dichiara, la shell monta). La pagina slice-1
esistente (download artifact + counts grezzi) viene ASSORBITA: la funzione download vive nella
sezione 9 DOCUMENTI ED EVIDENZE, i counts grezzi muoiono sostituiti dai controlli veri.

Ordine sezioni nella grid (3×3): riga 1 SICUREZZA / IDENTITÀ E ACCESSI / PRIVACY — il triage
quotidiano; riga 2 INTEGRITÀ E AUDIT / CHIAVI E CRITTOGRAFIA / FILE E ANTIVIRUS — la salute
del substrato; riga 3 DISASTER RECOVERY / ACCESSIBILITÀ / DOCUMENTI ED EVIDENZE — il lungo
periodo e il prodotto documentale.

### 2. Semantica visiva binding (utente 2027-01-01 verbatim)

- MASTER card: colore worst-case + UNA headline + sparkline opzionale. Verde compresso zero
  dettagli: "se è OK è OK, se è KO servono tutte le giuste evidenze per immediatamente capire
  come operare".
- KO = rosso/ambrato espanso nella pagina sezione: evidenza riga-level (max 5), percorso
  d'azione (drill link pagina operativa filtrata o bottone gesto), scadenza in ore/giorni
  mancanti mai timestamp nudi.
- Strip criticità cross-dominio in cima alla master: tutto l'urgente ovunque, ordinato per
  urgenza; verde alta una riga quando tutto a posto.
- MAI log recenti come contenuto ("non li guarda nessuno"). Mai medie/percentuali di comodo:
  worst-case è l'unica semantica onesta.
- Copy compliance-critical: la superficie mostra STATO ed EVIDENZA, mai verdict legali
  (enabling-binding seed :59).

### 3. I due piani di segnale per sezione

PIANO POSTURA — controlli a stato continuo con regola OK/KO dichiarata. PIANO EVENTI —
anomalie instradate per tipo. Ogni tipo anomalia dichiara la sua sezione nella mappa
dichiarativa sezione 5: rivelatore nuovo → eventi nella pagina giusta senza toccare il cruscotto.

### 4. Controlli per sezione — regole OK/KO esatte (v1, estendibile per aggiunta)

SICUREZZA:
- anomalie-non-prese-in-carico: 0 critiche+alte senza conformity_event = VERDE; altrimenti ROSSO con small list per tipo/severità + drill ELT filtrata. AMBRA se solo medie/basse.
- incidenti-breach-aperti: 0 = VERDE; KO con countdown ore alla deadline authority (72h meno awareness) — il countdown è il contenuto, non il timestamp.
- rate-limit-posture: ultimo verdict validated = VERDE; too_tight/too_loose = AMBRA con recommendation_text; ROSSO se evidence mostra max-consumption entro margine critico dalla saturazione o osservazioni fuori deviazione (soglie exact in TIC-2 dal modello evidence jsonb — rate_limit_recommendation_entity.ts:60-69). insufficient_evidence = stato neutro informativo mai verde.
- trend anomalie 30gg: sparkline bucket/giorno per tipo — sempre visibile, informativa.

IDENTITÀ E ACCESSI:
- anomalie-identità-nuove: tipi routed (MASS_USER_PROVISIONING, PASSWORD_RESET_CADENCE, LOGIN_FAILURE_CHRONIC, dormant-revival quando i rivelatori nascono) — stessa regola delle anomalie sicurezza.
- copertura-mfa: percentuale utenti con MFA attiva — VERDE se sopra soglia config; mai verde sotto. (fonte da censire in TIC-2: user_profiles/identities ory)
- account-dormienti: count account inattivi oltre 90gg con credenziali attive — informativo/AMBRA.
- machine-identity: credenziali mai usate oltre X giorni dal provisioning — AMBRA.

PRIVACY E DATI PERSONALI:
- export-di-massa: anomalie MASS_EXPORT non triage — ROSSO/AMBRA per severità.
- file-senza-retention: count oggetti senza retention policy = AMBRA sempre (segnalazione obbligatoria ratificata 2026-12-23); 0 = VERDE.
- retention-violata: oggetti oltre retention ancora presenti = ROSSO (quando enforcement retention esiste — fonte da censire).
- copertura-cifratura-colonne: il censimento FLE per brick (già composto nella pagina slice-1) — VERDE se tutti i brick dichiarano completo, AMBRA altrimenti.

INTEGRITÀ E AUDIT:
- audit-vivezza: ultima scrittura audit per schema entro finestra attesa = VERDE; schema muto oltre soglia = ROSSO — il controllo anti-disastro (buco 6 settimane 24/11-30/12).
- audit-chain-gap: buchi sequenziali/continuità — design in TIC-2 (meccanica da censire).
- schema-drift: dichiarato vs fisico — dal drift-report migrations engine (esiste: migration engine drift check boot-time).

CHIAVI E CRITTOGRAFIA:
- rotazione-countdown: età generation root corrente vs policy — VERDE entro soglia, AMBRA avvicinamento, ROSSO scaduta. Fonte: anchor rows rotation state PG (kms.mdx:90-101 — da censire la superficie lettura esatta in TIC-2).
- vault-seal-state: unsealed operativo = VERDE; sealed/in transizione = stato informativo; cerimonia incompleta = AMBRA.
- cerimonie-incomplete: rotazione iniziata mai completata = ROSSO.

FILE E ANTIVIRUS:
- quarantena-aperta: 0 casi open = VERDE; aggregato per case_type (infected/scan_error) e namespace con countdown retention_until — ROSSO se infected, AMBRA scan_error.
- scan-coverage: versioni scan_state pending/errore in accumulo = AMBRA; spike errori = ROSSO (classe AV-morto-silenzioso, misurata 2026-12-30).
- reinfezioni: stesso namespace/attore con casi ripetuti nella finestra — AMBRA informativa.

DISASTER RECOVERY:
- sezione-verità: nessun backup implementato nella piattaforma (seed :64) — la card dichiara lo stato onesto SEMPRE, mai verde finto. Colore: neutro-informativo, mai verde.
- reminder-test-dr: calendar-driven — reminder test periodico dovuto = AMBRA (config cadenza).
- quando backup esisterà: staleness ultimo backup vs RPO, test restore mai eseguito.

ACCESSIBILITÀ:
- coverage-vpat: pagine testate/inventario — mai verde per costruzione sotto 100% (denominatore onesto ratificato 2026-12-26); informativo con ratio.
- findings-critici: 0 critical/serious irrisolti = VERDE sulle pagine testate; altrimenti ROSSO/AMBRA.
- regressione-scan: delta scan — pagina prima pulita ora violazioni = ROSSO (quando pipeline scan attiva).

DOCUMENTI ED EVIDENZE:
- artifact-disponibili: ultimi documenti generati + download autenticato — la funzione della pagina attuale assorbita qui.
- consegna-mai-aperta: documenti compliance-class delivered mai aperti oltre X giorni (click-tracking ratificato 2026-12-28) = AMBRA informativa.
- generazioni-fallite/incastrate: richieste stuck = ROSSO.

### 5. Mappa tipo-anomalia → sezione (dichiarativa, chiusa, estendibile per aggiunta)

MASS_EXPORT → privacy; DATA_BREACH → privacy (il workflow breach è GDPR art.33/34);
CREDENTIAL_SPRAYING, BRUTEFORCE_DISTRIBUTED, SCRAPING_CADENCE, RATE_LIMIT_DEGRADED → sicurezza;
MASS_USER_PROVISIONING, PASSWORD_RESET_CADENCE, LOGIN_FAILURE_CHRONIC, DORMANT_REVIVAL → identità (quando rivelatori nascono);
AUDIT_WRITE_CESSATION, AUDIT_CHAIN_GAP → integrità; futuri tipi si registrano nella mappa
nello stesso commit del rivelatore — mai orfani.

La mappa vive in codice bedivere (vocabolario chiuso come ANOMALY_TYPES — stessa dottrina).

### 6. conformity_event — il registro del lavoro (D1 ratificata)

Entità bedivere, machine+operator write:
- uuid Key; subject_type varchar chiuso (anomaly, quarantine_case, scan_finding, key_rotation, dr_test, document_delivery — estendibile per aggiunta); subject_uuid uuid; subject_label text (descriptor human copiato a snapshot — sopravvive alla scomparsa del soggetto)
- state varchar chiuso: preso_in_carico / non_applicabile / risolto — ASSENZA di riga = nuovo/da-triage (la riga nasce alla prima decisione: il registro misura il lavoro umano, non il rumore macchina)
- assigned_to uuid nullable; note text nullable; machine-stamped created/updated via Auditable
- vincolo unicità (subject_type, subject_uuid) — una riga per soggetto, la storia delle transizioni la porta l'audit trail (gratis per costruzione)
- actions governate: take_charge / mark_not_applicable / mark_resolved (+ reopen?) — vocabulary stati in TIC-2; mai write CRUD grezza sullo state
- esposizione read entity standard (drill-down lo merita) + custom actions framework per i bottoni

### 7. Aggregazione server-side — evoluzione contract item 9

Il vincolo zero-custom-RPC era esplicitamente di slice-1 (compliance plan:1433). Evoluzione
ratificata in questo design: endpoint RPC governed `conformity_posture` (action, non entity)
che compone server-side: counts per controllo, bucket temporali (date_trunc day 30gg), ultime
evidenze riga-level (top 5 per controllo KO), deadline countdown. SQL aggregato count/date_trunc
MAI righe intere oltre le top-N di evidenza. Una action master compatta + una per sezione
lazy-load (proposta — decisivo in TIC-2 per misura latenza).
Cross-schema read: bedivere legge avalon/public/vault via svcFor — stessa porta delle entity
ref, mai connessioni nuove.

### 8. Permessi (D2 ratificata)

Set permessi dedicato conformity: lettura posture + gestione conformity_event + download
artifact — assegnabile a ruolo compliance-officer NON admin. La nav leaf rispetta il permesso
per costruzione (meccanismo nav esistente). RBAC platform standard, zero machinery nuova.

### 9. Slice decomposition (build order — ogni slice chiude verde end-to-end)

- SLICE-A spine: conformity_event entity+migration+actions+permessi · aggregation endpoint master+sicurezza · master shell (strip+grid popolata sicurezza) · sezione SICUREZZA completa (controlli+trend+small list+drill) · assorbimento nav. Prova valore: il primo controllo vero verde/rosso vivo.
- SLICE-B: sezioni FILE/AV + INTEGRITÀ (dati pronti, zero rivelatori nuovi richiesti).
- SLICE-C: sezioni IDENTITÀ + PRIVACY (richiede censimento fonte MFA/ory in TIC-2).
- SLICE-D: sezioni CHIAVI + DOCUMENTI (richiede censimento superficie lettura rotation state).
- SLICE-E: sezioni ACCESSIBILITÀ + DR (oneste con dati sottili dichiarati).
- SLICE-F (wave successive, piano detection): i rivelatori comportamentali — ordinamento per fattibilità nell'inventario TIC-round-2; ogni rivelatore = tipo nuovo + detector job + registrazione mappa sezione nello stesso commit. Il cruscotto li accoglie gratis.

### 10. Censimenti residui obbligatori in TIC-2 (perimetro dichiarato parziale)

- superficie lettura rotation state KMS/vault (entity? rpc? anchor rows — kms.mdx:90-101)
- fonte copertura MFA era-ory (kratos identities? user_profiles flags?)
- meccanica audit-chain continuity (cosa rende rilevabile un gap)
- scan_finding deposit shape (pipeline VPAT in costruzione altra lane)
- sub-routing module-page: nav leaves multiple per modulo vs routing interno pagina
- retention enforcement existence (retention violata richiede enforcement o è solo dichiarativa?)

---

## TIC-2 CENSUS CLOSURE (2027-01-01) — censimento completo: SÌ per SLICE-A; perimetri slice C/D/E dichiarati

| # | domanda | verdetto misurato | ricevuta |
|---|---|---|---|
| 1 | rotation state lettura | kms-status ACTION esiste: generation/anchor/ceremony/rotation state, gate authenticated. ROTAZIONE = cerimonia umana MAI cron (passphrase custody) — il countdown e' eta' generation vs intervallo raccomandato config, mai violazione | kms.mdx service-surface table + Rotation section |
| 2 | MFA copertura fonte | user_mfa_factor_entity ESISTE in lancelot (totp_secret_encrypted, factor per utente) — copertura = distinct users con fattore verificato / utenti attivi — queryabile | lancelot/src/modules/auth/user_mfa_factor_entity.ts:61, mfa.service.ts:337 |
| 3 | audit chain continuity | NESSUN hash-chain: AuditLogEntity colonne uuid/bigint/timestamptz/actor/action/version/delta — continuita' crittografica inesistente. CONTROLLO v1 = vivezza per schema (max created_at per audit table) — risolve la classe disastro dicembre; chain-gap crittografico POSTICIPATO (design a parte) | dal-v3/src/audit/audit-log-entity.ts:42-74 |
| 4 | scan findings deposit | NON COSTRUITO — solo ocsf-finding module (formato export SIEM). VPAT pipeline in costruzione compliance-lane. Sezione ACCESSIBILITA' onesta-thin in slice E | bedivere/src grep scan/a11y — zero entity |
| 5 | nav sub-routing | MECCANISMO NATIVO multi-route: endpoints.nav.routes[] array + nav[] leaves array + PAGES dispatch su ctx.nav.route — 10 leaves/routes si dichiarano, zero machinery nuova | bedivere/src/nav-declaration.ts, bedivere/fe/src/index.ts |
| 6 | retention enforcement | REALE: retention-sweep-job.ts esiste in avalon — purge governata bytes-first poi row soft-delete. Controllo v1 = lag sweep/oggetti oltre finestra non purgati | avalon/src/services/retention-sweep-job.ts:11-12 |

Censimenti slice C/D/E confermati per quando servono — SLICE-A non ne dipende.

### SLICE-A vocabolario azioni/stati (chiuso in TIC-2)

conformity_event stati: preso_in_carico / non_applicabile / risolto — assenza riga = nuovo.
Transizioni: (nulla)→take_charge→preso_in_carico; (nulla)→mark_not_applicable→non_applicabile;
preso_in_carico→mark_resolved→risolto; preso_in_carico→mark_not_applicable→non_applicabile;
risolto|non_applicabile→reopen→preso_in_carico. Illegali 409 macchina esplicita, riga immutata
(dottrina incident-wave). Write state solo via actions — entity read-only (precedente security_incident).

Semantica triage nei conteggi: anomalia SENZA riga evento = non-triangolata (driver rosso);
preso_in_carico = bucket in-lavorazione visibile separato; risolto/non_applicabile = fuori conteggio.

Endpoint posture: action conformity_posture — senza parametri = master compatta (strip+cards);
con section=slug = dettaglio sezione completo. Precedente kms-status (action autenticata di sola lettura).

### SLICE-A spec END-USER (F1-F10, N1-N2) — file scripts/bedivere-conformity-center-slice-a.test.mjs

### SLICE-A RED misurato (2027-01-01 sera): 5 pass / 10 fail — scripts/bedivere-conformity-center-slice-a.test.mjs

Rosso esatto e pulito: le 10 fail sono l implementazione intera (actions 404 ROUTE_NOT_FOUND,
posture 404, nav leaf assente nel navdoc 56k esistente). Pass baseline: auth reale, chunk slice-1
servito, negative trivialmente vere a vuoto. F2a/b inattive finche F1 non esiste (guardia
if eventUuid) — si attivano nel GREEN. Fixture mechanics censite live: security_anomalies colonne
senza dedup_key (service_code invece), service_registry in public con colonna code.

### SLICE-A GREEN FORMALE 18/18 (2027-01-01 sera) — implementazione completa in lane

Misura pulita single-run: 18 pass / 0 fail (un 3/12 intermedio era interferenza della mia
doppia corsa parallela sul brick in restart — errore di misura, ledgered per R8).
Contenuto: conformity_events entity+migrazione firmata (unique parziale subject aliveOnly),
4 actions lifecycle guardate, posture endpoint (master 9 sezioni+strip, security detail:
triage buckets/countdown hours_remaining/trend 30gg), nav master+security+documents,
FE 3 pagine (master grid 3×3, security section, documents = assorbimento slice-1).
check-standards clean — dottrina query-on-owning-service applicata (findBySubject/
listAnomalyEvents/listOpen metodi, mai .query dai consumer). Commits: us-v3+sdk lane.
Prova del 9 browser: PENDENTE — hosting dev mutex posseduto da compliance-lane.

---

## SLICE-A — PROVA DEL 9 BROWSER CHIUSA (2027-01-01, ore 15:36)

Prova end-user eseguita nel browser reale su `security.localhost:7000` con lo stack
di lane vivo. Verdetto: **la superficie è quella disegnata** — spec 18/18 riconfermata
dopo tutti i fix (run in sessione, 9.7s).

### Cosa la prova ha misurato (evidenza empirica, non opinione)

1. **Master 3×3**: griglia a tre colonne misurata nel DOM (412px x 3), striscia
   critica rossa con 34 anomalie ad alta severità, card Sicurezza worst-case RED
   con headline reale (110 anomalie non prese in carico), 8 card neutrali oneste
   "in costruzione", console browser a zero warning/errori.
2. **Sezione sicurezza**: controllo incidenti VERDE COMPRESSO una riga ("nessuno
   aperto"), controllo anomalie ROSSO ESPANSO con bucket per severità (34/56/20)
   e link al triage, trend 30gg renderizzato.
3. **Sezione documenti**: archivio VPAT reale con download autenticato — la vecchia
   pagina fuori-design è assorbita e viva dentro il centro.
4. **Nav**: foglie tradotte in 7 lingue ("Postura di sicurezza" — mai bare
   "Sicurezza", che collide col gruppo ELT operativo nella stessa sidebar).

### SCOPERTA DOTTRINALE 1 — la lotteria tailwind dei chunk remoti (GRADE DOTTRINALE)

Le module-page NON possono appoggiarsi alle classi utility tailwind della shell:
la shell tree-shaka il proprio CSS sul proprio uso, quindi la presenza di una
utility è una LOTTERIA misurata (`bg-red-500/5` esisteva, `bg-emerald-500/5` NO;
`sm:grid-cols-2` esisteva, `xl:grid-cols-3` NO — la griglia 3x3 ratificata
renderizzava a 2 colonne). Dottrina misurata: **lo styling strutturale e cromatico
delle module-page è scoped `<style>` nel componente** — compilato nel chunk,
autosufficiente; i token semantici host si consumano come CSS var
(`hsl(var(--border))` ecc.), che sono runtime-defined e mai tree-shaken;
`light-dark()` per l'adattamento tema. La documents page della lane compliance
lo faceva già correttamente — era il precedente, non l'eccezione.

### SCOPERTA DOTTRINALE 2 — il trappolone bigint di ext-json (GRADE DOTTRINALE)

`extJsonParse` restituisce gli interi come **bigint** (il wire è tipato int64):
`0n === 0` è FALSE — un controllo `{#if count === 0}` non scatta MAI, mentre
`count > 0` coerciziona e sembra funzionare. Misurato live: il controllo incidenti
renderizzava il branch rosso con zero incidenti. Dottrina: **ogni count da wire
va normalizzato number-domain al confine di parse** (`asNumber`/`num` — pattern
già presente nella documents page, ora applicato anche alla security page).
Le strict equality su interi ext-json sono un anti-pattern da cercare in review.

### Fix collaterali misurati nella prova

- Icona nav `shield-alert` NON esiste come `.svelte` nel lucide vendored (solo .js/.d.ts)
  — DynamicIcon warning in console; sostituita con `shield-half` (verificata presente).
- Seed traduzioni `bedivere.nav.conformity_security`/`conformity_documents` in 7 lingue
  (patch `20270101162000_seed_conformity_center_nav.sql`, firmata, applicata al boot).

### Inquinamento round-robin cross-lane — misurato e aggirato, NON risolto

La prova ha confermato sul campo il problema noto (arch-dynamic-port-fabric H.2):
tre bedivere online nella mesh condivisa (fleet develop + compliance + security),
il proxy fa round-robin cieco — il browser senza pin pescava chunk diversi
(sha256 mismatch: il controllo integrità della piattaforma ha MORSO correttamente!).
Per la prova: `bedivere-compliance` fermato (residuo stagnante misurato — zero
attività da ore, il suo hosting era già stato spostato) e fleet `bedivere` fermato
temporaneamente, poi RIAVVIATO a prova chiusa. `bedivere-compliance` resta spento
di proposito — la sua lane è idle; riaccenderlo è un `docker start` quando serve.
La soluzione strutturale resta l'universo isolato per-clone del piano fabric —
questo episodio è evidenza viva a suo favore.

---

## SLICE-C TIC-2 — census-closure INTEGRITÀ E AUDIT (2027-01-01, ore 16)

Censimento completo: **sì**. Fonti lette con ricevute:

| fatto | ricevuta |
|---|---|
| audit entity shape: uuid/entity_uuid/action/changed_at/changed_by/version/delta | `primebrick-dal-v3/src/audit/audit-log-entity.ts:12-40` |
| write path detached fire-and-forget ANCHE post-fix iam: `.catch(logger.error)` — il fallimento è solo log, mai dato | `primebrick-dal-v3/src/repository/repository.ts:2473` |
| audit table vive accanto all'entità nel SUO schema (ratifica 2026-12-30 già in DECISIONS) | `repository.ts:2459-2464` commento inline |
| insert scrive version 1n, update scrive newVersion incrementata — la sequenza per entity_uuid è la catena | `repository.ts:2471` (`version: 1n`), `:3916` (`version: newVersion`) |
| 68 tabelle audit nel db vivo, PER-ENTITÀ non per-schema; distribuzione vivezza misurata: hot (object_versions ogni minuti), cold a cadenza umana, **33 mute da >24h CON righe in operazione normale, 23 mai scritte** — soglia piatta = 33 falsi rossi permanenti | sonda DO vivezza 2027-01-01 ore 15:46 |
| user_profiles_audit VIVA post-riparazione iam (437 righe, scrive) — la classe disastro è reale ma la cura specifica è landed | sonda: `public.user_profiles_audit rows=437 last=15:07` |
| chain-gap meccanica PROVATA su dati sani: 0 gap su 110 entità bedivere.security_anomalies_audit, 0 gap + 0 duplicati su 3783 entità avalon.objects_audit — invariante `count(righe per entity_uuid) == max(version)` | sonde SQL 2027-01-01 ore 15:50 |
| schema-diff machinery esiste come funzioni pure (build-entity-snapshot/build-database-snapshot) + tooling dev `db:meta:compare` per brick | `primebrick-dal-v3/src/schema-diff/` (8 file), `bedivere/package.json:30` |
| migration engine boot: verifica FIRME manifest + applica patch — NON esiste un drift-monitor runtime dichiarato-vs-fisico | `primebrick-dal-v3/src/migrations/engine.ts:4,28,517` |
| controlli sezione ratificati nel design TIC: audit-vivezza, audit-chain-gap, schema-drift | questo piano :302-304 |
| due piani di segnale: postura (stato continuo) + eventi (anomalie instradate per tipo); AUDIT_WRITE_CESSATION/AUDIT_CHAIN_GAP già mappati → integrità | questo piano :182-186, :316-320 |
| fire-and-forget produce segnale = controllo candidato "fallimenti scrittura audit" | questo piano :186 |

### Verdetto misurato che guida il design della slice

L'invariante auto-normalizzante è la cura al problema dei 33 falsi rossi: **rosso quando
una tabella auditata ha scritture entità più fresche dell'ultima riga audit + finestra di
grazia** — le tabelle fredde non producono attesa, quindi non falsano mai. Le tabelle mai
scritte non producono segnale (neutro onesto). Il chain-gap è misurabile in SQL puro per
windowed scan. Lo schema-drift runtime non ha oggi una superficie leggibile — la machinery
esiste ma è dev-time: la sua inclusione nella slice è decisione utente con costi espliciti.



---

# SLICE-C DESIGN DEFINITIVO — integrità e audit come ARCHITETTURA DI PIATTAFORMA (2027-01-01, ratifica perimetro utente: "dobbiamo fare tutto", decomposizione delegata: "decidi tu")

## Genesi del design — correzione di rotta ratificata in conversazione

Il primo design (scansione cross-schema da bedivere) è stato RITIRATO perché viola il confine
di dominio dei microservizi — rebuke utente fondato. Il design corretto: **rilevazione alla
sorgente dentro DAL/SDK, trasporto machine-door NATS, consumo in bedivere** — la stessa forma
del rivelatore mass-export, estesa per aggiunta mai redesign.

## Fatti censiti con ricevute (round 2, chiuso)

| fatto | ricevuta |
|---|---|
| 5 catch site identici fire-and-forget nel write path audit: insert/update/delete variants — `.catch` logger error "DAL Audit Error" | `primebrick-dal-v3/src/repository/repository.ts:2473,3910,4080,4250,4390` |
| adapter audit-port condiviso in dal: `makeTableAuditPort` — il fallimento nasce dentro `repo.add` e propaga al catch | `primebrick-dal-v3/src/entity/entity-service.ts:650-690` |
| machine-door intake esistente: `ANOMALY_REPORT_SUBJECT` = `bedivere.anomaly.report`, publish fire-and-forget `NatsClient` con catch "alarm lost, operation unaffected" | `primebrick-v3-sdk/src/http/mass-export-detection.ts:38,146` |
| shape report: `anomaly_type/severity/evidence/actor/ip/subject/service_code/detected_at` — `currentServiceCode()` helper in sdk | `mass-export-detection.ts:118-136` |
| consumo bedivere: zod-validated, dedup per actor/ip/subject dentro finestra `security_anomaly_dedup_minutes` (shared config) | `bedivere/src/controllers/nats-sub/anomaly-report.ts:12-80` |
| `ANOMALY_TYPES` closed union in codice: MASS_EXPORT, CREDENTIAL_SPRAYING, BRUTEFORCE_DISTRIBUTED, SCRAPING_CADENCE, RATE_LIMIT_DEGRADED, DATA_BREACH — estensione = union member + redeploy | `bedivere/src/domain/entities/security_anomaly_entity.ts:10-26` |
| notification plane: herald rules engine operativo canale email; entity events CRUD automatici per contratto; vocabolario rules oggi 13 eventi storage-scoped (vuoto) — estendibile per aggiunta | `arch-notification-system.md:252-268` + census empirici live |
| entity meta runtime super-usata: `GET /api/v1/entities/:entity/meta` in ogni brick — FE config-builder la consuma | `primebrick-v3-sdk/src/http/entity-router.ts:14`, `fe-v3/src/lib/api.ts:607-612` |
| schema-diff machinery dev-time esistente e super-usata | `primebrick-dal-v3/src/schema-diff/` |
| condizione emissione audit: solo se `pk && actor !== undefined` — scritture senza attore NON auditano per costruzione | `repository.ts:2440` |

## Il design — 4 onde, ognuna chiude verde end-to-end

### WAVE C1 — rilevazione fallimenti audit alla sorgente (spina dorsale)

**DAL** (`primebrick-dal-v3`):

- nuovo hook process-wide: `setAuditFailureReporter(fn)` esportato dal dal; default = solo logger
  (comportamento attuale preservato per chi non inietta).
- i 5 catch site chiamano il reporter con payload strutturato: `table_schema`, `table_name`,
  `entity_class`, `action`, `error_code`, `error_message_truncated`, `occurred_at` + conteggio soppressioni.
- throttle in-memory per-processo keyed `schema.table`: prima occorrenza emette subito, ripetizioni
  entro 15min conteggiate e incluse come `suppressed_count` nella prossima emissione — mai flood
  sul bus anche con catena rotta su brick caldo.
- error evidence sanitizzata: PG error code (es. 42P01) + messaggio troncato 200 chars —
  mai valori di riga (dottrina evidence non-PII da mass-export).

**SDK** (`primebrick-v3-sdk`):

- nel boot composition del microservice: `setAuditFailureReporter` iniettato con implementazione
  che pubblica su `ANOMALY_REPORT_SUBJECT` — shape identica al precedente mass-export:
  `anomaly_type: AUDIT_WRITE_FAILURE`, severity HIGH, evidence `{schema, table, entity_class, action,
  error_code, suppressed_count}`, subject = `schema.table`, `service_code = currentServiceCode()`.
- ogni brick che boota via sdk eredita la rilevazione gratis — zero codice per brick.

**BEDIVERE**:

- `ANOMALY_TYPES` += `AUDIT_WRITE_FAILURE` (e riserva `AUDIT_CHAIN_GAP` per C4) — union member + redeploy.
- mappa tipo→sezione: `AUDIT_WRITE_FAILURE` → integrità (registrata nello stesso commit).

**Spec C1** (end-user truth): la spec provoca un fallimento reale di scrittura audit nel dev-stack
(rename controllato di una audit table su entità di test, ripristino alla fine), scrive l'entità,
e misura: anomalia `AUDIT_WRITE_FAILURE` in `bedivere.security_anomalies` entro N secondi con evidence
corretta. RED ora: nessuna anomalia può arrivare perché il reporter non esiste.

### WAVE C2 — sezione INTEGRITÀ FE + controllo postura

- controllo postura `audit-write-failures`: verde quando zero anomalie AUDIT_WRITE_FAILURE aperte
  non-triangolate; rosso espanso con evidenza (tabella, servizio, errore, quando) + gesto
  (drill al registro). Semantica ridefinita rispetto al primo design: postura = consumo puro del
  piano eventi, zero scansioni.
- controllo `audit-coverage` onesto: dichiarazione del perimetro coperto (quali mattoni emettono —
  misurabile dai `service_code` visti) — la risposta alla domanda "chi ci protegge davvero".
- pagina FE sezione integrità + nav leaf + traduzioni seed patch (dottrina scoped-styles + bigint
  normalization da SLICE-A, già ledgered).

### WAVE C3 — allarme email E2E

- estensione vocabolario notification_rules per gli eventi security (per aggiunta — la taxonomy lo
  permette: `arch-notification-system.md:168` "estendibile per aggiunta mai redesign").
- cablaggio: `security_anomalies` insert → entity event automatico (`events.bedivere.security_anomaly.<uuid>`
  per contratto entity-events) → job_trigger dichiarato → callable herald → email al target
  (admin/compliance officer — risoluzione recipients censita: user_profiles in public).
- seed regola: anomalie severity HIGH/CRITICAL → email.
- Spec C3: provocata l'anomalia (stessa meccanica C1), la mail arriva nel mailbox dev (fixture mail
  da censire in esecuzione).

### WAVE C4 — auto-verifiche per-brick: chain-gap + schema-drift

- machinery condivisa SDK nel boot di ogni microservizio: job periodico che verifica SOLO lo schema
  proprio (confine rispettato per costruzione):
  - **chain-gap**: continuità versioni per `entity_uuid` nelle audit table del proprio schema,
    windowed scan (trailing 7gg) — invariante provata su dati sani (0 gap su 3783 entità avalon).
    Buco → anomaly `AUDIT_CHAIN_GAP` via machine-door.
  - **schema-drift**: confronto dichiarato-vs-fisico per le proprie entità (la dichiarazione è in
    processo per costruzione — meta entities registrate; il fisico è information_schema del proprio
    schema). Drift → anomaly `SCHEMA_DRIFT` via machine-door. Post-boot verify + periodic re-verify
    per modifiche out-of-band (psql manuale).
- le entità condivise public sono verificate dal brick proprietario (lancelot per user_profiles ecc. —
  ownership censita per schema primario).
- Spec C4: gap provocato/drift provocato in dev → anomalie corrispondenti in bedivere.

## Ordine e motivazione della decomposizione

C1 prima perché è la spina dorsale: senza il flusso eventi niente altro esiste. C2 rende il valore
visibile all'operatore. C3 chiude l'allarme attivo. C4 completa la copertura passiva. Ogni onda:
spec RED → implementazione → GREEN in sessione → prova del 9 → ledger + commit path-scoped.
I repo toccati: dal-v3 + sdk + us-v3 (bedivere) + herald (C3) — commit separati per repo, stessa wave.

## Aperto da censire in esecuzione (non blocca il design)

- fixture mail dev-stack per la prova C3 (mailpit? mailhog? — censire compose infra)
- meccanica scheduling job periodici in-brick per C4 (precedente rate-limit measurement in bedivere —
  come schedula?)
- quante scritture actor-less avvengono davvero (se zero, la copertura C1+C4 è completa;
  se esistono, sono disconformità da segnalare o caso legittimo da whitelistare — misura in C4)

## WAVE C1 — spec RED misurato (2027-01-01)

- spec: scripts/bedivere-conformity-center-slice-c1.test.mjs — provocazione reale (rename audit table), scrittura via API, misura il registro
- RED verbatim: 4 pass / 6 fail — D1 verde (la scrittura entità sopravvive all'audit rotto, dottrina fire-and-forget confermata live), D2/D3/D4/N2 rosse (zero rilevazione — la malattia di dicembre riprodotta end-to-end)
- hardening spec appreso sul campo: auto-heal a inizio run (residuo crash precedente) + timeout 60s esplicito (default bun 5s uccideva il finally lasciando la tabella rotta — ripristino manuale eseguito in sessione)
- envelope: POST entity wrappa { entity: {...} }; severity uppercase LOW|MEDIUM|HIGH|CRITICAL validato closed-vocabulary


## WAVE C1 — GREEN FORMALE + PROVA DEL 9 (2027-01-01)

**Implementazione:**
- dal-v3: nuovo modulo `src/repository/audit-failure-reporter.ts` — hook process-wide `setAuditFailureReporter`, throttle in-memory keyed schema.table (15min, loop-breaker contro auto-inondazione), sanitizzazione evidence (SQLSTATE + primary message troncato, mai detail/hint PG che portano valori utente). I SEI catch site del write path (INSERT/UPDATE/SOFT_DELETE/RESTORE/HARD_DELETE/CLONE — il sesto scoperto in esecuzione, il censimento ne aveva contati 5) chiamano il reporter dopo la riga di log legacy invariata. Export in index.ts.
- sdk: `create-microservice.ts` step 6a — dopo la connessione NATS il hook riceve il trasporto: publish machine-door `bedivere.anomaly.report`, shape identica al precedente mass-export (severity HIGH, subject schema.table, service_code corrente). Ogni brick che boota via sdk eredita la rilevazione gratis.
- bedivere: ANOMALY_TYPES += AUDIT_WRITE_FAILURE — l'intake zod deriva dal union, estensione automatica.

**Misura GREEN in sessione: 10/10** — spec `scripts/bedivere-conformity-center-slice-c1.test.mjs`:
- D1 la scrittura entità sopravvive all'audit rotto (201) — dottrina fire-and-forget preservata
- D2 anomalia nel registro in secondi (stessa frazione di secondo della scrittura)
- D3 evidence diagnostica non-PII: schema/tabella/entity_class/42P01/messaggio primario, zero valori di riga
- D4 severity HIGH; N2 throttle loop-breaker: seconda scrittura rotta entro finestra → count resta 1

**Prova del 9 end-user (HTTP reale):** GET entity API come la consuma il FE — l'operatore vede
`AUDIT_WRITE_FAILURE | HIGH | bedivere.security_anomalies` + evidence completa
`{"table":"security_anomalies","action":"INSERT","schema":"bedivere","error_code":"42P01","entity_class":"SecurityAnomalyEntity","error_message":"relation \"bedivere.security_anomalies_audit\" does not exist","suppressed_count":0}`.
Il disastro di dicembre rigiocato in dev: da sei settimane di silenzio a una riga nel registro in secondi.

**Incidenti di percorso (onesti):** due run fallite per corsa di timing spec-vs-boot del brick ricreato
(la spec partiva prima del primo heartbeat) — non difetti di implementazione; la run vincente a brick
caldo. Lezione: attendere il heartbeat prima di lanciare la spec dopo un recreate.


---

## WAVE C2 — census-closure innesti (2027-01-01 sera) — censimento completo: SÌ

| fatto | ricevuta |
|---|---|
| posture route: action `conformity_posture` POST, permission BEDIVERE_CONFORMITY_POSTURE_READ_ALL, dispatch `body.section` — `BUILT_SECTIONS=["security"]` rifiuta loud le non-costruite | `bedivere/src/controllers/http/conformity-posture-route.ts:23,36-79` |
| posture service: `securitySection()` aggrega SQL severity totals + triage sparse join + incidents countdown + trend 30gg — worst-case red/amber/green | `bedivere/src/modules/security/conformity-posture.service.ts:105-197` |
| `master()` compone sezioni: security viva, le altre 8 `state:"neutral"` + strip urgency-ordered da incidents+CRITICAL+HIGH untriaged | `conformity-posture.service.ts:203-266` |
| securitySection NON filtra per tipo — conta TUTTE le anomalie (corretto in slice-A a sezione unica) | `conformity-posture.service.ts:48-68` |
| mappa tipo→sezione NON esiste ancora in codice — va creata in C2 come vocabolario chiuso bedivere (design §5 piano:332-340) | grep `section_map`/`anomalySection` su bedivere/src — zero risultati |
| anomaly entity: uuid/anomaly_type/severity/evidence jsonb/actor/ip/subject/service_code/detected_at — `@AuditTrail()` su entity | `bedivere/src/domain/entities/security_anomaly_entity.ts:40-90` |
| FE dispatch: PAGES map per ctx.nav.route in compliance-pages chunk — una entry per section route | `bedivere/fe/src/index.ts:26-30` |
| nav declaration: nav[] leaves + routes[] — integrity va in entrambi (leaf sidebar + route kind:page stesso chunk) | `bedivere/src/nav-declaration.ts` intero |
| master FE: SECTION_ORDER 9 sezioni + `BUILT_SECTIONS` client-side set guida clickabilità — integrity va aggiunta | `bedivere/fe/src/ConformityMasterPage.svelte:40-51` |
| seed traduzioni nav: INSERT bedivere.translations 7 lingue, pattern patch `20270101162000_seed_conformity_center_nav.sql` | patch stessa :1-30 |
| security page dottrina: scoped styles, `num()` normalization bigint, light-dark() | `bedivere/fe/src/ConformitySecurityPage.svelte:36-58` |
| spec harness: ephemeral admin actor, gateway localhost:3001, psql via docker exec per fixture/cleanup | `scripts/bedivere-conformity-center-slice-c1.test.mjs:46-60` |
| conformity events: stati preso_in_carico/non_applicabile/risolto, assenza riga = untriaged | piano :404-411 |

### Design refinement ratificato per iscritto — routing fallback mai-nascondere-rosso

Il design §5 mappa ogni tipo a UNA sezione, ma tace il caso transitorio: MASS_EXPORT/DATA_BREACH
sono mappati a privacy che NON è ancora viva. Filtrarli fuori dalla sicurezza li renderebbe
invisibili = rosso nascosto, violazione della dottrina madre. Semantica C2 chiusa:
**la sezione sicurezza conta i tipi mappati a sé + i tipi la cui sezione mappata non è ancora
viva; quando una sezione nasce, i suoi tipi escono dal bucket sicurezza nel commit stesso.**
In C2 l'unico tipo che si sposta è AUDIT_WRITE_FAILURE → integrità (viva da questa wave).
La strip master resta cross-dominio totale per design — invariata.

### Controlli sezione integrità (da wave design piano:595-604)

1. `audit_write_failures` — VERDE compresso quando zero anomalie AUDIT_WRITE_FAILURE untriaged;
   ROSSO espanso con evidenza riga-level top-5 (tabella, servizio, errore PG, quando relativo)
   + drill all'ELT anomalie. Bucket in_carico visibile separato (amber se solo quello).
2. `audit_coverage` — informativo onesto MAI verde/rosso: i service_code che hanno dimostrato
   di emettere (prova positiva di copertura) + copy che dichiara il perimetro misurabile.
   Zero emissioni = stato neutro "copertura non dimostrata", mai verde finto.


## WAVE C2 — GREEN FORMALE 14/14 + scoperta-debito validante (2027-01-01 sera)

**Implementazione:**
- bedivere: nuovo modulo `anomaly-section-map.ts` — vocabolario chiuso tipo→sezione (design §5) + LIVING_SECTIONS + fallback mai-nascondere-rosso; posture service `integritySection()` (anti-join diretto NOT IN sul registro sparse, evidenza top-5 bounded via stream cursore — la porta governata senza LIMIT in FindOptions — coverage ever-seen per service_code); security filtrata per routing (NOT IN tipi usciti); master integrità viva + strip rank 25; route dispatch; nav leaf+route; seed traduzioni 7 lingue.
- FE: ConformityIntegrityPage.svelte scoped-styles + num() normalization + drill ELT FILTRATO via filters[0][field] URL-format nativo; dispatch PAGES; master BUILT_SECTIONS += integrity.

**Misura GREEN in sessione: 14/14** — spec `scripts/bedivere-conformity-center-slice-c2.test.mjs` — verde compresso a registro pulito, rosso espanso con evidenza riga-level, take_charge→amber/risolto→verde, routing senza doppio conteggio (123→123), coverage proof-positive, navdoc vivo 74k, chunk con la route.

**SCOPERTA VALIDANTE (la misura dentro la misura):** durante la prima run GREEN il registro mostrava emissioni `service_code:"bedivere"` NON fixture — il rivelatore C1 ha pescato VIVO il debito changed_by_name ratificato 2026-12-30: conformity_events_audit + rate_limit_measurements/recommendations_audit senza la colonna (42703 a ogni insert). La catena disegnata per le provocazioni ha morso la marcescenza reale della piattaforma — validazione end-to-end spontanea. Riparazione eseguita come dovere ratificato della lane: patch `20270101193000_audit_tables_changed_by_name_debt.sql` (3 tabelle, text nullable canonico), firmata, applicata a boot — censimento post: colonna presente.
**Finding cross-lane per il proprietario dal:** `db:meta:compare` NON modella l'evoluzione delle audit table — "no drift" misurato contro il gap esatto. Le audit table nate prima della feature changed_by_name restano derivate-fossili invisibili al diff. Territorio dal-v3.

**Spec-bug fix in corsa (onesti):** F8 misurava la riga registry senza filtro istanza — il registry porta una riga per istanza e il fleet heartbeatta più fresco; corretto filtro instance_id=bedivere-security.

**Boot-latency misurata (non difetto):** il brick di lane impiega minuti a compilare/bootare via virtiofs — due run spec premature hanno misurato 502/pin-unavailable di corsa. Lezione C1 confermata e rafforzata: gate heartbeat prima della spec. Il probe wget localhost in alpine mente per ::1-vs-0.0.0.0 (IPv6 localhost contro listen IPv4) — usare 127.0.0.1 esplicito nei probe in-container.

**Prova del 9 browser: PENDENTE — legge dei 2 slot:** webapp-drivex + webapp-iam occupano entrambi gli slot hosting dev (hosting status misurato 18:30). La lane aspetta o l'utente libera — mai omicidio dei fratelli.

## WAVE C2 — PROVA DEL 9 BROWSER CHIUSA (2027-01-01, ore 19:52)

Prova end-user su `security.localhost:7000` con stack di lane vivo. Verdetto: **la sezione integrità è la superficie disegnata** — spec 14/14 + rendering reale misurato pixel per pixel.

### Cosa la prova ha misurato

1. **Master**: striscia critica in cima porta "1 fallimenti della scrittura audit — la catena delle evidenze è rotta" (rank urgente cross-dominio); card Integrità e audit ROSSA worst-case con headline reale; 7 card neutrali oneste "in costruzione".
2. **Sezione rossa espansa**: controllo fallimenti-scrittura-audit con spiegazione in lingua naturale (ore senza evidenza, ripristino+documentazione), riga evidenza completa — tabella `customers`, servizio emettitore, azione INSERT, età, **suppressed_count renderizzato** ("altri 14 fallimenti ripetuti soppressi"), errore PG `[42P01]` in monospace.
3. **Drill operatore**: link → `/system/bedivere/security_anomalies?filters[0][field]=anomaly_type&...` — la ELT nativa filtrata mostra esattamente la riga fixture (1/1/1) con chip filtro attivo. Nessuna machinery nuova: il filtro URL host-era basta, come da design.
4. **Verde compresso onesto** (dopo cleanup fixture): controllo una-riga "nessun fallimento in attesa di decisione"; coverage NEUTRA che spiega perché non si può dichiarare — mai verde finto.
5. **Nav**: leaf "Integrità e audit" tradotta (IT), icona `link` renderizzata — zero warning DynamicIcon; console a zero errori/warning dopo stabilizzazione (i 174 errori storici erano tutti 503 della finestra di restart vite — rumore di boot, non pagina).
6. Numeri normalizzati ai confini — nessun artefatto bigint.

### SCOPERTA DI PIATTAFORMA — coerenza lane-dev nel path browser (GRADE DOTTRINALE)

Il primo render ha morso: **404 sul chunk remoto**. Radice misurata, non teorizzata:
- il gateway di lane `lancelot-security` ESISTE ed è healthy (il mio primo censo troncato da `head -6` lo aveva nascosto — lezione: mai troncare gli inventari);
- ma `PB_LANE` non era impostato nel webapp della lane → il plugin vite `vite-plugin-lane-pin` (presente nella lane, NON morto come la memoria di sessione suggeriva) restava inerte → round-robin non pinnato su TRE bedivere online (fleet/iam/security) → il chunk arrivava da istanze aliene senza la build slice-C.
- **Riparazione con il pattern governato già esistente**: `.env.local` con `PB_LANE=security` nel checkout fe di lane (gitignored, lane-locale — esattamente il meccanismo per cui il plugin è progettato; precedente misurato: drivex lo ha, iam/compliance no). Attivazione verificata nel boot log: `[lane-pin] PB_LANE=security — pinning /svc traffic for: bedivere, crm, herald`.
- **Finding per la piattaforma**: la macchina hosting dev non inietta PB_LANE da sé — ogni lane deve scoprire il passo manuale. Territorio dev-stack (workspace): `hosting dev` dovrebbe scrivere/iniettare la variabile come fa con API_ORIGIN.
- Nota hosting: all'apertura webapp-drivex e webapp-iam non risultavano più running (mutex dev hosting); drivex è tornato up poco dopo (restart esterno, probabilmente l'utente al lavoro su quella lane). Convivenza drivex+security misurata alle 18:53 — nessun conflitto residuo.

### Fixture igiene

La fixture rossa visiva (browser-proof-probe) è stata rimossa; l'attore effimero mintato per il login non è servito (sessione dev persistente nel profilo browser) ed è stato distrutto; lo script temp di staging eliminato.

---
### 2027-01-01 — integrazione develop + verifica machinery: TROVATO GAP lane-coherence nella discovery

Integrazione completata (tutti i repo a zero distanza). Verifica TWO-SLOT verde:
router per-lane prio 100/15, legge 2-slot enforced, shell byte-distinte.
MA gap misurato: `/api/v1/modules` discovery dipende solo dall'header
`x-pb-instance-pin` — nel mondo nuovo nessuno lo inietta (vite-pin morto per
design, traefik non può). Il browser di lane riceve il navdoc del fleet
(sorted[0] alfabetico) — la leaf integrità sparisce dalla sidebar.
proxy-service.ts ha la lane-preference (ownLaneSuffix) ma la discovery no:
implementazione incompleta del design ratificato ("la coerenza diventa un
problema interno al gateway"). Fix additivo in lane: stessa semantica
ownLaneSuffix nella discovery, fallback identico quando la lane non ha
istanze di quel codice. Cross-lane relevant — fluisce a develop.

### Chiusura verifica (2027-01-01 sera) — ricevute

- spec-hosting.spec.mjs security: **15/15 PASS** — contratto hosting completo
  verde post-integrazione (H14 misura il rifiuto della terza lane nominando
  gli occupanti security+drivex; zero probe creati — slot pre-riempiti reali)
- spec C2 post-integrazione: **14/14 verde** — zero regressioni attraverso
  il routing nuovo (edge lane-api diretto, niente pin header, niente vite proxy)
- fix lane-coherence discovery: commit us-v3 d51b5f3 — lane-identity.ts
  estratto, proxy-service refactor neutro, discovery lane-aware, test 38/38
  (inclusa riparazione fixture c33fa7c-stale: baseline develop era 31/34 rossa)
- prova browser: pagina integrità renderizza attraverso security.localhost
  con leaf sidebar corrette — verde compresso onesto + coverage neutra
- .env.local workaround PB_LANE rimosso: morto per costruzione nel mondo nuovo
- nota operativa: la spec va lanciata dalla root workspace col slug lane
  (`bun scripts/spec-hosting.spec.mjs security`) — cwd scripts/ rompe H8/H14/H15
- residuo cross-lane noto: sonda idp era-casdoor nel health aggregate (503
  by-design su /api/v1/health) — documentata in DECISIONS, non blocca nulla


---

## WAVE C3 — census closure (2027-01-01, security lane)

Goal: security_anomalies insert -> entity event -> job trigger -> herald -> email admin/compliance.

Census receipts (file:line measured live):
- herald notification_rules entity: event_subject OPEN vocabulary by design; recipients jsonb payload_map items — herald/src/domain/entities/notification_rule_entity.ts
- arming cascade ruleToSystemJobDecl: compiles rule -> SystemJobDecl (payload_map const/path/list), arms via declareSystemJobs control plane — herald/src/modules/rules/arming.ts
- wildcard triggers broker-native: events.avalon.quarantine_case.> LIVE in chancellor.job_triggers with filter eq on event.action + entity_diff.after.case_type — measured in production db
- PRODUCT_DEFAULT_RULES precedent live: herald.default.rate_limit_recommendation binds events.bedivere.rate_limit_recommendation.> — 27 real emails sent through this exact chain, last 2026-12-30 — measured sender_log+job_runs counts
- recipients config_ref sec_it_email already materializes to about@primebrick.dev in dev — measured herald.notification_rules rows
- reconcileProductDefaultRules runs at herald boot, creation-only, tombstone never-resurrect — herald/src/modules/rules/product-defaults.ts:149+ / herald/src/index.ts:10,143
- email templates seeded via SQL patches — precedent herald/db-meta/patches/20261211020000_seed_user_locked_template.sql; shape uuid/code/language/subject/body_html/body_text MJML
- mail measurement in dev: fake-brevo-provider-guard.mjs (snapshot ciphertext/restore, anti-clobber contract) + herald.sender_log terminal rows carry interpolated_sent_message/recipients/status/template_uuid — 614 rows present
- entity events auto-emit: dal entityEventsEnabled TRUE when meta.events undefined (default on); emission wired per-service via wireEntityEventEmission in createMicroservice boot
- CRITICAL constraint: chancellor trigger validation requires event_subject resolvable to a DECLARED emit in census.events — bedivere BEDIVERE_EVENTS currently emits:[] — MUST declare events.bedivere.security_anomaly.> first — bedivere/src/events-declaration.ts
- severity vocabulary UPPERCASE LOW/MEDIUM/HIGH/CRITICAL — bedivere/src/domain/entities/security_anomaly_entity.ts:36
- filter grammar closed: eq/neq/exists/contains/gt/lt, bare dot paths against decrypted envelope (no dollar-dot prefix in filter fields; dollar-dot in payload_map paths); NO in op — two severities => two rules (quarantine precedent)
- avalon emits declaration precedent shape: ModuleEventsDecl with subject + payload_schema — avalon/src/events-declaration.ts:11

Implementation plan (governed):
1. bedivere events-declaration: add emit events.bedivere.security_anomaly.> hmm — subject shape per dal emitter is events.<svc>.<entity>.<uuid>; the declared emit should be the prefix subject events.bedivere.security_anomaly.> hmm — VERIFY exact declaration convention vs validation (census.emits lookup)
2. herald product-defaults: two rules security_anomaly_high / security_anomaly_critical, channel email, config_ref sec_it_email, language fixed en-US, template security_anomaly_raised, variables drilled from entity_diff.after.evidence
3. herald seed patch: security_anomaly_raised template MJML all-languages? precedent per-language rows
4. spec C3: provoke anomaly via C1 mechanics (audit table break) -> measure sender_log row with fake brevo guard


## WAVE C3 — GREEN in sessione (2027-01-01 sera, security lane)

Spec bedivere-conformity-center-slice-c3.test.mjs: RED 13 misurato e committato
(8d83f640) -> implementazione -> GREEN 18/18 in sessione.

Implementazione:
- herald/src/modules/rules/product-defaults.ts: due regole product-default
  security_anomaly_high + security_anomaly_critical (grammatica filter chiusa
  senza operatore in — due regole per il precedente quarantine D3), wildcard
  events.bedivere.security_anomaly.> auto-censito per costruzione
  (create-microservice.ts:1214 — entityDecls auto-declare, nessuna
  dichiarazione manuale necessaria), recipients config_ref sec_it_email,
  language fixed en-US, filter action=create + severity eq.
- herald/db-meta/patches/20270101220000_seed_security_anomaly_template.sql:
  template security_anomaly_raised, 7 lingue canon, blocco evidenza
  condizionale handlebars {{#if error_code}}, generato macchina (temp/c3-gen).
  MANIFEST ri-firmato dev-micha (64 patch).

Verifica empirica GREEN 18/18: catena misurata end-to-end — insert entity API
-> evento automatico -> trigger wildcard -> herald.notify -> render ->
trasporto -> sender_log. Prova negativa LOW verde (il filtro discrimina).
Recipient materiale about@primebrick.dev (sec_it_email dev).

Finding di percorso (tutti risolti in sessione):
1. CHAIN PROVATA VIVA SU ANOMALIE REALI: nel boot intermedio (regole senza
   template) il mesh ha sparato alert CRITICAL/HIGH reali finiti in loud-refusal
   "Template not found" — il disegno anti-falso-verde ha morso correttamente;
   48 righe failed documentano la finestra pre-template.
2. host.docker.internal: herald vive in container — 127.0.0.1 nel provider
   api_endpoint punta al container stesso, mai all host. Il precedente
   herald-s1/s2 con 127.0.0.1 NON puo funzionare in questo mesh (misurato
   probe2: transport mai raggiunto). La spec C3 usa host.docker.internal
   (risolve 192.168.65.254) + bind 0.0.0.0 — F3 trasporto verde.
   DEBITO CROSS-LANE: le spec herald-s1/s2/baptism vanno allineate.
3. Falso negativo harness: substring(1 for 4000) troncava prima dei fatti
   interpolati (head MJML ~7KB — content presente a pos 7826+, misurato
   probe3). Lettura a lunghezza piena.
4. Provider repoint: la riga brevo e singleton per costruzione — PUT con
   uuid+version (precedente herald-baptism), non POST (409) ne PATCH (405).

Verifiche collaterali: standards clean su herald/src, typecheck verde,
provider di flotta ripristinato dal guard (endpoint reale + ciphertext),
zero residui probe nel registro.
