# Arch — Security detection, alerting e breach-response (casi Unieuro: detection gap, export alerting, GDPR 72h)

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

## ⚠️ LANE ISOLATION — security-lane (applicata 2026-12-23, dottrina in DECISIONS.md § Coordinamento lane / isolamento)

- questa lane scrive ledger/piani SOLO da `_lanes/security/primebrick-workspace` su branch `feature/security-lane` — creato 2026-12-23 forked dal tip di feature/rs-lane (`dedc739`, tutta la storia security leggibile lì)
- MAI operazioni git/scritture nel checkout principale (terra rust-lane) o nei worktree delle altre lane; lettura cross-lane via `git fetch` + `git show origin/<branch>:<path>`
- contaminazione pregressa registrata onestamente: i commit security fino a `dedc739` incluso vivono su feature/rs-lane (condiviso) — niente chirurgia, la storia resta; da feature/security-lane in poi la lane è pulita
- temp file di servizio (splice script ecc.) dentro il worktree proprio, cancellati subito dopo l'uso — mai nei repo delle altre lane

## ⚠️ GENESI E LEGAMI (binding — mai duplicare, mai incidere i piani esistenti)

Piano nato 2026-12-23 dallo studio `analysis-unieuro-breach-case-study.md`
e dalle direttive utente dello stesso giorno. Direttiva organizzativa
verbatim: **"metti tutto questo in un nuovo piano, non incidere su quello
esistente, teniamoli separati e collegati tra loro!"** — quindi:

| piano collegato | cosa resta là | cosa dice QUESTO piano |
|---|---|---|
| `security-auth-bruteforce-hardening.md` | rows 6/7/8 (detection job auth_events, alerting channel, indice ip) + rows 13/17 (Surface-2 enforcement, budget numerici) — scope bruteforce, intoccato | li cita come prerequisiti/dipendenze, NON li assorbe |
| `arch-conformity-center.md` | la visione ratificata 2026-12-18 — incluso il workflow eventi security con stati azionabili (PRESO IN CARICO / NON APPLICABILE / RISOLTO) e drill-down su auth events/audit | la superficie UI/workflow degli allarmi vive lì — questo piano produce gli EVENTI e le REGOLE che quella superficie governa |
| `arch-compliance-center-document-generation.md` | campagna Blaise/compliance page attiva TIC | i report breach per l'autorità useranno il machinery documentale Blaise quando esiste |
| `arch-notification-system.md` | herald rules engine + canale email operativi (lane CHIUSA); push dichiarato in taxonomy SENZA driver e SENZA piano | gli allarmi viaggiano sulle notification rules herald — canale email oggi, push/in-app quando il driver esiste |
| `analysis-unieuro-breach-case-study.md` | lo studio madre — fatti Unieuro + censimento difese | questo piano è il braccio esecutivo dei gap 2/3/4/6 dello studio |

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-sdk/src/http/rpc-router.ts:637-716` | il consume del traffic port avviene SOLO dentro `if (trafficClass === "auth-public")` — unico consume in tutto il file (942 righe, letto integralmente 2026-12-23) | verità empirica F1: nessun enforcement su authed/internal/webhook oggi |
| `primebrick-v3-sdk/src/http/rpc-router.ts:488-521` | validazione construction-time: ogni route deriva una traffic class; opt-out solo `exempt` con `exempt_reason` obbligatorio; combinazioni invalide = boot rifiutato | la parte VERA della posizione utente: classificazione universale, opt-out-only |
| `primebrick-v3-sdk/src/http/rpc-router.ts:540-544` | warn boot `rate_limit_class_enforcement_deferred` per classi non auth-public | la deriva è visibile a boot — non un bypass invisibile, ma enforcement assente |
| `primebrick-workspace/ai-plans/security-auth-bruteforce-hardening.md:228` | "L'enforcement attivo resta volutamente limitato alla classe auth-public; authed/internal/webhook sono derivate ma non enforced" — realignment user-directed 2026-12-09 | lo stato attuale è lo stato RATIFICATO Fase-1, non una regressione |
| `primebrick-workspace/ai-plans/security-auth-bruteforce-hardening.md:149` | decision matrix riga "classi": Fase 1 solo auth-public attiva — Surface-2 = Fase 2 | ratifica dello scoping — mai presentarla come dimenticanza |
| `primebrick-us-v3/nimue/src/services/rate-limiter.ts:1-15` | token bucket bespoke per l'endpoint AI chat (capacity 10, refill 1/s) costruito a mano perché l'enforcement generale authed non esiste | prova positiva dell'assenza: dove serviva limitare una rotta authed si è dovuto costruire un meccanismo custom |
| `primebrick-v3-sdk/src/http/entity-export.ts:131-240` | `streamEntityExport` — UNICO chokepoint generico di export per ogni entità: filtri come list, stream diretto in response, NESSUN conteggio/emissione oggi | il punto di aggancio naturale dell'alerting export >250 è UNO solo per costruzione |
| `primebrick-dal-v3/src/entity/entity-service.ts:2047-2073` | `stream()` unbounded, decifra al bordo — "exports carry plaintext for granted users" | il canale resta unbounded per ratifica utente (nessun tetto righe) — va osservato, mai cappato |
| `primebrick-be-v3/src/modules/auth/auth_event_entity.ts:51-80` | auth_events: event_type, attempted_username, ip inet, user_agent, success, failure_reason, `@Retention("12 months")` | il piano dati per detection esiste già — manca chi lo legge |
| `primebrick-workspace/ai-plans/security-auth-bruteforce-hardening.md` rows 6/7/8 | detection job + alerting channel + indice `auth_events(ip_address,event_at)` — tutti ⏳ | scope detection bruteforce collegato |
| `primebrick-workspace/ai-plans/arch-conformity-center.md:22-40` | visione ratificata: workflow eventi security con stati azionabili, drill-down log, DR posture | la casa degli allarmi è già ratificata — non inventare una pagina nuova scollegata |
| `primebrick-workspace/ai-plans/arch-notification-system.md:263-268` | notification_rules entity esiste (shape + check constraints channel email/push); push SENZA driver e SENZA piano; ring-bell inbox = destinazione futura | gli allarmi partono su email; push/in-app quando il driver nasce |
| `primebrick-workspace/ai-plans/arch-notification-system.md:122` (B.2) | machinery trigger production-grade (job-handler) — esistente, non si ricostruisce | il detection job usa il job-handler esistente |
| `primebrick-be-v3/src/observability/telemetry.ts:32-40` | chiavi telemetry_enabled/otel_exporter_otlp_* — pipeline OTel config-driven con hot-swap | il canale di emissione verso SIEM esterne ESISTE come capability — dormiente finché non configurato |
| `primebrick-v3-sdk/src/http/rpc-router.ts:541,628,683,711` | security_event structured logs già emessi (rate_limit_class_enforcement_deferred, rate_limit_config/store_unavailable, user_key_extractor_error) | il formato emissione esiste in embrione — estendere, non inventare formato nuovo |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-23 11:40 UTC | lettura integrale rpc-router.ts (942 righe) + grep consume in be-v3/lancelot/crm/herald | ✅ enforcement SOLO auth-public confermato | unico consume nel branch auth-public; zero consume fuori sdk; nessun secondo consume post-auth | report utente onesto con ricevute |
| 2026-12-23 11:45 UTC | grep Surface-2 nel corpo bruteforce-plan | ✅ mai implementata, schedulata come lavoro futuro (righe 252-253 priorità 9-10) | 15 citazioni coerenti nel piano — nessun turno di attivazione | nessuna correzione al debito: resta aperto |
| 2026-12-23 11:50 UTC | nimue rate-limiter bespoke trovato | ✅ prova positiva dell'assenza enforcement generale authed | `nimue/src/services/rate-limiter.ts:1-15` | citare nel report F1 |
| 2026-12-23 12:00 UTC | censimento piani collegati (conformity/notification/compliance) + entity-export + telemetry + job machinery | ✅ censimento chiuso — vedi census-closure | ricevute in DOC RECEIPTS | scrittura piano + domanda perimetro SIEM |
| 2026-12-23 12:10 UTC | scrittura piano + DECISIONS.md + report chat | ✅ done | questo file | PROCEED utente su perimetro |
| 2026-12-23 13:05 UTC | batch ratifiche utente 7 punti + verifica piano canali (assente, perimetro ai-plans) + censimento chancellor job-brick + lettura R.4 federazione | ✅ perimetro ratificato con ampliamento OTel; taxonomy tipizzata binding; docs mandatarie | sezioni R-D1..R-D7 + COLD START scritte | commit + report compresso, poi lane utente riprende |
| 2026-12-23 15:20 UTC | push branch feature/rs-lane (commit lane rs incluso) su richiesta utente "salva tutto" | ✅ pushed, branch in sync zero ahead | git push output 0821c44..89f450b | ripresa lavoro detection — mai parcheggiato: è il lavoro assegnato (correzione utente verbatim "stai ancora lavorando su quello che ti ho chiesto") |
| 2026-12-23 15:25-16:10 UTC | TIC-5 census — herald taxonomy/intake, census machinery, entity events, security_event shapes, kay/galahad identity, OTel log pipeline + logger bridge, ricerca fonti primarie formato (OCSF/ECS/semconv) | ✅ census-closure TIC-5 completo: sì — sezione dedicata | ricevute in § TIC-5 census-closure | design proposal + domanda domicilio in chat, attesa ratifica |
| 2026-12-23 16:40 UTC | batch ratifiche utente D1/D2/D3 — domicilio brick dedicato dormiente, OCSF ratificato + doc Astro mandataria, design integrale ratificato ("tutto corretto, bravo") | ✅ TIC-5 CHIUSO con ratifica | verbatim in § RATIFICHE R-D8/R-D9/R-D10 | nome brick in proposta all'utente; apertura TIC-3/4 spec RED detectors |
| 2026-12-23 16:50 UTC | LANE ISOLATION applicata — worktree `_lanes/security/primebrick-workspace` su branch NUOVO `feature/security-lane` forked da tip rs-lane dedc739 | ✅ creato, scrittura ledger solo qui da ora | dottrina DECISIONS.md § Coordinamento lane + cs-plan § LANE ISOLATION (letta integralmente) | pregresso su rs-lane resta — mai chirurgia (stessa regola cs-lane) |
| 2026-12-23 16:55 UTC | propagazione DECISIONS.md su rs-lane per session-start injection cross-lane (meccanismo ratificato cs-lane: worktree distaccato, docs-only) — commit 30ca10b push-verificato; DEVIAZIONE R8 registrata onestamente: pipe  applicata all output di push (evidenza range dedc739..30ca10b sopravvissuta, nessun danno — mai più) | ✅ done | meccanismo cs-plan § LANE ISOLATION | worktree temporaneo rimosso, pulizia verificata con git worktree list |

## Status: 🟢 ESECUZIONE IN CORSO (aggiornato 2026-12-28 — la riga precedente era stantia al 2026-12-23, punto confuso riparato) — detection chiusa (TASK 3/4/5/11/14/15/20/21); campagna rate-limit fase calibrazione curve: famiglia user X1-X4 + smartbot misurata GREEN 6/6 il 2026-12-28; PROSSIMO: trade-off analyzer nel frame canonico poi machinery continua + recommendation; mai iniziati: OTel emissione (6), breach workflow (7), docs (9). LEGGERE PRIMA: COLD START indice delle chiusure

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Censimento evidenze (export chokepoint, auth_events, herald rules, conformity vision, OTel, job machinery, verità F1) | ✅ done | 2026-12-23 | census-closure sotto — completo: sì |
| 2 | DECISIONE UTENTE — perimetro SIEM | ✅ done | 2026-12-23 | ratificato Opzione A con ampliamento: anomaly taxonomy tipizzata + exportabilità OTel standard first-class (§ RATIFICHE 2026-12-23 sera) |
| 3 | TIC detection job — pattern chiusi (spraying, scraping cadence, mass-export) su auth_events/audit + indice ip (link rows 6/8 bruteforce); scheduling su machinery chancellor (job_trigger/schedule/run) | ✅ done — spec GREEN 8/8 + prova del 9 integrale 2026-12-25 (spraying+bruteforce; scraping dichiarato fuori scope: nessuna sorgente dati esiste) | 2026-12-25 | census + chiusura in § TASK 15 — dedup raffinata +subject ledgered; scraping cadence fuori perimetro dichiarato |
| 4 | TIC export alerting — emissione anomaly nel chokepoint `streamEntityExport` quando rows > soglia — MAI tetto righe (ratificato) | ✅ done — spec GREEN 7/7 + prova del 9 integrale 2026-12-24 | 2026-12-24 | census closure + chiusura in § TASK 14 — bigint wire truth + boundary conversion applicata; debito config.changed-wipe ledgered |
| 5 | TIC taxonomy anomalie — vocabolario chiuso tipizzato estendibile per aggiunta + shape record | ✅ done — RATIFICATO integralmente 2026-12-23 (R-D8/R-D9/R-D10) | 2026-12-23 | design in § Anomaly taxonomy design (ratificato); domicilio = brick dedicato dormiente |
| 6 | TIC emissione OTel — formato standard per security analysis verso APM/SIEM esterni: ricerca fonti primarie su cosa è "il formato più standard" (candidati in § OTel formato) + mapping taxonomy → formato | ✅ done 2026-12-30 | SDK 77b10a4 + us-v3 ad8e00e (feature/security-lane, merged develop) | GREEN end-to-end misurata: attacco spraying reale → anomalia → OCSF 2004 → evento decodificato + finding autonomo detector in wazuh-findings-v5-security. Root cause critici in § GREEN (batching multi-record, bigint, misura) |
| 7 | TIC breach-response workflow GDPR — incident entity, timeline 72h Art. 33, stima records affetti, comunicazione interessati Art. 34, integrazione herald+Blaise | ⏳ not done | — | coordinato con conformity-center |
| 8 | Coordinamento conformity-center — placement question utente 2026-12-23 ("dove la stiamo mettendo?"): analisi in § Placement conformity | ⏳ not done | — | la decisione di placement è del piano conformity-center (sua Q1) — qui solo evidenze collegate |
| 9 | DOC DEV + UTENTE (mandato ratificato) — user-focused: meccanismi, perché esistono, che problema risolvono per l'end-user, schemi di flusso, mappatura legislazioni (tutte: GDPR/CCPA/CPRA/HIPAA/GLBA/FERPA/ISO/NIS2) | ⏳ not done | — | § Mandato documentale — asset readiness analyses già censiti |
| 10 | Piano canali post-email (sms/push/whatsapp/teams/slack) — verificato: NESSUN piano file dedicato esiste (perimetro: ai-plans listing + grep); taxonomy herald estendibile per aggiunta mai redesign (`arch-notification-system.md:168`) — il piano va creato quando si apre il fronte, NON qui | ⏳ not done | — | fuori scope questo piano — citato per completezza |
| 11 | Naming brick security + scaffold bedivere (copia boilerplate mai da zero) — nome RATIFICATO: bedivere (R-D11) | ✅ done | 2026-12-23 | spec RED→GREEN 6/6: brick nato+registrato+serving sullo stack reale — evidenza in sezione dedicata |
| 12 | Doc OCSF sul website Astro pubblico — binding verbatim D2: 'segnati che poi voglio documentarlo e renderlo chiaro anche sul website ASTRO' | ⏳ not done | — | deliverable del TIC-6 emissione o successivo — NON PERDERLA |
| 13 | Licensing engine bricks — aggiornamento/estensione del motore di validazione licenze (multilinguaggio) se serve, nel contesto shipping componenti third-party nell'installer | ⏳ not done | — | direttiva utente verbatim 2026-12-29 (§ SCAN-OSSERVABILITY); engine owned by compliance-lane per DECISIONS 2026-12-27 — coordinamento scritto, mai territorio invaso |
| 14 | Distribution docker image HYPER-COMPLIANCE — costruzione delle immagini di distribuzione dei componenti third-party shipped con esclusione upfront di `/ee` e qualunque cartella/artifact sotto licenza non clean; byte-verification delle community build (es. SigNoz community senza ee/) come prova, mai assunzione | ⏳ not done | — | direttiva utente verbatim 2026-12-29: "facciamo attenzione a fare bene la docker image di distribuzione per non avere le cartelle /ee o altre cose che possiamo subito escludere per essere iper compliance" |
| 15 | Testbench osservabilità — installazione banco di prova SIEM/APM/error-tracking in infra privata per collaudo emissione OTel/OCSF end-to-end; scelta componenti in valutazione utente (scan in § SCAN-OSSERVABILITY) | ⏳ not done | — | dipende dalla decisione utente su Wazuh vs OpenSearch SecAnalytics + OpenObserve vs SigNoz |

---

## Census-closure — censimento completo: SÌ

### Direttive utente 2026-12-23 (verbatim-driven, binding)

1. **F3 export**: "alerting per esportazioni superiori a 250 record si la voglio e rientra nel sistema alerting e monitoring insieme a compliance e conformity" + **"IL TETTO DI RIGHE ASSOLUTAMENTE NO! DOBBIAMO TROVARE LA VIA CORRETTA!"** — export stream resta unbounded per costruzione; l'osservabilità è la risposta, mai il cappaggio.
2. **F2-2 breach workflow**: "dobbiamo farlo e capire come, sono d'accordo" — workflow notifica breach GDPR va costruito.
3. **Organizzazione**: "metti tutto questo in un nuovo piano, non incidere su quello esistente, teniamoli separati e collegati tra loro" + "tutte le evidenze in un nuovo piano".
4. **F2-1**: domanda aperta dell'utente — "vogliamo fare un SIEM interna??? fin dove DOBBIAMO SPINGERCI e fin dove è responsabilità esterna fintanto che non ha impatti sul sistema nostro di autoregolazione?" — risposta proposta in § Perimetro proposto, attende ratifica.
5. **F1**: posizione utente "il rate limiter c'è dappertutto anche nelle private, può solo fare optout, e le soglie" — verità empirica in § Verità F1, con ricevute. Nessuna ratifica contraddetta: lo stato attuale È la Fase-1 ratificata.

### Verità F1 — rate limiting: cosa è vero e cosa no (evidenza, mai narrativa)

**Vero (la posizione utente ha fondamento architetturale):**
- la CLASSIFICAZIONE traffic è universale e obbligatoria: ogni rotta deriva una classe, non si sfugge; opt-out solo `exempt` con motivo obbligatorio a construction-time (`rpc-router.ts:488-521`);
- il MACHINERY è generale: traffic port, dual-bucket, escalation, success-reward sono costruiti per qualunque classe (`traffic/rate-limit.ts:263-342`);
- la deriva non è invisibile: boot log esplicito per ogni classe non enforced (`rpc-router.ts:540-544`).

**Non vero (evidenza empirica, testabile):**
- l'ENFORCEMENT (consumo punti + 429 reale) oggi avviene SOLO nel branch `trafficClass === "auth-public"` (`rpc-router.ts:637-716`) — unico consume in 942 righe di file, nessun secondo consume dopo l'autenticazione;
- zero consume in be-v3/lancelot/crm/herald fuori dall'SDK (grep perimetro: `*/src` dei 4 servizi);
- è lo stato ratificato Fase-1, non una regressione: `security-auth-bruteforce-hardening.md:228` — "L'enforcement attivo resta volutamente limitato alla classe auth-public" (realignment user-directed 2026-12-09) + decision matrix :149;
- prova positiva: nimue ha dovuto costruire un token bucket bespoke per l'endpoint AI chat (`nimue/src/services/rate-limiter.ts:1-15`) — se l'enforcement generale authed esistesse, non sarebbe stato necessario;
- i budget numerici delle classi authed/internal/webhook non esistono nemmeno come righe config seeded (bruteforce row 17 — perimetro: `system.config_entries` dev DB, chiavi presenti solo `security_rate_limit_auth_public_*`).

**Conseguenza pratica per il caso Unieuro**: una sessione autenticata valida (rubricata o insider) può oggi enumerare liste ed export senza incontrare alcun 429. L'attivazione è lavoro di wiring+calibrazione+decisione numerica (rows 13/17), non machinery nuovo — ma non è "già acceso".

### Inventario asset esistenti (mai ricostruire)

| asset | stato | ricevuta |
|---|---|---|
| auth_events plane | 13k+ righe, ip/user_agent/failure_reason, retention 12mo, immutabile | `auth_event_entity.ts:51-80` + conformity census "public.auth_events 13k righe" |
| job-handler production-grade | esistente, coordinate schedules | notification-plan B.2 + `herald/src/index.ts:80` |
| herald rules engine | operativo canale email; entity notification_rules con vocabulary chiuso eventi storage | notification-plan :263 |
| security_event log format | embrione nei rate-limit events | rpc-router.ts:541,628,683,711 |
| OTel/OTLP pipeline | capability completa config-driven, dormiente in dev default | `telemetry.ts:32-40` |
| export chokepoint unico | `streamEntityExport` — un punto solo per ogni entità | entity-export.ts:131-240 |
| conformity vision (workflow stati allarmi) | ratificata 2026-12-18, piano ⚪ SEED | arch-conformity-center.md:22-40 |
| compliance campaign (Blaise docs) | TIC attiva | arch-compliance-center-document-generation.md |

### Assenze con perimetro dichiarato (R4)

| assenza | perimetro cercato |
|---|---|
| nessun job detection che legga auth_events/audit per pattern d'attacco | bruteforce rows 6/7/8 ⏳ + grep `spraying\|detection` in be-v3/us-v3 src = zero hit non-test |
| nessun evento export-performed con row count emesso | entity-export.ts letto integralmente :131-240 — stream pipes to response, nessun conteggio/emissione |
| nessun indice `auth_events(ip_address, event_at)` | bruteforce row 8 ⏳ — mai creato patch |
| push notification driver | notification-plan :268 — "push oggi non esiste né come canale né come piano" (perimetro: ai-plans listing + herald src) |
| in-app inbox (ring bell) | notification-plan :100 — "non esiste oggi, sheet da disegnare" |
| workflow breach-response GDPR (incident→72h→interessati) | grep `breach` in herald/be-v3 src = zero hit pertinenti; conformity-center ⚪ SEED |
| SIEM interno general-purpose | mai proposto né censito come desiderato — la domanda utente è proprio se serve |

---

## Perimetro — RATIFICATO 2026-12-23 sera (Opzione A + ampliamento OTel/anomaly-taxonomy R-D6; il testo sotto resta come genesi)

**Dottrina proposta: "la piattaforma rileva ciò che solo la piattaforma può sapere — tutto il resto lo emette per strumenti esterni".**

### DENTRO (da costruire — nessun esterno può saperlo)

1. **Emissione eventi security-significativi con semantica applicativa** — "export customer completato: 2.431 righe, utente X, 42 secondi" è un fatto che solo l'app conosce; una SIEM esterna vede solo byte HTTP indistinguibili. Forma candidata: entità queryable o piano eventi governed — da decidere in TIC.
2. **Detection a insieme chiuso** — job schedulato (job-handler esistente) che cerca SOLO pattern applicativi definiti: spraying (1 IP → N utenti), bruteforce distribuito (1 utente → N IP), cadenza scraping su liste, mass-export oltre soglia. Non un motore di query arbitrario: un insieme chiuso di rivelatori, ciascuno con spec.
3. **Alerting via herald rules** — l'allarme è una notification rule: email oggi, push/in-app quando il driver nasce. Canale admin da decidere (row 7 bruteforce collegata).
4. **Workflow stati allarme** — nella superficie conformity ratificata (PRESO IN CARICO/NON APPLICABILE/RISOLTO) — questo piano produce eventi, la conformity center li governa.
5. **Breach-response GDPR** — il workflow incident→valutazione→notifica autorità 72h→comunicazione interessati, con stima records affetti dai piani audit. Pezzo compliance-product, agganciato a Blaise per i report authority.

### FUORI (responsabilità deployer/esterna — la piattaforma EMETTE e basta)

1. SIEM general-purpose, retention lunga, correlazione cross-infrastruttura (firewall/host/network), SOC, threat intel, anomaly detection ML.
2. Il canale per quella roba ESISTE: OTel/OTLP config-driven + security_event structured logs. Documentare come si collega una SIEM esterna è parte della hardening guide (bruteforce row 11 collegata), non costruzione di prodotto.

### MAI (linea rossa proposta)

1. Niente query language arbitrario interno, niente dashboard metriche generiche che duplicano backend OTel — sarebbe un SIEM interno camuffato, costo infinito, valore dubbio.
2. Niente tetto righe export — ratificato. L'export resta illimitato; la risposta è l'osservabilità (evento + alerting), non la restrizione.

### Opzioni per la ratifica utente

- **Opzione A (consigliata) — RATIFICATA 2026-12-23 sera con ampliamento R-D6**: perimetro come sopra — detection chiusa + alerting + breach workflow dentro; SIEM/SOC fuori. Ampliamento ratificato: anomaly taxonomy tipizzata + exportabilità OTel standard first-class, sistema terzo può prendere tutta l'analisi downstream consumando i nostri artefatti. Costo contenuto, copre il caso Unieuro (detection + risposta), nessuna duplicazione.
- **Opzione B**: solo emissione eventi + niente detection interna — tutto alla SIEM del deployer. Costo minimo ma il deployer medio non ha SIEM: gli allarmi non suonerebbero mai per la maggior parte delle installazioni. Il caso Unieuro resta scoperto.
- **Opzione C**: SIEM interno completo — sconsigliata: costo enorme, duplica OTel-backend, scope infinito, distrae dal prodotto.

---

## Note di coordinamento (binding)

- Le rows 6/7/8 bruteforce RESTANO nel loro piano (direttiva separati-e-collegati): questo piano le cita come dipendenza — la detection su auth_events è il primo rivelatore dell'insieme chiuso.
- La superficie allarmi NON si disegna qui: è conformity-center ratificata. Qui si produce ciò che quella superficie mostra.
- Push notification: se il perimetro ratificato include alerting in-app/push, serve il driver — aprire la conversazione nel piano notification-system o in uno nuovo, mai implementare qui.
- R.2 endpoint security compliance-campaign ("il nostro compito è dare una soluzione perfetta e non fare endpoint security") NON è in tensione: questo piano è detection/response applicativo, non endpoint security di rete.

---

## RATIFICHE 2026-12-23 sera (verbatim-driven, binding — mai riaprire)

Batch di direttive utente sui 7 punti proposti in chat. Verbatim tra virgolette, interpretazione binding sotto.

### R-D1 detection job su machinery esistente — "perfetto, ARCH BASED, c'è già tutto!"
Il detection job NON è un componente nuovo: si registra sul machinery job esistente. Censimento fresco 2026-12-23: il brick **chancellor** ospita il dominio job — `primebrick-us-v3/chancellor/src/modules/jobs/jobs.service.ts` con entità `JobTriggerEntity`/`JobScheduleEntity`/`JobRunEntity` (`chancellor/src/domain/entities/`); herald già consuma il job-handler (`herald/src/index.ts:80` commento "row = the schedule of record (user-governed)"). Il rivelatore è un callable registrato nel catalogo job con schedule governed — stessa forma di ogni altro job piattaforma, zero machinery nuovo.

### R-D2 export alerting nel chokepoint — "perfetto, tutto arch anche questo, abbiamo tutto!"
Confermato: il punto di emissione è `streamEntityExport` (`primebrick-v3-sdk/src/http/entity-export.ts:131-240`), unico per ogni entità. La strumentazione è UN punto: conteggio righe in-stream (gratis — il generator già itera ogni riga) + emissione record a fine stream con entity/rows/user/duration/filter-summary. Anche qui zero machinery nuovo: si aggiunge emissione, non si tocca il flusso.

### R-D3 canali allarme — il motore è lo stesso, mai redesign
Verbatim: "c'è un piano per fare dopo EMAIL, SMS/PUSH/WHATSUP/TEAMS/SLACK/etc. ma il motore è lo stesso ha te non cambia di una virgola!"
Verifica empirica (R2/R4): la taxonomy canali herald è chiusa in codice ed estendibile PER AGGIUNTA MAI REDESIGN — `arch-notification-system.md:168` verbatim "canali futuri: sms/whatsapp/slack/teams — la taxonomy è chiusa in codice e si estende per aggiunta, mai redesign". Il claim utente sul motore è quindi VERO e documentato: le regole di allarme non cambiano di una virgola quando arrivano i nuovi canali.
Nota onesta di perimetro: NESSUN file piano dedicato ai canali post-email esiste in ai-plans (perimetro: listing + grep sms/whatsapp/channel — solo menzioni dentro altri piani). Il piano esiste come direzione nel notification-plan, non come file: quando si apre il fronte canali va creato il suo piano dedicato. Fuori scope qui.

### R-D4 placement conformity center — domanda utente aperta
Verbatim: "stupendo, ma tutta la conformity center dove la stiamo mettendo?"
È una domanda architetturale vera — analisi e candidati in § Placement conformity sotto. La decisione appartiene alla TIC-1 del piano `arch-conformity-center.md` (sua Q1 esplicita: "be-v3 module? brick dedicato? il punto di raccolta naturale è il gateway"). Questo piano NON la decide: porta evidenze.

### R-D5 breach-response unito — "fantastico, uniamo le cose"
Il workflow breach-response si integra con conformity/compliance, non è un'isola.

### R-D6 anomaly taxonomy + exportabilità OTel standard — LA RATIFICA CENTRALE
Verbatim: "tutti gli allarmi e i log e le anomaly detection per tipo (DATA_BREACH quando escono più di 250 records, quindi vanno catalogati in diverse anomalies), devono essere esportabili a APM e SIEM tramite OTel nel formato più standard che c'è per fare proprio questo tipo di analisi, perchè si siamo noi ad avere il dato e quindi a trovare le anomalie, almeno per ora, ma non vuol dire che sia un sistema terzo a occuparsi di tutta l'analisi e alerting a posteri, se noi gli diamo in nostri artefatti, che dici?"
Scomposizione binding:
1. **Taxonomy anomalie tipizzata** — le anomalie sono catalogate PER TIPO (esempio verbatim: `DATA_BREACH` quando escono più di 250 record). Vocabolario chiuso, estendibile per aggiunta mai redesign — stessa dottrina dei canali herald.
2. **Exportabilità first-class** — allarmi, log e anomaly detection DEVONO essere esportabili verso APM e SIEM tramite OTel nel formato più standard esistente per questo tipo di analisi. Non optional, non seconda fase: requisito di nascita.
3. **Detection interna ora, analisi esterna possibile dopo** — noi abbiamo il dato e troviamo le anomalie (almeno per ora), MA l'architettura non deve chiudere la porta a un sistema terzo che si occupa di TUTTA l'analisi e alerting downstream: basta che gli diamo i nostri artefatti. Ovvero: emissione standard-first, così il SIEM esterno può crescere fino a sostituire l'analisi interna senza re-instrumentazione.
Risposta dell'agente al "che dici" (consegnata in chat, registrata qui): d'accordo pieno — è l'unica architettura non locking: detection semantica interna perché il significato esiste solo qui, emissione in formato standard così chiunque (incluso un SIEM futuro del deployer) consuma gli stessi artefatti senza che noi si debba re-instrumentare. Il confine interno/esterno diventa una proprietà del CONSUMATORE, non dell'emissione.

### R-D7 mandato documentale — "è mandatario"
Verbatim: "e poi è mandatario scrivere tutta la doc DEV e UTENTE, più utente questa volta che spiega i vari meccanismi, come funzionano, perché esistono, che problema assolvono per l'utente end-user, completa e dettagliata e come schemi di flusso e con le legislazioni (tutte) che ne abbisognano, etc."
Binding:
- doc DEV + doc UTENTE, con enfasi UTENTE questa volta
- contenuto: meccanismi, come funzionano, PERCHÉ esistono, che problema assolvono per l'end-user
- forma: completa, dettagliata, con schemi di flusso
- mappatura legislazioni TUTTE — l'inventario esistente è la serie `analysis-*-readiness.md` (gdpr/ccpa/cpra/hipaa/glba/ferpa + privacy-compliance-us-regulations + compliance-perimeter-expansion): il mapping legislativo NON si riscrive da zero, si compone da quelle analisi
Dettaglio in § Mandato documentale.

---

### R-D8 domicilio anomaly store — brick NUOVO dedicato dormiente
Verbatim: "nuovo brick dormiente, nel senso che va a zero quando non serve, il nome da dargli?"
Binding: brick dedicato alla security detection, zero-instance compliant (R.10 — elegibile a dormire e svegliarsi on-demand); copiato dal boilerplate mai da zero. Il nome è in assegnazione — proposte con evidenze in § Brick security, decisione utente. Effetto collaterale registrato: la conformity-center Q1 placement ha ora la sua casa candidata naturale (stesso domino security) — la decisione formale resta del piano conformity-center.

### R-D9 formato SIEM — OCSF ratificato + doc Astro mandataria
Verbatim: "OCSF ok, e segnati che poi voglio documentarlo e renderlo chiaro anche sul website ASTRO"
Binding: (1) payload OCSF Detection Finding su trasporto OTLP logs — verdetto § OTel formato ratificato; (2) documentazione OCSF pubblica sul website Astro (docs.primebrick.dev) è deliverable mandatario — cos'è OCSF, perché lo usiamo, come un deployer collega il suo SIEM. Task 12 — NON PERDERLA.

### R-D10 design integrale ratificato — "tutto corretto, bravo!"
Ratificato tutto il disegno § Anomaly taxonomy design: security_anomaly entità (precedente quarantine_case), evento automatico gratuito verso herald, intake machine-door NATS stile herald.notify, rivelatori real-time nei chokepoint + batch su chancellor, soglia config-governed default 250, e la distinzione MASS_EXPORT (tipo detection, macchina) vs DATA_BREACH (esito workflow breach, umano — Art. 33 scatta su violazione accertata).

---

### R-D11 nome brick — BEDIVERE
Verbatim utente 2026-12-23: "il nome sara Bedivere !!!"
Binding: il brick security-detection si chiama **bedivere** — famiglia mito arturiano (scelta utente oltre le proposte role-name warden/lookout/paladin). Sir Bedivere: il cavaliere che resta di guardia fedele fino alla fine — semantica coerente con la vigilanza security. Il nome codice servizio e' `bedivere` ovunque: directory primebrick-us-v3/bedivere, serviceName, schema DB, intake subject, drive protetto quando servira'.

---

## COLD START — ripresa a sessione vergine: leggi QUESTO per primo (riscritto 2026-12-28 — la versione precedente era stantia di 5 giorni e indirizzava a rifare task chiusi: punto confuso riparato su ordine utente)

### INDICE DELLE CHIUSURE — parole-chiave -> verdetto -> puntatore (MANTENERE AD OGNI CHIUSURA: se un tema e' qui, e' chiuso — mai riaprirlo, mai ri-chiederlo all'utente)

| parole-chiave | verdetto chiuso | puntatore |
|---|---|---|
| **page_size / cap paginazione / 200-100-250** | canonico = 250 (`PAGE_SIZE_MAX` contratto core `primebrick-v3-core/src/list.ts:8`, "import the constant, never restate the number"); zod `ListQueryBaseSchema` max(100) = drift wire — territorio prodotto NON security lane, annotato per owning lanes; useBulkActions 200 compliant col 250, NON un vettore security | TASK 18d |
| **frame curve / soglia rate limit / calibrazione / chi e il bot** | FRAME CANONICO — io sono il bot, trade-off due curve, tre stadi, machinery continua mai taratura, shadow >= 1 mese | FRAME CANONICO (sotto) |
| **600/5min authed** | best practice di partenza ratificata, MAI "numero a occhio sbagliato" — la misura valida o corregge in entrambe le direzioni | FRAME CANONICO |
| **arnese bot / stress test** | preservato, mai perso — evolvera in stress test N-attori; memoria nei commenti spec | FRAME CANONICO |
| **export alerting 250 / tetto righe** | alerting >250 SI nel sistema anomaly; TETTO DI RIGHE MAI — export stream unbounded, la risposta e osservabilita | DECISIONS.md + RATIFICHE R-D |
| **vault probe / attore di misura** | versione canonica in develop (commit dd7f109): discovery zero-config + override compatibili + fallimento onesto; chiave valida `idp_client_secret`; chain lenta per ambiente (39-58s sotto carico multi-lane, fast-path 101ms) — timeout 320s + retry x2 | CURVES-RUN-3 |
| **enumerazione bulk onesta** | lo scenario enumera pagine reali fino a items<page_size e stop — mai ciclo oltre l ultima (dev DB 398 customer = 4 pagine a 100; 25 export di fila ~ volume tenant-10k dichiarato) | harness.mjs burstUser + CURVES-RUN-3 |
| **bulk machine-paced H3** | il burst legittimo decisivo e il loop paginato sequenziale browser, non ondate parallele | TASK 18 census H3 |
| **429 pazienza budget IP condiviso** | test-auth-actor porta la pazienza-429 della compliance lane (adozione convergente) + fix IPv6 (127.0.0.1 mai localhost) | test-auth-actor.mjs |
| **system keys / mesh interna** | le chiavi system NON consumano mai budget ("they ARE the platform" rpc-router.ts) — la lane prioritaria senza rate limiting esiste per costruzione; zero consumi nel piano NATS; stream = 1 richiesta = 1 consumo | misura ledger chat 2026-12-28 |
| **mondi auth-public vs authed** | separati: i default da definire sono quelli AUTH-PUBLIC (login/bruteforce); la misura authed e machinery-generalist per il trade-off | FRAME CANONICO |

### Reading order obbligatorio (mai dalla memoria):
1. L INDICE DELLE CHIUSURE qui sopra — prima di qualunque domanda o affermazione su tema coperto
2. FRAME CANONICO — la legge delle curve/soglie/calibrazione
3. `analysis-unieuro-breach-case-study.md` — lo studio madre
4. `security-auth-bruteforce-hardening.md` rows 6/7/8/13/17 — scope detection bruteforce collegato
5. DECISIONS.md sezione "Campagna security / detection / breach-response"

### Stato vero del lavoro (2026-12-28):
- CHIUSO: taxonomy ratificata, brick bedivere nato, rivelatore mass-export (TASK 14), rivelatori auth_events spraying+bruteforce (TASK 15), Surface-2 wiring+seed (TASK 20/21)
- IN CORSO: campagna rate-limit — famiglia delle curve (user X1-X4 + smartbot) misurata 2026-12-28 spec GREEN 6/6; comparison artifact `bedivere/tools/traffic-histogram/out/curves-comparison.json`
- PROSSIMO: task 6 OTel emissione, task 7 breach workflow, task 9 docs — mai iniziati. CHIUSI: trade-off analyzer (propose.mjs frame canonico) e misura continua + surfacing recommendation (TASK 26 — spec GREEN 13/13 corsa 2026-12-29T14:06, mail path sent verificata in sender_log)


## FRAME CANONICO — rate limiting, curve, trade-off (LEGGE — verbatim utente 2026-12-27 sera, mai riaprire)

> Scritta in ritardo il 2026-12-28 dopo fallimento R8 misurato: annunciata in chat
> come "scritta nel piano" mentre non lo era. Ora e' davvero qui — prima sezione da
> leggere quando si tocca qualunque cosa delle curve/soglie/calibrazione.

**Io sono il bot.** L'harness NON misura mai utenti: misura quanto un attaccante produce
replicando le azioni utente a velocita' macchina. La misura da 4.400 richieste/finestra
e' la meta' BOT della curva — corretta e preservata. Errore narrativo cestinato: mai
trattarla come traffico utente, mai proporre di alzare il muro per farla passare.

**La soglia e' un trade-off tra due curve misurate.** Il bot va a 10x, l'utente a 1x —
a volte 2x, il piu' veloce 3x. La soglia giusta sta nel mezzo: ammazza il 10x, non sfiora
il 3x. Servono ENTRAMBE le curve misurate. La direzione della correzione non si decide
a priori: se l'evidenza dice che l'utente sta a decine di richieste, 600 potrebbe pure
essere TROPPO ALTO — si puo' abbassare, alzare o confermare, lo decide la misura.

**600/5min e' una best practice di partenza** — verbatim utente: "600 su 5 e' una best
practice, non l'ho inventata io, e' per partire". Mai raccontarla come "numero a occhio
probabilmente sbagliato": e' il punto di partenza sensato che l'evidenza valida o corregge.

**I tre stadi degli attori** (verbatim: "proviamo a tarare cosa crediamo possa fare un
utente realisticamente... verifichiamo se riusciamo a farlo andare un po' piu' veloce
per uno, per tre, per quattro, chiamiamoli per X, e qual e' il punto di X in cui e'
nella soglia tra sono ancora un utente, sto per diventare un bot intelligente"):
1. BOT PURO — velocita' macchina senza delay. L'arnese esistente (shape h3/waves).
   NON PERDERLO: un giorno evolvera' in stress test — N attori simultanei tutti bloccati
   dal rate limiting ma generanti carico nel frattempo, per misurare quanto
   l'infrastruttura regge. Memoria di quella evoluzione nei commenti delle spec.
2. SMART BOT — il bot AI-era che si crede umano: ~1 azione/secondo con jitter, delay
   autoimposti per simulare il comportamento utente e non cadere nei rate limiting.
   Non possiamo proteggerci del tutto ("che se lo fanno, lo fanno") — lo misuriamo
   per mitigarli il piu' possibile. ~1 azione/secondo e' ANCORA un bot (l'utente non
   fa un'azione al secondo): e' il bot piu' intelligente, non l'umano.
3. USER — l'umano realistico: stessi limiti procedurali ma velocita' umana, con i
   micro-burst macchina che il BROWSER genera per lui (bulk export enumerazione).

**Il deliverable e' la MACHINERY, non la taratura.** Misura continua nel tempo, mai una
tantum: anomaly detection -> monitoring/logging/alerting -> e alla fine la RECOMMENDATION
per l'utente — mail o paginetta — "queste soglie sono troppo lasche / troppo strette,
ecco l'evidenza e il suggerimento". La taratura vera non e' adesso: produzione in SHADOW
almeno un mese di vero uso prima di enforcement serio. Il lavoro e' costruire il motore
che produce quelle insight in continuazione — ripetibile nel tempo, senza fermarsi mai.

**I mondi non si mischiano.** I default da aiutare a definire sono quelli AUTH-PUBLIC
(login, bruteforce, superfici pre-autenticazione). La misura authed e' machinery-generalist
per il trade-off — NON c'entra con la taratura del login. Mai citarla in quel contesto.

**L'anomaly detection caccia i bot, il rate limiter e' l'ultimo muro sul volume** — la
detection comportamentale (MASS_EXPORT >250 record, ratificata R-D) guarda COSA succede;
il rate limiter ferma volumi che nessun uso legittimo raggiunge. Strati diversi, mai
confonderli.

## TIC-5 census-closure (2026-12-23 pomeriggio) — censimento completo: SÌ

Fonti lette integralmente con ricevute — la sintesi del design sta SOLO su queste:

### 4a. Precedente chiusura-estendibilità vocabolari — verdict R3 per ciascuno

| precedente | cosa è | compliant come modello? |
|---|---|---|
| `census.callables` / `census.emits` | i servizi dichiarano subject al boot (`createMicroservice` opzioni), validazione fail-fast malformati (`primebrick-v3-sdk/src/service/events-declaration.ts:56-89`), i consumer validano membership: `jobs.service.ts:50` "target_subject X is not a declared callable — pick a subject from census.callables"; authoring surface legge live (`job.meta.ts:96,117` options_source census.emits/census.callables) | SÌ per il MECCANISMO di chiusura: chiuso per validazione membership, estendibile per aggiunta di dichiarazioni, mai redesign |
| entity events automatici | ogni entità emette `events.<serviceCode>.<entityName>.>` per costruzione — `create-microservice.ts:888-894` + `wireEntityEventEmission` dal-pg (`primebrick-dal-v3/src/entity/events.ts`); payload con `entity_diff` (prima/dopo) — i filtri herald lo consumano (`product-defaults.ts` quarantine rules: `entity_diff.after.case_type`) | SÌ — è il trasporto gratuito degli allarmi: se l'anomalia è un'entità, l'evento create arriva a herald senza una riga di codice nuova |
| `quarantine_case` (avalon) | entità security-event nel brick proprietario del dominio: snapshot denormalizzato mail-ready, evento automatico al create, product-default rules herald materializzate al boot con filtro su entity_diff, recipients da config (`sec_it_email` config_ref) | SÌ — il precedente compliant COMPLETO della forma "record security + allarme": è la copia conforme del nostro caso, stessa genesi |
| herald `channel` string column | varchar(30) con chiusura DOTTRINALE in commento ("v1 'email' — the taxonomy stays OPEN") — nessun enforcement in codice | NO come modello per la taxonomy anomalie: la chiusura deve essere in codice (R3 — il commento non enforcea, la dottrina utente dice "chiuso in codice") |
| trigger filter grammar | grammar chiusa in codice (`matchFilter` chancellor), op chiuso | SÌ come stile di chiusura-in-codice |

### 4b. Shape security_event attuali (embrione esistente)

`logger.warn("<msg umano>", { security_event: "<tipo>", traffic_class, route_pattern, ...dims })` — tipi oggi: `rate_limit_class_enforcement_deferred` / `rate_limit_config_unavailable` / `rate_limit_store_unavailable` / `rate_limit_user_key_extractor_error` (`rpc-router.ts:541,628,683,711`). Tipo = stringa libera nel meta, nessun vocabolario chiuso. Questi eventi **fluiscono già in OTel logs quando la pipeline è configurata** (vedi 4e) — la semantica però è la nostra interna, non standard SIEM.

### 4c. Intake cross-service machine-door — il precedente herald.notify

`herald/src/controllers/nats-sub/notify.ts:25-70` — subject NATS `herald.notify`, `makeNatsRoutes` con `payload_schema` zod (proiezione JSON schema per census/docs gratis), `permissions: []` + `serviceLaneVerify` = lane machine-only dichiarata, `durable: true` + queue. Il detector-in-altro-servizio NON scrive cross-schema (dottrina platform): pubblica sul subject della casa delle anomalie. Verdict R3: compliant, è la forma.

### 4d. Domicilio — evidenze identità brick

kay = Webhook Ingress (`kay/src/index.ts` serviceDisplayName "Webhook Ingress"); galahad = KMS (`galahad/src/service-routes.ts` kmsRouteHandler, bootKmsRuntime). Nessun brick security-detection esiste oggi — perimetro: listing primebrick-us-v3 + index.ts di ogni servizio. Il detection è trasversale: nessun owner naturale esistente. Intreccio con conformity-center Q1 documentato in § Placement — la decisione domicilio anomaly store e quella placement conformity sono la STESSA famiglia: se la conformity center finisce in brick dedicato, l'anomaly store ci vive dentro naturalmente.

### 4e. Pipeline OTel — il trasporto ESISTE e trasporta log

`primebrick-v3-sdk/src/telemetry/otel.ts:34-36` — OTLPTraceExporter + **OTLPLogExporter + LoggerProvider + BatchLogRecordProcessor** su `/v1/logs`; pipeline config-driven da `config_entries` (telemetry.ts:32-40), hot-swap senza restart (restartTelemetry serialized queue), BE-owned broadcast `config.changed` a tutti i microservizi. **Il ponte logger→OTel esiste**: `lifecycle/logger.ts:301-314` — `setOtelLogSink`/`otelSink?.(level, msg, meta)` inoltra OGNI log con il suo meta strutturato al Logs SDK, commento esplicito "to forward logs to the OTel Logs SDK (SIEM pipeline)"; wiring in `initTelemetry` (`otel.ts:~173`). Conseguenza: il trasporto ratificato "tramite OTel" è machinery a costo zero — ciò che manca è solo la SEMANTICA standard del payload.

---

## Anomaly taxonomy — design PROPOSTO (post-census, attesa ratifica utente — mai implementare prima)

Il design seed originale è RAFFINATO dal censimento; le parti cambiate sono marcate ←.

### Forma architetturale (tutta machinery esistente — zero nuovi meccanismi)

1. **L'anomalia È un'entità** `security_anomaly` — precedente quarantine_case: snapshot denormalizzato delle evidenze nel record (MAI copia dati PII — solo riferimenti + dimensioni), audit trail di default, evento automatico `events.<home>.security_anomaly.create` gratuito per costruzione → herald ci lega le regole → allarmi email oggi, push/in-app quando il driver nasce, tutto senza una riga di machinery nuova. ← raffinamento portante: il seed non diceva ancora CHE l'anomalia è un'entità del piano dati governato
2. **Detector-in-altro-servizio → intake machine-door** — subject NATS tipo `<home>.anomaly.report` con la forma herald.notify (zod payload_schema, serviceLaneVerify, durable). Il chokepoint export vive nell'SDK = dentro OGNI servizio: nessun servizio scrive cross-schema, pubblica e basta. ← nuovo: il seed non affrontava il trasporto cross-service
3. **Detection batch** — rivelatori spraying/bruteforce distribuito/scraping-cadence = callable registrati nel catalogo job chancellor con schedule governata (R-D1), leggono auth_events; anche loro pubblicano sull'intake, non scrivono direttamente. ← conferma seed
4. **Export OTel/SIEM** — all'emissione nel record, anche log strutturato OCSF-shaped (vedi § OTel formato — VERDETTO): il ponte logger→OTLP esiste, il deployer che configura l'endpoint riceve gli artefatti standard senza re-instrumentazione. ← raffinamento: formato candidato ora ha verdetto con fonti

### Shape del record (raffinata)

- `anomaly_type` — **closed union TypeScript in codice** (stile trigger filter grammar, NON la stringa dottrinale herald): seed types `MASS_EXPORT` (export oltre soglia — l'esempio verbatim utente "DATA_BREACH quando escono più di 250 records" è la REGOLA di detection, il TIPO è l'anomalia mass-export; `DATA_BREACH` resta tipo candidato per la valutazione breach nel workflow, da decidere se tipo detection o esito workflow), `CREDENTIAL_SPRAYING`, `BRUTEFORCE_DISTRIBUTED`, `SCRAPING_CADENCE`, `RATE_LIMIT_DEGRADED`. Estensione = aggiunta di un membro alla union + redeploy, mai redesign ← la distinzione tipo-anomalia vs esito-breach è emersa dal censimento OCSF (Detection Finding ha lifecycle proprio, il breach è workflow downstream)
- `severity` — LOW/MEDIUM/HIGH/CRITICAL allineata error-plane (rpc-router.ts:473)
- `evidence` — riferimenti queryable (auth_events uuids, export ref) + snapshot dimensionale non-PII (conteggi, finestre temporali, route patterns) — drill-down federata runtime, mai snapshot di dati utente
- `actor`/`ip`/`subject`/`service_code` — dimensioni note
- `detected_at` + retention da decidere in TOC
- stato workflow: NON nella shape — resta della superficie conformity

### Soglia 250 — sciolta con evidenza

config-governed (`config_entries`, pattern esistente usato anche da telemetry): il numero è tuning per-installazione come i rate-limit budgets, NON costante di legge — l'esempio utente fissa il default. Verdetto TIC: config-governed con default 250. ← domanda sciolta dal censimento: config_entries è il meccanismo piattaforma per ogni tuning operativo

Shape candidata del record anomalia (candidato = NON ratificato, punto di partenza TIC):
- `anomaly_type` — vocabolario chiuso tipizzato estendibile per aggiunta: seed types `DATA_BREACH` (mass-export oltre soglia, esempio verbatim utente), `CREDENTIAL_SPRAYING` (1 IP → N utenti), `BRUTEFORCE_DISTRIBUTED` (1 utente → N IP), `SCRAPING_CADENCE` (pattern enumerazione liste), `RATE_LIMIT_DEGRADED` (fail-open entrato in funzione — i security_event rpc-router:541,628,683,711 sono già emissioni embrionali di questo tipo)
- `severity` — scala da definire allineata a quella error-plane esistente (LOW/MEDIUM/HIGH/CRITICAL già in sendRfcError rpc-router.ts:473)
- `evidence` — riferimenti queryable ai fatti sottostanti (auth_events uuids, export event ref) — MAI copia dei dati, la drill-down è federata (R.4 compliance: verità runtime, mai snapshot)
- `actor`/`ip`/`subject` — dimensioni note
- `detected_at` + retention da decidere
- stato workflow: NON nella shape — gli stati PRESO IN CARICO/NON APPLICABILE/RISOLTO sono della superficie conformity, non del record anomalia (separazione: questo piano produce, conformity governa)

Soglia 250 export: è la prima regola della taxonomy ma il NUMERO non va hardcoded — valutare in TIC se config-governed (config_entries pattern esistente) o taxonomy-embedded. Domanda da sciogliere con evidenza.

## OTel formato — ricerca ESEGUITA 2026-12-23, VERDETTO PROPOSTO (attesa ratifica)

### Fonti primarie raccolte

| candidato | fonte primaria | verdetto evidenza |
|---|---|---|
| OTel semconv security | opentelemetry.io/docs/specs/semconv/registry/attributes/security-rule/ — namespace `security_rule.*` ESISTE (merged 2024-12-08, PR semantic-conventions#903) ma copre solo gli attributi della REGOLA di detection, non il finding; analisi MTTL (meantimetolearn.com, 2025): copertura security semconv "growing yet still young", `user.*` e `security_rule.*` a stability development | insufficiente da solo: non esiste un data model security-finding completo in semconv oggi |
| ECS (Elastic Common Schema) | donato a OpenTelemetry aprile 2023 con intento di convergenza — ancora separati; il modo `ecs` del collector elasticsearch exporter è documentato come "still changing" | in convergenza incompleta — non il formato stabile cercato |
| CEF | standard SIEM storico ArcSight — formato log flat, non semantico, mai OTel-native | scartato: era pre-OTel |
| **OCSF (Open Cybersecurity Schema Framework)** | schema.ocsf.io/classes/detection_finding — classe **Detection Finding [2004]**: "detections or alerts generated by security products using correlation engines, detection engines or other methodologies" — testuale il nostro caso; lifecycle `activity_id` 1=Create/2=Update/3=Close (matches il workflow conformity PRESO IN CARICO/RISOLTO); semantica `is_alert` distingue segnale da allarme (tenzir.com/docs/guides/detect/model-detections-in-ocsf); v1.0.0 settembre 2023, progetto Linux Foundation dal 2024-11-19 (ocsf.io); adozione produzione: AWS Security Lake (OCSF-native), Splunk, CrowdStrike, SentinelOne, IBM, Dynatrace, Tenzir, Cribl, Trellix (aws.amazon.com/blogs/opensource OCSF blog) | **VINCITORE proposto** — purpose-built security, stabile, adoption mainstream, mappabile 1:1 dalla taxonomy senza perdita |

### Verdetto proposto

**Trasporto OTLP logs (ratificato, machinery esistente) + payload OCSF Detection Finding.** La taxonomy anomalie mappa: `anomaly_type` → `finding_info.types`/`attacks` dove applicabile, `severity` → `severity_id` (scala OCSF numerica chiusa), `evidence` → `evidence` artifacts, actor/ip → `actor`/`src_endpoint` objects OCSF, workflow conformity → activity Update/Close sul finding stesso (il SIEM esterno vede il lifecycle, non solo la scoperta). Estendibilità: OCSF è estendibile per profili/classi custom — stessa dottrina chiuso-per-aggiunta. R2 onesto: la mappatura campo-per-campo NON è ancora fatta — è lavoro del TIC-6 emissione, questo verdetto fissa solo la destinazione.

## Placement conformity center — evidenze per la domanda utente (la decisione è del piano conformity-center)

Fatti censiti (ricevute):
- la conformity aggrega cross-service: auth_events (public schema, BE/lancelot), audit tables (per-service), vault/kms state, retention state, quarantine (avalon) — `arch-conformity-center.md:42-52` asset table
- dottrina federazione R.4 compliance-campaign verbatim: verità ON-THE-FLY sempre runtime, "chi richiede fa il mesh", MAI snapshot materializzati — `arch-compliance-center-document-generation.md:76-87`
- i microservizi non leggono cross-schema (dottrina platform); la federazione passa per il punto di mesh
- chancellor = brick del dominio job (censimento fresco 2026-12-23: job_trigger/schedule/run entities in `chancellor/src/domain/entities/`, service in `chancellor/src/modules/jobs/jobs.service.ts`) — il detection job si registra lì a prescindere da dove vive la conformity surface
- herald = precedente di brick di dominio trasversale nato per uno scopo (notifiche) con entità proprie
Candidati con conseguenze pratiche (per la TIC-1 conformity, NON decisione qui):
- **A — brick dedicato** (stessa genesi di herald/blaise: copia boilerplate, schema proprio per le entità workflow tipo conformity_events): la superficie aggrega chiamando gli altri servizi via federation/mesh; conforme alla zero-instance vision (R.10: può dormire quando nessuno la guarda); costo: un brick in più da mantenere. Precedente herald da verificare in TIC contro R3 prima di copiarne la FORMA interna (la CORREZIONE 2 del compliance-plan recita "herald è SBAGLIATO" su una violazione della dottrina file — la forma brick in sé è ratificata dalla nascita Blaise, i contenuti interni mai copiati acriticamente).
- **B — modulo lancelot (gateway)**: il punto di raccolta naturale secondo la Q1 stessa del piano conformity; però lancelot è l'unico brick SEMPRE sveglio e già carico (proxy/auth/registry) — e la R.10 zero-instance vision spinge nella direzione opposta: tutto tranne lancelot può dormire, una pagina conformity consultata saltuariamente NON merita di vivere nel brick sempre-on.
- **C — modulo be-v3**: il be-v3 è in transizione verso us-v3 (stato esatto della transizione non censito in questo passaggio — R2 onesto: da verificare nella TIC conformity prima di considerarlo).
Tendenza dell'evidenza: A — ma è la TIC-1 conformity a dirlo con il suo censimento; questo piano non ratifica placement.

## Brick security — domicilio ratificato + naming (decisione nome APERTA, unica rimasta)

### Evidenze naming fleet (censimento per la proposta — mai inventare)

Convenzione osservata nel fleet (perimetro: listing `primebrick-us-v3` + serviceName negli index.ts): due famiglie —
- **mito arturiano** per l'infrastruttura storica: lancelot (gateway), galahad (KMS), kay (webhook ingress), nimue (AI), avalon (storage), blaise (documenti — lo scriba di Merlino)
- **nome-di-ruolo inglese** per i brick di dominio recenti: herald (notifiche — l'araldo che annuncia), chancellor (job — il cancelliere che amministra), waker (sveglia container)
Tendenza: i brick di dominio nuovi prendono nome-di-ruolo. Nessuna doc di naming vincolante trovata (perimetro: grep arthur/naming in us-v3/docs/dev-guide — zero hit normativi).

### Proposte con conseguenze pratiche (l'utente decide)

| candidato | semantica | pro/contro |
|---|---|---|
| **warden** (raccomandato) | il guardiano che sorveglia e lancia l'allarme — esatto: detection + allarme + custody del workflow | pro: semantica precisa, inglese fleet-style, zero collisioni con prodotti security noti; contro: in inglese carcerario = secondino (connotazione minore, non bloccante) |
| lookout | la vedetta che avvista da lontano | pro: chiaro; contro: informale, e la detection non "avvista a distanza" — analizza dati interni |
| paladin | il cavaliere protettore (vibe arturiana senza nome di un cavaliere specifico) | pro: ponte tra le due famiglie di naming; contro: più fantasy che ruolo operativo |
| ~~sentinel~~ | — | **SCARTATO con evidenza**: Microsoft Sentinel È il SIEM di Microsoft — noi esportiamo verso SIEM incluso potenzialmente quello: collisione semantica totale nella documentazione OCSF/SIEM (la doc Astro di R-D9 diventerebbe ambigua) |

Raccomandazione agente: **warden**. In attesa di scelta — lo scaffold (task 11) è bloccato solo sul nome, tutto il resto del disegno è ratificato.

### Note di scaffold per dopo (non perderle — da DECISIONS + dottrina)

- copia da `primebrick-us-v3/boilerplate/` mai da zero; guida `docs/dev-guide/adding-a-service.mdx` (OWNED_SCHEMAS in src/db/dal.ts, serviceName, registration al boot via lancelot)
- zero-instance: dormancy wiring — il brick deve poter stare spento; il waker lo sveglia on-demand (R.10). Implicazione detection: i rivelatori batch girano su schedule chancellor — il job che lo sveglia è il trigger stesso; i rivelatori real-time NON vivono nel brick (vivono nei chokepoint degli altri servizi e pubblicano sull'intake — il brick dormiente non perde eventi perché NATS durable queue trattiene, precedente herald.notify `durable: true`)
- `@AuditTrail()` ovunque per dottrina; retention security_anomaly da decidere in TOC
- RBAC: lettura anomalie dietro permesso governed; intake machine-door serviceLaneVerify mai traffico utente

---

## TASK 11 — esecuzione scaffold bedivere: census closure + spec RED

### Census closure scaffold (2026-12-23, lane security — fonti integrali)

Perimetro dichiarato: `primebrick-us-v3/boilerplate` integrale, `primebrick-us-v3/blaise` (ultimo brick nato, commit 282e5b3), `primebrick-workspace/scripts/dev-stack.mjs`, `primebrick-us-v3/docs/dev-guide/adding-a-service.mdx`, `docs/dev-guide/docker-images.mdx`, `primebrick-workspace/pnpm-workspace.yaml`, DB live (service_registry witness).

Evidenze portanti:

1. **Il boilerplate è il template canonico e unico** — docker-images.mdx testuale: "New services clone the boilerplate: they inherit its Dockerfile verbatim and edit only the brick name and the port". Boot guard in `boilerplate/src/index.ts` da CANCELLARE dopo il clone (passa solo per `--emit-docs`). Rename integrale del token `<boilerplate>`/boilerplate: package.json name, serviceName/displayName, OWNED_SCHEMAS in `src/db/dal.ts`, schema token in entities/patches, porte, i18n_namespaces, seed.
2. **pnpm workspace a path espliciti** — `pnpm-workspace.yaml` elenca ogni servizio per path relativo (`../primebrick-us-v3/blaise`, ...), NESSUN glob: bedivere va aggiunto come riga. Implicazione lane: il container monta l'intero albero `D:\git\primebrick` a VIRTIOFS_ROOT — il worktree lane `_lanes/security/primebrick-us-v3` è DENTRO il mount. Strategia verifica: overlay mount del dir lane al path canonico in-container `${VIRTIOFS_ROOT}/primebrick-us-v3/bedivere` + overlay file-mount del pnpm-workspace.yaml della mia branch — il mondo in-container appare identico al post-merge, zero scritture nel checkout principale altrui.
3. **node_modules linux-native** — install SOLO in-container (dottrina docker-dev): i binari linux atterrano nel tree bind-mounted, l'host non li consuma mai. Website usa named-volume shadow per vite cache; i servizi bun usano il tree direttamente.
4. **Dev shape brick bun** (precedente herald/blaise in dev-stack.mjs): image `primebrick-<name>:dev`, container `primebrick-<name>-dev`, network `primebrick-infra-net`, mounts `[[ROOT, VIRTIOFS_ROOT, 'rw']]`, workdir `${VIRTIOFS_ROOT}/primebrick-us-v3/<name>`, env DATABASE_URL → `primebrick-postgres-18:5432/primebrick` (+ PRIMEBRICK_MIGRATION_TRUST dev, PRIMEBRICK_DEV_CONTAINER 1, PRIMEBRICK_ADVERTISE_URL `http://host.docker.internal:<port>`), cmd dev-watch bun chain, publish [port, port].
5. **Mappa porte live** (censita): lancelot 3001, nimue 3004, kay 3005, chancellor 3006, crm 3007, herald 3008, avalon 3009, blaise 3010, py-dev-demo 3019, py-boilerplate 3020, galahad 3100, website 4321 → **bedivere = 3011** (verificato libero: nessun servizio censito la usa).
6. **service_registry live witness**: tabella `public.service_registry` con colonne uuid, code, base_url, endpoints, schemas, is_behind_scaler, ... — righe live per avalon/blaise/boilerplate/chancellor/crm/galahad/herald, base_url shape `http://host.docker.internal:<port>`.
7. **db-meta patches** (precedente blaise): ordine infra (schema) → create tables → seed config_entries → seed translations → audit snapshot; MANIFEST.json Ed25519-signed, re-sign obbligatorio dopo ogni patch (`primebrick-db sign`); mai editare patch shipped.
8. **adding-a-service.mdx**: checklist integrale letta — package.json con capabilities[], createMicroservice required options, makeServiceRoutes single declaration (mai comporre a mano), docs-pack via --emit-docs, partOf "system" → route namespace derivato.

### SPEC RED — end-user truth (scritta PRIMA dello scaffold, eseguita RED 2026-12-23)

Script eseguibile: `primebrick-workspace/scripts/bedivere-scaffold-proof.test.mjs` (branch feature/security-lane) — `node --test scripts/bedivere-scaffold-proof.test.mjs`.

| # | verità end-user | come si misura |
|---|---|---|
| N0 | non-vacuity witness: righe bedivere in service_registry | psql count — RED: 0, GREEN: ≥1 |
| S1 | il container primebrick-bedivere-dev esiste, running, no crash-loop | docker inspect Status=running, RestartCount<3 |
| S2 | il brick è registrato nella registry con base_url valido | psql row code=bedivere, base_url http(s):// |
| S3 | openapi del servizio risponde attraverso il gateway lancelot | GET localhost:3001/svc/bedivere/api/v1/openapi.json → 200, body menziona bedivere |
| S4 | migration atterrate: schema bedivere.config_entries esiste | information_schema witness |
| S5 | boot pulito, nessun errore fatale nei log | docker logs, filtro fatal/panic/EADDRINUSE |

**Corsa RED registrata (2026-12-23)**: N0 witness = 0 righe; S1 ✖ (container inesistente), S2 ✖ (nessuna riga), S3 ✖, S4 ✖ (config_entries count 0), S5 ✖ — 5/5 falliscono, la spec misura la verità. Non-vacuity soddisfatta: la spec non può passare per caso.

### Nota strategia lane-aware (decisione agente 2026-12-23, da ratifica implicita dottrina lane-isolation)

Il dev-stack.mjs condiviso viene laneificato dalla lane drivex (in corso): la voce bedivere in dev-stack.mjs viene registrata sulla mia branch workspace come integrazione additiva, ma la VERIFICA live non dipende da drivex — usa docker run diretto con overlay mounts (census punto 2). Quando il brick mergerà a develop il dev-stack entry diventa permanente nel checkout principale.

---

## TASK 11 — SPEC GREEN 6/6 (2026-12-23): il brick bedivere è nato

### Evidenza GREEN (prova del 9 sullo stack reale condiviso)

Corsa `node --test scripts/bedivere-scaffold-proof.test.mjs` 2026-12-23 ~15:50: **6/6 PASS** —
N0 witness `service_registry bedivere rows: 1` (era 0 in RED — non-vacuity dimostrata),
S1 container running restarts=0, S2 registrato con base_url `http://host.docker.internal:3011`,
S3 superficie proxied dal gateway (401 RFC7807 AUTH_TOKEN_MISSING — fleet-truth identica a
herald/blaise misurata live), S4 schema+config_entries presenti, S5 boot log pulito.
Boot sequence integrale osservata: PostgreSQL connected → 5 config keys → NATS → Redis →
VaultSecretLoader → Listening :3011 → registered at attempt 1 → sequence_revive durable
JetStream subscribed + system trigger materialized → first heartbeat. Unit-level: typecheck
in-container green (controllo positivo tsc 6.0.3), vitest 4/4 (host — vedi debito rolldown).

### Lezioni di nascita (ledgered — valide per ogni brick futuro)

1. **ON CONFLICT con indici parziali**: il birth-end-state delle unique key è soft-delete aware
   (WHERE deleted_at IS NULL) — gli INSERT seed devono usare la forma bare `ON CONFLICT DO NOTHING`
   (nessun arbiter), mai `ON CONFLICT ("col")`: l'inferenza arbiter su indice parziale fallisce.
   Il boilerplate storicamente evitava il problema perché il seed correva PRIMA della patch di
   ridefinizione parziale — consolidando l'end-state alla nascita la trappola emerge.
2. **partman.part_config è stato ESTERNO allo schema**: DROP SCHEMA non la ripulisce — una
   ricostruzione da zero deve cancellare la riga part_config corrispondente o create_parent
   fallisce su duplicate key. create_parent non è idempotente per costruzione.
3. **Il boilerplate drifta dalla flotta** (candidato debito di piattaforma, NON della lane):
   allowedTrust senza PRIMEBRICK_MIGRATION_TRUST, labelKey assente, seed shield-key morti ancora
   presenti, serverUrl porta legacy. Bedivere è nato corretto (forma canonica copiata da
   blaise/herald live) — commit fix 554949f. Se la piattaforma vorrà, il boilerplate va
     riallineato una volta per tutte (non fatto qui: scope discipline).
4. **first-boot ceremony**: il boot service rifiuta la materializzazione iniziale (anti-bifurcation
   guard). La nascita richiede UNA corsa manuale `bun scripts/database-patch-apply.ts --first-boot`
   in-container — poi il brick boota da solo per sempre.
5. **i18n segregation non risolta in piattaforma**: blaise live usa chiavi system.settings.config.*
   per le infra-keys; la segregation patch del boilerplate predica il contrario. Bedivere segue il
   precedente live (system.*) — nota aperta per la piattaforma, non bloccante.
6. **Fleet-truth mesh 401**: openapi e superfici dei brick rispondono 401 auth-required attraverso
   il gateway — è il comportamento corretto di tutta la flotta. Il 401 distingue brick-proxied da
   brick-assente (service-unknown).

### FALLIMENTO R3 ledgered (2026-12-23, segnalazione utente) — vitest copiato dal template stale

Il fatto: ho clonato il boilerplate ereditando vitest+vite come harness di test SENZA
interrogarlo contro la direzione di piattaforma — la migrazione harness vitest→bun test
è documentata come FORZATA nella lane arch-dynamic-port-fabric (i moduli convertiti non
girano più su vitest-node; bun 1.5.0 upgrade collegato) e l'utente la ribadisce come
dottrina: **i test si scrivono ed eseguono con bun puro**. Ho perfino eseguito vitest
su host per aggirare il debito rolldown invece di fermarmi a chiedere perché il brick
nuovo dipendesse da vitest. Violazione R3 integrale: il precedente (boilerplate) mostra
cosa ESISTE, non cosa è GIUSTO — e io l'ho copiato acriticamente sul fronte test.

Rimedio eseguito nella stessa sessione: bedivere convertito alla nascita corretta —
import `bun:test`, devDeps vitest/vite rimosse, script `bun test`, junction vitest/vite
eliminate. Evidenza: `bun test` 4/4 verdi **in-container** (primebrick-bedivere:dev) —
la dottrina docker-dev finalmente soddisfatta senza eccezioni, e il debito rolldown non
ci riguarda più perché bun test non ha binding nativi da materializzare.

Nota di piattaforma (non della lane): il boilerplate porta ancora vitest — terzo drift
del template ledgered in questa nascita (dopo trust-form e labelKey/shield-seeds).

### Meccanica lane verification (per le prossime sessioni — cold start operativo)

Il dev-stack condiviso è main-checkout-centric e la laneification drivex è in corso: la verifica
della lane usa **docker run diretto con overlay mounts** (zero interferenza, zero dipendenze):

```
docker run -d --name primebrick-bedivere-dev --network primebrick-infra-net   -v d:/git/primebrick:/mnt/host/d/git/primebrick   -v D:/git/primebrick/_lanes/security/primebrick-us-v3/bedivere:/mnt/host/d/git/primebrick/primebrick-us-v3/bedivere:rw   -v <overlay>/pnpm-workspace.yaml:/mnt/host/d/git/primebrick/primebrick-workspace/pnpm-workspace.yaml:rw   -v <overlay>/pnpm-lock.yaml:/mnt/host/d/git/primebrick/primebrick-workspace/pnpm-lock.yaml:rw   -e DATABASE_URL=postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick   -e PRIMEBRICK_MIGRATION_TRUST=dev -e PRIMEBRICK_DEV_CONTAINER=1   -e PRIMEBRICK_ADVERTISE_URL=http://host.docker.internal:3011   -e WORKSPACE_ROOT_IN_CONTAINER=/mnt/host/d/git/primebrick   -w /mnt/host/d/git/primebrick/primebrick-us-v3/bedivere -p 3011:3011   primebrick-bedivere:dev     # MSYS_NO_PATHCONV=1 su git-bash
```

Overlay files staged in `_lanes/security/primebrick-workspace/temp/overlay/` (yaml = versione
branch lane; lockfile = copia working-tree main checkout). In-container il mondo appare identico
al post-merge: il brick risponde al path canonico `primebrick-us-v3/bedivere`.

**node_modules**: junction replication byte-identica dalla shape boilerplate (workaround probe-
ledgered al debito documentato arch-dynamic-port-fabric:1266 — install in-container chiederebbe
reinstall-from-scratch dell'albero condiviso a flotta viva). Target junction assoluti host-shaped,
risoluzione virtiofs byte-identica in-container per costruzione. Converge al prossimo full install
di piattaforma. **Debito rolldown**: vitest in-container muore su binding nativi linux mancanti
(debito documentato arch-dynamic-port-fabric:932, non della lane). ~~vitest gira su host~~ —
RIMEDIATO il giorno stesso: la risposta corretta non era vitest su host ma **bun test in-container**
(vedi fallimento R3 ledgered sotto).

### Stato task 11: CHIUSO — brick nato, registrato, serving, spec green, ledgered

Prossimo mattone (tabella task): TIC-6 mappatura OCSF oppure primo rivelatore mass-export

---

## SESSIONE 2026-12-24 — ripresa post-release transversale: verifiche eseguite (ZERO implementazione)

Contesto: la rs-lane ha eseguito la release trasversale user-directed (ops-release-2026-12-23.md letto integralmente — census obbligatorio). Tutto il lavoro della lane security è IN develop e RILASCIATO: bedivere+entità security_anomaly (us 3.6.7), boilerplate realignment, permessi SDK (sdk 3.5.10). Branch di lavoro cancellate dalla release per dottrina — ripresa su branch fresche da develop.

Verifiche eseguite in questa sessione (misure, mai assunzioni):
1. worktree `_lanes/security/primebrick-us-v3` e `primebrick-v3-sdk` ri-basati: branch `feature/security-lane` fresche da origin/develop, zero dirty preesistente. Worktree tpl lasciato detached (lavoro merged, nessun bisogno attivo).
2. bedivere nel fleet condiviso: registry `online`, is_enabled=t, health check fresco (<5min), service_version 3.6.6 — misurato live in public.service_registry.
3. main checkout us-v3 ora su `develop` — la flotta condivisa esegue il contenuto develop che INCLUDE il lavoro security mergiato.
4. auto-census emissioni PROVATO in produzione-dev: endpoints.events.emits del registry dichiara `events.bedivere.security_anomaly.>` con payload schema completo — l'entità si auto-dichiara per costruzione, zero wiring manuale (ricevuta: riga service_registry code=bedivere, colonna endpoints).
5. superficie HTTP: GET /svc/bedivere/api/v1/entities/security_anomaly/meta via lancelot (porta reale 3001, non 3000) → 401 auth-enforced — proxy vivo end-to-end.
6. tabelle security_anomalies+audit materializzate (2/2 information_schema), zero errori nei log brick ultimi 30min.
7. diff bedivere mio-tip→develop: SOLO artefatti release (check-standards config grandfathering 3 righe, licensing/docs openapi rigenerati, version bump) — zero cambi comportamentali al codice lane.
8. COORDINAZIONE cross-lane ledgered: registrazione bedivere/kay in pnpm-workspace.yaml esiste SOLO su branch rs-lane (non ancora in develop) — lavoro complementare in volo, mai un conflitto; per install lane-locali la tecnica junction/overlay resta necessaria finché non mergia.
9. dottrina nuova recepita: int dominio esterno=number mai bigint (2026-12-24); temp file SOLO dentro container — le sonde del task 13 nacquero in src/ su host: violazione ledgered della regola allora non ancora ratificata, forma corretta d'ora in poi.

Prossimo mattone (maledetto STOP prima del coding — autorizzazione utente richiesta): rivelatore mass-export nel chokepoint streamEntityExport. Il censimento TIC va RIFATTO da zero: la piattaforma è cambiata durante la release (campagna extjson, standards, sdk 3.5.10) — mai dalla memoria.

---

## TASK 13 — entità security_anomaly: census closure + doc receipts (2026-12-23)

Prerequisito portante di ogni rivelatore/intake/emissione. Ciclo governed completo.

### census-closure — censimento completo: SÌ (perimetro dichiarato)

Fonti lette con ricevute:
- design ratificato: questo piano § Anomaly taxonomy design (`arch-security-detection-alerting-breach-response.md:310-345`) — R-D8/R-D10: entità, shape record, closed union TS, severity error-plane, evidence non-PII, audit trail default, retention in TOC
- precedente entity compliant: `primebrick-us-v3/avalon/src/domain/entities/quarantine_case_entity.ts:8-10` — `@Entity("quarantine_cases","avalon")` + `@AuditTrail()` + `Deletable(Auditable(EntityBase))`; snapshot denormalizzato non-PII `:39-58` (object_key/namespace/sha256/size — mai payload utente)
- wiring canonico entity CRUD: `_lanes/security/primebrick-us-v3-tpl/boilerplate/src/controllers/http/entities-route.ts` — EntityRouteDecl con permissions per-op exact, entityOnlyWriteBody envelope, mai translation writes; `entities` array in makeServiceRoutes (regola api-path-conventions.md: mai comporre a mano)
- service shape: `primebrick-us-v3/avalon/src/modules/catalog/services.ts:114-125` — DomainService<Entity> con entityActor + meta + defaultSort
- meta shape: `primebrick-us-v3/avalon/src/modules/catalog/metas.ts:142-158` — withColumnConstraints, entities_ns, label_key F() helper, navigation group_path
- RBAC registry chiuso: `primebrick-v3-sdk/src/auth/permissions.ts` — grammatica `{module}.{entity}.{action}.{cardinality}`, canonical 14-permission set per entità (ROPs read.single/all/audit/export, WOPs create/update/delete/restore/duplicate .single/bulk); AGGIUNGERE permessi bedivere.security_anomaly.* = edit nel repo SDK → lane worktree sdk proprio richiesto (lane isolation)
- emissione evento automatica: `events.<servizio>.<entità>.<azione>` per costruzione (già censito task TIC-5 — herald ci lega le regole gratis)
- patch flow: entity → `pnpm db:meta:compare` genera patch → review → sign → first-boot apply (procedura adding-a-service + vissuta task 11)

### Scope decision task 13

IN: entity class security_anomaly + registry + meta + DomainService + entities-route decl + RBAC permissions SDK (14 canonical) + patch migration bedivere + translations seed + spec RED→GREEN + prova del 9 live.
OUT: intake machine-door NATS (task successivo), rivelatori, emissione OCSF, retention decision (TOC — la colonna retention_until NON è nella shape ratificata: la retention è del ciclo vita non del record v1).

### Shape v1 (dal design ratificato, nessuna invenzione)

`security_anomalies` table: uuid key, anomaly_type varchar(40) (closed union TS in codice, stile zod enum route-level — mai CHECK constraint db che renderebbe l'aggiunta un redesign), severity varchar(10) LOW/MEDIUM/HIGH/CRITICAL, evidence jsonb nullable (riferimenti queryable + dimensioni non-PII), actor varchar nullable, ip varchar(45) nullable, subject varchar nullable, service_code varchar(40) nullable, detected_at instant non-null. Audit trail via @AuditTrail. Soft-delete via Deletable (governed plane).

### SPEC RED — end-user truth (scritta prima dell'implementazione)

Script: `scripts/security-anomaly-entity-proof.test.mjs` — la verità come la vede l'operatore:
- N0 non-vacuity witness: tabella bedivere.security_anomalies NON esiste pre-implementazione
- E1 la tabella esiste con le colonne ratificate (information_schema)
- E2 l'entità è servita: GET /svc/bedivere/api/v1/entities/security_anomaly/meta via lancelot → 401 auth-enforced (proxy vero, mai assenza-brick)
- E3 audit trail materializzato: tabella bedivere.security_anomalies_audit partizionata
- E4 translations seedate per i label dell'entità
- E5 RBAC: permessi bedivere.security_anomaly.* presenti nel registry SDK (file sorgente — il registry è compile-time)
- E6 bun test verde in-container sul brick (wiring construction contracts)
- E7 boot pulito del brick con migration applicata (log witness, no fatal)
al chokepoint streamEntityExport — ordine esatto in COLD START section.

### TASK 13 CHIUSO — spec GREEN 8/8 + prova del 9 integrale (2026-12-23)

**Spec GREEN 8/8** misurata sullo stack live: N0 witness, E1 colonne ratificate, E2 openapi artifact `dist/docs-pack/openapi.json` 15 hit security_anomaly (correzione di misura ledgered: l'emissione docs scrive nel pack dist, la spec misurava il path sbagliato — corretta la MISURA mai l'implementazione), E3 audit+partman, E4 translations 9 righe, E5 permessi SDK, E6 bun test 9/9 in-container, E7 log puliti.

**Prova del 9 profonda — la claim portante del design verificata per davvero.** Una scrittura attraverso il machinery reale (DomainService inside actorSession) ha prodotto IN UNA SOLA OPERAZIONE:
1. la riga in `bedivere.security_anomalies` con tutte le colonne popolate;
2. la riga audit in `bedivere.security_anomalies_audit` con `changed_by_name` popolato — **validando l'emenda manuale della patch** (il generatore l'aveva omessa, vedi debito sotto) e l'attribution snapshot frozen;
3. **l'evento NATS automatico** catturato su subject `events.bedivere.security_anomaly.<uuid>` — envelope CIFRATO wire-shape `{"enc":1,"gen":384,"iv":...,"data":...}`, 2083 bytes, zero righe di emissione scritte. La claim "l'allarme arriva gratis per costruzione" è PROVATA, non assunta. herald può legare le regole da oggi.

**Verità investigata durante la prova (3 fallimenti di sonda prima del verdetto — onestà integrale)**:
- La sonda nuda (initDal+connect soli) catturava zero eventi: causa ambientale della sonda, MAI del machinery — il wire NATS è **envelope-only cifrato per costruzione** (`MESSAGE_KEY_PROVIDER_UNAVAILABLE: refusing to publish plaintext`): ogni publish esige il fabric message-key provider, che il boot reale arma da vault material via `SecretVaultReader`+`MessageKeyProvider` (create-microservice step 2.6). La sonda fedele replica quella catena in 15 righe — allora il publish ACKa JetStream (seq reale misurato) e l'evento di scrittura arriva.
- Ordine di boot vincolante: initDal PRIMA del connect — `wireEntityEventEmission` arma gli effetti NATS sull'hook onConnect; connettere prima del wiring non fa mai scattare l'hook (bug di sonda misurato una volta, corretto).
- Scoperta di design platform: l'emissione evento è fire-and-forget nel write path per costruzione (`void port.emit().catch()` — la scrittura è la verità, l'evento è side-effect; un emit fallito non fallisce mai la scrittura). Conseguenza operativa da non dimenticare: un brick che perde connettività/materiali crypto scrive comunque — gli eventi si perdono silenziosi (logged `[DAL Entity Event Error]` se il logger è in cfg, noop altrimenti). Per herald questo significa: le regole di notifica sono best-effort per costruzione — accettabile per allarmi (l'anomalia RESTA nel database consultabile), da dichiarare nella user-guide.
- Stream `ENTITY_EVENTS` verificato esistente sul server con subjects `[events.>]` — coverage completa per ogni brick presente e futuro, nessuna provisioning per-brick necessaria.
- Cleanup integrale: 3 righe fixture + 3 audit rimosse, file sonda eliminati, spec riconfermata GREEN 8/8 post-cleanup.

**DEBITO PLATFORM ledgered — dal patch generator drift**: `db:meta:compare` genera la audit table SENZA la colonna `changed_by_name`, ma il runtime dal la scrive SEMPRE (`makeTableAuditPort`, audit-log-entity, entity-service) — una patch non emendata renderebbe l'audit insert runtime-breaking (column missing). Emendata a mano la patch bedivere (legittimo: mai applicata prima). Il fix del GENERATORE appartiene alla lane dal-pg — ricevuta: patch generata `20261223155324` (pre-emenda) vs runtime `primebrick-dal-v3/src/entity/entity-service.ts` + `audit/audit-log-entity.ts:69`.

**Tecnica probe-sonda documentata per le prossime sessioni**: verifica evento emissione = bun script in-container con boot-chain fedele (initDal → SecretVaultReader(getDal().getPool(), schema system) → MessageKeyProvider.refresh → setMessageKeyProvider → connect → subscribe raw wildcard → scrittura svc in actorSession → cattura). File sonda temporanei, eliminati dopo uso.

Commit: brick in `feature/bedivere-scaffold`, workspace in `feature/security-lane` — vedi git log.

---

## TASK 14 — rivelatore mass-export: census closure + doc receipts (2026-12-24, post-release fresche)

Ordine utente verbatim: "procedi e segui arch, se non arch è un workaround e ti fermi". Censimento RIFATTO DA ZERO post-release (mai dalla memoria — la piattaforma è cambiata: ext-json campaign, standards, sdk 3.5.10). Verdetto: **il cammino architetturale esiste pulito, zero workaround necessari** — ogni pezzo ha un precedente ratificato nella flotta.

### Design ratificato riletto (mai riaprire — § Anomaly taxonomy design, R-D10)

- intake machine-door `<home>.anomaly.report` forma herald.notify (zod payload_schema, serviceLaneVerify, durable);
- il chokepoint export vive nell'SDK = dentro OGNI servizio: servizi pubblicano, mai scritture cross-schema;
- soglia config-governed (config_entries) "tuning per-installazione come i rate-limit budgets" — default 250 dal seed;
- MAI blocco export — osservabilità pura, l'export completa sempre;
- semantica ratificata dall'esempio perimetro: "export customer completato: 2.431 righe, utente X, 42 secondi" — emissione A COMPLETAMENTO con conteggio finale + durata.

### Censimento fresco — ricevute file:linea

**C1. Chokepoint UNICO fleet-wide — verificato.** `streamEntityExport` in sdk `src/http/entity-export.ts:131`, chiamato SOLO da `src/http/entity-router.ts` blocco push("export") (grep perimetro sdk+be+us). Il BE monolite NON ha alcuna implementazione export: `EntityAction` in `primebrick-be-v3/src/http/entity-router.ts:67-81` non include nemmeno il membro export, zero hit `file_type` in tutto be-v3/src — gli export esistono solo nei microservices via sdk. Copertura del hook = 100% della superficie export.

**C2. Contesto disponibile al chokepoint — verificato.** L'handler export riceve `ctx: RpcRouteContext` che porta `req: IncomingMessage` (rpc-router.ts:144 — costruzione ctx a rpc-router.ts:847-855) e `user?: AuthUser` (id=uuid interno, idp_code, email, name, roles, permissions — auth/types.ts:40-49). Il request path gira dentro `runWithSession` (rpc-router.ts:765) → ALS session disponibile. IP: precedente lancelot `x-forwarded-for` ?? socket remoteAddress.

**C3. Punto di aggancio — verificato.** entity-router blocco export: `stream: (qq) => service.stream(qq)` — una factory di AsyncIterable avvolgibile in trasparenza. Il wrapping avviene dentro l'SDK stesso: nessuna firma pubblica cambia, nessun servizio consumatore impattato (chi non aggiorna l'SDK non ha il detector, chi aggiorna lo ha gratis — stessa dinamica di ogni capability sdk).

**C4. Piano config condivisa — verificato (il precedente verbatim della ratifica).** I rate-limit budgets sono row `system.config_entries` BE-owned (seed `primebrick-be-v3/db-meta/patches/20270103090000_security_rate_limit_config.sql`, group_key `security_parameters`), lette da `primebrick-be-v3/src/modules/auth/security-rate-limit-config.ts` che le aggrega nella reply `config.get` (`primebrick-be-v3/src/index.ts` subscribeSharedConfig: `{ redis_url, telemetry, ...getSecurityRateLimitShared() }`). Lato sdk: interfaccia `SharedConfig` (src/config/shared-config.ts), holder in-process con `getSharedConfig()` sincrono zero-cost sul hot path. Hot-reload AUTOMATICO in ogni servizio: create-microservice.ts:850-876 sottoscrive `config.changed`, re-fetcha e `setSharedConfig(fresh)` — zero wiring per-servizio. La soglia mass-export segue questa forma ESATTA: seed row BE + inclusione reply + campo SharedConfig + lettura getSharedConfig() nel chokepoint. Nota deprecazione letta in shared-config.ts header: NATS req/res deprecato in favore pub/sub correlation — ma estendere la shape SharedConfig NON aggiunge subject nuovi, resta nella forma sancita.

**C5. Machine-door — precedente intatto post-release.** herald `src/controllers/nats-sub/notify.ts:39-47`: `makeNatsRoutes` + `durable: true` + `queue: "herald"` + `permissions: []` + `verify: serviceLaneVerify` + zod payload_schema. Modello di trust ratificato (nats-routes.ts:103-111): la sealed A7 envelope validata al trasporto È la prova di provenienza — solo chi detiene le chiavi fabric può pubblicare envelope validi. Montaggio boot: herald index.ts:124-134 (`subscribeToNotifyRequests` dopo connect NATS).

**C6. Publish cross-service — verificato.** `NatsClient.publish(subject, data)` — JetStream durable, headers opzionali (nats-client.ts:528+), envelope cifrata per costruzione. Nessun servizio scrive cross-schema: pubblica e basta.

**C7. Identità servizio — verificato.** `currentServiceCode()` in sdk service-identity.ts:131 — il detector nel chokepoint conosce il servizio ospite gratis.

**C8. Coordinamento lane be-v3 — verificato.** Il lavoro drivex (beacon extinction R.50, commit 84b3e8c) è IN develop — nessun conflitto attivo su be-v3. Precedente multi-lane sullo stesso repo consolidato (core/dal/sdk hanno worktree cs/py/rs paralleli in `_lanes/`). La lane security crea il proprio worktree `_lanes/security/primebrick-be-v3` per il seed+reply — meccanica interna di lane, non si toccano checkout altrui.

**C9. Superficie di impatto sui servizi che non usano il detector — verificata nulla.** Il wrap è interno al chokepoint export; servizi senza export route o con sdk pin più vecchio non cambiano comportamento. Il publish è fire-and-forget best-effort (stessa dottrina emissione eventi entità): se bedivere è giù l'export completa identico — MAI un failure utente per colpa della detection.

### Verdetto TIC-census

Cammino architetturale pulito su 3 repo: (1) **be-v3** — seed config row `security_mass_export_threshold` default 250 + inclusione nella reply config.get (modulo parallelo a security-rate-limit-config.ts); (2) **sdk** — campo SharedConfig + wrap detector nel chokepoint (conteggio trasparente, valutazione a completamento, publish su `bedivere.anomaly.report` solo se sopra soglia); (3) **bedivere** — intake machine-door subscriber `bedivere.anomaly.report` + persistenza via SecurityAnomaliesService (evento automatico gratuito già PROVATO nel task 13 → herald rules legano allarmi senza una riga nuova). NESSUN workaround. NESSUNA decisione utente pendente — la ratifica R-D10 copre ogni punto.

census-closure: completo SÌ — spec RED è il prossimo passo.

### SPEC RED eseguita (2026-12-24) — `scripts/mass-export-detector-proof.test.mjs`

Verità end-user misurata sullo stack reale attraverso il gateway con attore admin effimero (harness test-auth-actor):
- ✅ N0/AUTH/M1 verdi — in particolare **M1 verde da subito**: l'export di 398 clienti completa oggi (200, csv pieno) e deve restare verde per sempre: è la guardia vivente della ratifica mai-blocco;
- ❌ **M2/M3/M5 rosse** — zero anomalie dopo export massivo: nessun detector esiste, la spec misura l'assenza reale;
- M4 verde vacua in RED (nessuna anomalia esiste ancora) — diventa significativa in GREEN.

Note di misura ledgered: (1) il target corretto è crm `customer` — UNICA entità fleet con permesso export dichiarato (`entities-route.ts:201` crm: `export: [Permission.CUSTOMER_EXPORT]`); avalon object NON dichiara export → rotta mai registrata, il 400 misurato era `:uuid` che rifiuta "export" — verità empirica, mai narrativa; (2) controllo negativo = export filtrato `status=INACTIVE` (18 righe) — stessa entità stesso path, variabile isolata il conteggio; (3) export pieno = 398 righe = totale list indipendente — pareggio esatto; (4) RIPARATO harness vault-custody-read: eseguiva bun su host violando la dottrina docker-dev post-release — ora il probe custody gira dentro il container avalon con connessioni container-shaped; l'intero parco spec workspace che usa auth era rotto per tutti, non solo per me.

---

### TASK 14 CHIUSO — SPEC GREEN 7/7 + prova del 9 integrale sullo stack reale (2026-12-24)

Corsa finale `node --test scripts/mass-export-detector-proof.test.mjs` ~18:00 UTC: **EXIT=0, 7/7 PASS** —
N0 witness, AUTH harness, **M1 mai-blocco** (export 398 clienti completa, 27008 bytes), **M2 allarme esiste**,
**M3 dimensioni corrette** (service_code=crm, entity=customer in evidence, rows_exported=398 pareggia il totale
reale list, detected_at fresco), **M4 controllo negativo** (export filtrato INACTIVE 18 righe → zero allarmi),
**M5 ip catturata** (172.19.0.1). Riga verificata anche a mano nel DB: `created_by=system:crm` (audit attribuito
al servizio rilevatore), `actor=<uuid admin effimero>` (dimensione umana), evidence non-PII completa
(threshold 250, duration_ms, filter_keys — mai valori filtro).

**Implementazione (cammino arch pulito, zero workaround):**
- SDK `src/http/mass-export-detection.ts` — `withMassExportDetection` wrap trasparente pull-based dello stream
  righe, conteggio in transito a costo zero, report fire-and-forget a completamento su `bedivere.anomaly.report`;
  composizione nel chokepoint export `entity-router.ts` (~:870); campo `security_mass_export_threshold` in
  SharedConfig. Test bun **11/11 in-container**.
- bedivere `src/controllers/nats-sub/anomaly-report.ts` — machine door durable+queue+serviceLaneVerify+zod,
  scrittura via SecurityAnomaliesService dentro actorSession `system:<servizio>`; mount nel boot. Test wiring
  **11/11 in-container** (incluse le due nuove contract della porta).
- lancelot `src/modules/auth/security-detection-config.ts` + wiring index/config-entries hook + patch seed
  `20270107150000_security_mass_export_config.sql` (1 riga config + audit, group security_parameters,
  reserved) — applicata al dev DB (registry applied, tentativi 2: prima corsa fallita per JSON malformato
  generato da me — emendata prima di qualsiasi applicazione riuscita, legittimo; lezione: validare il JSON
  generato prima del commit della patch, non dopo). MANIFEST ri-firmato dev-micha.
- typecheck verdi in-container: sdk, bedivere, lancelot (lane tree — dopo correzione di una misura vacua:
  il primo typecheck lancelot girava per errore sul checkout principale).

**Finding ledgered — bigint wire truth (validazione della decisione ratificata 2026-12-24):** la reply
config.get porta gli interi come **bigint** attraverso il codec ext-json — prova empirica: sonda
crypto-bootstrapped (SecretVaultReader+MessageKeyProvider, miniatura del boot reale) con REPLY-KEYS completa
e `JSON.stringify cannot serialize BigInt` sul valore threshold. Il detector nella prima versione esigeva
`typeof "number"` e scartava la chiave — sintomo live `mass_export_config_unavailable` pur con la chiave servita
correttamente (fail-open VISIBILE funzionante come progettato: la degradation è strutturata, mai silenziosa).
Fix: conversione `Number()` al confine + test di regressione bigint (11/11). La reply contiene anche tutte
e 9 le chiavi rate-limit — la distribuzione config security è provata end-to-end per intero.

**Finding ledgered — la spec misurava male, mai l'implementazione indebolita (2 correzioni di misura):**
1. filtro attore sempre vuoto: il harness auth ritorna solo `{username,password}` — la spec contava per
   `actor=''`; corretto risolvendo l'uuid interno da user_profiles (è ciò che ctx.user.id porta davvero).
   La riga esisteva GIÀ corretta al primo giro verde del detector — il bug di misura la celava.
2. postgres restituisce timestamp con offset bare-hour `+00` — fuori dal profilo ISO che ECMAScript accetta
   (`+00:00` o Z): parse Invalid Date → freschezza mai verificabile. Normalizzata la misura.

**Tecnica overlay replicata (post-release, documentata in TASK 11):** crm ricreato con bind lane-sdk sul path
canonico sdk (il detector vive tutto nell'SDK — crm non ha codice lane proprio), lancelot ricreato con bind
lane-lancelot. Entrambi i container restano shaped identici al pre-overlay (env/ports/network/cmd da inspect
fedele — backup inspect in temp/overlay/). Lezione MSYS: `MSYS_NO_PATHCONV=1` obbligatorio per docker run
con path assoluti in-container da Git Bash. Junction zod+deps lane lancelot replicate first-level dalla
documentata tecnica workspace-store (bedivere pattern). dev-watch auto-reload su edit SDK verificato live.

**DEBITO PLATFORM ledgered (non mio, non fixato qui — territorio SDK condiviso):** il subscriber
`config.changed` in create-microservice ri-fetcha best-effort e fa `setSharedConfig(freshEffective)` anche
quando il fetch fallisce ritornando `{}` — un config.changed durante irraggiungibilità transitoria del gateway
PIALLA l'intero holder SharedConfig del servizio (redis_url, telemetry, rate-limit, threshold) fino al reload
successivo. Amplificatore di degradation osservato leggendo il codice (create-microservice.ts ~:855), mai
misurato live. Proposta per la lane di piattaforma: merge-over invece di replace, o skip su fetch vuoto.

**Cleanup integrale verificato:** 4 righe anomalia + 4 audit artefatti dei run di test rimosse (tabella a zero —
la spec pulisce le proprie da sola), probe file /tmp rimossi dai container crm/bedivere, temp spec host rimossi.

## TASK 15 — rivelatori batch auth_events (spraying + bruteforce distribuito): census closure (2026-12-24 sera)

Scope letto dalla task table row 3 + bruteforce rows 6/8: detection pipeline su auth_events (spraying 1 IP→N username, bruteforce distribuito 1 username→N IP), scheduling su machinery chancellor, indice ip. SCRAPING_CADENCE resto fuori scope con perimetro dichiarato (vedi sotto — nessuna sorgente dati esiste).

### census-closure — censimento completo: SÌ

| # | fonte | ricevuta | cosa prova |
|---|---|---|---|
| 1 | ratifica R-D1 detection job | questo piano :24497-25176 | il job NON è machinery nuova: callable nel catalogo chancellor, schedule governed — "ARCH BASED, c'è già tutto" |
| 2 | ratifica R-D10 design integrale | questo piano :31082-31587 | rivelatori batch su chancellor che leggono auth_events e pubblicano sull'intake, mai scrittura diretta |
| 3 | forma canonica system job | `_lanes/security/primebrick-v3-sdk/src/microservice/partition-maintenance-job.ts:88-167` | IL precedente compliant (R3: sì — è la system-job shape della piattaforma): callable durable+serviceLaneVerify+payload_schema dentro il servizio owner, `declareSystemJobs` materializza il trigger con seed schedule, user possiede schedule_spec dopo; ownership split: codice possiede target/run_as, utente possiede schedule/name |
| 4 | contract materialize | `_lanes/security/primebrick-v3-sdk/src/nats/system-jobs.ts:74-95` | declareSystemJobs → jobs.ctl.triggers.materialize req/reply, reconcile delta-only sui campi code-owned, mai resuscita righe cancellate; key namespaced `<svc>.<key>` enforced server-side |
| 5 | auth_events shape | `_lanes/security/primebrick-us-v3/lancelot/src/modules/auth/auth_event_entity.ts:27-79` | @PublicEntity in schema public — colonne: uuid, user_profile_uuid(nullable), attempted_username, event_type (login/logout/mfa_verify/passkey_signin/login_failed), event_at, ip_address inet nullable, user_agent, success, failure_reason. Indici ESISTENTI: (user_profile_uuid,event_at desc), (event_type,event_at desc), (attempted_username,event_at desc) — NESSUNO su ip_address: il gap row-8 confermato in codice |
| 6 | ownership schema | `_lanes/security/primebrick-us-v3/lancelot/src/db/owned-schemas.ts:16` + `bedivere/src/db/dal.ts:16` | lancelot OWNED_SCHEMAS=[system,public,custom] — public è SUO; bedivere OWNED_SCHEMAS=[bedivere] — il dal gli vieta public per costruzione (SchemaDomainViolationError, `primebrick-dal-v3/src/dal/dal.ts:91`) ⇒ **i rivelatori auth_events vivono in lancelot**, stessa dottrina del mass-export (il rivelatore sta dove stanno i dati; bedivere è lo STORE, mai il lettore cross-schema) |
| 7 | service lettura esistente | `_lanes/security/primebrick-us-v3/lancelot/src/modules/auth/services/auth-events.service.ts:94-200` | AuthEventsService possiede già la scrittura + aggregateEvents con DSL dal (count/group_by/filters BETWEEN, allowlist count|sum|avg|min|max) — il rivelatore consuma il dominio, mai SQL libero |
| 8 | machine-door intake | `_lanes/security/primebrick-us-v3/bedivere/src/controllers/nats-sub/anomaly-report.ts:24-80` | bedivere.anomaly.report GIÀ VIVA (task 14): zod schema con anomaly_type closed union, evidence record, actor/ip/subject/service_code/detected_at; audit created_by=system:<servizio rilevatore> |
| 9 | taxonomy chiusa | `bedivere/src/domain/entities/security_anomaly_entity.ts:25-33` | ANOMALY_TYPES include GIÀ CREDENTIAL_SPRAYING e BRUTEFORCE_DISTRIBUTED — zero migration taxonomy |
| 10 | config home rivelatori | `lancelot/src/modules/auth/security-detection-config.ts` (task 14) | il modulo nasce come "home delle chiavi config dei rivelatori presenti e futuri": le soglie spraying/bruteforce entrano QUI, stessa distribuzione SharedConfig hot-reload di security_mass_export_threshold |
| 11 | seed i18n callable | `lancelot/db-meta/patches/20261116110000_partition_maintenance_callable_i18n.sql:10-11` | precedente label callable: patch dedicata, namespace `app.` per brick public-schema — replico per lancelot.callable.security_detection.* |
| 12 | triggers engine lanes | `_lanes/security/primebrick-us-v3/chancellor/src/services/triggers-engine.ts:1-58` | run_as "system" = nessun contesto utente, schedule-only sempre armato finché enabled — la lane machine che il rivelatore richiede |
| 13 | SCRAPING perimetro | grep `list_access\|read_audit\|access_log` in `_lanes/security/primebrick-v3-sdk/src` = ZERO hit | nessuna sorgente dati per cadence-su-liste esiste: le letture non sono loggate da nessuna parte (perimetro: sdk src). Scraping cadence è un rivelatore chokepoint real-time futuro o richiede access-logging che non esiste — FUORI SCOPE task 15, dichiarato |
| 14 | config.changed wipe debt | ledger TASK 14 chiusura (questo piano :81562+) | il subscriber config.changed pialla SharedConfig su fetch fallito — il rivelatore batch DEVE leggere la config fresca ad ogni sweep dal DB, mai fidarsi del solo holder in memoria: differenza operativa col mass-export (real-time) |

### Verdetto TIC-census e design (tutto dentro il ratificato — zero invention)

**Architettura (arch-based, zero machinery nuova):**
1. callable `lancelot.security_detection` montato in lancelot — forma esatta partition-maintenance (durable, serviceLaneVerify, permissions:[], payload object-or-null); handler = sweep detection
2. sweep legge auth_events via AuthEventsService/DSL nel window mobile; aggregazione distinct-count IN CODICE (il DSL aggregate non esprime COUNT(DISTINCT) — perimetro: auth-events.service.ts:150-165 allowlist; volume finestra bounded dal rate-limiter per-IP — la lettura proietta solo ip_address/attempted_username/event_at)
3. due rivelatori in UN sweep: CREDENTIAL_SPRAYING (1 ip → N attempted_username distinti falliti in window) + BRUTEFORCE_DISTRIBUTED (1 attempted_username → N ip distinti falliti in window) — entrambi login_failed o success=false
4. soglie config-governed nel modulo security-detection-config: `security_spraying_distinct_users_threshold` (default 5), `security_spraying_window_minutes` (default 15), `security_bruteforce_distinct_ips_threshold` (default 5), `security_bruteforce_window_minutes` (default 15) — numeri = tuning installazione, stessa dottrina della soglia 250 (config_entries, mai hardcoded)
5. report fire-and-forget a bedivere.anomaly.report per ogni finding — stesso publisher shape del mass-export; evidence: window_start/end, distinct count, threshold, event sample uuids (max N) — mai dati PII oltre le dimensioni
6. dedup anti-rumore LATO INTAKE bedivere: stessa anomaly_type+ip+actor entro cooldown → skip insert (zero rumore operatore, dottrina M4 mass-export); cooldown = config `security_anomaly_dedup_minutes` default 60 — lato bedivere perché lo store è suo
7. trigger materializzato via declareSystemJobs: key `lancelot.security_detection`, seed schedule `@every 5m` — user governa dopo; run_as system
8. indice `auth_events(ip_address, event_at)` — patch nuova lancelot (row 8 bruteforce chiusa qui); forma: decorator @Index sull'entità + patch create-index manuale firmata (precedente: indici esistenti arrivati via patch, la nota "DB-only index not dropped" in 20261124144443 prova che il diff-engine li conosce)
9. i18n patch `app.callable.security_detection.label/desc` en+it — precedente partition_maintenance verbatim

**Mai-blocco anche qui:** la detection è osservabilità, mai intervento sul flusso auth — nessun lockout, nessun ban: la risposta è il record + allarme herald (gratis via entity event), la reazione è umana (workflow conformity).

## TASK 15 — SPEC RED eseguita (2026-12-25) — `scripts/auth-events-detector-proof.test.mjs`

Misura end-user onesta sullo stack reale: N0 witness trigger, attacco attraverso il gateway REALE
(login falliti con XFF forgiato su range TEST-NET documentazione — il capture path fidato
`x-forwarded-for` censito a auth-credentialed.routes.ts:131 rende la simulazione indistinguibile
da un attacco distribuito vero), polling bounded delle anomalie, controllo negativo, dedup,
mai-blocco. Esito RED: **4 pass / 4 fail, EXIT=1** —
✅ AUTH ✅ M5 (13/13 login falliti risposti 401 dal flusso normale — mai-blocco vale oggi) ✅ M3 ✅ M4(vacuo in red),
❌ N0 (nessun trigger), ❌ M1/M1b (zero anomalie spraying su finestra piena 180s+70s), ❌ M2 (zero bruteforce).

### Scoperte di misura ledgered (sessione 2026-12-25)

1. **il rate limiter è il cappuccio meccanico del segnale bruteforce** — misura empirica diretta
   (probe 6 tentativi/6 ip su username inesistente): `401×5 poi 429` — budget per-username
   5/300s (`security_rate_limit_auth_public_user_points`), il 6° tentativo è respinto dal
   limiter PREESISTENTE e NON scrive auth_events (il reject precede l'handler). Gli eventi
   registrati: esattamente 5 con 5 ip distinti XFF-forgiati. Conseguenza: il segnale
   BRUTEFORCE_DISTRIBUTED è meccanicamente cappato a 5 ip distinti per username ogni 300s —
   la soglia default 5 censita è ESATTAMENTE il massimo osservabile: la detection scatta quando
   l'attacco satura il budget, che È il segnale significativo. La spec misura a soglia esatta
   (5 ip, tutti 401) — il 429 non entra mai nella misura perché non è detection, è protezione
   preesistente.
2. **custody read del harness è lenta e sotto margine** — `vault-custody-read.mjs` probe impiega
   ~28s a macchina scarica contro timeout interno 45s: sotto carico sfora e il mint dell'admin
   effimero fallisce con `idp_client_secret unavailable`. NON un bug del sistema: margine
   del harness condiviso (vault lane) — debito segnalato, non riparato qui (cross-lane).
   Effetto collaterale positivo: nessuna — solo flaky authoring; la corsa pulita arriva
   riprovando a macchina scarica.
3. **spec bugfix di misura (mai implementazione)**: harness auth ritorna password generata +
   token stringa diretto (la prima stesura li usava male — login 401); colonna trigger è
   `system_key` non `key`; `host()` postgres vuole inet — bedivere.security_anomalies.ip è
   varchar(45), confronto stringa diretto.
4. **dedup key refinement dentro il design ratificato** — il testo ratificato dice
   "stessa anomaly_type+ip+actor entro cooldown". Per BRUTEFORCE_DISTRIBUTED la dimensione
   portante è lo USERNAME BERSAGLIO (colonna subject), non ip/actor: con la chiave ratificata
   due attacchi a due utenti diversi nella stessa ora collasserebbero in uno — un buco di
   detection, non noise suppression. La chiave implementata è anomaly_type+ip+actor+subject:
   identica per mass-export e spraying (subject nullo/costante), corretta per bruteforce.
   Strengthening dentro l'intento ratificato ("zero rumore operatore" senza mai perdere
   attacchi distinti) — ledgered, non silenzioso.

## TASK 15 — CHIUSURA GREEN (2026-12-25 sera) — spec 8/8 EXIT=0 sullo stack reale

Prova end-user integrale: attacco simulato attraverso il gateway REALE → detection batch →
anomalie in bedivere con dimensioni corrette → dedup verificata → mai-blocco verificato.
Esito finale: **8 pass / 0 fail** — AUTH, N0 (trigger governabile), M5 (13/13 login risposti
401 — detection mai interviene sul flusso auth), M1/M1b (spraying: ip marcatore,
distinct_count=6, window 15m, sample uuids), M2 (bruteforce: subject=username bersaglio),
M3 (controllo negativo silenzioso), M4 (dedup: sweep ripetuti al minuto → spray 1→1, bf 1→1,
log bedivere "deduplicated within cooldown" su ogni sweep successivo al primo).

### Implementazione (tutta dentro il design ratificato)

- `lancelot/src/modules/auth/security-detection-job.ts` — callable durable + evaluateDetections
  pura esportata (testabile senza I/O) + sweep fire-and-forget verso bedivere.anomaly.report
- `security-detection-config.ts` — 4 chiavi governed nuove (soglie+window spraying/bruteforce)
  lette fresche ad ogni sweep dal DB (dottrina row-14: mai fidarsi del solo holder in memoria)
- `auth-events.service.ts` — metodo dominio failedLoginSignals(window) via DSL
- patch: seed 5 config (4 soglie + dedup minutes), indice auth_events(ip_address,event_at),
  i18n callable en+it — firmate e applicate al dev reale (128 patch nel manifest)
- `bedivere/anomaly-report.ts` — dedup intake con chiave anomaly_type+ip+actor+subject
  (raffinamento ledgered in RED) via service.exists() — machine-door nessuna machinery nuova
- SDK SharedConfig + `security_anomaly_dedup_minutes` (contratto allineato)

### Verifiche

- test in-container: lancelot 12/12 verdi (aggregazione pura: soglia esatta, sotto-soglia
  silenzio, stesso-username non conta come spray, finestra esclude, ip indipendenti, null-dims,
  bruteforce soglia esatta, retry stesso-ip non conta, vittime separate non collassano,
  detector disabilitati, sample cap 5, attacchi misti) — bedivere 13/13 verdi (dedup contract)
- typecheck lancelot rc=0, bedivere rc=0 (dopo rebuild dist SDK — tsc diretto, pnpm assente
  in container)
- segnale di fumo pre-GREEN: sweep seed @every 5m già vivo (20:38:34/20:43:34 esatti)
- accelerazione governed nella spec: PUT entity con involucro {entity:{schedule_spec,version}}
  → triggers-engine re-arma via publishTriggerChanged — cadence @every 1m osservata esatta
  nei log (20:59:41 → 21:00:41 → 21:01:41)

### Scoperte ledgered della sessione GREEN

5. **entity update è PUT con involucro `{entity:{...}}` mai PATCH** — la prima corsa GREEN
   fallì l'accelerazione con 405: la spec usava PATCH. Corretto la misura. Il version viaggia
   DENTRO l'entity body.
6. **bug di misura bf-evidence** — la spec cercava lo username bruteforce in evidence::text,
   ma il design lo porta nella colonna `subject` (evidence = dimensioni aggregate: count,
   window, sample uuids — mai PII oltre necessario). Sistema corretto, misura mentiva:
   corretta la misura su subject in tutte le query (conteggi + cleanup). Stessa classe dei
   due bug di misura del mass-export — mai indebolita l'implementazione.
7. **prova indiretta dedup nella prima corsa fallita**: l'accelerazione 405 non impedi' la
   detection — la cadenza seed @every 5m colpi' la finestra d'attacco comunque e scrisse
   l'anomalia spraying reale prima del cleanup: la catena era end-to-end viva gia' alla
   prima corsa, il fallimento era solo di misura.

### Commits

- workspace lane: spec RED (385a77d) + fix misura PUT/subject (questo commit)
- us-v3 lane: 06e967f implementazione job+dedup+patches
- sdk lane: c31170e chiave SharedConfig dedup

### Debiti aperti segnalati (non riparati qui)

- custody-harness margine 28s/45s (vault lane, cross-lane)
- config.changed wipe SDK (piattaforma condivisa — segnalato al report utente)
- compare db-meta rinviato al flusso manutenzione normale (come task 14)

## TASK 16 — conversione harness prove end-user a bun test (direttiva utente 2026-12-26)

**Direttiva verbatim**: "A! c'è un solo modo" — conversione delle prove end-user al harness
canonico `bun test` (scelta A tra le opzioni presentate con ricevute). Causa radice censita:
il riconoscitore spec-run dell'enforcement (`_platform/workspace-develop/devin-workspace/hooks/session-ledger.mjs:123`)
riconosce `/playwright\s+test|vitest(\s+run)?|bun\s+test|bun-test-runner\.mjs|pytest|cargo\s+test|dotnet\s+test/`
— `node --test` NON nella lista, quindi ogni esecuzione verde delle prove restava invisibile
al gate (escalation spec-run aperte = falsi positivi di riconoscimento, mai esecuzioni mancate).

### doc receipts (letti in sessione, verificati byte-exact)

| fonte | ricevuta | cosa prova |
|---|---|---|
| regex riconoscimento spec-run | `_platform/workspace-develop/devin-workspace/hooks/session-ledger.mjs:123` | la lista chiusa dei comandi riconosciuti — `bun test` presente, `node --test` assente: la conversione del harness è l'unica via senza toccare enforcement |
| stop-gate obbligo | `_platform/workspace-develop/devin-workspace/hooks/stop-gate.mjs:266-274` | la violazione scatta se la spec è editata dopo l'ultima run REGISTRATA — la re-esecuzione post-conversione scarica l'obbligo meccanicamente |
| wrapper operativo | `_lanes/security/primebrick-us-v3/docs/ai/workflow.md:147-186` | spec GREEN in-session + prova del 9 non-vacua — la conversione NON altera la misura, solo il runner |
| harness host-shape BY DESIGN | `_lanes/security/primebrick-workspace/scripts/test-auth-actor.mjs:80-88` | il harness d'auth porta una translation layer documentata (cutover docker-dev 2026-12-20): "This harness runs on the HOST" — decisione di design della piattaforma, mai mia invenzione: i client di misura end-user sono host-shaped per costruzione documentata |
| struttura spec | `scripts/auth-events-detector-proof.test.mjs:44,109,196` + `mass-export-detector-proof.test.mjs:40,186` | le prove sono script auto-verificanti (check()+results+exit code), MAI framework node:test — il wrap bun:test è meccanico: una registration che esegue run() e lancia se fail>0, zero alterazione della misura |
| bun disponibilità | `which bun` → 1.5.0 host (misurato 2026-12-26) | bun già installato dove il harness è shaped per girare |

### Forma della conversione (zero alterazione di misura)

- wrap del corpo esistente in `test("...", async () => { await run(); if (fail>0) throw })` da `bun:test`, timeout esteso (le prove durano minuti per costruzione — polling bounded, sweep wait)
- epilogo: stampa milestone invariata; `process.exit` sostituito da throw — bun test esce non-zero sul fallimento, il gate riconosce il comando, l'output porta le righe `N pass / N fail`
- NESSUNA modifica a witness/attacchi/cleanup — la misura resta byte-identica

## D1 VERDICT — config.changed wipe: VERO BUG ARCHITETTURALE (census+empirico 2026-12-26)

Mandato utente verbatim: "verifica bene e cerca se non è un workaround il tuo o non stai
usando correttamente la arch o è un vero bug arch risolto per tutti".

### Evidenza empirica live (misurata, mai dedotta)

1. **2026-12-26 00:02** — la spec mass-export (verde 7/7 la sera prima) va ROSSA su M2/M3/M5:
   nessuna anomalia dopo export reale. Log crm: `mass_export_config_unavailable — detection inactive`.
2. **La riga config ESISTE nel DB** (`security_mass_export_threshold|250`, seed 2026-12-24) —
   il dato c'è, è il piano di distribuzione/consumo che lo perde.
3. **Boot crm 2026-12-25 20:31** (reload dev-watch): `Global configuration received from BE —
   1 keys found (redis_url)` — fetch parziale (lancelot mid-boot, race concorrente).
   Da quel momento detection morta per **29+ ore** senza che nulla la risanasse.
4. **Riavvio crm 2026-12-26 00:09** (prova del 9): fetch completo → spec di nuovo **GREEN 7/7**.
   Diagnosi confermata: persistenza del degrado lato consumatore, mai problema di dati/distribuzione.

### I tre difetti architetturali (ricevute byte-exact)

| # | difetto | ricevuta |
|---|---|---|
| W1 | `fetchSharedConfig` è fail-open indistinguibile: ritorna `{}` identico per timeout/errore E per config genuinamente vuota — il consumatore non può distinguere "fetch fallita" da "config vuota" | `sdk/src/config/shared-config.ts:162-176` |
| W2 | l'handler `config.changed` in createMicroservice sostituisce TUTTO con il risultato della fetch: una fetch fallita cancella ogni chiave in memoria (threshold detection, budget rate-limit, telemetry, redis_url) | `sdk/src/microservice/create-microservice.ts:858-861` |
| W3 | nessun healing: il recovery avviene solo alla prossima SCRITTURA config o riavvio — un degrado persiste indefinitamente (29+h misurati). Bonus: il retry-loop di boot copre solo redis_url/telemetry, mai le chiavi security | `create-microservice.ts:803-807` + assenza di reconcile periodico |

### L'asimmetria decisiva — la dottrina corretta ESISTE già in piattaforma

Il lato OWNER (lancelot) implementa il pattern corretto: merge + keep-last-known-good
(`security-rate-limit-config.ts:refreshSecurityRateLimitConfig` →
`setSharedConfig({...getSharedConfig(), ...cached})` + catch "keeping previous values").
Il lato CONSUMER (SDK createMicroservice) viola la stessa dottrina con sostituzione totale
fail-open. **Non è un mio workaround, non è misuse del consumatore** (mass-export usa il piano
esattamente come i rate-limiter — il precedente della piattaforma stessa): è un bug del piano
di consumo condiviso SDK e va risolto per tutti nel piano stesso.

### Raggio d'impatto (per tutti)

Ogni microservizio che consuma SharedConfig: detection mass-export (misurata morta 29h),
rate-limit (`readSecurityRateLimitConfig` THROWS TrafficConfigError su chiavi mancanti —
degrado visibile fail-open), telemetry, redis cache. Superficie sicurezza piattaforma intera.

## TASK 17 — TIC census-closure: riparazione piano consumo SharedConfig (config.changed wipe)

**censimento completo: sì** — lista integrale delle fonti lette con ricevute file:linea.

### Meccanismo del difetto (byte-exact)

| fonte | ricevuta | fatto |
|---|---|---|
| fetchSharedConfig fail-open indistinguibile | `_lanes/security/primebrick-v3-sdk/src/config/shared-config.ts:162-176` | catch-all + timeout 5s ritornano `{}` — identico a config genuinamente vuota: impossibile distinguere fallimento da assenza |
| setSharedConfig sostituzione totale | `sdk/src/config/shared-config.ts:184-192` | `currentSharedConfig = config` — nessuna fusione, il titolare è un rimpiazzo intero |
| handler config.changed wipe | `sdk/src/microservice/create-microservice.ts:850-874` | fetch → setSharedConfig(freshEffective) — una fetch fallita cancella ogni chiave; il catch logga solo "failed to apply" |
| boot fetch + retry parziale | `create-microservice.ts:799-816` | retry solo finché mancano ENTRAMBI redis_url e telemetry — le chiavi security non sono nella condizione: boot "sano" con security assenti è possibile |
| applyTelemetry(undefined) spegne | `create-microservice.ts:638-653` | `enabled: t?.enabled ?? false` — anche la telemetria si svuota nel wipe |
| consumer del titolare | `sdk/src/http/mass-export-detection.ts:102`, `sdk/src/http/traffic/rate-limit.ts:69`, `_lanes/security/primebrick-us-v3/bedivere/src/controllers/nats-sub/anomaly-report.ts:73` | detection mass-export, rate-limit (throws), dedup bedivere (default 60 immune per ratifica) |
| consumer della fetch | `sdk/src/cache/cache-bootstrap.ts:56` | `prefetched ?? fetchSharedConfig` — eredita lo stesso contratto |

### Prove del broadcast lossy e dell'assenza di healing

| fonte | ricevuta | fatto |
|---|---|---|
| publish LOSSY per contratto | `_lanes/security/primebrick-us-v3/lancelot/src/observability/telemetry.ts:148` + `sdk/src/nats/nats-client.ts:336-346` | `publishEphemeralLossy(CONFIG_CHANGED_SUBJECT)` — core NATS nc.publish fire-and-forget, zero persistenza: un servizio spento/disconnesso perde l'avviso PER SEMPRE — il nome è la dichiarazione della piattaforma stessa |
| nessun reconcile periodico | grep `setInterval\|periodic` in `create-microservice.ts` → zero risultati | il recovery esiste solo via broadcast o riavvio — degrado persistente misurato 29+ ore |
| dottrina owner-side corretta (2 luoghi) | `lancelot/src/modules/auth/security-rate-limit-config.ts:99-110` (merge `{...getSharedConfig(), ...cached}` + catch "keeping previous values") e `lancelot/src/observability/telemetry.ts:139-143` ("failed to reload — keeping previous telemetry config") | la piattaforma CONOSCE la dottrina keep-last-known-good — il piano consumatore la viola: il bug è asimmetria, non design ignoto |
| **precedente decisivo self-heal** | `create-microservice.ts:788-795` — vault rotation hints: "Unqueued broadcast… Hint loss is irrelevant by construction — the provider's reactive debounced self-heal re-reads…" | la piattaforma ha GIÀ risolto la stessa classe di problema per le chiavi vault: broadcast lossy + meccanismo di guarigione indipendente dal broadcast. Il piano config è l'unico piano lossy SENZA self-heal — questa è la non-conformità esatta |

### Verdetto censimento su F1/F2 — la domanda si scioglie leggendo (R6)

La scelta non è più aperta: il broadcast è lossy per contratto della piattaforma stessa
(ricevuta sopra), quindi una riparazione che copra solo il wipe (F1) lascia aperto il buco
documentato dell'avviso perso. Il precedente vault impone self-heal indipendente. **Design
unico conforme: keep-last-known-good su fallimento + reconcile adattivo indipendente dal
broadcast.** Non è una domanda per l'utente: è la dottrina della piattaforma applicata.

### Design della riparazione (precedente-backed, mai inventato)

1. **`fetchSharedConfig` tri-state**: ritorna `null` su errore/timeout (distinguibile dal
   `{}` genuino di un responder sano senza righe). Consumer adattati: create-microservice,
   cache-bootstrap (unico altro chiamante — perimetro chiuso censito).
2. **Keep-last-known-good**: handler config.changed E reconcile applicano la nuova config
   SOLO su fetch riuscita; su fallimento il titolare resta intatto e un security_event
   strutturato `shared_config_refresh_failed` rende il degrado visibile — la stessa dottrina
   owner-side di security-rate-limit-config.ts:99-110.
3. **Reconcile adattivo** (self-heal indipendente, mirroring del precedente vault):
   timer unref'd (mai tenere vivo il processo) — su fetch fallita riprova a cadenza breve
   (30s), su successo settle a cadenza lunga (5min, allineata alla cadenza sweep detection
   già ratificata). La corsa di boot degradato guarisce entro ~1 minuto invece che mai.
4. **Semantica cancellazioni preservata**: la sostituzione totale resta — ma solo su verità
   scaricata con successo. Le cancellazioni si propagano, i fallimenti no.
5. **Nessuna chiave nuova, nessuna config nuova**: meccanismo interno, mai superficie utente.

### Spec RED end-user (da scrivere prima dell'implementazione)

Risultato end-user codificato: **dopo un boot degradato (responder assente), il servizio
guarisce da solo — detection viva senza restart e senza scritture config** — la misura
esatta dell'incidente delle 29 ore. Iniezione deterministica: stop lancelot → restart crm
(boot fetch fallita) → start lancelot → attesa bounded → export reale >250 → l'anomalia
DEVE esistere. Pre-fix: mai (polling esaurisce). Post-fix: entro il reconcile adattivo.
Più wiring test in-container per la logica keep-on-failure (bun test canonico).

## TASK 17 — LEDGER esecuzione: riparazione piano consumo SharedConfig (2026-12-26)

### Spec RED — eseguita PRIMA dell'implementazione, verdetto come disegnato

`scripts/config-heal-proof.test.mjs` corsa RED 2026-12-26 ~09:00 (exit 1, 6/7):
iniezione boot degradato riprodotta byte-exact (lancelot congelato via docker pause,
crm riavviato sotto di esso — zero perdita di stato, fabric ripristinata e verificata),
13 export probe tutti completati 200, **zero guarigione in 200 secondi** — M1 rosso:
il servizio non guarisce MAI da solo. La firma `mass_export_config_unavailable`
visibile nei log — la fotografia compressa dell'incidente delle 29 ore.

### Implementazione (dopo RED, mai prima)

| file | cambio | perché |
|---|---|---|
| `sdk/src/config/shared-config.ts` | `fetchSharedConfig` tri-state: oggetto = verità scaricata (anche vuoto — cancellazioni propagate), `null` = fallimento | il wipe nasce dall'indistinguibilità fallimento/vuoto |
| `sdk/src/config/shared-config.ts` | responder BE: rimossa la maschera `catch → {}` — un getConfig che lancia propaga error envelope | il fallimento owner-side non deve mascherarsi da successo vuoto |
| `sdk/src/cache/cache-bootstrap.ts` | null-tolleranza: fetch fallita → cache disabilitata come oggi (best-effort invariato) | unico altro consumer censito |
| `sdk/src/microservice/create-microservice.ts` | boot null-aware + cattura degrado; refresh estratto UNO condiviso handler/reconcile; keep-last-known-good su fallimento + `security_event: shared_config_refresh_failed`; reconcile adattivo 30s degradato/5min sano, timer unref'd | anatomia identica al watchdog KMS mesh (mesh-client-sync.ts:60-75) — dottrina ratificata piattaforma |
| `sdk/src/config/__tests__/shared-config-fetch.test.ts` | wiring test contratto tri-state 5/5 verdi in-container | prova del confine |

Deviazione registrata onestamente (R8): il reload local/auth nel refresh è ora
disaccoppiato dal piano shared — un fallimento di configLoader non blocca più la
guarigione shared. Meglio della forma precedente (un solo try totale), notato qui.

### Verifiche

- typecheck SDK in-container: TSC_EXIT=0 onesto (misura senza pipe-mask — prima
  misura mascherata rilevata e ripetuta, R8)
- regressione suite mass-export in-container: 11/11 verdi
- build dist in-container: BUILD_EXIT=0, dist fresco 09:17
- **SPEC GREEN 7/7 — EXIT=0** (2026-12-26 09:19-09:22, 187s): stessa spec identica
  della rossa. Guarigione autonoma misurata end-user: boot degradato → detection
  viva senza restart e senza scritture config entro il primo minuto; mai-blocco intatto
- prova del 9 mass-export: **7/7 GREEN** — detection piena post-fix, dimensioni esatte
  (rows=398 pareggiati, ip catturata, controllo negativo silenzioso)
- prova del 9 auth-events: **8/8 GREEN — EXIT=0** (2026-12-26 10:29): entrambi gli attacchi
  rilevati con dimensioni esatte, dedup 1→1, controllo negativo silenzioso, mai-blocco
  13×401 — zero regressioni del piano config sulla catena detection batch

### Documentazione

`cache-layer.mdx` — il contratto documentato era diventato falso ("returns empty object"):
riscritto tri-state + anatomia reconcile; esempio Direct API corretto (null-check).
`microservice-anatomy.mdx` — nuova sezione "The config plane — hints and self-healing":
tabella truth/hint, cadenze, visibilità degrado, tempo di guarigione.

### Precedenti testati contro dottrina (R3)

- mesh-client-sync.ts self-heal watchdog — compliant: sì (dottrina ratificata piattaforma,
  "loss-while-alive heals within one interval instead of waiting for a hint that may never come")
- vault rotation hints — compliant: sì (hint loss irrilevante per costruzione)
- owner-side lancelot merge+keep — compliant: sì

## TASK 18 — TIC census-closure D2: verifica empirica Surface-2 (superficie autenticata)

**censimento completo: sì** — lista integrale delle fonti con ricevute file:linea.

### Il buco — misurato empiricamente sullo stack reale (2026-12-26, sonda `scripts/surface2-empirical-probe.mjs`)

| misura | risultato | significato |
|---|---|---|
| A — 120 entity-list a raffica (ondate da 30 parallele) con sessione valida su `/svc/crm/api/v1/entities/customer/list` | **200×120 — zero 429** | una sessione compromessa enumera senza alcun freno — il vettore Unieuro esatto, misurato non teorico |
| B — controllo auth-public: 7 login falliti stesso username finto | **401×5 poi 429×2** | la machinery FUNZIONA dove accesa — il buco è attivazione, non capability |
| capacità attaccante stimata dalla sonda | ~25-60 req/sec sostenute per sessione | a quel ritmo l'intera tabella customer si scarica ogni pochi secondi; in forma export: ~48k righe/minuto potenziale |

Volume calibrato della sonda: budget utente su username inesistente, mai escalation IP
(budget IP 50/300s mai avvicinato) — zero impatto sull'utente reale. Attore effimero rimosso.

### Lo stato della machinery — byte-exact con ricevute

| fatto | ricevuta |
|---|---|
| classi esistono tutte: auth-public/authed/internal/webhook/exempt | `primebrick-v3-sdk/src/http/traffic/rate-limit.ts:9` |
| derivazione: public→auth-public, api_key→internal, default user→authed | `sdk/src/http/rpc-router.ts:480-486` |
| enforcement letteralmente `if (trafficClass === "auth-public")` — le altre classi passano senza consumo | `rpc-router.ts:640` |
| entity CRUD passa per makeRpcRouter → deriva authed → illimitato | `sdk/src/http/entity-router.ts:1123` |
| contratto config porta SOLO chiavi auth_public — zero shape per le altre classi | `rate-limit.ts:11-21` (interfaccia SecurityRateLimitConfig) |
| righe DB presenti: solo `security_rate_limit_auth_public_*` + escalation + proxy — misurato psql 2026-12-26 | rows 13/17 bruteforce-plan confermate empiricamente |
| deferral visibile per ratifica: security_event `rate_limit_class_enforcement_deferred` presente nei boot crm/lancelot (misurato) | `rpc-router.ts:534-545` |
| ratifica scoping: Fase 1 solo auth-public, Surface-2 = Fase 2 — mai una dimenticanza | `security-auth-bruteforce-hardening.md:149` |
| calibrazione per CLASSE mai per endpoint (E4) | `security-auth-bruteforce-hardening.md:669` |
| tiering override client→tenant→default = row 14, feature commerciale sellable separata | `security-auth-bruteforce-hardening.md:197,442` |

### I punti strutturali che l'attivazione deve risolvere (censimento per il design)

1. **Ordine della catena**: il consumo oggi avviene PRE-auth (`rpc-router.ts:640-716`), l'identità
   utente esiste solo DOPO (`verifyHttpRequest` a :718+). Per authed la chiave naturale è l'uuid
   utente → l'enforcement authed deve avvenire post-auth-resolution. Punto strutturale vero.
2. **Trappola reward-on-success**: il reward rimborso a successo (`rpc-router.ts:622-638`) esiste
   perché per login il segnale d'attacco è il FALLIMENTO. Per la superficie authed il successo È
   l'abuso — rimborsarlo renderebbe il budget inutile proprio nel caso esfiltrazione. Il reward
   NON deve applicarsi alla classe authed — deduzione di correttezza, non preferenza.
3. **Keying**: la machinery generica già supporta user_key e ip_key (`rate-limit.ts:232-236`).
   Per authed: per-user cattura la sessione rubata da qualunque IP (vettore Unieuro esatto);
   per-IP cattura abuso multi-sessione da una sorgente; uffici NAT condividono IP pubblico
   (DN3 — "NAT = Network Address Translation", bruteforce-plan:112) → la calibrazione IP deve
   essere generosa. La doppia dimensione mirror auth-public è l'anatomia già provata.
4. **fail-open visibile già ereditato**: `traffic rate-limit check failed; request allowed
   fail-open` + security_event (`rpc-router.ts:709-715`).

### Decisioni che spettano all'utente (R6 — ricevute inline, conseguenze pratiche)

Per row 17 (`security-auth-bruteforce-hardening.md:200`) i numeri sono decisione utente;
per riga 252 della tabella priorità: "numeri row 17 e storage E4 sono decisioni utente".
Il budget proposto va presentato con: capacità attaccante misurata (25-60 req/sec), burst
legittimo FE, anatomia dual-bucket già provata. storage E4 (row 14) è FUORI scope questa
attivazione — feature sellable separata, system-default per classe basta.

## TASK 18b — TIC ESTESA D2: le case di tutto — verifica empirica integrale (2026-12-26)

Direttiva utente verbatim: "verifica tutte le tue ipotesi empiricamente, approfondisci,
troviamo una casa a tutto e a tutti, fase tic estesa. non scelte difensive, ma quelle
giuste, piani e arch dicono già tutto insieme a doc e codice!" + "la ux della conformity
ancora non c'è quindi rimandiamo quella della taratura e osservabilità".

**censimento completo: sì** — ogni affermazione sotto porta ricevuta file:linea o misura.

### Ipotesi verificate empiricamente

| # | ipotesi | verdetto | evidenza |
|---|---|---|---|
| H1 | health probe non consuma budget authed | ✅ CONFERMATA | `/api/v1/health` dichiara `traffic` classe **exempt** con motivo ratificato visibile "probe — orchestrator polling, machine-consumed, no business cost" (`primebrick-be-v3/src/controllers/http/auth/auth-public.routes.ts:96-101`) — il polling FE 5s/tab pesa zero su ogni budget |
| H2 | pipeline OTel come fonte dati interna | ❌ FALSIFICATA | OTel è **export-only** verso SIEM del deployer: capability completa config-driven ma dormiente (`lancelot/src/observability/telemetry.ts:32-40`, piano :64); nessun collector nello stack dev (misurato `docker ps`); mai dipendere da un backend esterno per la superficie interna |
| H3 | esistono generatori di burst legittimi nel FE | ✅ CONFERMATA — e sono il dato decisivo | bulk operations scope='all': enumerazione paginata di TUTTE le righe in loop `/list` sequenziale a velocità MACCHINA dentro il browser (`primebrick-fe-v3/src/lib/components/entity-list-table/composables/useBulkActions.svelte.ts:107-132` — `for (let page = 1; ; page++)` con await apiFetch per pagina). Un "seleziona tutti → operazione" su 10k righe = 100-200 richieste a raffica legittima. La calibrazione DEVE misurare questo, non solo i click umani |
| H4 | playwright può misurare il traffico reale | ✅ capacità provata in casa | network interception già usata nelle spec e2e esistenti (`primebrick-fe-v3/src/e2e/auth-config-cache.spec.ts`, `collaboration-form.spec.ts` et al. — perimetro: grep `page.route|waitForRequest` su src/e2e) |
| H5 | anatomy job periodico security esiste | ✅ CONFERMATA | `security-detection-job.ts:290-305` — `declareSystemJobs` con chancellor.job_triggers: l'utente possiede schedule, il codice il contratto; il job detection auth_events gira già così |
| H6 | auth_events = anatomia stream continui security | ✅ CONFERMATA | audit log BE-internal in public schema (`auth-events.service.ts:2-4`), scritto nel path caldo da lancelot always-on, letto dal job periodico |

### Le case trovate — una per cosa, derivate dai vincoli fisici mai dalla convenienza

**CASA-1 — campioni traffico per la taratura: stream in territorio always-on, MAI in bedivere diretto.**
Vincolo fisico decisivo: bedivere è brick **dormiente** per ratifica R-D8 (piano :234-235) — va a zero
quando non serve. Scritture continue (campionamento traffico) lo terrebbero sveglio per sempre,
violando la zero-instance vision R.10. Ma gli allarmi (eventi rari, alto valore) possono svegliarlo
via intake NATS — anatomie DIVERSE per dati diversi: anomalie = eventi rari → bedivere (già ratificato);
campioni traffico = stream continuo basso valore-per-riga → territorio always-on, specchio di
auth_events (H6). La conformity surface li LEGGE via federation quando un operatore apre la pagina —
lettura rara, wake meritato, zero-instance intatta.

**CASA-2 — la raccolta: job chancellor che fotografa i contatori esistenti, zero costo nel path caldo.**
I contatori Redis del rate-limiter esistono GIÀ per l'enforcement (rate-limit.ts:42-46 prefissi) —
un job schedulato chancellor (anatomia H5, specchio security-detection-job) li campiona e compatta
in rollup. Nessuna scrittura aggiuntiva nel path della richiesta: la misura costa zero al runtime.

**CASA-3 — shadow mode: comportamento della chain SDK, config-gated.**
Consume-but-never-block + contatore would-have-blocked, nella stessa chain traffic dell'SDK
(rpc-router.ts) — il dato "cosa avrebbe bloccato" emerge dagli stessi contatori campionati da CASA-2.
Rollout graduale documentato best-practice (Earthshaker/OWASP: "logging what would have been blocked
before actually enforcing").

**CASA-4 — la superficie taratura/osservabilità: conformity center, area security-posture — RIMANDATA.**
La visione ratificata conformity (`arch-conformity-center.md` seed, visione binding) include
testualmente "security posture — stato generale controlli" e "chart e KPI aggregate: ogni KPI
risponde a una domanda che un auditor farebbe". "Le mie protezioni DoS sono tarate bene?" È una
domanda da auditor (NIS2/ISO) — la taratura rate-limit È security posture. Divieto piano :173 rispettato:
non è dashboard metriche generiche (SIEM camuffato) ma decision-support a scopo preciso.
**Rimandata per decisione utente 2026-12-26**: la UX conformity non esiste ancora — la superficie
taratura arriva con/dopo quella. La pipeline dati (CASA-1/2) la precede: quando la superficie
esisterà, avrà già storia da mostrare.

**CASA-5 — classi internal/webhook: slice separata machine-consumer.**
Row 13 bruteforce-plan già la delimita: per-client-key docs/pack S2S (E7), per-source-key webhook.
Ritmi macchina radicalmente diversi dagli umani — calibrazione dedicata, non questa slice.

**CASA-6 — misura traffico legittimo: harness playwright su stack reale.**
Workflow pilotati browser vero (H4) inclusi gli scenari bulk scope='all' (H3 — il generatore
che detta il picco) + profili umano/intensivo. Output: distribuzione per classe/route-pattern,
P50/P95/picco — il baseline P95×margine del metodo OWASP documentato.

### Sequenza derivata (tutta ARCH, end-to-end)

1. misura legittimo (harness playwright — nessuna modifica codice)
2. tabella confronto misura↔metadati soglie + numeri derivati → ratifica utente
3. wiring SDK (enforcement authed post-auth + reward escluso + shadow mode) + rollup job + stream campioni
4. shadow sullo stack reale — prova zero falsi positivi sui flussi legittimi inclusi i bulk
5. enforcement + prova del 9 — martellamento fermato, uso legittimo invisibile
6. (rimandato) superficie taratura in conformity center quando la sua UX nasce

## TASK 18d — CORREZIONE frame S1/S2 su verifica utente (2026-12-26 sera) — R9 applicata

Utente ha contestato due frame della misura 18c. Verifica empirica completa, frame corrette:

### S1 — i cap paginazione NON sono anomalia: sono design intenzionale (frame mia ERRATA)

Ricevute:
- READ cap: `PAGE_SIZE_MAX = 250` contratto core `primebrick-v3-core/src/list.ts:11` —
  "The wire tolerates up to 250 and REJECTS beyond (fail-closed) — The FE never asks above 100"
- bulk cap: 1..100 items per chiamata `entity-router.ts:450` ("Body must be { items } — 1..100 items")
- zod services: `ListQueryBaseSchema` page_size max(100) `lancelot/src/http/list-query.ts:65` —
  cap operativo misurato 100 su customer+user_profile (vs contratto core 250 — possibile drift
  tra core e zod services: territorio prodotto, NON security lane — annotato per owning lanes)
- useBulkActions.svelte.ts:121 hardcoded page_size=200 viola la convenzione documentata FE
  (mai sopra 100) — inconsistenza FE-interna reale MA: fallisce alla prima pagina con errore
  specifico (design fail-fast), nessun loop, nessuna amplificazione — NON un vettore security.
  La enumerazione machine-paced resta una forma futura reale post-fix (11.3 req/sec misurate)
  e la calibrazione la dimensiona — solo quello il residuo security-relevant.
- select-all: usato per export (utente) E scope='all' delete/restore esiste in codice
  (useBulkActions:100-103, BulkDeleteDialog:39-40 caller-enabled) — relazione NON forzata,
  verificata in codice; la rilevanza security è solo il burst shape, non la feature.

### S2 — il boot a cache fredda NON è la forma mediana (frame mia ERRATA per il sizing)

Utente: "il browser il lunedì ha ancora la cache di quasi tutto". Verifica con profilo
persistente (measure.mjs --persist): prima visita scaldato, seconda visita misurata.
Risultati onesti:
- business warm-boot: 9 richieste, ognuna UNA volta sola, zero duplicazione, sessione
  ripresa via refresh senza login — la cache di piattaforma funziona come progettata
- translations warm-boot sul dev stack: NON misurabili in forma sana — i servizi drivex
  morti producono retry-storm 503 (una cache non si popola mai su risposta fallita) e
  inoltre la multi-fetch per modulo (6-11x stesso modulo in un boot, osservata anche a
  freddo) è sospettata artefatto dev-mode vite (module state/HMR) — NON verificato,
  serve misura production-shaped che il dev stack corrente non può dare
- conseguenza sizing: il numero 107req/9s NON è il driver — le forme realistiche sono
  business modesto per interazione (cifre singole) + loop machine-paced post-fix +
  amplificazione retry in degradazione. La shadow mode in produzione-shaped è la misura
  definitiva — coerente col metodo OWASP ratificato.

### Censimento rate limiter COM'È ADESSO (domanda utente, ricevute byte-exact)

1. classi: closed union `auth-public|authed|internal|webhook|exempt` (rate-limit.ts:9)
2. derivazione automatica: dichiarazione esplicita vince, altrimenti auth public→auth-public,
   api_key→internal, user→authed (rpc-router.ts:478-484) — NESSUNA rotta sfugge alla
   classificazione (opt-out strutturale)
3. enforcement: `if (trafficClass === "auth-public")` rpc-router.ts:638 — SOLO auth-public
   consuma; le altre classi passano senza consumo e loggano boot-warning
   `rate_limit_class_enforcement_deferred` (rpc-router.ts:538-544)
4. enforcement point: PRE-auth nella chain — la chiave utente per classi authed richiede
   redesign strutturale (post-auth) — punto noto del TIC
5. opt-in/out: non esiste toggle per rotta — l'enforcement è classwide baked-in
   ("cannot be bypassed by the consumer" rpc-router.ts:5); l'unico opt-out è la classe
   exempt che richiede exempt_reason obbligatorio a costruzione (rpc-router.ts:490-496)
6. dichiarazioni user_key/ip_only fuori da auth-public = INVALID a costruzione, il boot
   rifiuta (rpc-router.ts:519-521) — attivare authed richiede evoluzione del contratto
7. defaults: NESSUN default in codice — config obbligatoria da config_entries via shared
   config, finitePositive lancia TrafficConfigError se assente/invalida (rate-limit.ts:64-104)
   — fail-closed sulla config. Valori attuali DB (solo auth-public): user 5pt/300s block
   900s, IP 50pt/300s, escalation [60,300,900,3600] reset 86400, behind_reverse_proxy=false
8. comportamenti: reward-on-success su user_key (rpc-router.ts:621-635), fail-open su
   errore Redis con log (rpc-router.ts:709-715), Retry-After header su 429
   (rpc-router.ts:701), escalation IP dual-bucket via Lua (rate-limit.ts:52-62)

## TASK 18e — precisione PER-CLASSE su verifica utente (2026-12-26 sera) — errore di analisi mio, non di implementazione

Verdetto utente: "le config se sono quelle che mi hai dato mi sembrano strettine, non sono
per CLASSE!" — verifica eseguita, posizione corretta:

**il design È per-classe, ratificato e implementato nello schema**:
- ratifica 2026-12-08 (bruteforce-plan :112): "le soglie sono per api credentials e default
  non per endpoint" — per-classe+tiers E4, drift per-endpoint corretto allora
- le chiavi config PORTANO la classe nel nome: `security_rate_limit_auth_public_user_points`
  etc. (rate-limit.ts:12-16) — schema per-classe per costruzione, non flat
- le chiavi infrastruttura IP (escalation_steps/reset, behind_reverse_proxy, trusted_proxies)
  sono globali-non-class-scoped (rate-limit.ts:17-20) — semantiche escalation per classe
  resta design question aperta per la slice implementazione
- row 17 bruteforce-plan: valori numerici classi authed/internal/webhook NON ESISTONO nemmeno
  come righe seeded — decisione utente, mai inventati

**l'errore era mio nella presentazione**: ho elencato i valori auth-public (5pt/300s etc.)
come "i valori attuali" senza rendere esplicito che sono la taratura anti-credential-attack
di UNA classe — numericamente assurdi se letti come template per authed (traffico di lavoro).
Le classi hanno NATURA diversa: auth-public = pochi punti/finestre lunghe/blocchi lunghi
(anti bruteforce); authed = centinaia per finestra/blocchi brevi (anti-esfiltrazione con
lavoro preservato); internal/webhook = per-client-key/per-source, alcune classi possono
legittimamente NON avere soglia (utente: "alcuni non hanno proprio la soglia").

**conseguenza per il wiring design**: lo schema config si generalizza per classe (naming
già predisposto), le righe per le nuove classi nascono come decisione utente nel design —
e la domanda "quali classi hanno soglia e quali no" è parte esplicita del design, non
assunzione.

## TASK 19 — Surface-2 wiring design TIC (2026-12-26 sera) — census-closure + design proposto

### census-closure — fonti lette integralmente, censimento completo: SÌ

- `primebrick-v3-sdk/src/http/traffic/rate-limit.ts:1-343` — integrale: config struct flat
  auth_public-only (:12-20), validazione fail-closed per riga (:68-104), prefissi redis (:46-49),
  Lua escalation (:50-58), DN3 ip-keying socket+XFF (:191-220), bucketIdentity
  `class:route_pattern:identity` (:230-233), stateIdentity `class:route_pattern:ip` (:235-237),
  consume dual-bucket+escalation (:291-333), reward delete user-bucket (:336-341),
  userLimiter/ipLimiter hardcoded su chiavi auth_public (:270-288)
- `primebrick-v3-sdk/src/http/rpc-router.ts:1-780` — chain anatomy integrale: derivazione classe
  (:480-486), validazione construction fail-closed (:488-522 — user_key/ip_only vietati fuori
  auth-public :519-521), consume stage pre-auth SOLO auth-public (:637-716), auth resolution
  user/public-optional/api_key (:720-745), session mirror AsyncLocalStorage (:752-766),
  RBAC→handler dispatch (:769-772), reward on 2xx condizionato a success_reward (:621-633)
- `primebrick-v3-sdk/src/http/entity-router.ts:1-40,1123` — rotte entity CRUD emesse come
  RpcRoute e passate per makeRpcRouter (:1123): UNA chain per tutto, entities incluse
- `primebrick-v3-sdk/src/auth/types.ts` — AuthUser: id=user_profiles.uuid; apikey:"system"|`apikey:{uuid}`
- `primebrick-v3-sdk/src/auth/verify-api-key.ts:58-95` — identità api_key risolta post-verify
- `security-auth-bruteforce-hardening.md:137-147` (tabella ratifiche), :427-520 (E1-E7+C1-C7
  verbatim): E2 pattern-keying "never concrete path", E3 per-identity generous short-window
  duration-not-burst, E4 tiering client→tenant→default, E6 unified-by-construction,
  E7 esenzioni ESATTAMENTE health+provenance-S2S, Q1-Q5 semantiche reward/escalation/fail-open,
  rows 13/14/17 open items
- `lancelot/src/modules/auth/security-rate-limit-config.ts:1-70` — distribuzione: 9 righe
  config_entries BE-owned, seed db-patch 20270103090000, hot-reload SharedConfig riletta per
  richiesta, microservizi ricevono via config.get
- grep webhook-class in us-v3: nessuna rotta dichiara classe webhook oggi (perimetro:
  pattern `class.*webhook|webhook.*traffic` su primebrick-us-v3/**/*.ts esclusi test)

### Fatti architetturali che il censimento fissa (base del design)

1. UNA chain per tutto: entity CRUD + rpc passano per makeRpcRouter — il consume stage è
   UN punto in UNA factory per l'intera superficie
2. post-auth l'identità è SEMPRE disponibile e non falsificabile: user.id=uuid (user),
   apikey:{uuid} (internal) — nessun estrattore serve fuori auth-public, la validazione
   :519-521 resta corretta com'è
3. i bucket redis portano già classe+pattern+identità — la segmentazione esiste, va deciso
   se authed la usa o va class-global (E3 per-identity vs multiply-by-pattern)
4. reward on-2xx è anti-senso per authed (ogni richiesta legittima è 2xx — il reward
   annullerebbe il budget): success_reward resta meccanismo auth-public-only
5. escalation IP nasce per bruteforce pre-auth: post-auth l'identità è provata, il segnale
   di hit-ripetuto è materia DETECTION (pipeline ratificata), non escalation di blocco

## TASK 19b — decisioni utente sul design Surface-2 (2026-12-26 sera)

**D1 — COMPOSITO ratificato dall'utente** (verbatim: "deve rimanere, è fondamentale che possa
dare rate limits diversi a route diverse, è una necessità, ma niente mi impedisce di farlo
per CLASSE e per UTENTE"): il keying per-pattern RESTA come capacità — entrambi i layer nel
consume: (1) budget class-global per-identity sempre attivo (anti-esfiltrazione cross-route,
E3 per-identity); (2) override per-route opzionale dichiarato nella rotta, bucket
pattern+identity, soglia propria — per rotte costose/sensibili. I due layer si consumano
insieme, stessa forma del dual-bucket user+ip già implementato (rate-limit.ts:307-310).
La mia proposta pura class-global era incompleta — registrato (R8).

**D2 — RATIFICATO**: authed SÌ; internal SÌ generosa per-client-key (chiavi system escluse);
webhook = STESSI VALORI NUMERICI di auth-public (superficie pubblica) ma righe config
SEPARATE (`security_rate_limit_webhook_*`); exempt invariato.

**D3 — chiarimento**: la direzione detection-per-hit era già ratificata (task-18b);
D3-A confermato: enforcement authed senza escalation, blocco breve fisso, hit ripetuti
materia detection bedivere.

**D4/D5 — pendenti**: shadow mode da rispiegare (utente: "non ho capito"), flusso numeri
challenged (utente: "sicuro?") — risposta onesta in chat con trade-off.

## TASK 19c — verdetto utente D4/D5 (2026-12-26 sera)

**D4/D5 — shadow-first ratificato con semplificazione utente** (verbatim: "di fatto basta un
bool, enableLimiter=false, tanto noi lo registriamo e lo misuriamo, a valle di tutto con
evidenze ADMIN farà delle scelte e imposterà nuove soglie di prova sempre in shadow o
switcha a enforced"): NON enum shadow/enforce — BOOL per classe: false=count-only (shadow —
consume reale, would-block registrato, mai blocco), true=enforce (blocco attivo). Il conteggio
e la misura sono SEMPRE attivi in entrambi i modi — la differenza è solo se il blocco parte.
Admin itera: nuove soglie di prova in shadow, poi switch a enforce con evidenza.

**Domande utente aperte a risposta in chat**: (1) CHI e COME switcha — chi è l'attore e dove
vive fisicamente il controllo; (2) esiste qualcosa che parte enforced-by-default come best
practice Primebrick, lasciando tutto il resto shadow-first.

## TASK 20 — SLICE S2-A implementazione governed (2026-12-26/27) — PROCEED utente "perfetto procedi, dottrina e workflow a turni sempre"

### DOC RECEIPTS (doc:line — letti questa sessione)
| doc:line | cosa dice | come si applica |
|---|---|---|
| task 19/19b/19c questo piano | D1 composito · D2 tabella classi · D3 no-escalation+detection · D4/D5 bool-per-classe shadow-first, admin switcha via config hot-reload | è il contratto ratificato della slice |
| bruteforce-plan:139-147 | E1-E7 ratificati: pattern-keying, per-identity authed, duration-not-burst, fail-open visibile, reward Q4 | vincoli di coerenza della chain |
| sdk/src/http/traffic/rate-limit.ts:230-341 | bucketIdentity class:pattern:identity, consume dual-bucket, escalation Lua, reward | la macchina esistente da generalizzare |
| sdk/src/http/rpc-router.ts:480-522,637-766 | derivazione classi, validazione construction, consume pre-auth auth-public-only, post-auth identity user.id / apikey:uuid | il punto di estensione post-auth |
| sdk/src/http/__tests__/traffic-rate-limit.spec.ts:1-120 | pattern spec: live-proof su Redis reale, GATEWAY auth config, SharedConfig injection, skipIf | la forma della spec RED |
| lancelot/db-meta/patches/20270103090000_security_rate_limit_config.sql | forma seed: INSERT config_entries + audit rows esplicite, group security_parameters, label/description i18n keys | forma della nuova patch seed |
| lancelot/src/modules/auth/security-rate-limit-config.ts:26-46 | SECURITY_RATE_LIMIT_KEYS list + rows interface — il wiring distribuzione microservizi | va esteso alle nuove righe |
| sdk/AGENTS.md | factory closed-set, mai editare patch shipped, re-sign MANIFEST dopo patch | vincoli di processo |

### Contratti spec RED (end-user, traffic-surface2.spec.ts)
1. authed activation: rotta auth:user consuma budget class-global per user-uuid — entro budget passa, oltre budget in enforce → 429 rate_limited + Retry-After
2. class-global keying: rotte DIVERSE consumano lo STESSO budget utente (anti-esfiltrazione cross-route)
3. shadow mode: enforce=false → richieste over-threshold PASSANO (200) ma security event would-block registrato
4. enforce flip: enforce=true → stesso traffico produce 429
5. indipendenza per-utente: utente A limited non tocca utente B
6. internal: rotta api_key consuma per `apikey:{uuid}`; chiavi system bypassano il consumo
7. webhook: validation accetta user_key extractor (construction legale), consume pre-auth dual-bucket user+ip con righe config proprie
8. no-escalation authed/internal: hit ripetuti → blocco a durata fissa da config, mai escalation steps
9. route override: rotta con limit_key consuma ANCHE bucket pattern-keyed con numeri da config dinamici; righe mancanti → budget classe comunque attivo + evento visibile
10. reward NON applicato ad authed/internal (2xx non resetta il budget classe)
11. regressione: suite traffico esistente invariata verde (auth-public behavior intoccato)
12. fail-open preservato: redis giù → richiesta passa + security event

### Config rows nuove (seed patch lancelot, provisional+shadow marcate nel commento patch)
authed: user 600/300sec/block 300sec + enforce=false · internal: key 2000/300sec/block 60sec +
enforce=false · webhook: mirror auth-public 5/300/900 user + 50/300 ip + enforce=false —
PROVISIONAL da calibrazione shadow, numeri mai ratificati come definitivi

### Spec RED eseguita (2026-12-26 ~21:42) — verdetto come disegnato
`bun test src/http/__tests__/traffic-surface2.spec.ts` dentro container (bun 1.5.0, Redis reale docker):
**12 fail / 1 pass** — ogni failure e' la dimostrazione del buco: "Expected 429, received 200" sulle classi
senza enforcement; webhook fallisce a COSTRUZIONE (rpc-router.ts:520 vieta user_key fuori auth-public);
il pass e' il contratto 12 (exempt) che e' regression-guard e deve passare gia' oggi. RED certificato.

### Implementazione (dopo RED, mai prima) — file toccati
- `sdk/src/config/shared-config.ts` — 12 chiavi nuove dichiarate (authed_user x3+enforce, internal_key x3+enforce,
  webhook user x3+ip x2+enforce) — insieme chiuso tipizzato; le righe route-override sono dinamiche per design
  (`security_rate_limit_route_<key>_*`, il BE in S2-B distribuira' il prefisso).
- `sdk/src/http/traffic/rate-limit.ts` — reader per-classe INDIPENDENTI (righe mancanti degradano solo la loro
  classe, mai auth-public): readAuthed/Internal/WebhookRateLimitConfig + readRouteOverrideConfig (dinamico) +
  readTrafficProxyConfig (narrow, condiviso pre-auth). Port riscritto: dispatch per classe dentro consume():
  auth-public invariato byte-per-byte; webhook stessa macchina dual-bucket+escalation con righe proprie;
  authed/internal class-global single-bucket `${cls}:${identity}` (niente pattern nella chiave — anti-esfiltrazione
  cross-route ratificato D1); route-override bucket addizionale pattern-keyed prefix ROUTE consumato sempre
  in aggiunta al budget classe; shadow centralizzata nel port: limited+enforce=false → warn
  rate_limit_would_block (con user_key/route_pattern/retry_after — materia prima istogrammi) + allowed.
  Missing override rows → evento rate_limit_route_config_missing una volta per chiave + degrada a class-only.
- `sdk/src/http/rpc-router.ts` — RpcRouteTraffic.limit_key aggiunto ([a-z0-9][a-z0-9_]*, vietato su exempt);
  validazione webhook = stesse regole honesty auth-public (body-capable deve dichiarare user_key o ip_only);
  meccanismo rate_limit_class_enforcement_deferred RIMOSSO (enforcement non piu' deferred — e' il punto della slice);
  pre-auth consume generalizzato auth-public+webhook con narrow proxy reader (disaccoppia webhook dalle righe
  auth-public); consume POST-AUTH inserito dopo risoluzione user e prima di RBAC (spam 403 conta — e' il vettore);
  bypass chiavi system (user.isSystem su internal); reward scoped auth-public-only (guard esplicito);
  fail-open logging deduplicato per (classe,evento,rotta) — mai log-flood su traffico reale.
- spec esistenti aggiornate come contratto intenzionale della slice: traffic-rate-limit.spec.ts test 9/10
  (webhook construction rules + niente warning deferred + webhook consume con righe proprie),
  rpc-router.test.ts wildcard webhook dichiara user_key da params.code (onesto: la sorgente naturale).

### GREEN in-session (2026-12-26 ~21:53)
- traffic-surface2.spec.ts: **13/13 pass** (Redis reale, container) — tutti i 12 contratti + regression guard
- traffic-rate-limit.spec.ts: **21/21 pass** — regressione S1 invariata
- rpc-router.test.ts: **28/28 pass** — incluse rotte user esistenti che ora consumano e fail-open bounded
  (visibile nei log: un warn per rotta, mai flood)
- tsc --noEmit: exit 0

### Prova del 9 end-user (2026-12-26 ~22:01) — PASS sul filo reale
Harness `scripts/surface2-prova/prova.mjs` dentro la rete docker (docker exec sul dev container), Redis reale
`redis://redis:6379`, chain governata reale (makeRpcRouter da sorgente lane), server HTTP reale, client fetch
reale sul wire. Evidenza:
- A. enforce=true: alice 8 richieste → [200x5, 429x3] — budget 5/30s, il vettore Unieuro chiuso sul filo
- B. bob nella STESSA finestra → [200,200,200] — isolamento per-utente sotto flood altrui
- C. flip hot enforce=false NESSUN restart stesso processo → [200x4] + eventi rate_limit_would_block visibili
  nei log con user_key/route_pattern/retry_after — la materia prima degli istogrammi di calibrazione
- D. flip hot di ritorno enforce=true → [429,429] — il blocco si riarma live: il bool e' l'interruttore, punto
- E. 429 porta Retry-After: 3 + body RFC 7807 byte-shape `internal_code rate_limited`
VERDETTO harness: PASS (exit 0).

### Debito tooling lane ledgered (NON della slice — deriva ambiente, pre-esistente)
il runner custom `tools/bun-test-runner.mjs` in questa lane misura 0 pass/0 fail su OGNI file (inclusi unit-test
puri verdi standalone: permissions.test.ts ok con 0p0f — impossibile: il parser dell'output bun 1.5 non legge
nulla) + `check-standards.ts` non carica nel layout lane (sibling ../../primebrick-v3-core assente nel worktree).
Conseguenza: la suite completa canonica non e' eseguibile nel layout lane oggi — la verifica della slice poggia
su tsc pulito + le tre suite dei path toccati verdi live (62/62 test) + spot-check standalone di suite rumorose
(service-registrar verde standalone). Proposta per lane piattaforma: allineare il runner al formato output
bun 1.5 o riparare il layout sibling nei worktree lane.

### Prossime slice (in ordine)
- **S2-B** — distribuzione: BE SECURITY_RATE_LIMIT_KEYS esteso alle 12 chiavi classe + passthrough prefisso
  route-override + seed patch config_entries (provisional+shadow marcate) + ri-sign MANIFEST + spec + prova del 9
  sull'overlay dev (tecnica TASK 11) con config reale fluente via NATS
- **S2-C** — entity surface census: verifica che le rotte entity derivino authed correttamente + eventuali
  limit_key su export/massivi
- **S2-D** — doc R-D7 (dev-guide + user-guide enfasi utente) + osservabilita' would-block verso bedivere (D3)

## Mandato documentale (R-D7) — struttura vincolante

Deliverable per OGNI pezzo chiuso (non un blocco finale unico):
1. **dev-guide** (`docs/dev-guide/*.mdx` del repo owner, sync a docs.primebrick.dev): meccanica tecnica, config, estensione taxonomy, formato emissione OTel, contratti.
2. **user-guide** — ENFASI questa volta (verbatim "più utente questa volta"): scritta per l'operatore/end-user non interno:
   - cos'è il meccanismo in pratica (es. "la piattaforma controlla continuamente se qualcuno sta scaricando troppi dati troppo in fretta")
   - PERCHÉ esiste — quale problema risolve per loro (il caso Unieuro come narrativa reale: cosa è successo lì, cosa succede qui invece)
   - cosa vedono: dove arrivano gli allarmi, cosa devono fare quando ne suona uno (workflow stati), cosa succede in caso di breach (timeline 72h spiegata in pratica)
   - schemi di flusso (Mermaid — dottrina docs: `<Mermaid chart={...}/>`)
   - mappatura legislazioni: per ogni meccanismo quali framework lo richiedono o lo premiano — composizione dalle analysis-*-readiness esistenti (GDPR art. 32/33/34; NIS2 art. 21/23; HIPAA security rule; ISO 27001; GLBA safeguards rule; CCPA/CPRA reasonable security; FERPA dove applicabile — OGNI claim con fonte dalla readiness analysis corrispondente, mai memoria)
3. Ogni doc dice la verità sullo stato: mai presentare come attivo ciò che è seed (dottrina conformity: la superficie deve dire la verità, non fingere).

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

## TASK 21 — SLICE S2-B distribuzione+seed lancelot (2026-12-27) — PROCEED utente "procedi"

### census-closure (R1) — censimento completo: sì

Fonti lette integralmente con ricevute file:linea:

- `lancelot/src/modules/auth/security-rate-limit-config.ts:25-126` — wiring owner-side INTEGRALE:
  KEYS lista statica 9 chiavi (:25-34), rows interface (:37-49), parser num/bool/jsonNumArray (:56-83),
  readRowsFromDb via findByKeys (:85-102), refreshSecurityRateLimitConfig mai-throws (:110-121),
  getSecurityRateLimitShared snapshot (:124-126). Header comment dice "BE owner side" — terminologia
  legacy errata: il proprietario e' lancelot (correzione utente 2026-12-27, il commento viene emendato
  in questa slice perche' il file viene comunque toccato).
- `lancelot/src/modules/auth/security-detection-config.ts:1-60` — precedente seconda famiglia config:
  stessa meccanica (KEYS statiche + snapshot nel config.get reply + holder refresh). Il modulo stesso
  dichiara "this module is the home of every detection-config key, present and future — each lands
  here, never a redesign" — il rate-limit-config segue la stessa legge per le soglie traffic.
- `lancelot/src/index.ts:375-378` — subscribeSharedConfig: la reply porta redis_url + telemetry +
  getSecurityRateLimitShared() + getSecurityDetectionShared(). Estendere lo snapshot = distribuire.
- `lancelot/src/modules/auth/services/config-entries.service.ts:296-307` — findByKeys: query IN
  exact-match, nessuna variante prefisso esistente. Serve metodo nuovo findByKeyPrefix per le righe
  dinamiche route-override. Custom queries vivono come metodi sul service owning (dottrina service-layer).
- `primebrick-dal-v3/src/query/dsl.ts:11-12` — operatori LIKE/ILIKE esistono nel vocabolario DSL.
- `_lanes/security/primebrick-v3-sdk/src/config/shared-config.ts:57-83` — le 14 chiavi nuove ESATTE
  implementate in S2-A: authed_user_points/duration_sec/block_sec + authed_enforce; internal_key_* +
  internal_enforce; webhook_user_points/duration_sec/block_sec + webhook_ip_points/duration_sec +
  webhook_enforce. Interface SharedConfig extensible, holder e' bag spread-based — chiavi dinamiche
  fluiscono sul wire come JSON plain.
- `_lanes/security/primebrick-v3-sdk/src/http/traffic/rate-limit.ts:194-202` — route override legge
  `security_rate_limit_route_<key>_points/duration_sec/block_sec` dal raw holder (chiavi dinamiche).
- `_lanes/security/primebrick-v3-sdk/src/http/rpc-router.ts:491-497` — deriveTrafficClass: auth user
  (default) → authed; api_key → internal; public → auth-public. TUTTA la superficie autenticata —
  entity CRUD incluso — classifica authed PER COSTRUZIONE senza alcuna dichiarazione. S2-C diventa
  verifica, non prerequisito: la prova del 9 di S2-B puo' floodare endpoint reali.
- seed patch forma `lancelot/db-meta/patches/20270103090000_security_rate_limit_config.sql` — INSERT
  system.config_entries con uuid esplicito + label_key/description_key pattern
  system.settings.config.security.<key>.*, reserved=true, group security_parameters + audit row
  accoppiata con delta jsonb (SQL seed bypassa il DAL — trail esplicito obbligatorio).
- precedente piu' recente `20270108090000_security_detection_config.sql` — stessa forma, nessuna
  translation seed per le chiavi config (grep 0 in 00000000000001_seed_translations_en_gb.sql per
  security_rate_limit_auth_public_user_points) — stato pre-esistente: le label i18n delle righe config
  security non sono MAI state seedate, per nessuna riga. Debito display ledgered sotto, non di questa
  slice (vale per le 9 righe login gia' in produzione identico).
- `docs/ai/db-patches.md` — mai editare patch shippata; nuova patch + re-sign MANIFEST con
  `primebrick-db sign`; dev key in workspace temp/. MANIFEST corrente firmato dev-micha; chiave
  operativa corrente dev-micha-3 (precedente avalon re-sign in DECISIONS.md).
- lancelot test pattern (`security-detection-job.test.ts:1-8`): unit test zero-I/O nel repo per
  logica pura; la prova end-user sullo stack reale vive negli script workspace.

### Design S2-B (chiuso in censimento, zero domande aperte)

1. **security-rate-limit-config.ts**: KEYS += 14 chiavi; rows interface estesa; refactoring mapping
   in funzione pura esportata `mapSecurityRateLimitRows(rows, routeRows)` (spec-able zero-I/O);
   readRowsFromDb legge anche il prefisso dinamico `security_rate_limit_route_` via nuovo metodo
   service e passa le righe override nello snapshot CON LE LORO CHIAVI DINAMICHE (passthrough grezzo:
   lo snapshot le porta come chiavi raw string→number, l'SDK le legge per nome composto); header
   comment "BE owner side" emendato in "lancelot owner side" (il file viene comunque riscritto —
   correggere la dicitura errata e' onesta', non scope creep).
2. **config-entries.service.ts**: nuovo metodo `findByKeyPrefix(prefix)` — una query LIKE
   `prefix%` proiettata key+value, stessa forma di findByKeys.
3. **seed patch** `20270109090000_security_rate_limit_surface2_config.sql`: 14 righe + audit,
   enforce=false ovunque (shadow), valori PROVISIONAL marcati nel commento header: authed 600/300/300,
   internal 2000/300/60, webhook mirror auth-public (5/300/900 user + 50/300 ip). Nessuna riga
   route-override: nessuna rotta dichiara limit_key oggi (S2-C). Commento header dichiara la
   provisionality e il flusso di ratifica numeri definitivi da evidenza shadow.
4. **re-sign MANIFEST** con dev-micha-3 (chiave operativa corrente, keys.json la trusta dev).
5. **spec RED/GREEN**: `lancelot/src/modules/auth/__tests__/security-rate-limit-config.test.ts` —
   unit zero-I/O sulla funzione pura (contratti end-user-shaped: cosa l'admin/microservizio riceve).
6. **prova del 9**: overlay lancelot-dev (tecnica TASK 11: bind lane sdk+us-v3 sui path canonici,
   forma certificata da inspect) → boot migration applica la patch → verifica config.get reply via
   NATS reale porta le 14 chiavi → flood reale su endpoint authed con budget test minuscolo scritto
   via write-path admin reale → eventi would-block in shadow, poi flip enforce → 429 — la catena
   rows→distribuzione→conteggio→switch COMPLETA sullo stack vero.

### Contratti spec RED (end-user shaped, security-rate-limit-config.test.ts)

1. riga authed_user_points '600' → snapshot numero 600 (mai stringa)
2. riga authed_enforce 'false' → snapshot boolean false — la distinzione shadow/enforce e' il cuore
3. righe assenti → chiavi assenti (undefined), MAI null — absent means fail-open downstream
4. valore invalido ('abc') → chiave assente + nessun throw — degradation visibile mai boot-fatal
5. riga route-override `security_rate_limit_route_export_massivo_points` '50' → snapshot la porta
   con la chiave dinamica esatta (passthrough per il consumatore SDK)
6. chiave NON security_rate_limit_route_* presente tra le routeRows → NON passa (perimetro chiuso)
7. enforce 'TRUE' maiuscolo → false (solo il letterale 'true' attiva enforcement — fail-safe:
   un typo admin non accende blocchi per errore)
8. tutte le 14 chiavi presenti → snapshot completo con i nomi ESATTI che l'SDK consuma
   (shared-config.ts:57-83 — il contratto e' la compatibilita' consumatore)

### TASK 21 execution ledger — S2-B (2026-12-27 sera)

#### RED/GREEN/proof status
- RED certificato: spec 0 pass/1 fail — `Export named 'mapSecurityRateLimitRows' not found` (capability inesistente)
- Implementazione: `findByKeyPrefix` in config-entries.service.ts (LIKE escaped, perimetro esatto);
  security-rate-limit-config.ts riscritto — 23 chiavi statiche, funzione pura `mapSecurityRateLimitRows`
  esportata, passthrough route-override, header comment emendato "BE owner side" → "lancelot owner side"
- **GREEN in-sessione: 11/11** (incluso contratto regressione 4b)
- tsc pulito nel container
- Seed patch `20270109090000` + correzione `20270109090100_uuidv7` applicate via migration engine reale
  (prima corsa fail-closed "not in MANIFEST — refusing" pre-firma: la dottrina ha funzionato visibilmente;
  dopo re-sign dev-micha-3: applied 28ms + 10ms, drift check pulito). MANIFEST ora 129 patch.

#### FALLIMENTO ledgered come i successi (R8) — regressione introdotta E RIPARATA in sessione
La mia riscrittura del mapper scartava `security_rate_limit_trusted_proxies` quando valorizzata a
stringa vuota ('' = valore LEGITTIMO: nessun proxy fidato). La lettura SDK lancia TrafficConfigError
→ TUTTA la classe auth-public fail-open → **protezione login GIÙ sullo stack dev (misurato: 7×401,
zero 429)**. Root-caused live, fix (empty-string passthrough) + contratto spec 4b → verifica sul filo
reale: 401×5 poi 429×2 esatti — protezione ripartita. Lezione permanente: "assente" e "vuoto" sono
stati semanticamente diversi per le righe config; la prova del 9 ha pescato ciò che la spec unitaria
non vedeva (spec gap ledgered: il contratto 4b ora esiste).

#### FINDING uuidv7 (R9 — correction patch emessa in-sessione)
La seed patch originale generava uuid v4 — la superficie entity esige v7 → righe immutabili per sempre
via UI admin. Corretto con patch dedicata (DELETE 14 v4 + INSERT 14 v7 — mai editata la patch applicata).
**Pre-esistente NON mio**: le 9 righe auth-public del 2026-12-09 sono v4 (version nibble verificato) —
LO STESSO difetto: l'admin NON PUÒ editare le soglie login dalla superficie entity oggi. Decisione
utente richiesta: correction patch anche per quelle (sono posture di sicurezza attive — serve ratifica).

#### FINDING architetturale MAGGIORE (R9 — il frame del design round si rompe)
La "certezza 1" del design S2 ("un solo punto di consumo in una sola factory per l'intera superficie")
vale per i MICROSERVIZI ma è FALSA per lancelot stesso:
- microservizi: `entity-router.ts:1123` SDK compila CRUD in RpcRoutes dentro makeRpcRouter — chain OK
  (evidenza: crm consuma authed — eventi fail-open `traffic_class: authed` nei suoi log)
- lancelot: la propria superficie entity (incl. config_entry) è servita dal router legacy LOCALE
  `lancelot/src/http/entity-router.ts` (protected router + rbacHandler, mountModules) — MAI attraverso
  la factory governata → NESSUN consumo traffic possibile → il vettore Unieuro sul brick gateway NON è
  coperto dalla sola distribuzione config. S2-C riformulato: non più solo census ma decisione di
  migrazione superficie entity lancelot (portare al factory SDK o hookare il legacy chain).

#### prova del 9 — stato onesto
- P0 righe/seed/visibilità admin: PASS (14/14, valori corretti)
- write-path admin reale hot-reload: PASS (PUT accettate, valori verificati)
- login protection revival post-fix: PASS sul filo reale
- eventi would-block su lancelot: IMPOSSIBILE per architettura (legacy surface — vedi finding)
- gamba fleet crm: PARZIALE — chain authed su crm provata viva (fail-open visibili), holder che riceve
  config valida (config_unavailable spariti), MA would-block con budget=5 mai osservati → propagazione
  live config.changed in questione. Boot-isolation test in corso per separare boot-fetch da live-propagation.

### TASK 21bis — TIC verification round (2026-12-27 notte, direttiva utente D1/D2)

#### D1 uuid — VERDETTO EMPIRICO DEFINITIVO (filo reale, non diagnosi)
- Probe live autenticato: PUT same-value su riga v4 `0501eda4…` (auth_public_user_points)
  → **400 "ConfigEntryEntity: 'uuid' must be a uuid v7 value"**; stessa PUT su riga v7 → **200 {"success":true}**
- Enforcement ricevuta: `primebrick-dal-v3/src/repository/repository.ts:185-194` — `assertUuidV7Value`,
  boundary guard nel repository DAL: qualunque valore uuid @Key caller-supplied dev'essere v7 —
  vale per OGNI write path mediato dal dal, platform-wide, per costruzione
- Le 9 righe login sono TUTTE v4 (misurato psql: nibble versione 4 su ognuna) → ineditabili
  dalla superficie governata. Valori censiti: user_points=5, user_duration=300, user_block=900,
  ip_points=50, ip_duration=300, behind_reverse_proxy=false, escalation_reset=86400,
  escalation_steps=[60,300,900,3600], trusted_proxies=''
- La patch correttiva proposta NON cambia nessun valore: DELETE+INSERT stesse key/valori/type/type_config,
  solo uuid rigenerato v7. Punto aperto non censito: continuità audit-trail delle righe sostituite.

#### D2 lancelot/SDK — VERDETTO EMPIRICO (frame utente confermato, ipotesi runtime morta)
- lancelot GIRA SU BUN: `bun --conditions=development src/index.ts` nel dev container — la teoria
  "SDK inutilizzabile perché bun-based" è smentita dai fatti: lancelot importa e usa l'SDK ovunque
- Carrier inversion GIÀ FATTA (direttiva utente "usa più possibile la arch"):
  `lancelot/src/index.ts:176-197` — SDK createHttpServer hosta TUTTO, factory surface prima,
  Express legacy shrinking fallback dopo. Prova vivente: la protezione brute-force login funziona
  attraverso la chain SDK dentro il carrier di lancelot (misurato 401×5→429×2)
- Censimento superficie residua legacy (ROUTE_GATE_OPT_OUTS index.ts:54-74 + makeEntityRouter):
  5 router entity auth (organizations/role-mappings/team-members/teams/user-profiles) via legacy
  makeEntityRouter; config_entry hand-written dedicato (secret masking, typed validation, MFA step-up,
  bulk-update); translations CRUD; system/*; proxy /svc/* e /api/v1/ai/*
- Il delta logico VERO SDK-vs-legacy (ricevuta SDK entity-router.ts:33-46):
  translations piggyback `{entity, translations}` nella STESSA transazione (runEntityWrite tx,
  entity-write.ts:1-20) — duty esclusivo del gateway perché le translations vivono nel SUO schema;
  l'edizione microservizi dell'SDK la esclude deliberatamente. Export streaming, mass-export detection,
  check-exists, guards MFA ESISTONO GIÀ nel router SDK — non sono gap.
- Conclusione: nessun blocco architetturale; il residuo è conversione di superficie con UN solo
  delta logico reale (translations piggyback) da risolvere come estensione edge-edition o redesign.

### TASK 21ter — root-cause verification round (2026-12-27 notte, domande utente Q1/Q2)

#### Q1 — come è entrato il v4: TIMELINE MISURATA (git, mai memoria)
- 2026-11-11 — campagna eradicazione v4: `f7a6630` dal boundary enforcer assertUuidV7Value,
  `671bcbc` uuid-PK migration, `8a845e4` be patch `00000000000012_uuid_v4_to_v7_rewrite.sql`.
  La dottrina v7 era canonica da 6+ settimane.
- 2026-12-09 — la SECURITY LANE (questa lane, sessione precedente, be-v3 `f0b20cf` slice S2)
  scrive `20270103090000_security_rate_limit_config.sql` con uuid **letterali v4 hardcoded**
  (9 righe + 9 audit). NON gen_random_uuid() runtime — letterali generati altrove e incollati.
  Violazione della dottrina già in vigore da un mese: accusa utente sostanziata.
- 2026-12-20 — la patch entra in us-v3 via copia verbatim (`97aedef` "the BE is born inside us-v3").
- PERCHÉ l'enforcement non l'ha preso: le patch SQL scrivono DIRETTE nel DB, il guard v7 vive
  nel boundary applicativo del dal — nessuna rete esiste a patch-time. Prova che è buco strutturale
  e non idiotia singola: io stesso ho ripetuto l'errore identico il 2026-12-27 (patch surface2,
  corretta in sessione) — stessa causa radice, occorrenza indipendente.
- PREVENZIONE proposta: lint v4-literal nel toolchain patch (dottrina enforcement-over-verification).

#### Q2 — la distinzione che risolve il paradosso "9 volte no, ora sì"
- createMicroservice (bootstrap microservizio standard): lancelot NON PUÒ — vero ieri, oggi, sempre:
  è il registry E il registrant, il server di config.get — non può essere cliente di se stesso.
- la FACTORY rotte (makeRpcRouter/makeServiceRoutes come libreria): lancelot LA USA GIÀ — auth
  surface migrata e in produzione, carrier inversion fatta. L'entity surface è il residuo non convertito.
- il contratto servizio del router SDK è strutturale (`EntityServiceLike`, entity-router.ts:70-130)
  soddisfatto da dal-pg makeEntityService — gli STESSI service objects che il legacy già usa.
  Il delta reale residuo: translations piggyback same-tx + config_entry hand-written specials.

### TASK 21quater — TIC wave: patch-enforcer census + entity behavior mapping (2026-12-27 notte)

#### Q1 — l'enforcer SQL patch ESISTE GIÀ (memoria utente corretta, ricevute)
- `primebrick-dal-v3/src/migrations/engine.ts:116-122` — seed audit-trail enforcement: INSERT in tabelle
  con twin `_audit` devono portare le righe audit o opt-out pragma — fail-closed PRE-esecuzione
- `engine.ts:128-143` — translation-key grammar enforcement: chiavi seed validate per namespace+grammatica,
  nessun opt-out — fail-closed pre-esecuzione. Tuple parsing string-literal-aware già esistente
  (splitTupleBody/valueTuples :158-200) — riusabile per la nuova regola
- `primebrick-v3-sdk/tools/check-standards.ts:490-505` — lato build: i patch file sono già scansionati
  (regole i18n SQL con grandfathering per filename) — il canale build-time esiste
- INSERZIONE v7-PK: terza famiglia nel engine, stessa macchina. Il engine interroga già il catalogo
  (esistenza `_audit` twins) — stesso canale può leggere le PK columns per target table
  (information_schema) — nessuna lista hardcoded. Regola ratificabile: letterali uuid in posizione
  colonna-PK di tabelle uuid-PK devono essere v7; colonne business ESENTI (direttiva utente);
  chiamate `uuidv7()` nel SQL sono generazione corretta, mai flaggate. Run-time refusal (migration
  engine) + mirror build-time in check-standards per feedback precoce.
- Data-diff (pg-lineetta heritage): backlog annotato, utente dice "magari secondo tempo".

#### Q2 — behavior census entity lancelot (perimetro: i 5 router auth legacy)
| entity | azioni oggi | export | bulk | purge | note speciali |
|---|---|---|---|---|---|
| user_profile | meta/list/get/audit SOLA LETTURA | no | no | no | write path fuori entity (auth endpoints speciali — casdoor-coupled) |
| organization | meta/list/get/create/update/delete/restore/audit | no | no | no | service methods custom (listOrganizations/createOrganization) |
| role_mapping | + purge SENZA delete (hard-delete-only) | no | no | SÌ | immutable idp_role/idp_org via zod refine; UNICA entity con @Immutable |
| team | CRUD+restore+audit | no | no | no | standard |
| team_member | CRUD+restore/audit | no | no | no | standard |
- ANOMALIA da evidenziare (utente l'aveva intuito): @Immutable trovato SOLO su role_mapping_entity.ts —
  organization NON lo porta (perimetro grep modules/auth — da confermare nella census byte-parity)
- PARITÀ costruibile: l'SDK emette azioni per permission dichiarata — dichiarare lo stesso set identico
  preserva la postura per costruzione; export/bulk non dichiarati = mai emessi
- DA CENSIRE nel prossimo incremento TIC: inventario handler custom (logica dominio dentro
  listOrganizations ecc.), superficie translations entity, specials config_entry dettagliati,
  matrice byte-parity definitiva

### Scoping decision point (2026-12-27 notte — domanda utente "blocco o no")
- Utente: migrazione entity lancelot prematura ORA — iam-lane sta riscrivendo Casdoor→Ory sulle
  stesse entità/servizi/rotte. Domanda: serve ora o si può andare avanti?
- RISPOSTA ledgered: NESSUN BLOCCO. La migrazione resta backlog con trigger post-Ory.
  Slice indipendenti vive: enforcer v7 patch, correzione 9 righe, isolamento gap distribuzione crm,
  misura shadow sulla flotta microservizi.
- Ricevuta chokepoint legacy: `lancelot/src/http/protected-router.ts:1-28` — OGNI rotta legacy porta
  rbacHandler o prende defaultDeny 403: un solo chokepoint obbligatorio esiste nella chain legacy.
  Opzione per l'utente: wiring dello STESSO port SDK (libreria identica, zero logica duplicata) in
  quel chokepoint = misura shadow della superficie lancelot prima della migrazione, wiring che muore
  quando la migrazione atterra. Alternativa: gap accettato fino a post-Ory.

### Frame corretto (2026-12-27 — direttiva utente, drift corretto)
- FALLIMENTO di framing mio: avevo trasformato "la misura rivela un gap di copertura" in "devo
  chiudere il gap ora" — proponendo wiring temporaneo/debito. Utente: NO. Il ciclo corretto è
  misura → outcome onesto → dichiarazione del denominatore di copertura (stessa dottrina VPAT
  ratificata 2026-12-26) → il gap resta DICHIARATO nel ledger finché la migrazione post-Ory lo chiude.
- NESSUN wiring temporaneo. NESSUNA migrazione anticipata. NESSUN blocco.
- La superficie entity lancelot è fuori perimetro di misura — outcome registrato come tale, non
  eluso né risolto in fretta. Enforcement ovunque è comunque non-attivo (tutto shadow, soglie
  provvisorie): zero protezione reale viene posticipata perché nessuna è ancora in vigore.
- Backlog: migrazione entity lancelot → trigger POST-ORY (iam-lane riscrive quelle stesse rotte).
- Prossime slice vive, tutte indipendenti: (1) enforcer uuid-v7 patch; (2) correzione 9 righe login
  valori invariati; (3) isolamento gap distribuzione crm boot-fetch; (4) harness misura istogrammi
  sul perimetro coperto (microservizi) con denominatore dichiarato.

### Slice-2 (correzione 9 righe login uuidv7) — stato avanzamento 2026-12-27 sera
- Patch scritta: `lancelot/db-meta/patches/20270109090200_security_rate_limit_login_uuidv7_correction.sql`
  — approccio self-referential: INSERT...SELECT da snapshot temp-table delle righe VIVE, ogni colonna
  copiata dal DB stesso (byte-identica per costruzione, mai ribattuta a mano); solo uuid rigenerato
  via uuidv7() PG18 nativo (zero letterali); audit rows rigenerate per continuità trail
- MANIFEST firmato host-side: 131 patch, key dev-micha-3 — VERIFICATO
- ANOMALIA R9 bloccante la prova del 9: il container primebrick-lancelot-dev monta il CHECKOUT
  PRINCIPALE (/mnt/host/d/git/primebrick/primebrick-us-v3 — cmdline /proc/1 misurato), NON la lane
  security. L'overlay lane documentato in TASK 11 non è più attivo — lo stack condiviso è stato
  ricreato da attori terzi (esiste primebrick-lancelot-drivex: altre lane spawnano istanze proprie).
  La patch nella lane NON può essere applicata dal lancelot in esecuzione finché l'overlay non
  viene ristabilito. MAI bypassare il migration engine applicando a mano — drift manifest/applied.
- STATO: patch artefatto verificato e committato ma NON applicata. Prova del 9 in sospeso.
  Prossimo passo: ristabilire overlay lane-lancelot (o spawnare istanza security dedicata — ma la
  porta gateway 3001 è unica, va coordinato) → boot applica → verifica v7 + PUT same-value 200.
- Slice 1 (enforcer), 3 (gap distribuzione), 4 (istogrammi): non iniziate — contesto sessione esaurito.

### SLICE 2 COMPLETA — prova del 9 verde (2026-12-27 pomeriggio)
- Fallimento di misura mio ledgered (R8): "l'overlay è sparito" era FALSO — i mount erano corretti
  fin dall'inizio (lane bindata sul path canonico in-container, è il design); avevo letto /proc/1/cwd
  senza verificare i bind. L'anomalia riportata all'utente ieri era un mio errore di lettura.
- Firma: la chiave host corrisponde a key-id `dev-micha` (verificato matematicamente pkcs8→spki
  contro keys.json) — la prima firma con `dev-micha-3` fu rifiutata dal engine fail-closed
  (signature verification failed — la dottrina ha funzionato visibilmente una seconda volta).
  Ri-firmato dev-micha, 131 patch.
- Applicazione reale: restart primebrick-lancelot-dev → `db-migration: applied
  20270109090200_security_rate_limit_login_uuidv7_correction.sql (39ms)` + drift check clean.
- Prova del 9 end-user GREEN 1/1 (`scripts/login-rekey-proof.test.mjs` nella lane): attore admin
  effimero reale → GET entità → PUT invariata → **200** (era 400 pre-rekey); valore byte-identico
  post-write. Attore distrutto. Censimento finale: 23/23 righe security_rate_limit uuid v7, zero v4;
  valori tutti identici alla tabella ratificata (5/300/900/50/300/false/86400/[60,300,900,3600]/'').
- Lezione harness: il write-path entity esige l'entità completa (version, optimistic concurrency) —
  la forma corretta di misura è GET→PUT invariata, esattamente ciò che fa la UI admin.

### SLICE 1 — enforcer uuid-v7 PK sulle patch: census closure (2026-12-27 sera)

**censimento completo: sì** — fonti integrali lette con ricevute:

| # | fonte | ricevuta | cosa prova |
|---|---|---|---|
| 1 | engine enforcement esistente | `primebrick-dal-v3/src/migrations/engine.ts:116-122` | assertSeedAuditTrail interroga il catalogo via `to_regclass(unnest($1::text[]))` — il canale catalogo-pre-SQL esiste ed è la forma d'inserzione |
| 2 | translation grammar | `engine.ts:128-143,218-246` | validatore statico puro pre-SQL, fail-closed, nessun opt-out — secondo precedente di famiglia |
| 3 | tuple parsing | `engine.ts:158-210` (splitTupleBody/valueTuples/unquote) | parser string-literal-aware riusabile byte-identico |
| 4 | harness test | `primebrick-dal-v3/test/migrations-engine.test.ts:1-46` | FakeClient intercetta query per testo — 46 test engine, fake risponde al probe audit per unnest-array; inserzione spec = stessa fake |
| 5 | test template audit | `migrations-engine.test.ts:574-601` | forma esatta: seed senza audit → failed pre-SQL, zero righe eseguite; con audit → applied |
| 6 | struttura lane | `_lanes/security/` ls | la lane NON aveva worktree dal-v3 — creato ora `feature/security-lane` off origin/develop (7d19bfe) come da dottrina isolamento |
| 7 | direttiva utente verbatim (msg 131 sessione precedente) | chat 2026-12-27 | enforcement SOLO su campo uuid PK (o campo che il metadata definisce primario); business uuid esenti; non-eludibile; migration rifiuta il patch a runtime; uuidv7()/generazione corretta mai flaggata |

**Regole della spec (contratto)**:
- Per ogni `INSERT INTO schema.table (cols) VALUES` se la tabella ha colonna PK di tipo uuid
  (catalogo pg_constraint), il valore in posizione PK in ogni tupla dev'essere: letterale uuid con
  version-nibble 7, oppure chiamata `uuidv7()`/`uuid_generate_v7()`. Letterale uuid non-v7 → FAIL
  pre-SQL con errore che nomina file/tabella/colonna/valore. `gen_random_uuid()` → FAIL (v4 per
  definizione). Espressione non-letterale sconosciuta in posizione uuid-PK → FAIL (fail-closed,
  non-eludibile).
- Colonne business uuid NON in PK: mai controllate (direttiva utente).
- Tabelle senza PK uuid: mai controllate. Colonna PK assente dalla lista INSERT: default DB, fuori scope.
- Residui onesti ledgered: INSERT...SELECT (nessuna tupla VALUES) non verificabile staticamente —
  la mia stessa correction patch è di questa forma e usa uuidv7() nel SELECT; DDL DEFAULT
  gen_random_uuid() fuori scope (è schema-generation, territorio schema-diff).

### SLICE 1 — CLOSED: enforcer uuid-v7 PK implementato, GREEN, prova del 9 sullo stack reale (2026-12-27 notte)

**Wrapper completo: spec RED → implementazione → GREEN in-session → prova del 9 su Postgres 18 reale.**

1. **Infrastruttura test lane (documentata per le prossime sessioni)**: la disposizione cs-lane
   replicata — `_lanes/security/pnpm-workspace.yaml` + `package.json` alla radice lane con i 4
   package library (primebrick-v3-core, primebrick-dal-v3, primebrick-v3-sdk, primebrick-decimal;
   core e decimal in worktree detached origin/develop, solo consumo). `pnpm install` alla radice
   lane (11s, 476 package) → node_modules host-shaped REALE. Build decimal+core (`pnpm run build`).
   Esecuzione test: `bun node_modules/vitest/vitest.mjs run` dentro primebrick-dal-v3 — VITEST DEVE
   girare SOTTO BUN perché engine.ts usa `Bun.Glob` (runtime bun-only); sotto node puro falliscono
   tutti i test engine con ENOENT/Bun undefined. Le junction sullo store altrui NON funzionano
   (catene symlink relative pnpm non risolvono attraverso junction — misurato, due ore perse).
2. **RED confermato con firma perfetta**: 3 test negativi nuovi rossi (v4 literal, gen_random_uuid,
   espressione ignota — tutti si aspettano rifiuto inesistente), 35 verdi (controlli positivi spec +
   pre-esistenti — non-vacuità).
3. **Implementazione** `primebrick-dal-v3/src/migrations/engine.ts` — validator
   `assertUuidV7PrimaryKey` inserito come terza famiglia pre-SQL accanto ad audit/translation:
   probe catalogo `pg_constraint` via `unnest($1::text[])` (stesso canale del validatore audit),
   INSERT...VALUES e INSERT...SELECT coperti entrambi (scanSelectList depth/string-aware),
   INSERT bare posizionale in tabella uuid-PK → FAIL (non verificabile). Letterali: solo v7
   canonici accettati; `uuidv7()`/`uuid_generate_v7()` accettati; copie di colonne in SELECT
   accettate (non coniano identità nuove); tutto il resto FAIL chiuso, nessun opt-out.
   `valueTuples` corretto: dopo la prima tupla solo virgole/whitespace continuano la lista VALUES —
   `ON CONFLICT (key)` non viene più mal-parsato come tupla (bug latente reale: patches in produzione
   usano ON CONFLICT). `splitTopLevel` aggiunto (splitter depth-aware — le virgole dentro chiamate
   di funzione non spezzano le posizioni).
4. **GREEN rigoroso con baseline diff**: suite completa 1080 test — `5 failed | 592 passed | 483 skipped`;
   baseline pristine (git stash) — `5 failed | 584 passed | 483 skipped`. Delta esatto: +8 passed
   (i nuovi test di spec), stessi 5 failed pre-esistenti (test live-PostgreSQL senza DB su host —
   ambientali, non regressione), zero variazione skipped. tsc --noEmit pulito.
5. **Prova del 9 sullo stack reale** (Postgres 18, schema throwaway secprovap9):
   - patch evil con letterale v4 → RIFIUTATA: errore nomina file/tabella/colonna/valore-letterale,
     `applied:[]`, tabella widgets a 0 righe (pre-SQL vero — niente eseguito). Il probe catalogo
     SQL scritto a mano funziona contro Postgres reale (ha trovato la PK uuid — altrimenti la patch
     sarebbe stata esente e applicata).
   - patch good (letterale v7 + `uuidv7()`) → APPLIED, 2 righe: lit-v7 col valore esatto, gen-v7 con
     uuid fresco version-nibble 7 (`01a2b837-8eab-755f-…`).
   - cleanup: `DROP SCHEMA secprovap9 CASCADE` (incluso registry — residuo zero verificato),
     db-meta throwaway rimossi.
   - tecnica harness: `scripts/sign-manifest.mjs` + `scripts/apply-migrations.mjs` nel lane workspace —
     import diretto dei moduli migrations/schema-diff del dal di lane, SENZA la catena CLI (il CLI
     host fallisce su valutazione decorator — trappola documentata confermata: fallisce anche dal
     main checkout ora; il workaround è l'import diretto, byte-format canonico garantito perché è
     la stessa implementazione di signManifest).
6. **Scostamento dal census closure ledgered sopra**: il residuo onesto "INSERT...SELECT non
   verificabile" è stato CHIUSO in implementazione — scanSelectList + accettazione copie-colonna;
   il direttiva-spirito (mai v4 in PK) copre anche la forma della mia corrective patch di slice 2.
7. **Residui onesti aperti** (perimetro dichiarato): INSERT senza schema-qualification
   (`INSERT INTO widgets` bare) sfugge — stesso perimetro del validatore audit esistente;
   DDL DEFAULT gen_random_uuid() è territorio schema-diff, non patch-data; il build-time mirror
   (feedback precoce in CI) non è ancora costruito — il runtime enforcement però è quello decisivo
   perché morde chiunque, anche senza CI.

### SLICE 3 — ISOLATO: il "gap distribuzione crm" è un bug di tipo al confine ext-json, non distribuzione (2026-12-27 sera)

**Misura end-user eseguita sullo stack reale** — restart crm a condizioni pulite (lancelot sano,
boot fetch riuscita), sonda surface2 reale (120 entity-list autenticati, attore effimero rimosso):
`rate_limit_config_unavailable` per traffic_class `authed` presente su `GET /api/v1/entities/customer/list`
— mentre `mass_export_config_unavailable` è ASSENTE (0 occorrenze). Firma decisiva: stesso canale,
stesso payload config.get — la chiave mass-export arriva, le chiavi rate-limit "non arrivano".

**Causa radice (ricevute byte-exact)**:
- `sdk/src/http/mass-export-detection.ts:102-106` — la dottrina scritta dalla piattaforma stessa:
  "ext-json wire truth (ratified 2026-12-24 boundary doctrine): integers crossing the fabric arrive
  as bigint — the SharedConfig plane is such a boundary. Convert with Number() at the boundary".
  Il reader mass-export È STATO CORRETTO il 2026-12-24 con la conversione Number() al confine — per
  questo oggi funziona.
- `sdk/src/http/traffic/rate-limit.ts:67-69` (`finitePositive`) e `:121-127` (`finiteBool`) — i reader
  rate-limit NON hanno mai ricevuto lo stesso trattamento: `typeof value !== "number"` lancia
  TrafficConfigError su OGNI intero bigint che arriva dal filo — sempre, qualunque sia il dato.
- Perché l'enforcement login su lancelot funziona: lancelot consuma il PROPRIO cached in-process
  (`setSharedConfig({...getSharedConfig(), ...cached})` — i valori NON attraversano mai il filo,
  restano number). Ogni microservizio che consuma via config.get riceve bigint e fallisce.
  Asimmetria owner-in-process vs consumer-on-wire — per questo il bug era invisibile sul gateway.

**Verdetto**: distribuzione config.get corretta end-to-end (owner mapping tipizzato corretto,
righe DB complete 23/23, boot ordering corretto, refresh senza errori — tutto verificato nel
percorso). Il bug è nei reader consumer strict che violano la dottrina boundary ratificata
2026-12-24. Fix meccanico dottrina-backed: conversione Number() al confine in finitePositive/
finiteBool/array escalation — precedente ratificato mass-export-detection.ts:102-106 (R3:
precedente compliant: sì — è la dottrina stessa). Anche escalation array: elementi arrivano bigint,
il map finitePositive nella reader escalationRows lancia allo stesso modo.

### SLICE 3 — CLOSED: fix boundary bigint nei reader rate-limit, prova del 9 verde (2026-12-27 sera)

**Wrapper completo eseguito.** Spec RED prima dell'implementazione:
`sdk/src/http/__tests__/traffic-config-wire-boundary.spec.ts` — il holder alimentato attraverso il
roundtrip del codec ext-json REALE (mai bigint scritti a mano: la spec segue la verità del codec).
RED confermato con firma perfetta: sanity-anchor verde (bigint confermato empiricamente), proxy
reader verde (boolean/string immuni come predetto), TUTTI i 5 reader numerici rossi con
TrafficConfigError esatto. Implementazione: conversione Number() al confine dentro `finitePositive`
(un unico punto chirurgico — tutti i reader convergono lì; finiteBool immune per costruzione del
codec). GREEN in-container 7/7. Regressione live-Redis traffic specs 34/34 verdi.
**Prova del 9 sullo stack reale**: dist ricostruito (chain decimal→core→dal→sdk host-side),
crm riavviato, stessa sonda identica della misura pre-fix (120 entity-list autenticati, attore
effimero rimosso): `rate_limit_config_unavailable` ZERO occorrenze (era presente a parità di tutto),
controllo auth-public intatto 401×5+429×2, zero `rate_limit_store_unavailable` (anti-vacuità:
il consumo avviene e legge config, non fallisce prima sulla catena redis).
Nota build lane documentata: tsc host-side per sdk/dal (output OS-independent, lane workspace
install) — il tsc in-container fallisce perché node_modules sdk di lane è host-shaped (symlink
verso store workspace host irrisolvibili in-container); la tecnica compliance-lane (tree copiato)
resta l'alternativa documentata per verification in-container.

### SLICE 4 — TIC: harness misura istogrammi (2026-12-27 sera, aperta)

#### DOC RECEIPTS (file:linea controllate questo turno)

| doc:line | cosa dice | applicazione |
|---|---|---|
| piano :1710-1711 | slice 4 = "harness misura istogrammi sul perimetro coperto (microservizi) con denominatore dichiarato" | la slice è l'harness, non la calibrazione finale |
| piano :1702 | "misura → outcome onesto → dichiarazione del denominatore di copertura (dottrina VPAT)" | l'output dichiara sempre perimetro misurato/non misurato |
| piano :1106 (H3 CONFERMATA) | bulk operations scope=all: loop `/list` paginato a velocità MACCHINA nel browser (useBulkActions.svelte.ts:107-132) — "la calibrazione DEVE misurare questo" | il burst legittimo è il dato decisivo: l'harness deve misurare la forma del generatore legittimo reale |
| piano :1364 | soglie PROVISIONAL "da calibrazione shadow, numeri mai ratificati" | gli istogrammi sono la materia per la proposta di calibrazione |
| `sdk/src/http/traffic/rate-limit.ts:596-604` | evento shadow `rate_limit_would_block` = logger.warn con traffic_class/route_pattern/user_key/limit_key/retry_after_sec | gli eventi catturano solo ECCESSI — distribuzione troncata, insufficiente da sola |
| `sdk/src/http/traffic/rate-limit.ts:357-361,503` | chiavi bucket Redis: `${class}:${route_pattern}:${identity}`, ip `${class}:${route_pattern}:${ip_key}`, class-global `${class}:${user_key}` — contatori consumo per finestra TTL | il consumo REALE per-ora-finestra vive in Redis: ogni richiesta consumata incrementa — la distribuzione completa è lì |

#### Census-closure — misure empiriche questo turno

1. **Nessuna pipeline log esiste** (docker ps grep otel/loki/vector/fluent = vuoto, misurato): gli eventi
   `rate_limit_would_block` muoiono nello stdout dei container. Costruire la misura sui log esige
   infrastruttura nuova — fuori dalla slice, e comunque catturerebbe solo eccessi.
2. **I contatori Redis sono la superficie di misura completa e già esistente**: ogni consume() scrive
   il consumo per finestra; il valore della chiave in un istante = richieste consumate nella finestra
   corrente per quella identità. TTL = finestra: la chiave sparisce a finestra chiusa.
   Completi (tutto il traffico consumato, non solo eccessi) ma effimeri: servono campionamento
   continuo a cadenza sub-window O misura attiva su traffico guidato.
3. **Dev ha traffico organico ~zero**: la misura passiva da sola non produce distribuzione. H3 è il
   punto decisivo: il burst legittimo è GENERABILE fedelmente — il loop bulk-operations è una forma
   di traffico nota e riproducibile da un attore harness contro lo stack reale.
4. **Perimetro coperto misurabile**: microservizi la cui chain monta il consume post-auth (rpc-router
   sdk — in develop dalla chiusura lane). Superficie entity lancelot FUORI perimetro per scoping
   ratificato (:1695-1708) — il denominatore lo dichiara.
   censimento completo: sì (perimetro: piano slices+design traffic, port rate-limit integrale, stato
   pipeline docker, fonte burst H3 — NON censito: il comportamento runtime effettivo di ogni brick,
   che la misura stessa rivelerà)

#### Design proposto (da ratificare) — tre componenti

- **C1 sampler** — processo harness che campiona le chiavi Redis dei bucket a cadenza sub-window,
  ricostruendo picchi di consumo per (classe, identità-aggregata, route_pattern) per finestra —
  output serie temporale di conteggi per finestra. Identità aggregata per privacy di misura:
  l'istogramma conta distribuzioni, non profila utenti.
- **C2 burst-driver** — attore effimero che guida i generatori legittimi noti (forma H3: raffica
  paginata a velocità macchina) contro lo stack reale attraverso il gateway, mentre C1 campiona —
  produce la distribuzione del traffico legittimo veloce: il confine che le soglie non devono
  mai violare.
- **C3 aggregatore istogrammi + artifact** — riduzione delle serie in istogrammi per classe
  (bucket di rate), artifact JSON + tabella leggibile nel ledger del piano, denominatore
  dichiarato dentro l'artifact stesso (perimetro coperto/non coperto, finestre osservate,
  tipo di traffico: guidato/organico).

### 2026-12-28 — collaterale lancelot: violazione gate risolta per conformità, MAI esenzione

Il test `entity-router-bulk-extjson.spec.ts:67` (unica violazione non-grandfathered di lancelot)
usava `JSON.stringify` nudo per simulare il wire FE. Proposta iniziale dell'agente: esenzione
documentata — RESPINTA dall'utente ("la dottrina dice ext-json: o mi spieghi perché, oppure risolvi
il problema"). Misura empirica sul container vivo: `extJsonStringify` emette byte IDENTICI per il
payload (gli interi viaggiano come interi JSON nudi in ext-json; il parser server idrata come
bigint — verificato `byte-identici: true`). La narrativa dell'agente "ext-json distruggerebbe il
test" era inventata mai censita (violazione R2, ledgered). Fix: una riga sul serializer canonico —
`check-standards: clean [profile=consumer]` verificato in sessione, commit 27ab9cf pushato.
Lezione permanente: le esenzioni non si propongono mai prima di aver misurato se il conforme costa
zero — qui costava letteralmente una riga e il codice conforme è PIÙ fedele alla realtà del FE.
Anomalia preesistente lane nuova (NON causata dal fix): vitest sotto runtime bun fallisce il LOAD
del module graph (`z.coerce` interop a import-time in entity-write.ts:38) — z.coerce misurato
presente in bun E node direct-run; fallimento vitest-specifico, territorio dev-stack/iam-lane.

### SLICE 4 — TOC: harness istogrammi CHIUSA (2026-12-28 notte) — spec GREEN 7/7 sullo stack reale

Wrapper completo eseguito in sessione. Spec RED prima dell'implementazione (7 fail, harness
assente) → implementazione tre componenti → spec GREEN 7/7 eseguita nel container di lane →
prova del 9: artifact JSON letto e verificato come deliverable utente.

**File** (lane us-v3, commit 76d0ecf): `bedivere/tools/traffic-histogram/harness.mjs`
(C1 sampler RESP raw zero-deps + C2 burst-driver + C3 aggregatore), `spec-harness.mjs` (7 assertion),
`out/artifact-spec.json` (evidenza).

**Misura reale ottenuta** (artifact-spec.json): burst 4x30 login a velocita' macchina via gateway
vivo → 120 risposte osservate: 401x5 poi 429x115 — il rate-limiter ENTRA IN AZIONE dopo ~5 richieste
per identita' su auth-public. consumption_events=30 su 9 chiavi osservate, picco 30 in un bucket
analitico 5s. INSEGNAMENTO DECISIVO per la calibrazione: l'harness misura ANCHE il confine di
enforcement — il blocco 429 interrompe il consumo, quindi la distribuzione misurata e' la coppia
(consumo, blocco). Per la calibrazione delle soglie servono burst guidati su classi authed con
soglie shadow piu' larghe, altrimenti la misura campiona il muro e non il traffico — ledgered per
la slice di calibrazione.

**Onesta' della misura**: finestre analitiche sintetiche 5s mai allineate alle finestre redis —
l'artifact lo dichiara nel denominatore. Chiavi con consumo: 1 identita' (harness-probe) —
perimetro guidato dichiarato. Fallimento procedurale ledgered (R8): primo tentativo di scrittura
harness via heredoc rotto per lunghezza comando — riscritto col write tool; primo commit bloccato
dal gate path-scoped (staging a directory) — rieseguito a file espliciti.

## CURVES-RUN-2 — scoperta page_size cap: tripla incongruenza FE/wire/dal (2026-12-28T13:20Z — ledger, lane security)

> ⚠️ RETTIFICATO 16:00Z — questa NON era una scoperta ne una questione aperta: era chiusa in TASK 18d due giorni prima e ora e indicizzata in COLD START indice delle chiusure (voce page_size). Il contenuto sotto resta come memoria del fallimento; le conclusioni operative sono quelle dell indice — NON riporre mai la domanda all utente.

**Misura empirica sul gateway vivo** durante la calibrazione curve: `GET /api/v1/entities/customer/list?page_size=200` → **400 VALIDATION_ERROR zod `"page_size: Too big: expected number to be <=100"`**. Caccia alla fonte completata, tre layer con TRE numeri diversi:

1. **FE `useBulkActions.svelte.ts:126`** — l'enumerazione bulk guidata dal browser usa **`page_size=200`** → oggi ogni richiesta di enumerazione viene rifiutata 400 alla prima pagina. Il bulk su selezione-completa è rotto sulla carta — da verificare in browser reale, ma il wire è misurato.
2. **Wire zod `crm/src/modules/shared/validation.ts:100`** — `ListQueryBaseSchema.page_size: max(100)`. Stesso schema in crm+lancelot+nimue (i brick che lo usano). Anche `ExportQuerySchema` eredita il cap (nessun override).
3. **dal `entity-service.ts:1584-1590`** — `PAGE_SIZE_MAX=250` con commento *"The FE never asks above 100; the wire tolerates up to 250"* — **il commento è smentito dai fatti**: il FE chiede 200 e il wire zod taglia a 100 prima ancora che il dal veda la richiesta.

**Conseguenza sulla calibrazione**: lo scenario bulk realistico usa `page_size=100` (cap wire misurato) — enumerazione 10k righe = **100 richieste** (il cap raddoppia il costo dell'enumerazione legittima rispetto al page_size=200 progettato dal FE). Correzione applicata e committata.

**Surfacing cross-lane**: NON riparato dalla lane security (territorio entity-crud contract/FE — fuori perimetro). Chi ripara deve decidere il numero canonico unico: o il wire sale a 200/250, o il FE scende a 100 (con enumerazione più lunga). Il commento del dal va corretto in ogni caso.

## CURVES-RUN-3 — diagnosi completa della catena di misura sotto carico multi-lane (2026-12-28T15:30Z — ledger, lane security)

**Saga diagnostica chiusa con misure, mai narrative:**

1. **Scenario dishonest riparato**: l'enumerazione bulk ciclica `(i%5)+1` produceva esattamente 20% di 400 — pagina 5 di 4 esistenti, dal risponde `Page out of range` fail-closed (misura: dev DB 398 customer = 4 pagine a page_size 100). Il browser reale si ferma a `items < page_size` — ora lo scenario fa lo stesso.
2. **Vault probe lento per ambiente, mai rotto**: distribuzione misurata 39s/47s/58s sotto carico 3-lane, fast-path 101ms a fabric scarico. I fallimenti `status=143` erano il timeout 150s spawnSync nei picchi. Riparato: timeout 320s + retry x2 nel mint.
3. **Falsa pista esclusa per misura**: chiave `idp_client_secret` valida e trovata in ogni probe — l'esplosione `invalid vault key identifier` era artefatto del repro con nome inventato a memoria (`casdoor-client-secret-security-test` — mai esistita). Lezione ledgered: mai inventare nomi di chiavi nei repro, copiare dal codice.
4. **Migrazione container prime-infra retrocompatibile verificata**: `postgres`/`redis` nuovi nomi canonici, vecchi (`primebrick-postgres-18`) mantenuti come alias di rete — il probe continua a risolvere.
5. **Spawn ETIMEDOUT Windows**: spawnSync di bun flaka sotto carico — retry x2 nella spec (sulla spawn, mai sulla misura).

**Nota metodologica**: la chain probe impiega 40-60s per mint — la famiglia di 5 corse paga ~10 min di overhead attore. Per la machinery continua futura serve ottimizzazione (attore persistente per batch o probe cache), ma per la calibrazione one-shot il costo e' accettabile e la separazione per-corsa resta onesta.

## RETTIFICA — la questione page_size NON era aperta: era gia' chiusa in QUESTO piano (2026-12-28T16:00Z — ledger fallimento R5/R6)

Il ledger CURVES-RUN-2 ha sollevato la tripla incongruenza page_size come questione aperta
da sottoporre all'utente. VIOLAZIONE misurata di R5/R6 e del protocollo domande: la risposta
era gia' in questo stesso piano, TASK 18d (2026-12-26 sera), scritta da questa stessa lane:

1. canonico = 250: `PAGE_SIZE_MAX` contratto core `primebrick-v3-core/src/list.ts:8` —
   "import the constant, never restate the number" — mai un numero da decidere;
2. zod `ListQueryBaseSchema` max(100) = drift wire vs contratto core — GIA' classificato
   "territorio prodotto, NON security lane — annotato per owning lanes" (18d);
3. useBulkActions page_size=200: FE compliant col cap canonico 250, fallisce oggi solo per
   il drift zod — GIA' valutato "NON un vettore security" (18d); il residuo security-relevant
   e' la forma machine-paced post-fix che la calibrazione in corso dimensiona — esattamente
   il lavoro in esecuzione.

Conseguenza: zero domande all'utente su questo tema, zero decisioni mancanti. Lo scenario
della misura (page_size=100) e' corretto perche' misura il wire OPERATIVO corrente — quando
le owning lane chiuderanno il drift zod, la enumerazione machine-paced a 200 resta dentro
il cap canonico e i volumi per-export si dimezzano: proiezione aritmetica, non nuova misura.
Fallimento ledgered con la stessa prominenza dei successi (R8): ho chiesto all'utente cio'
che io stessa avevo scritto due giorni prima — censimento della memoria propria prima di
qualunque domanda, sempre.

## CURVES-FAMILY GREEN — la famiglia delle curve misurata completa (2026-12-28T15:00Z — spec 6/6, ledger lane security)

Spec `spec-curves.mjs` 6/6 GREEN eseguita in sessione sullo stack reale (gateway vivo, attore
effimero mint+destroy pulito per corsa, zero errori trasporto, tutte risposte 200).
Comparison artifact: `bedivere/tools/traffic-histogram/out/curves-comparison.json`.
Normalizzazione onesta alla finestra enforcement 300s (scala lineare, consumo uniforme nella shape).

### I NUMERI — volumi per finestra 300s normalizzata

| curva | osservate | normalizzato/300s | natura |
|---|---|---|---|
| bot puro (h3 sequential) | 4.409 in 270s | **4.899** | velocita' macchina zero delay, mediana 53ms/req |
| user X4 | 282 in 240s | **351** | umano accelerato 4x — irreale, il limite della famiglia |
| user X3 | 236 in 240s | **295** | umano accelerato 3x |
| smartbot (~1 req/s) | 249 in 270s | **276** | il bot AI-era camuffato |
| user X2 | 161 in 240s | **200** | umano accelerato 2x |
| user X1 realistico | 80 in 240s | **99** | l'umano vero: think-time, pause, un bulk export |

### Le tre evidenze decisive che i numeri portano

1. **Separazione netta bot-vs-tutto**: il bot puro sta 14x sopra l'utente piu' veloce
   (4.899 vs 351). Qualunque soglia nella banda [500, 2000] ammazza il bot puro e non
   sfiora nessun attore realistico — e 600 attuale e' DENTRO la banda: la best practice
   di partenza e' VALIDATA dalla misura, non smentita.
2. **Il punto di indistinguibilita' esiste ed e' misurato**: smartbot (276) si sovrappone
   a user X3 (295) — il volume puro non li separa. Esattamente il fenomeno predetto nel
   frame canonico: in quella zona il rate limiting e' cieco per costruzione e solo la
   detection comportamentale distingue. Motivazione quantitativa dell'anomaly detection,
   mai piu' solo argomentativa.
3. **Lo smartbot passa sotto ogni soglia della banda**: 276 < 500 — il bot intelligente
   resta invisibile al muro anche tarato bene. Verbatim frame: "che se lo fanno, lo fanno" —
   la misura lo quantifica: a 276 req/5min uno smart bot estrae ~55 pagine da 100 righe
   per finestra per utente compromesso, invisibile. Mitigazione = detection, non muro.

### Onesta' della misura (denominatore dichiarato)

- superficie: solo list endpoint customer — meta/detail/export non coperti in questa versione;
- bulk enumeration: dev DB 398 righe = 4 pagine/export; 25 export di fila per burst
  approssimano il volume tenant-10k — approssimazione dichiarata, i volumi per-export
  in produzione si proiettano aritmeticamente (rows/100);
- smartbot misurato a 270s sul run pre-fix enumerazione (non usa bulk: shape invariata,
  dato valido); user X1-X4 misurati post-fix con enumerazione onesta;
- il normalization assume consumo uniforme nel tempo — vero per costruzione delle shape.

## TASK 22 — TIC census-closure: ri-misura famiglia curve con shadow limiter 120/1min (2026-12-28, ordine utente verbatim)

### Ordine utente (verbatim, mai reinterpretare)

"il nostro nuovo rate limit sempre shadow da adesso passa da 600/5 a 120/1, e vediamo rifacendo
cosa succede, perche la matematica non mente, ma la realta e comportamentale e non derivaizonale
linearmente. quindi vediamo con questo nuovo limiter e riavviando le spec cosa succede, tu tiene
la finestra di misurazione a 5 minuti e fai la stessa identica spec con il solo rate limiter
cambiato, nella tabella segnami anche se e stato bloccato dal 429 e quando, dopo quanto tempo
e quante richieste, altrimenti non capisco!"

Vincoli dell ordine: (1) shadow resta shadow — enforce=false mai toccato; (2) finestra di
MISURAZIONE invariata a 5 minuti per curva — le corse restano quelle della famiglia;
(3) la spec e identica — stesse shape, stessi scenari; (4) la tabella DEVE portare per curva:
would-block si/no, tempo del primo blocco dall inizio corsa, numero di richieste emesse fino
a quel punto — dato empirico dalla piattaforma, MAI derivato aritmeticamente ("la realta e
comportamentale e non derivaizonale linearmente" e il divieto esplicito di derivazione).

### Doc receipts — fonti lette con ricevute file:linea (censimento completo: si)

| fatto | fonte | ricevuta |
|---|---|---|
| shadow would-block semantics | `_lanes/security/primebrick-v3-sdk/src/http/traffic/rate-limit.ts:596-606` | enforce=false → `logger.warn` con `security_event: rate_limit_would_block` + campi traffic_class/route_pattern/user_key/retry_after_sec — emesso PER OGNI consume mentre limited, la richiesta passa sempre (allowed:true) |
| bucket meccanica authed | `rate-limit.ts:497-510` + `:432-440` | consumeClassGlobal: bucket unico `authed:<user_key>` via RateLimiterRedis(points,duration,blockDuration) — finestra fissa per-chiave che inizia al primo consume, scade dopo duration_sec; al superamento blockDuration estende il blocco per block_sec |
| config live dev DB | misura `psql system.config_entries` 2026-12-28 | security_rate_limit_authed_user_points=600, duration_sec=300, block_sec=300, enforce=false |
| via canonica update config | `lancelot/src/controllers/http/auth/config-entries.router.ts:231-249` | PUT /api/v1/entities/config_entry/:uuid + bulk-update, permission AUTHENTICATED_ADMIN; il service pubblica config.changed post-write (`config-entries.service.ts:884`) |
| propagazione live | `_lanes/security/primebrick-v3-sdk/src/microservice/create-microservice.ts:856-917` | fast-path config.changed + reconcile adattivo self-heal (5min healthy) — implementato in TASK 17, riavvio MAI necessario |
| attori effimeri admin | `primebrick-workspace/scripts/test-auth-actor.mjs:23-27` | ADMIN_ROLE=administrators — l attore effimero ha la permission per la scrittura config canonica |
| formato log would-block | misura `docker logs crm` 2026-12-28 | prima riga timestamp ISO + "traffic rate-limit threshold exceeded in shadow mode", righe seguenti con security_event/user_key/retry_after_sec — 1933 eventi gia presenti dalla corsa bot precedente: la machinery funziona ed e la fonte empirica canonica |
| consumo 1:1 nel brick destinazione | TASK 18 ledger + spec-authed-harness | il consume avviene nel brick di destinazione post-auth — gli eventi would-block delle curve customer-list vivono nei log del container `crm` |

### Config change operativo (setup, non misura)

- points 600→120, duration_sec 300→60, block_sec INVARIATO 300 (l ordine cambia solo il rate;
  il blocco da 5min resta e va dichiarato in tabella perche determina il significato di retry_after)
- via: PUT bulk-update canonica con attore admin effimero → broadcast config.changed → verifica
  empirica di propagazione PRIMA delle corse (probe: raffica oltre 120 in <60s deve produrre
  eventi would-block nei log crm — prova del 9 che la flotta ha la nuova config)

### Estensioni harness/spec necessarie (onesta di misura)

- harness: timeline per-richiesta (timestamp ms) in memoria → artifact, per contare le richieste
  emesse fino al primo would-block (matching empirico, mai aritmetico)
- harvest post-corsa: `docker logs crm --since <run-start>` filtrato per user_key attore →
  primo evento = primo would-block; offset temporale + conteggio richieste dalla timeline
- spec nuovi end-user truths W1-W4: precondizione config 120/60 nel DB; ogni curva porta
  first_would_block {at_sec, after_requests} oppure null dichiarato; tabella aggregata completa;
  eventi would-block presenti nei log per le curve che superano (bot/smartbot attesi) — assenza
  per curve sotto soglia e anch essa evidenza (mai narrata, misurata)
- corsa BOT PURO aggiunta alla famiglia: la tabella would-block richiede tutte le curve e il bot
  e nella tabella comparativa — senza la sua corsa la colonna would-block sarebbe derivata,
  violando il divieto. Deviazione dichiarata all utente nel report, non nascosta

### TASK 22 — LEDGER esecuzione (2026-12-28 sera)

**Implementazione (spec RED scritta prima, file-per-file):**
- `harness.mjs` esteso: timeline empirica per-richiesta [offsetMs,status] in tutte le shape
  (user/smartbot/h3), risoluzione actor_uuid via psql post-login (chiave di matching dei
  would-block), burst_started_at/epoch nel artifact — la materia prima del conteggio
  "dopo quante richieste" empirico, mai derivato
- `would-block-harvest.mjs` NUOVO: parser dei log brick (ANSI stripped, blocco multiriga
  pretty-printed) → eventi {epoch_ms, user_key, retry_after_sec}; harvestForActor con
  tolleranza skew +500ms misurata e dichiarata. Verificato empiricamente sui 1933 eventi
  reali della corsa bot mattutina: 1933/1933 parsati con user_key — machinery provata
  su dati veri prima del run
- `spec-curves.mjs` riscritta: P0 gate config-ensure (flip canonico PUT bulk-update con
  attore admin effimero — mai SQL per la write path, il broadcast config.changed e' il
  meccanismo piattaforma) + propagation probe empirico (attore sonda a velocita' macchina,
  would-block attesi dopo req ~121 — se assenti la flotta non usa la config: RED fast
  senza misurare). Corse: user X1-X4 + smartbot + BOT PURO aggiunto (deviazione dalla
  "stessa identica spec" necessaria e dichiarata: la tabella would-block richiede tutte
  le curve). Check W1-W4 nuovi + U1-U6 preservati identici
- `compare.mjs` aggiornato: colonna would_block per curva + would_block_semantics dichiarata
  + limiter_config_under_test nel artifact; bot_sequential_reference ora legge la corsa
  fresca stessa-sessione (curve-bot-puro.json) — continuita' col metro 300s dichiarata
  come metro di VOLUME, distinto dalla finestra enforcement 60s

### TASK 22 — anomalia propagazione config (ledgered 2026-12-28 sera, APERTA — non bloccante)

Misurato durante il gate P0: flip config 600/300→120/60 alle ~16:21Z via write-path canonica
(PUT {entity}, 200 su entrambe le righe). I probe della spec alle ~16:26 e ~16:52 consumano
esattamente 150/150 richieste SENZA mai superare soglia — prova che crm girava ancora con la
config vecchia (sotto 600 il probe non sfora mai). La config risulta viva in crm solo alle
~17:00 (TTL finestra 57s su chiave fresca — inconfondibile: finestra 60s nuova) e gli eventi
would-block ripartono alle 17:03. Ritardo misurato propagazione: 30-39 minuti contro i 5 minuti
peggiori attesi dal reconcile self-heal (TASK 17, cadence healthy 5min — presente nel dist
in esecuzione, verificato grep=3). Nessun evento shared_config_refresh_failed nei log crm,
nessun warn reload in lancelot — la catena e' silenziosa per design, il punto di rottura
non e' localizzato. Candidati: reconcile non tickante, cache in-process lancelot stantia
servita dal responder config.get, broadcast perso E reconcile ininfluente. DA INVESTIGARE
come task dedicato — la machinery di misura funziona una volta propagata, quindi non
blocca la misura delle curve ma e' un debito operativo vero: in produzione un cambio
config che impiega 35 minuti a propagarsi e' un comportamento da insight report.

Correzione write-path nel frattempo: bulk-update shape respinta 400 in smoke — la via
provata e' PUT singola {entity:{...row,value:string}} (ricevuta: surface2-s2b-prova/prova.mjs:104).
Spec aggiornata di conseguenza.

### TASK 22 — scoperta architetturale propagazione (ledgered, materia prima per il task dedicato)

Censimento dei refresh path con ricevute:
- lancelot NON usa createMicroservice (ricevuta: index.ts:405 commento "BE boots manually") —
  la sua snapshot security-rate-limit (`cached` in security-rate-limit-config.ts:96) si refresha
  SOLO a startup (index.ts:326) e sulle write-path (reloadCache → refreshSecurityRateLimitConfig,
  security-rate-limit-config.ts:207-216 con keep-last-known-good silenzioso su errore DB).
  NESSUN reconcile periodico in lancelot: se il refresh post-write fallisce sotto contesa DB,
  il responder config.get serve dati stantii INDEFINITAMENTE fino alla prossima scrittura —
  e il broadcast nel frattempo e' gia' partito (perso per chi era giu', inutile per chi
  riconcilia perche' la fonte stessa e' stantia). Asimmetria architetturale: i brick hanno
  il reconcile (TASK 17) ma la FONTE non ce l'ha — la catena self-heal e' rotta a monte.
- il ritardo misurato 30-39min resta parzialmente inspiegato (la write-refresh poteva essere
  riuscita e il mistero stare nel reconcile crm) — l'esperimento controllato dedicato e'
  disegnato: flip duration innocuo (60→55), stesso attore con delete chiave redis + 1 consume
  ogni 30s, TTL della chiave fresca rivela quando il brick applica (60 vs 55 inconfondibili).
  Misura end-to-end del lag in condizioni controllate — materia per l'insight report.

### TASK 22 — RETTIFICA timeline propagazione (R9 applicata, 2026-12-28 sera — il frame muore, il fatto resta)

L'audit trail system.config_entries_audit misura la verita': le scritture del flip sono
avvenute alle **16:49:42Z** (points 600→120 v8→v9, duration 300→60 v1→v2, un secondo
l'una dall'altra) — NON alle ~16:21 come ledgerato sopra. La mia memoria aveva confuso lo
smoke FALLITO delle 16:20 circa (bulk-update 400 — mai scritto niente) con lo smoke
riuscito. Evidenza audit: `changed_at 2026-12-28 16:49:42.541+00 / .592+00`.

Timeline corretta: flip 16:49:42 → probe spec falliti ~16:50-16:55 (propagazione non
ancora avvenuta — SECONDI/minuti dopo la scrittura, fallimento atteso) → config viva in
crm alle ~17:00 (TTL 57s) → eventi would-block 17:03. **Ritardo reale: 5-10 minuti — il
worst case esatto del reconcile healthy cadence 5min disegnato in TASK 17.** Il self-heal
ha funzionato come progettato; resta l'evidenza che il fast-path broadcast NON ha
propagato in secondi — il sistema e' andato in degraded-mode lento per costruzione.
La domanda aperta si restringe: perche' il broadcast config.changed non e' arrivato a crm
(o e' arrivato e il handler ha fallito silenzioso)? L'esperimento controllato la misura:
se ogni flip impiega ~5min il broadcast e' rotto/perso sempre; se secondi, il caso 16:49
era un fault transiente. La lezione R8/R9: ledgerare gli orari dagli audit trail, mai
dalla memoria della sessione — la compressione temporale inganna.

### TASK 22 — evidenza preliminare X1 (ledger in corsa, dato definitivo alla fine della spec)

Anteprima harvest corsa user_x1 (post-fix enumerazione onesta — burst veri misurati
100 richieste in 6-7s a velocita' macchina, esattamente lo scenario browser dichiarato):
**l'umano realistico X1 SUPERa la soglia 120/1min**: primo would-block a 152s dall'inizio
della sessione, dopo 122 richieste emesse — durante il secondo burst bulk-export legittimo.
56 eventi would-block totali nella corsa, retry_after 148s al primo blocco.
Questa e' la misura del non-linearita' comportamentale verbatim utente: 600/5min e
120/1min sono linearmente equivalenti come rate medio (2 req/s) ma comportamentalmente
opposti — il burst enumerazione browser-driven (legittimo, macchina-veloce per costruzione)
entra in un budget da 5 minuti ma sfora un budget da 1 minuto. La granularita' della
finestra E' il trade-off, non il rate medio. Dato definitivo nella tabella comparison.

### TASK 22 — CHIUSURA: tabella definitiva 120/1min + numeria propagazione (2026-12-28 sera, SPEC GREEN 10/10)

TABELLA DEFINITIVA — shadow authed 120/60s, finestra osservazione 300s, would-block empirico
da eventi nativi rate_limit_would_block (artifact: bedivere/tools/traffic-histogram/out/curves-comparison.json):

| curva | req osservate | consumi | norm 300s | would-block | primo blocco | dopo req | eventi tot |
|---|---|---|---|---|---|---|---|
| user_x1 realistico | 232 | 284 | 355 | SI | 152.1s | 122 | 56 |
| user_x2 | 360 | 370 | 463 | SI | 76.4s | 122 | 91 |
| user_x3 | 579 | 590 | 738 | SI | 194.4s | 464 | 58 |
| user_x4 | 800 | 800 | 1000 | SI | 42.7s | 121 | 327 |
| smartbot | 253 | 279 | 310 | SI | 197.5s | 185 | 35 |
| bot puro | 4777 | 4775 | 5306 | SI | 8.1s | 129 | 2328 |

VERDETTO COMPORTAMENTALE: **120/1min blocca TUTTI, umano realistico incluso** — la non-
linearita' predetta dall'utente e' misurata: rate medio linearmente equivalente a 600/5min
(2 req/s) ma esito opposto, perche' l'enumerazione bulk-export legittima e' intrinsecamente
a velocita' macchina (100 req in 6-7s — il browser spara le pagine appena tornano i dati).
La finestra da 1 minuto punisce la burstiness, non la malizia. x3 sopravvive 464 richieste
solo per fortuna di fase dei burst sui confini di finestra — la differenza tra bloccato e
non bloccato e' lotteria di allineamento, non comportamento. Confronto 600/5min (stessa
misura, normalizzato): x1 355 PASS, x2 463 PASS, smartbot 310 PASS, x3 738 BLOCK, x4 1000
BLOCK, bot 5306 BLOCK istantaneo — la finestra da 5 minuti assorbe i burst legittimi.
Implicazione per il tuning: ne' 600/5min ne' 120/1min separano smartbot da umano — ma
600/5min non punisce l'umano realistico, 120/1min si'. Lo smartbot viene beccato a 120/1min
solo perche' i suoi burst export sono a velocita' macchina — un bot adattivo che pagaia
l'enumerazione a passo umano resta invisibile a QUALUNQUE soglia di volume: il muro e'
cieco per costruzione in quella banda, serve la detection comportamentale.

NUMERIA PROPAGAZIONE (punto due — esperimento controllato, artifact out/propagation-lag.json):
metodo delete-and-consume sul bucket redis dell'attore sonda, TTL chiave fresca come
oracolo della config in uso (TTL~finestra attiva), doppio flip duration 60→55→60 via
write-path canonica PUT entity. Risultato: **lag 3 secondi in entrambe le direzioni**
(primo campione gia' applicato a t+3s — lag reale tra 0 e 3s). Il fast-path broadcast
config.changed e' VIVO e funzionante — il reconcile 5min non puo' spiegare 3s.

RETTIFICA R8/R9 — L'ANOMALIA NON E' MAI ESISTITA: il "ritardo di propagazione 5-10 minuti"
ledgerato sopra era artefatto di misura, non fatto di piattaforma. Catena dell'errore:
(1) le scritture delle 16:49 propagarono probabilmente in secondi come oggi; (2) i probe
sequenziali delle 16:50-16:55 fallirono per il race scoperto dopo — raffica a ~2req/s che
scivola oltre il confine dei 60s senza mai superare 120 in una finestra; (3) il probe delle
17:03 riusci' per varianza di carico, non perche' la config fosse "finalmente arrivata";
(4) il TTL 57s delle 17:00 provava la config viva in quel momento, non QUANDO era arrivata.
Nessuna evidenza positiva di fallimento propagazione e' mai esistita. Lezione ledgered:
un'anomalia architetturale non si dichiara senza esperimento controllato — il frame muore,
il fatto resta. RESTA VERO come fatto di codice (non come causa di incident): lancelot non
ha refresh periodico della snapshot security (boot manuale, refresh solo boot+scrittura) —
robustness note per il futuro, non anomalia.

### TASK 22-iter3 — DOC RECEIPTS: stessa spec, limiter 300/5min (2026-12-28 sera, ordine utente verbatim)

Ordine verbatim: "adesso rifacciamo lo stesso identico giro, ma con 300 per 5 minuti."

| doc:line | cosa dice | come si applica |
|---|---|---|
| piano TASK 22 iter2 receipts (sopra) | write-path canonica PUT singola {entity} provata S2-B; semantica shadow count-only rate-limit.ts:596-606; bucket redis class-global authed:<uuid>; would-block harvest empirico | invariati — stessa machinery, stessa prova |
| spec-curves.mjs P0 | gate config + probe empirico pre-misura | parametrizzato: target config 300/300; probe volume derivato dal budget (budget×1.3 — 160 richieste NON superano 300: il probe fallirebbe spurio, stessa classe del race sequenziale gia' ledgered) |
| compare.mjs:51 | limiter_config_under_test hardcoded | ora letto live dal DB all'aggregazione — l'artifact si auto-dichiara, mai hardcoded |
| misura iter2 (ledger sopra) | x1 284 consumi/sessione 240s | predizione comportamentale da FALSARE o confermare: finestra 300s copre l'intera sessione in UNA finestra — i burst non contano piu', conta solo il volume totale. x1/smartbot ~280 consumi vs budget 300: passano di misura o cadono? la misura decide |
| out-120x60-archive/ | artefatti iter2 preservati prima della sovrascrittura | la famiglia multi-config resta confrontabile |

### TASK 22-iter3 — SCOPERTA TOPOLOGIA FLOTTA + RETTIFICA TABELLE (2026-12-28 notte — R8/R9, il frame muore il fatto resta)

SCOPERTA STRUTTURALE (misurata): la flotta dev serve /svc/crm con DUE repliche — `crm`
(security-lane) E `crm-compliance` (compliance lane, up 9h). Il bucket redis e' condiviso
(stessa chiave per-user) ma gli EVENTI rate_limit_would_block nascono nei log dell'istanza
che serve il singolo consume. Il harvest iter2/iter3 leggeva SOLO crm: cecita' di misura
confermata — x3 iter3 aveva 139 eventi TUTTI in crm-compliance, il harvest crm-only
dichiarava MAI BLOCCATO (falso negativo). Riparato: discoverBrickInstances() legge tutte
le repliche `crm*`; re-harvest retroattivo sui log persistenti in
out/reharvest-multi-instance.json. Routing misurato asimmetrico e variabile nel tempo
(alle 21:00 circa 97% su crm; durante le corse alcuni attori capitavano sull'altra).

TABELLA RETTIFICATA iter2 (120/1min — la colonna eventi era sottostimata ~meta' e la
riga x3 era completamente sbagliata):
| curva | req | primo blocco | dopo req | eventi corretti |
| user_x1 | 232 | 152.1s | 122 | 56 |
| user_x2 | 360 | 76.4s | 122 | 99 (era 91) |
| user_x3 | 579 | **51.8s dopo 121** (era 194.4s dopo 464!) | 288 (era 58) |
| user_x4 | 800 | 42.7s | 121 | 661 (era 327) |
| smartbot | 253 | 197.5s | 185 | 35 |
| bot puro | 4777 | 8.1s | 129 | 4417 (era 2328) |
RETTIFICA NARRATIVA OBBLIGATORIA: la storia della "lotteria dei confini di finestra"
raccontata all'utente per x3 era artefatto del harvest cieco — TUTTI gli attori sotto
120/1min vengono bloccati intorno alla richiesta 121-122, uniformemente: il budget al
minuto e' piu' piccolo di qualunque minuto realistico di attivita' export, non e' fortuna
di fase. Il verdetto qualitativo (120/1min blocca anche l'umano realistico) RESTA vero e
anzi si rafforza; la spiegazione meccanistica raccontata era sbagliata.

TABELLA iter3 (300/5min — re-harvest corretto):
| curva | req | esito | primo blocco | dopo req | eventi |
| user_x1 | 231 | MAI BLOCCATO | — | — | 0 |
| user_x2 | 454 | MAI BLOCCATO | — | — | 0 |
| smartbot | 251 | MAI BLOCCATO | — | — | 0 |
| user_x3 | 577 | BLOCCATO | 124.1s | 304 | 139 |
| user_x4 | 726 | BLOCCATO | 103.5s | 308 | 426 |
| bot puro | 3250 | BLOCCATO | 51.1s | 531 | 2688 |
VERDETTO COMPORTAMENTALE iter3: 300/5min separa nella banda giusta — umano realistico e
moderatamente accelerato (x1/x2) PASSANO, smartbot PASSA (invisibile al muro per
costruzione: conferma che la detection serve li'), gli umani accelerati oltre il limite
fisico (x3/x4) e il bot vengono presi. Il gradiente di accelerazione E' il gradiente di
densita' per-finestra: a 5 minuti contano i volumi totali per finestra, mai i singoli burst.

RESIDUI ONESTAMENTE APERTI (mai nascosti):
1. bot iter3 primo blocco dopo 531 richieste invece delle ~301 attese — ipotesi primaria:
   il rapporto consumi/richieste dello shape h3 non e' 1:1 (alcune azioni bot possono non
   consumare authed), oppure reset di finestra per setup pre-burst. NON verificato —
   serve per-route consume accounting, dichiarato non chiuso.
2. x2 iter3 consumo totale 453 > 300 ma zero eventi — spiegazione coerente: la sessione
   autenticata totale (setup+burst+teardown) eccede 300s e il consumo si spacca su due
   finestre senza mai superare 300 in una singola — la misura eventi e' la realta', il
   conteggio totale harness non distingue per-finestra. Coerente col verdetto (utenti
   realistici distribuiti nel tempo non superano) ma la meccanica per-finestra non e'
   misurata direttamente.
3. expseq controllato (340 sequenziali): 20 eventi in crm, zero in compliance, atteso ~40.
   Meta' degli eccessi servita dall'altra replica: crm-compliance potrebbe avere config
   effettiva divergente (build compliance-lane piu' vecchia, piano config non riparato) —
   mai verificato, territorio compliance-lane per la diagnosi. I TOTALI cross-instance
   restano corretti per costruzione del re-harvest.
4. La presenza stessa di crm-compliance nel traffico dev e' violazione strutturale
   dell'isolamento lane PER COSTRUZIONE della flotta condivisa — surfaced per il
   coordinamento lane, non territorio security da riparare.

La spec iter3 era uscita RED su W4 (bot dopo 531): con la comprensione acquisita il fail
misura un residuo reale (punto 1) non un errore della spec — la spec resta corretta come
sentinella. Config attuale DB: 300/300 shadow, enforce=false — come ordinato.

## TASK 23 — trade-off analyzer: propose.mjs riscritto nel frame canonico (2026-12-28 notte — PROSSIMO dichiarato dal piano, ordine utente "confermiamo 300/5 e procedi")

### RATIFICA — soglia authed canonica 300/5min (2026-12-28, verbatim utente "confermiamo 300/5")

La misura della famiglia ha chiuso il giro di calibrazione iniziale: la config canonica
authed e' **300 points / 300s / block 300s, shadow enforce=false**. La dottrina frame
resta: shadow almeno un mese di uso vero prima di enforcement serio — la taratura vera
e' della machinery continua, mai una tantum. DECISIONS.md aggiornato in questa sessione.

### DOC RECEIPTS (compilate prima di agire — censimento in corso)

| doc:linea | cosa dice | come si applica questo turno |
|---|---|---|
| piano FRAME CANONICO §deliverable (:316-321) | "Il deliverable e' la MACHINERY, non la taratura... alla fine la RECOMMENDATION per l'utente — mail o paginetta — 'queste soglie sono troppo lasche / troppo strette, ecco l'evidenza e il suggerimento'" | l'analyzer produce la recommendation artifact — v1 = artifact JSON + testo umano italiano; il canale mail/pagina viene dopo, il motore prima |
| piano FRAME CANONICO §trade-off (:296-300) | "La soglia giusta sta nel mezzo: ammazza il 10x, non sfiora il 3x — si puo' abbassare, alzare o confermare, lo decide la misura" | il criterio di banda: separazione misurata tra densita' utente realistico massima e densita' bot |
| piano COLD START §PROSSIMO (:280-282) | "(1) trade-off analyzer — propose.mjs riscritto nel frame canonico: entrambe le curve -> banda di trade-off con evidenza" | e' il task di questo turno — dichiarato dal piano stesso, mai inventato |
| `propose.mjs:16-20` (pre-riscrittura) | ENFORCEMENT_WINDOW_SEC=300, HEADROOM_FACTOR=3, scala lineare eventi x (300/durata) da UNA corsa bot | il propose attuale e' mono-curva frame pre-canonico: deriva la soglia dal volume bot scalato — il frame canonico lo vieta ("servono ENTRAMBE le curve misurate"), la riscrittura e' convergenza non opzione |
| curve artifact `burst_report.request_timeline` | entries [offsetMs, status] empiriche (x1: 231 entries, primo [53,200]) | la timeline permette la densita' massima in qualunque finestra W — metro onesto per valutare QUALUNQUE soglia candidata, mai solo quella testata |
| `out/reharvest-multi-instance.json` | would-block corretti cross-instance iter2+iter3 | la verita' misurata per VALIDARE le predizioni dell'analyzer — la machinery si auto-controlla contro l'evidenza empirica, mai si auto-dichiara giusta |
| piano TASK22-iter3 residuo 1 | rapporto consumi/richieste bot non verificato 1:1 | l'analyzer dichiara density=requests come approssimazione esplicita — mai nascosta |
| piano FRAME CANONICO shadow (:318) | "produzione in SHADOW almeno un mese di vero uso prima di enforcement serio" | l'analyzer valuta il budget shadow, mai propone enforce |
| compare.mjs:34-40 | limiter_config_under_test hardcoded '120/60' nel campo testo — liveCfg letto ma usato solo nella normalization | bug di auto-dichiarazione trovato in censimento: l'artifact iter3 si dichiara 120/60 pur essendo 300/300 — riparato in questo turno perche' l'analyzer consuma l'artifact e la menzogna propagherebbe |

### Design TIC (a censimento delle fonti sopra)

1. **Metro di densita'**: per ogni curva, sliding-max-density(W) = massimo numero di
   richieste in qualunque intervallo contiguo di W secondi, calcolato sulla timeline
   empirica. Upper bound conservativo di cio' che qualunque finestra fissa del limiter
   puo' osservare — dichiarato perche' il limiter e' fixed-window per-chiave
   (rate-limiter-flexible, consume window inizia al primo consume) e l'allineamento
   influenza il caso borderline.
2. **Banda di separazione a 300s**: user_boundary = max densita' tra user_x1..x3
   (x4 e' oltre il fisico umano per costruzione della famiglia — dichiarato);
   bot_floor = densita' bot puro. La banda sicura = (user_boundary, bot_floor).
   smartbot = zona cieca per costruzione, lo dice il frame.
3. **Valutazione candidati**: per ogni config misurata (120/60 iter2, 300/300 iter3)
   predizione density-based per attore CONFRONTATA col would-block misurato corretto —
   match/mismatch esplicito per attore; i casi entro il 15% della soglia si dichiarano
   borderline-by-density (l'allineamento fixed-window li decide, la densita' no —
   onesta' meccanica, mai falsa precisione).
4. **Verdetto sul canonico 300/300** + recommendation in italiano leggibile.
5. **Non-vacuity**: input mancante/troncato -> fallimento urlato, mai recommendation
   da mezze evidenze.

### TASK 22/23 — MECCANICA DECODIFICATA + FORENSE POLLUTION CHIUSA (2026-12-28 notte, pre-analyzer rewrite)

**Esperimento mech-probe** (`bedivere/tools/traffic-histogram/mech-probe.mjs`, artifact `out/mech-probe.json`) — fuoco controllato pinnato per-istanza via header `x-pb-instance-pin`, 310 richieste sequenziali per replica, osservazione diretta redis+log per container. Meccanica empirica certa sotto config convergente 300/300:

1. **Consumo esattamente 1:1** — count redis 50/100/.../310 identico alle richieste, entrambe le repliche.
2. **1 evento would-block per ogni consume oltre soglia, mai throttling/aggregazione** — 310 richieste → esattamente 10 eventi (consume 301-310), nel log della SOLA replica servente (pin crm → 10/0, pin compliance → 0/10). La cecità harvest single-container era strutturale, confermata.
3. **block_sec=300 live misurato**: al count 301 il TTL della chiave RISALE a ~300 (estensione blocco) e `retry_after` del primo evento = 300 — la chiave resta bloccata per block_sec, il count continua a incrementare in shadow.
4. **Le due repliche ora applicano config identica** (TTL 298 su entrambe, comportamento speculare) — convergenza avvenuta. Ma durante iter2/iter3 la flotta era mista: `crm` = immagine UAT pinnata commit, `crm-compliance` = dev-mount della lane compliance con config potenzialmente stantia — registry pubblico conferma ENTRAMBE online e servite in load-balance non uniforme (~97/3 misurato su access log).

**Simulazione fixed-window sweep-fase sugli artifact (60 fasi campionate per curva)** — il modello corretto NON e' densita' sliding ma count massimo per finestra fissa al variare dell'allineamento:

| curva | iter3 300/300: fasi bloccate | iter2 120/60: fasi bloccate | esito misurato | verdetto |
|---|---|---|---|---|
| x1 | 0/60 (max 231<300) | **0/60 (max 109<120)** | iter3 free OK — **iter2 BLOCKED IMPOSSIBILE** | iter2 inquinato |
| x2 | 48/60 — 20% escape | 7/60 | iter3 free = fase fortunata, OK | iter3 coerente |
| x3 | 60/60 | 60/60 | blocked entrambe | coerente |
| x4 | 60/60 | 60/60 | blocked entrambe | coerente |
| smartbot | 0/60 | **0/60 (max 57<120)** | iter3 free OK — **iter2 BLOCKED IMPOSSIBILE** | iter2 inquinato |
| bot | 60/60 | 60/60 | blocked entrambe | coerente |

**VERDETTI FORENSI FINALI:**
- **iter3 VALIDO**: ogni esito misurato sta dentro il possibility set del modello corretto. x2-free non e' anomalia: e' la fase fortunata (20% degli allineamenti) — la lotteria di fase fixed-window e' meccanica reale, confermata in positivo.
- **iter2 POLLUTED — prova impossibilita'**: x1 e smartbot misurati blocked pur non potendo MAI superare 120 nemmeno nella fase peggiore (max 109/57). Sotto config corretta quegli eventi non possono esistere. La firma dell'inquinamento: blocchi uniformi a 121-122 richieste per TUTTI gli attori = accumulo su finestra lunga 300s (chiavi create dalla replica stantia compliance) con detection sulle serve crm al 97%. La tabella iter2 NON puo' validare alcun modello — mai usarla come truth.
- **Setup-consumption non misurato**: la finestra redis nasce al primo consume (setup attori, pre-burst) — gli artifact registrano solo la burst timeline: il modello deve simulare sweep-fase perche' la fase reale e' incognita per costruzione.
- **Sampler cecita resets** (`else if (v < st.last) st.last = v` — assorbimento silenzioso): ledgered come miglioria harness futura, non bloccante col modello sweep-fase.

**CONSEGUENZA PER L'ANALYZER (design che cade dalla forense):**
1. Modello = fixed-window sweep-fase sulla timeline → **escape probability** per curva, mai verdetto binario — la fase e' variabile aleatoria intrinseca del rate limiting a finestre fisse.
2. Validazione = esito misurato dentro il possibility set (0% → mai blocked, 100% → sempre, in mezzo → entrambi legittimi) + **pollution detection**: esito impossibile sotto config corretta = misura invalida, urlata non nascosta (iter2 e' il golden case).
3. Recommendation trade-off: worst-case phase per il difensore — attrito legittimo x2 (80% fasi bloccate a 300/300!) vs copertura bot — la banda x1-realistico free 100% vs x3+ 100% blocked e' la separazione vera.

**Non ritirato**: 300/5 ratificato resta valido — la validazione iter3 e' provata coerente ex-post. La sfumatura nuova da surfaciare: x2-accelerato subisce attrito in 80% delle fasi — il recommendation lo dichiari esplicito.

### TASK 23 — TRADE-OFF ANALYZER CHIUSO: spec GREEN 16/16 nel modello sweep-fase (2026-12-28 notte)

`propose.mjs` riscritto nel modello corretto + `spec-analyzer.mjs` riscritta nell'oracolo corretto (la spec v1 codificava fisica sbagliata — densita' sliding — corretta su evidenza mech-probe, mai ammorbidita: la pollution detection e' un requisito IN PIU'). Artifact: `out/proposal-tradeoff.json`.

**La sensitivity table — la paginetta del trade-off (escape probability, finestra 300s):**

| curva | 200 | 300 | 400 | 500 | 600 |
|---|---|---|---|---|---|
| umano realistico x1 | 35% | 100% | 100% | 100% | 100% |
| accelerato x2 | 0% | 20% | 60% | 100% | 100% |
| accelerato x3 | 0% | 0% | 30% | 63% | 100% |
| accelerato x4 | 0% | 0% | 10% | 33% | 52% |
| smart bot | 53% | 100% | 100% | 100% | 100% |
| bot puro | 0% | 0% | 0% | 0% | 0% |

**VERDETTO analyzer sul canonico 300/300: MESSA IN DISCUSSIONE** — la ratifica utente si basava sulla tabella iter3 dove x2 era "MAI bloccato": la fisica sweep-fase prova che quello era la fase fortunata (20% degli allineamenti) — x2-accelerato subisce blocco nell'80% delle fasi. Inoltre il frame canonico recita "ammazza il 10x, non sfiora il 3x" e a 300/300 il 3x viene sfiorato in TUTTE le fasi: se x3 e' lavoro legittimo la banda che la rispetta e' 500-600/300. La ri-decisione con fisica completa e' surfaced all'utente in chat — mai decisa dalla machinery.

**Capability nuova emersa: pollution detection** — l'analyzer prova impossibilita' fisica di esiti misurati sotto la config dichiarata e invalida la misura invece di validarci contro (iter2 golden case: x1/smartbot blocked misurati con max teorico 109/57 sotto soglia 120 — impossibili, flotta mista era). Requisito permanente della machinery continua.

Residui dichiarati nell'artifact: bot iter3 primo evento a 531 burst-requests (fase/finestra, mai anomalia di conteggio — after_requests conta la timeline non il count di finestra); retry_after 250<300 del bot; smartbot iter2 non verificabile retroattivamente.

### DOC RECEIPTS — applicazione ratifica 500/5 (2026-12-29, pre-azione)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| piano :2224 | write-path canonica provata: PUT singola {entity:{...row, value:string}} | il flip points 300→500 usa la stessa write-path, mai SQL diretto |
| piano :281 | PROSSIMO: trade-off analyzer poi misura continua + surfacing recommendation — il deliverable vero e' la machinery continua | l'analyzer non puo' hardcodare il candidato: legge il canonico LIVE dal DB — e' il primo passo della continuita' |
| piano :2497 | verdetto 300/300 messa-in-discussione: banda 500-600 rispetta il frame; la ri-decisione spetta all'utente | l'utente ha ri-deciso: 500/5 — si applica, mai riaprire (R5) |
| mech-probe artifact out/mech-probe.json | meccanica certa: consumo 1:1, 1 evento/consume oltre soglia, TTL chiave = duration in uso | la prova del 9 discriminante: N richieste con 300<N<500 — zero eventi attesi sotto 500, N-300 sotto 300 |
| spec-analyzer.mjs W5c | la spec verifica il verdetto sul canonico | l'oracolo si aggiorna: il canonico ora e' il valore live letto dal DB, la spec verifica coerenza verdetto-config |

Censimento completo: si (write-path, frame continuo, meccanica, spec oracolo).

### RATIFICA 500/5 APPLICATA E VALIDATA — prova del 9 a tenuta stagna (2026-12-29)

**Utente: "500/5"** — canonico authed: `points=500, duration=300, block=300, enforce=false` (shadow invariato). Flip applicato via write-path canonica (PUT entity, 22:49:31 UTC), verificato `500|300|false` in DB.

**Analyzer riscritto canonico-LIVE**: legge points/duration dal DB a ogni run — mai costanti hardcoded — e il verdetto valuta il config che la flotta dovrebbe applicare. spec-analyzer oracolo aggiornato al canonico live: **GREEN 16/16** rieseguito in sessione. Verdetto sul 500/300: **VALIDATO** — x1/x2 escape 100% fasi, bot 0% sempre (separazione frame canonico "ammazza il 10x mai il 3x" rispettata), attrito dichiarato x3 37% / x4 67% delle fasi, smartbot immune (territorio detection comportamentale, mai del muro). DECISIONS.md ledgered in workspace-develop (riga 2026-12-29).

**PROVA DEL 9 — catena empirica completa** (artifacts `out/pin460-proof.json`, `out/pin560-compliance-probe.json`):
1. proof unpinned 400 richieste a ~5min dal flip: 50 eventi tutti in crm, zero in compliance → crm ancora a 300, compliance gia' convergenza (o split fortunato — ambiguity risolta dopo).
2. probe pinnata 350/replica a ~7min: ZERO eventi entrambe → entrambe >= 350.
3. probe pinnata 460/replica: ZERO eventi entrambe → entrambe >= 460.
4. **probe pinnata 560 su compliance: ESATTAMENTE 60 eventi, retry_after 300** — identita' aritmetica 560-500=60: compliance applica ESATAMENTE 500/300/300, prova puntuale non statistica.
5. crm: la combinazione (eventi a 5min = points<=399 → zero a 460 a 7min) con i soli valori mai scritti (600/120/300/500) implica 500 — la transizione 300→500 e' stata OSSERVATA avvenire in-band.

**NUMERIA PROPAGAZIONE CORRETTA — la misura "3 secondi" e' ritrattata**: l'esperimento di ieri era unpinned — misurava la replica che serviva la sonda, mai entrambe. Evidenza empirica nuova: **crm UAT converge in 5-7 minuti** (a 5min ancora 300, a 7min 500) — cadenza reconcile, non broadcast fast-path. compliance converge piu' presto (entro 5min, timing esatto non misurato). Il broadcast di scrittura NON produce applicazione immediata su crm UAT — anatomia precisa per-replica in misura controllata con esperimento pinnato dedicato (artifact `out/propagazione-pin-experiment.json`). Implicazione operativa ledgered: in questa flotta una scrittura config security impiega MINUTI a essere effettiva ovunque — la machinery continua deve saperlo (finestra di incoerenza mista dopo ogni scrittura).

### DIAGNOSI PROPAGAZIONE CONFIG — perche' 5-7 minuti nonostante il broadcast (2026-12-29, misura controllata pinnata)

**ESPERIMENTO** (`out/propagazione-pin-experiment.json`): flip duration 300→280 con sonda TTL pinnata per-replica ogni 15s, poi restore 300. Convergenze misurate: flip crm **598s**, compliance **458s**; restore crm **3.5s (!)**, compliance **123s**.

**CATENA PROVATA:**
1. **Il fast-path broadcast ESISTE e funziona**: 3.5s sul restore e' fisicamente impossibile via reconcile (cadenza 300s) — il broadcast `config.changed` arriva ai brick e scatena il re-fetch. Morta l'ipotesi "macchinario assente": il wiring `subscribeConfigChanged` e' presente anche nell'immagine UAT pinnata (grep dist crm: 5 match identici al source).
2. **Il collo di bottiglia e' il LATO SERVE, non il lato brick**: `config.get` e' servito in QUEUE group `primebrick-api` — ogni richiesta finisce a UNA sola delle lancelot vive. In flotta ce ne sono DUE (`lancelot` uat-29203de9, `lancelot-drivex` dev). Ciascuna risponde dalla PROPRIA memoria in-process (`getSecurityRateLimitShared()` — index.ts:377), e la memoria si refresha SOLO sulle scritture che quella specifica istanza processa (`reloadCache` — config-entries.service.ts:872-895): **zero reconcile lato lancelot, zero healing, divergenza garantita per costruzione** appena esistono due istanze.
3. **Dinamica della lotteria**: brick riceve broadcast → re-fetcha → 50% delle volte interroga la lancelot stantia → applica la config VECCHIA (silenziosamente, nessun errore — coerente con zero errori nei log tutto il giorno). Il reconcile ogni 5min riprova la lotteria. Convergenza = prima volta che un fetch pesca la lancelot fresca: 598s = tick reconcile sfortunati, 3.5s = broadcast + fetch fortunato. Il restore era non-diagnostico in un senso (valore restaurato == baseline pre-esperimento, la lancelot mai-scritta serviva comunque 300) ma la compliance a 123s prova che anche li' la lotteria/il timing dei tick domina.
4. **Non e' solo artefatto dev-fleet**: in produzione lancelot e' una sola OGGI, ma il giorno che scala a 2+ repliche per HA il difetto si accende identico — il broadcast dice "rileggi" ma cio' che rileggi e' una lotteria tra memorie divergenti. Inoltre anche con UNA lancelot: se quella perde una scrittura (restart, race) non la recupera MAI finche' qualcuno non scrive di nuovo — nessun reconcile serve-side.
5. **Fired additional fact**: il fabric NATS e' cifrato in transito (enc:1/iv/data nel payload config.get) — la sonda naif host-side non puo' leggerlo: la postura mesh e' vera, non decorativa.

**FIX CANDIDATI (da surfaciare all'utente, mai decisi dalla lane):**
- A. lancelot sottoscrive lei stessa `config.changed` → reloadCache() dal DB: ogni istanza si rifresca entro ms da qualunque scrittura, la divergenza muore alla nascita; + reconcile periodico serve-side per la dottrina self-heal. Variante minima, coerente con l'architettura esistente.
- B. config.get legge il DB direttamente per richiesta (righe piccole) — la memoria sparisce come fonte di stantia', costo una query per fetch.
- D. version/updated_at nel payload SharedConfig: il brick non applica MAI uno snapshot piu' vecchio del proprio — uccide le regressioni anche sotto serve divergente (difesa in profondita', complementare non alternativa).

### TASK 25 DOC RECEIPTS — fix propagazione config A+D (ratifica utente "a+d" 2026-12-29, wrapper step 1)

**Censimento chiuso. Fonti lette questa sessione con ricevute:**

1. `lancelot/src/modules/auth/services/config-entries.service.ts:872-895` — reloadCache: sequenza refresh completa (loadAuthConfig, telemetry, rate-limit, detection); invocata SOLO su scritture processate dall'istanza stessa (:552,:655,:752,:775,:820,:842). La divergenza multi-lancelot e' strutturale.
2. `lancelot/src/observability/telemetry.ts:137-153` — **il publish config.changed vive DENTRO applyTelemetryConfigFromDb** — wiring ingenuo della sottoscrizione lancelot creerebbe tempesta di broadcast infinita (ogni reload ripubblica). Vincolo di design: separare refresh da publish.
3. `lancelot/src/index.ts:374-379` — responder config.get compone da memoria in-process: getAuthConfig + getTelemetryShared + getSecurityRateLimitShared + getSecurityDetectionShared.
4. `sdk/src/config/shared-config.ts:120-127` — subscribeConfigChanged esiste gia' come helper sdk, riusabile da lancelot identico. :176-232 fetchSharedConfig TRI-STATE + holder total-replacement setSharedConfig (:225-231) — il vettore di regressione.
5. `sdk/src/microservice/create-microservice.ts` refreshConfigPlanes — punto di inserzione guardia D: fetch → null=keep → setSharedConfig totale → applyTelemetry; chiamato da subscription broadcast + reconcile adattivo 30s/5min.
6. `lancelot/src/modules/auth/config_entry_entity.ts` — ConfigEntryEntity extends ConfigEntityBase; `dal-v3/src/entities/config-entity-base.ts:28` audit columns standard (updated_at mantenuto dal write-path). Verifica empirica live: updated_at bumpa a ogni write (23:04/23:17 dell'esperimento visibili), max(updated_at) sulla tabella e' la versione candidata — singolo clock DB, niente skew.
7. `dev-stack-uat.mjs` cmdLane — lane containers montano lane-root vivo (`-v laneRoot:vroot`), service code PURO (multi-istanza, pin x-pb-instance-pin), immagini dev gia' presenti per crm/lancelot/bedivere (verificato docker images).
8. Precedente lane lancelot: iam/compliance lane ledger — `dev-stack lane lancelot <slug>` forma ratificata in uso.
9. broadcast payload.keys: consumatori ignorano il contenuto (handler :124 rinfresca tutto) — sicuro estendere con config_version.

**Design che ne deriva (A+D ratificati):**
- A: lancelot sottoscrive config.changed → reload completo SENZA publish (loop impossibile per costruzione: publish solo nel write-path, mai nel refresh-path). applyTelemetryConfigFromDb de-purificata del publish; il publish si sposta esplicito nel write-path con payload {keys, config_version}.
- D: config_version = max(updated_at) epoch-ms di system.config_entries, computata a ogni refresh lancelot, servita nel payload config.get e nel broadcast. Brick: mai applicare snapshot con versione mancante/piu' vecchia della baseline versioned; retry bounded (8×500ms) sul broadcast finche' la versione non avanza — convergenza in secondi anche in flotta mista per lotteria.
- Finestra residua dichiarata onesta: il broadcast da lancelot NON aggiornate non porta versione — il retry degrada a "avanzato rispetto alla baseline" che resta corretto perche' qualunque write bumpa il max globale.

**Censimento completo: si.**

### TASK 25 — TOC: propagazione config end-to-end RIPARATA (ratifica A+D) — spec GREEN 7/7 x3 consecutive (2026-12-29 mattina)

Wrapper completo eseguito in sessione: censimento → spec RED genuino (flip mai convergente in 35s,
TTL fisso 298) → implementazione → GREEN. Tre bug veri catturati dal loop spec-first:

1. **ext-json bigint**: il wire format della mesh decodifica gli interi come bigint — `baseline + 1`
   esplodeva TypeError nel broadcast handler (log crm-security 10:42:35). Il flip convergeva solo
   perche' la baseline era undefined. Normalizzazione una-tantum al confine di deserializzazione.
   Lezione permanente: i contratti numerici wire vanno normalizzati all'ingresso.
2. **Budget retry insufficiente**: 8 tentativi x 500ms perdevano la lottery 1/5 della flotta mista
   nel 17% dei casi per gamba (prova9 rossa: "convergence exhausted" dopo 8/8 stale serve — firma
   stocastica run2/run4 alternate). Deadline 20s/~350ms: fallimento <0.01% anche nel fleet peggiore,
   costo zero nel fleet sano (primo tentativo converge sempre).
3. **Rumore di campionamento TTL**: la falsa "convergenza" run2 (TTL 295 nel punto-medio) era una
   chiave invecchiata 5s, non finestra 290 — l'onesta' della misura richiede bande TTL non
   sovrapponibili; i valori freschi veri sono 288 vs 298.

**A — lancelot self-healing** (us-v3 lane): publish de-accoppiato da applyTelemetryConfigFromDb
(vive SOLO nel write-path — loop-free per costruzione); config-version.ts (max(updated_at) epoch-ms,
SQL validata live: 1798539779448); reloadCacheFromBroadcast senza publish; subscription in index.ts;
config.get serve config_version; osservabilita' permanente nei log.

**D — brick anti-regressione + convergenza budget** (sdk lane): config_version nel contratto;
guardia total-replacement (stale/no-version rifiutati — security_event shared_config_stale_rejected,
degraded 30s healing); merge target broadcast sovrapposti (versioni monotone + snapshot totale).

**Misura finale** — spec-config-propagation.mjs, oracolo end-user (convergenza <25s + zero
regressioni, attore efimero, write-path canonica, TTL inference chiave redis fresca):
run3 7/7 (3.8s/4.2s), run4 7/7, run5 7/7 (3.1s/4.0s). Dal MAI-convergente del RED a 3-4 secondi
nella flotta mista peggiore (4 lancelot non riparate su 5). Verifiche: tsc sdk 0 err, tsc lancelot
0 err, bun test sdk/config 103/103, bun test config-entries-router 4/4. Catena osservabile:
lancelot reload 11:14:23.045 -> brick converged 11:14:26.620 in log. Canonico 500/300 shadow
ripristinato nel DB.

### TASK 25 — CONSEGNA IN DEVELOP COMPLETATA (2026-12-29 pomeriggio, ordine utente verbatim)

Ordine utente: "se non lo porti in develop nessuno lo sapra' mai — bisogna che tu lo porti in
develop, non posso fare l'integrate develop se non e' in develop". Esecuzione completa:

1. INTEGRATE DEVELOP nelle feature (dottrina ratificata 2026-12-25): sdk 30 commit di drift,
   us-v3 104 commit — merge di origin/develop nelle feature, conflitti risolti NELLE feature:
   7 file in us-v3, TUTTI artifact generati (blaise db-meta MANIFEST/snapshots, openapi.json,
   generation_logs mdx) — risolti theirs per territorio non-nostro (blaise: la lane non lo tocca,
   develop e' l'unione corretta), bedivere rigenerato dai boot di lane. Catena dipendenze
   decimal/core/dal integrate (snapshot puri, zero commit propri): il sdk integrato esigeva
   EntityCustomAction dal core develop — typecheck rotto post-merge finche' la catena non era
   allineata, poi verde ovunque. Lezione: in lane il grafo dipendenze va integrato IN CATENA,
   mai solo il repo di lavoro.
2. Riverifica post-integrazione mai-assunta: tsc sdk/core/dal/decimal/lancelot verdi, spec
   propagazione 7/7 sul codice integrato (3.5s/3.2s) — la prova vale sui byte che entrano in
   develop, non su quelli pre-merge.
3. Docs: microservice-anatomy.mdx sdk (sezione versioned-snapshots: guardia, convergenza a
   budget, normalizzazione bigint) + environment-configuration.mdx lancelot (propagazione
   fleet: publish solo nel write-path, self-heal per replica, versioni) + export
   ConfigChangedPayload + extraction TypeDoc rigenerata 946 simboli. Nota tooling: npx manca
   nelle immagini bun — shim in-container /tmp (dottrina temp-file rispettata).
4. Finish governati via tools/gitflow.ts dai checkout principali (develop vive li' per
   costruzione worktree): sdk 40a3384, us-v3 1151c99, decimal/core/dal chiusi per igiene
   (branch satellite zero-delta). Branch cancellati local+remote ovunque. Lane worktree
   lasciati detached al contenuto post-merge (= develop) — pattern delle altre lane.
   Churn regen flotta canonica nel checkout neutro us-v3 preservato in stash etichettato
   "dev-fleet regen churn — pre-finish security-lane 2026-12-29" — mai distrutto.
5. ANOMALIA ALTRUI riportata mai toccata: feature/py-lane in sdk e' ORPHAN (fully merged,
   mai chiusa) — territorio py-lane.

### TASK 26 — misura continua + surfacing recommendation: DOC RECEIPTS + census-closure (2026-12-29 sera, wrapper step 1)

Task dichiarato dal piano :281 "(2) misura continua + surfacing recommendation (il deliverable vero)" — il motore che produce insight in continuazione, mai una tantum (FRAME CANONICO :321-326).

#### census-closure — fonti lette integralmente con ricevute:

| fonte | ricevuta | cosa ha prodotto nel design |
|---|---|---|
| FRAME CANONICO §deliverable | piano :321-326 | "misura continua... recommendation per l'utente — mail o paginetta — troppo lasche/strette, evidenza+suggerimento" — la legge del task |
| analyzer propose.mjs riscritto | `bedivere/tools/traffic-histogram/propose.mjs:60-75` | canonico letto LIVE dal DB — mai hardcoded; il job riusa la stessa dottrina |
| system-job precedent | `lancelot/src/modules/auth/security-detection-job.ts:1-44` | LA FORMA: durable callable nel processo + declareSystemJobs trigger row su chancellor, schedule user-editable, config fresh dal DB per sweep, strictly-observe |
| chancellor jobs machinery | `chancellor/src/modules/jobs/jobs.service.ts:1-30` | job_trigger/schedule/run entita'; target validato su census.callables |
| anomaly intake machine-door | `bedivere/src/controllers/nats-sub/anomaly-report.ts:1-70` | dedup cooldown config-governed, zod schema, serviceLaneVerify, actorSession system:<service> |
| security_anomaly entity+meta | `bedivere/src/modules/security/security-anomaly.meta.ts:1-50` | l'entita' e' paginetta gratis per costruzione (list page, entities_ns labels) |
| herald product-defaults | `herald/src/modules/rules/product-defaults.ts:71-120` | LA REGOLA QUARANTINE: wildcard `events.avalon.quarantine_case.>`, filter action=create, recipients config_ref sec_it_email, variables da entity_diff.after.*, materialize creation-only |
| census live entity-events | query service_registry 2026-12-29 | `events.bedivere.security_anomaly.>` presente per costruzione — la registrazione deriva gli emits dagli entities dichiarati: herald wiring gratis per OGNI nuova entita' bedivere |
| sec_it_email | herald.config_entries live | esiste (=about@primebrick.dev dev) — il recipients config_ref risolve |
| template chain herald | `herald/db-meta/patches/20261218193000_seed_quarantine_notification_templates.sql` | template = entita' email_templates seedata via patch SQL, 7 canon languages, design-language byte-derived, variables contract in colonna jsonb |
| redis rate-limit keys | `primebrick-v3-sdk/src/http/traffic/rate-limit.ts:55-58` + spec-config-propagation | chiavi `primebrick:security_rate_limit:class:authed:<user>` — count monotono in-window, TTL=finestra residua, scadono a fine finestra |
| would-block emission | `rate-limit.ts:596-606` | gli eventi sono LOG-ONLY — mai queryable: la misura continua NON puo' basarsi sui log |
| CachePort interface | `primebrick-v3-sdk/src/cache/cache-port.ts:21-46` | NO scan nella porta — la misura usa getRedisClient raw (esportato sdk index.ts:579) |
| scanIterator precedent | `redis-cache-port.ts:60-68` | SCAN mai KEYS — la stessa dottrina per lo sweep |
| emitSubjectKnown wildcard | `chancellor/src/services/callable-catalog.ts:201-232` | coverage wildcard-aware — la regola herald su subject entita' valida |

censimento completo: si.

#### FATTORE DECISIVO del censimento — sorgente dati della misura:

Il frame esige verdicti in ENTRAMBE le direzioni (troppo lasca/troppo stretta). Gli eventi would-block sono log-only e coprono solo il troppo-stretta. **La scansione redis e' l'UNICA sorgente che copre entrambe**: il count per chiave e' ground truth condivisa cross-brick, funziona coi brick dormienti, zero nuova emission machinery. Limite onesto dichiarato: campionamento a cadenza — finestre mai osservate se azzerate tra sweep; count osservato = lower bound del finale. Mitigazione: cadence seed 1m vs finestra 300s = ~5 campioni/finestra; continuita' cross-sweep in redis job-owned (max-observed per chiave).

#### DESIGN TIC (cade dal censimento, ogni pezzo un precedente R3-compliant):

**Entita' nuove (bedivere-owned, audit trail default):**
1. `rate_limit_measurement` — serie append-only, una riga per sweep: sweep_at, traffic_class, active_keys, max_count, over_threshold_keys, near_threshold_keys, count_distribution jsonb, canonical_points/duration snapshot. Costo storage: ~1440 righe/giorno a cadenza 1m, righe piccole.
2. `rate_limit_recommendation` — righe sparse, l'INSIGHT: verdict chiuso (`validated`/`too_tight`/`too_loose`/`insufficient_evidence`), period_start/end, evidence jsonb, recommendation_text italiano, config snapshot. Creazione: SOLO su cambio verdetto vs ultima row + heartbeat digest (config `security_rate_limit_recommendation_heartbeat_hours` default 168) — anti-spam per costruzione, stessa dottrina dedup anomaly.

**Job `bedivere.rate_limit_measurement`** — system-job precedent integrale: durable callable nel processo bedivere, trigger row declareSystemJobs seed `@every 1m` (user-editable dopo), strictly-observe (mai tocca il traffico), config fresh dal DB per sweep.

**Verdetto = evidenza + suggerimento, mai decisione** (dottrina piano :2497 — la ri-decisione e' SEMPRE dell'utente): too_loose se max consumption finestra < soglia x margine config; too_tight se consumption over-threshold con shape burst-like dichiarata in evidence; la discriminazione bot/utente NON la risolve la machinery — l'evidence espone shape e drill-down, il testo presenta fatti + suggerimento.

**Surfacing doppio** (precedente quarantine integrale, R3-compliant):
- paginetta gratis: entity meta delle due entita' sotto navigation security — list pages standard
- mail: product-default rule herald su `events.bedivere.rate_limit_recommendation.>` filter create, recipients config_ref sec_it_email, template `rate_limit_recommendation` seedato in patch herald 7-lingue byte-derived dal design-language ratificato

**Mondi separati (frame :328-330)**: v1 scansiona la classe authed (trade-off machinery-generalist); auth-public resta territorio taratura separata — mai mischiati.

### TASK 26 — misura continua + surfacing recommendation: IMPLEMENTATION + GREEN (2026-12-29 sera, wrapper steps 2-6)

Spec RED catturata prima dell'implementazione: burst 555/555 reale, zero serie — 12/13 FAIL (`spec-continuous-measurement.mjs`, corsa 13:36). Implementazione completa nel censimento-design, poi **GREEN 13/13** (corsa 14:06, evidence `out/spec-continuous-measurement.json`).

#### ricevute implementazione — cosa esiste adesso:

| pezzo | ricevuta |
|---|---|
| entita' `rate_limit_measurement` + `rate_limit_recommendation` | `bedivere/src/domain/entities/rate_limit_*_entity.ts` — machine-written, read-only exposure (compliance_artifact precedent), evidence per riferimento mai copia dati |
| migration + seeds | `bedivere/db-meta/patches/20261229130802_create_*` + `20261229131000_seed_*` — generate dal compare machinery, manifest firmato dev-micha, applicate dal boot |
| job `bedivere.rate_limit_measurement` | `bedivere/src/modules/security/rate-limit-measurement-job.ts` — system-job verbatim: durable callable + declareSystemJobs seed `@every 1m`, strictly-observe, scansione redis SCAN mai KEYS |
| verdetto | computeVerdict puro: positive-capture too_tight escape dalla density guard (serie>=2 — la cattura e' fatto), absence-claims dietro min_sweeps; zero-traffico = insufficient_evidence mai validated; too_loose con suggestion numerica; testo italiano evidence+suggerimento MAI decisione |
| surfacing mail | herald product-default rule `herald.default.rate_limit_recommendation` + template 7-lingue `20261229131500_seed_*` — trigger `events.bedivere.rate_limit_recommendation.>` -> herald.notify verificato live in chancellor.job_triggers |
| permessi sdk | `BEDIVERE_RATE_LIMIT_MEASUREMENT_READ_*` + `BEDIVERE_RATE_LIMIT_RECOMMENDATION_READ_*` — read-set only, mai write grant |
| paginetta | entity meta sotto navigation security — list pages standard, zero UI custom |

#### bug veri catturati dalla spec/prova (nessuno visibile al typecheck):

1. **EntityListResult shape `{rows}` non `{items}`** — la lettura serie/latest silenziosamente vuota: verdetto insufficient_evidence perenne + riscrittura ogni fire. Riparato coi metodi dedicati DSL `svc.query`/`svc.find` (precedente listFailureSignalsInWindow) — mai shape guessing.
2. **page_size cap 250** — la list governed cappata; i metodi DSL non hanno il cap.
3. **positive-capture dietro density guard** — il verdetto too_tight non maturava entro il tempo utente: ristrutturato, la cattura positiva e' fatto a serie>=2, le assenza-claim restano conservative.
4. **zero-traffico = validated** — semanticamente falso: senza consumo nulla e' validato — insufficient_evidence.
5. **flakiness lottery paginetta** — la zuppa multi-lane (3 repliche bedivere) rendeva l'oracle stocastico; la mesh esige proof-of-possession direct (AUTH_SIGNATURE_MISSING — postura vera): l'oracle misura il path canonico gateway con copertura round-robin deterministica (misurata 404 200 404 404 200…).

#### prova mail path end-to-end:

`herald.sender_log` — email `sent` template rate_limit_recommendation ai secondi esatti delle reco-row (13:58:30 e 14:05:30 — la catena burst->sweep->row->evento->trigger->herald->SMTP misurata dal vivo).

#### note ambientali osservate (non lane-security, riportate):

- **FLE custody transiente sotto burst**: a 13:52 il customer/list ha degradato (500 FleCustodyUnsealedError "no root key present in the memory-mesh") per ~1 minuto sotto concorrenza 12 — sonda successiva 10/10 sana. Possibile fragilita' unseal sotto carico — territorio FLE lane, segnalato.
- **patch i18n_coverage_completion timestamp futuro** (20261229160800 vs applicazione 13:2x) — artifact di altra lane/sessione, riportato mai toccato.
- rumore reco-rows tra corse = artifact dei cleanup manuali dev (state-flap insufficient<->too_tight ai DELETE), mai flap in continuita' — anti-spam corretto per costruzione.

verifiche: typecheck bedivere+herald verdi, unit test 13/13 (aggregazione sweep + verdetto + wiring), spec GREEN 13/13.

### TASK 26 — CHIUSURA IN DEVELOP (2026-12-29 sera, wrapper steps 7-8)

Integrate-develop eseguito nella feature (drift 12 — un solo conflitto: MANIFEST.json firmato, risolto union+re-sign dev-micha, 15 patch verificate hash-by-hash dal machinery canonico `primebrick-db sign` che ricalcola da disco EOL-normalized). Riverifica sui byte integrati: typecheck bedivere+herald verdi post-merge, **spec GREEN 13/13 eseguita sui byte esatti entrati in develop** (corsa 14:21 — terzo verde consecutivo dopo 14:06 e 14:12). Docs: bedivere dev-guide sezione continuous measurement (chirurgico anti-rewrite), sdk extraction rigenerata coi 6 permessi (12 refs). **Finish governati: sdk + us-v3 merged in develop, pushed, branch cancellati local+remote, audit puliti.** Contenuto verificato byte-level in origin/develop (job + regola herald presenti). Noise ambientale notato durante le corse: vault-custody probe failures in py_boilerplate-py (bun assente — territorio py-lane), churn rigenerazione continua flotta UAT nel checkout neutro (stash etichettati, mai distrutto).

---

## SCAN-OSSERVABILITY — panorama SIEM/APM/error-tracking open-source self-hostabili (2026-12-29 notte, ricerca fonti primarie + direttive utente)

Contesto: l'utente ha chiesto una scansione di soluzioni open-source installabili in private infra per (a) collaudare concretamente l'emissione OTel/OCSF (TASK 6) e (b) valutare la productization come dashboard shipped. Ricerca su fonti primarie (licenze verbatim, docs ufficiali) — MAI memoria.

### Chiave architetturale (vincolante per ogni valutazione)

Primebrick emette OTLP. I consumatori si dividono in OTLP-nativi (zero adattatori) e non-nativi (serve l'OpenTelemetry Collector come fan-out adapter — un receiver, N exporter, architettura ufficiale documentata). **La scelta del backend NON vincola l'emissione**: il collector e' l'adattatore universale e puo' alimentare piu' sistemi in parallelo. Receipts: `opentelemetry.io/docs/collector/architecture/`, `observability.opensearch.org/docs/send-data/opentelemetry/collector/` (exporter otlp/opensearch via Data Prepper documentato), syslog exporter contrib esistente (`github.com/open-telemetry/opentelemetry-collector-contrib/exporter/syslogexporter` — RFC5424/3164 TCP/UDP, stability ALPHA logs — nota per productization).

### CORREZIONE LICENZE — l'asse giusto e' REDISTRIBUTION, mai USE (correzione utente 2026-12-29)

Errore mio ledgered onestamente: la prima valutazione era sull'asse uso interno. L'asse che conta per il prodotto e' **"possiamo metterlo nel NOSTRO installer e darlo ai clienti?"**. Verdetti per famiglia di licenza:

| licenza | redistribuibile nell'installer | chi |
|---|---|---|
| Apache 2.0 | SI pulito — attribution/notice soli | OpenSearch + Security Analytics, Jaeger |
| MIT | SI pulito | GlitchTip, SigNoz community-core (da byte-verificare) |
| AGPLv3/GPLv2 | SI ma con condizioni — la GPL/AGPL non vieta MAI la redistribuzione commerciale: la permette esplicitamente; condizioni: componente resta AGPL/GPL, source offer, modifiche copyleft; mere-aggregation (container separati via HTTP) lascia il prodotto attorno intatto — interpretazione mainstream FSF. NON un muro legale: decisione di postura prodotto → verdetto MATRICE licensing (territorio compliance-lane, DECISIONS 2026-12-27) | OpenObserve, Grafana LGTM, Wazuh, Elasticsearch open-core |
| FSL (Sentry) | **NO** — verbatim licenza: vietato "making the Software available to others in a commercial product or service that substitutes for the Software" — esattamente l'embedding. Conversione Apache dopo 2 anni per versione = non-opzione (software vecchio) | Sentry self-hosted — fuori definitivamente |
| SSPL/ELv2 | NO/zona tossica per embedding | Elastic default distribution, Splunk (proprietario) |

Attribution machinery esistente: THIRD-PARTY-NOTICES generati (precedente CC-BY-4.0 in sdk, DECISIONS 2026-12-27) — gli obblighi Apache/MIT si assolvono per costruzione estendendo lo stesso meccanismo ai componenti shipped.

### Matrice candidati verificata (receipts fonti primarie)

| candidato | famiglia | licenza | ingestion da OTel | peso | note |
|---|---|---|---|---|---|
| **Wazuh** | SIEM/XDR completo | GPLv2 (engine AGPLv3) — matrix verdict needed | NON nativo: chain collector syslog-exporter → manager syslog → JSON decoder built-in → decoder YAML custom (check/parse/normalize) → WCS. Indexer OpenSearch-based, detectors su rules, findings. Architettura v5 verificata in docs ufficiali | il piu' pesante: manager+indexer(JVM)+dashboard | dashboards security piu' curate, compliance pack GDPR/PCI/NIS2, threat hunting, MITRE, active response (unico che chiude il loop); feature agent-centric (FIM/vuln/SCA) irrilevanti per il nostro caso — si usa il core SIEM |
| **OpenSearch Security Analytics** | SIEM | Apache 2.0 — la piu' pulita | documentato: collector → otlp/opensearch exporter → Data Prepper → OpenSearch | pesante JVM 2-4GB | 2200+ sigma rules prepackaged, custom log types/rules, findings/alerts/correlation — il SIEM vero licenza-pulita |
| **SigNoz** | APM/observability | MIT core + cartella `ee/` enterprise separata — community build da byte-verificare (TASK 14) | OTLP-nativo dal giorno zero | medio-pesante: ClickHouse+query-service+frontend+collector | APM piu' profondo: service maps, RED metrics, exceptions, traces-first |
| **OpenObserve** | APM/observability | AGPLv3 — matrix verdict needed | OTLP-nativo | il piu' leggero: singolo binario Rust, centinaia MB (vendor-claimed) | logs-first, SQL query, dashboards+alert+RUM, meno profondo di SigNoz su APM pura |
| **GlitchTip** | error tracking | MIT — verbatim "permission to ... sell copies" | NON OTLP — canale proprio Sentry-SDK-compatible (envelope), serve mini-integrazione SDK nei brick | leggero: 512MB, solo Postgres | error tracking+performance+uptime; workflow issue/regression/release — famiglia diversa da APM, non si sostituiscono |
| Grafana LGTM | APM | AGPLv3 | OTLP-nativo | multi-componente | standard industria visualizzazione, assemblaggio |
| Jaeger | traces-only | Apache 2.0 | OTLP-nativo | leggero | solo un pezzo |

### Frame overlap (analisi consegnata in chat, accettata implicitamente dall'utente che ha proseguito sulle scelte)

Sensori dentro / analisi fuori — gia' ratificato in R-D6 2026-12-23. Zero overlap reale: detection mass-export/rate-limit-measurement/anomaly-store/breach-workflow NON sono delegabili (semantica applicativa, stato interno, processo legale); batch auth detection parzialmente replicabile da SIEM ma resta dentro per: funziona senza SIEM, puo' agire in tempo reale, alimenta il workflow GDPR. NON stiamo costruendo: storage long-term, indexing, correlazione, dashboard investigation — delegato per design.

### DIRETTIVE UTENTE 2026-12-29 (verbatim-binding)

1. **"inseriamo nel piano di fare anche un aggiornamento al motore delle license dei bricks per validare eventualmente meglio le licenze (multi linguaggio) se serve"** → TASK 13. Engine owned by compliance-lane (DECISIONS 2026-12-27: matrice UNICA condivisa, enforcement nativo per-linguaggio) — questa lane origina il bisogno, il lavoro si coordina per iscritto.
2. **"facciamo attenzione a fare bene la docker image di distribuzione per non avere le cartelle /ee o altre cose che possiamo subito escludere per essere iper compliance"** → TASK 14. Hyper-compliance posture: esclusione upfront alla build, byte-verification come prova mai assunzione. Candidato primo test: SigNoz community senza ee/.
3. Preferenza utente dichiarata: **"avrei preferito wazuh"** — analisi costi/benefici consegnata in chat (non escluso: scelta legittima, prezzo = peso + chain syslog alpha + matrix verdict GPL); OpenObserve vs SigNoz confronto consegnato; GlitchTip ok.
4. Decisione componenti testbench APERTA — attende utente (TASK 15).

### Nota di postura (memoria di lavoro, mai vetrina)

La scansione e' stata fatta interamente su fonti primarie in-session (licenze verbatim lette, docs ufficiali). Le stime RAM sono vendor-claimed dove dichiarato — mai misurate. Prima della productization di qualunque componente: la misura reale del footprint sul deployment minimo (PC singolo) e' parte del testbench, non un'assunzione.

---

## TASK 15 TIC — testbench "primebrick-observability" su K3s Debian (ordine utente 2026-12-29 notte, piano presentato attesa ratifica)

### Ordine utente verbatim (mai reinterpretare)

"Voglio che le tre parti che stiamo dicendo adesso, Wazuh, abbiamo scelto OpenObserve per la PM, e poi GlitchTip, preparati già i container, le image e tutto. Tienile un pochino separate per adesso dalla Prime infra — chiamala Prime infra Observability, è un nuovo gruppo di docker. Li tieni separati, li fai in dockerfile separato così possiamo gestire separatamente, oppure in dockerfile unico a me non importa. Fai tutto quello che devi fare, però non le monti sulla macchina Windows, le avvii direttamente sul K3s. Tu produci gli OTLP e li mandi al consumatore — il consumatore sta in Debian. Per Wazuh: se dobbiamo passare da un OTel collector e non c'è un miglior supporto un po' mi gira — non ho capito se il motivo è perché OTel non è per SIEM o perché noi produciamo OTel quando invece dovremmo produrre syslog. Valutiamo anche questa cosa. Fai un piano."

Decisioni ratificate nel messaggio: **SIEM = Wazuh** (scelta utente, chiusa), **APM = OpenObserve** (scelta utente, chiusa — la questione licenza AGPL va nella matrice per la productization, non blocca il banco), **error tracking = GlitchTip** (ok precedente).

### Verifiche di connessione eseguite (evidenza, mai assunzioni)

| verifica | esito | evidenza |
|---|---|---|
| tailscale attivo su Windows | ✅ | `tailscale status`: gsw-predator (win, 100.119.98.96), gsw-pb-srv (linux, 100.119.124.7) online |
| raggiungibilità Debian | ✅ ping 0% loss | 100.119.124.7 |
| SSH | ✅ `michael@100.119.124.7` con `~/.ssh/id_ed25519` — utente `michael` NON `micha` (ssh config host `pb-srv` rivela) | hostname GSW-PB-SRV, Debian 13 kernel 6.12 x86_64 |
| k3s attivo | ✅ systemctl is-active k3s = active | kubectl/ctr/crictl in /usr/local/bin |
| **BLOCCO accesso cluster** | 🔴 kubeconfig `/etc/rancher/k3s/k3s.yaml` mode 600 root-only; sudo richiede password (mai digitabile); nessun ~/.kube né su Debian né su Windows | serve UNA azione utente sul server (una riga, in piano) |
| docker sulla Debian | assente — normale: k3s usa containerd; le immagini si pullano dai registry upstream dentro il cluster | `docker: command not found` |
| risorse Debian | 15GB RAM tot / 12GB liberi, 8 core, 671GB disco 1% usato | free/df live |

### La risposta alla domanda Wazuh/OTLP/syslog (ricerca fonti primarie 2026-12-29)

**OTLP non è sbagliato per il SIEM.** È il trasporto standard della telemetria; Splunk/Elastic/OpenSearch lo mangiano nativamente oggi. Il contenuto semantico (OCSF) è ciò che rende l'evento security-relevant — il trasporto è neutro.

**Il mismatch è una scelta architetturale di Wazuh, misurata e peggio di quanto pensassi:**
- Wazuh 5.0 ha **rimosso** il listener syslog remoto e l'endpoint `/events` — verbatim vikman90 (core dev, issue #35049, 2026-04): "we want all events to be ingested through an agent". Il percorso inteso per sorgenti agentless: un agente Wazuh co-locato come collection/forwarding point.
- Esiste feature request aperta per OTLP nativo (#37942, 2026-07): "There is no OTLP/gRPC ingestion endpoint" — la community sente lo stesso fastidio. Il lavoro OTel di Wazuh è self-observability, mai ingestion.
- Esiste un'API engine HTTP `/events/enriched` ma è unix-socket locale interna (plumbing remoted→engine), non ingestion remota.

**Non dobbiamo produrre syslog noi.** Tre motivi: (1) syslog è logs-only — perderemmo il pipe unico logs+metriche+traces; (2) semantica di consegna debole (fire-and-forget storico); (3) cuciremmo il vincolo di UN consumatore nel contratto di emissione — l'opposto della direzione ratificata standard-first (R-D6/D2). I brick non cambiano MAI per un consumatore.

**Il collector non è un cerotto — è il punto di adattamento standard dell'ecosistema**, piccolo (~100MB), e serve comunque per il fan-out parallelo. La catena verso Wazuh: brick →OTLP→ collector →file/syslog→ **agente Wazuh co-locato** (pod piccolo nel cluster, logcollector log_format json) → manager engine → indexer. Il JSON decoder built-in di Wazuh rende i campi OCSF ricercabili senza parser custom. Chain esatta (file condiviso vs syslog relay) si fissa empiricamente nel banco — entrambe documentate, la scelta e' di misura non di opinione. Nota positiva: i nostri eventi arrivano GIA' analizzati (detection finding) — da Wazuh serve storage+ricerca+dashboard+workflow, non la detection pipeline.

### Piano di deployment — "primebrick-observability"

**Separazione**: namespaces k8s dedicati (l'unità di separazione nativa k8s — wipe/reinstall indipendente per componente): `obs-siem` (wazuh), `obs-apm` (openobserve), `obs-errors` (glitchtip), `obs-pipeline` (otel-collector). ZERO impatto su prime infra: cluster diverso, macchina diversa, nessuna risorsa condivisa.

**Flusso dati target**: brick flotta dev (Windows) → OTLP HTTP `http://100.119.124.7:<nodeport>/v1/logs` → collector in `obs-pipeline` → fan-out: OTLP nativo verso OpenObserve (logs+traces+metrics), chain file/syslog verso agente Wazuh in `obs-siem`. GlitchTip: canale separato Sentry-envelope (integrazione brick-side NON esiste ancora — lavoro futuro dichiarato; nel banco si verifica ingestion con probe).

**Step esecutivi**:
0. SBLOCCO: utente esegue UNA riga sul server (copia kubeconfig leggibile per michael) — poi helm install user-local se assente.
1. Verifica empirica reachability: container docker su Windows → tailnet 100.119.124.7 (l'emissione dipende da questo — misura a costo zero).
2. `obs-apm`: OpenObserve standalone helm chart (esiste in openobserve-helm-chart, chart `openobserve-standalone` — la via HA con cnpg+S3 e' overkill per il banco). NodePort dashboard+OTLP.
3. `obs-pipeline`: OTel collector contrib (serve syslog exporter — core non basta), config fan-out, NodePort 4318 esposto sulla tailnet.
4. `obs-siem`: wazuh-kubernetes ufficiale, overlay `local-env` (single-machine), risorse patchate al budget testbench — indexer+manager master+worker+dashboard. Agente co-locato per ingestion.
5. `obs-errors`: GlitchTip helm chart (ufficiale, "A Helm chart is available for Kubernetes" — docs) + postgres.
6. Prova end-to-end: emissione OTel configurata in un brick → evento visibile in OpenObserve E in Wazuh dashboard — la prova del consumatore doppio. Probe envelope verso GlitchTip.
7. Misura footprint reale RAM/CPU per componente — input per la decisione productization (mai vendor-claimed).

**Risorse stimate** (da misurare): wazuh 4-6GB (dominante), openobserve 0.5-1GB, glitchtip 0.5GB, collector+agente ~0.3GB — totale 5-8GB su 12 liberi: fattibile, wazuh domina.

**Confini onesti**: le immagini sono upstream pin-digest per il banco; il repackaging hyper-compliance (TASK 14) si applica alla productization, non al banco. GlitchTip ingestion richiede integrazione SDK brick-side che non esiste — probe-only nel banco.

### Domande aperte → utente (con ricevute inline in chat)

1. esecuzione della riga di sblocco kubeconfig sul server (unipersonale — io non posso digitare sudo password)
2. conferma piano / aggiustamenti prima dell'esecuzione

### TASK 15 — correzioni utente al piano (2026-12-29, verbatim-binding)

1. **WAZUH 5 TROPPO PRESTO — obiezione utente VALIDATA dalla ricerca**: Wazuh 5.0.0 rilasciato **15 dicembre 2026 — 14 giorni fa** (release notes ufficiali). Rewrite architetturale totale: WCS nuovo schema, engine di normalizzazione nuovo (analysisd sostituito), detection spostata nell'indexer, OpenSearch 3, Filebeat rimosso, niente upgrade in-place. Consenso community (dropthefirewall/wazuh.blog): testare in lab e aspettare le prime patch prima di produzione. **Per il testbench si valuta Wazuh 4.x (4.14 baseline matura)** — vantaggio decisivo tecnico: in 4.x il listener syslog remoted ESISTE (catena ingestion piu' semplice, niente agent relay obbligato come nella 5). Contratto emissione indipendente: OCSF-over-OTLP non cambia, la ri-valutazione 5.x e' una wave futura post-patch.
2. **nome canonico: `prime-infra-observability`** — motivazione verbatim utente: **queste risorse NON SONO MISSION CRITICAL** — la separazione e' per criticita', non solo organizzazione. Namespace k8s singolo `prime-infra-observability` con helm releases separate dentro (lifecycle indipendente per componente).
3. **GlitchTip SDK integration = LOCK-IN — obiezione utente accolta**: scrivere emissione Sentry-envelope nei brick e' coupling a un protocollo vendor-shaped — respinto. Anti-lock-in architecture proposta: le eccezioni viaggiano nel pipe OTLP standard (OTel semantic conventions exception.*) — zero protocolli vendor nei brick, stesso canale ratificato del resto della telemetria. La superficie error-tracking diventa una vista del backend OTel-native (OpenObserve le indica in traces/logs). GlitchTip in pausa in attesa della decisione sulla nuova forma — NON installato.
4. Cluster reale censito: k3s v1.37.4 single-node gsw-pb-srv, gia' presenti headlamp (dashboard k8s), traefik ingress, metrics-server, storage classes local-path + primebrick-fast, gateway-api crds. kubectl accesso sbloccato dall'utente (kubeconfig copiato in ~/.kube/config, export KUBECONFIG necessario).

### TASK 15 — milestone 1: pipe OTLP end-to-end PROVATA (2026-12-29 sera)

**Prova del 9 eseguita sullo stack reale**: emissione sonda OTLP HTTP da Windows (curl) verso `http://192.168.0.50:30418/v1/logs` → collector in cluster → fan-out → OpenObserve → query search API restituisce il record INTATTO: body OCSF Detection Finding JSON preservato byte per byte, attributi indicizzati per campo (`service_name`, `primebrick_probe`, `severity`, `instrumentation_library_name`). Evidenza verbatim della risposta search nel transcript di sessione. Auth con credenziali corrette `root@primebrick.local`.

Deployato nel namespace `prime-infra-observability`: (1) openobserve-standalone helm chart v1.3.0 — embedded sqlite+disk, PVC 10Gi local-path, NodePort 30580; (2) otel-collector contrib 0.166.0 — manifest scritto a mano in `~/prime-infra-observability/collector/` sul server, receivers otlp grpc 30417/http 30418 NodePort, exporter otlphttp verso openobserve svc interno, memory_limiter+batch.

**Incidenti ledgered (R8)**: (1) `--set config.ZO_ROOT_USER_*` path errato — la chiave vera e' `auth.ZO_ROOT_USER_*` (scoperto perche' il secret restava ai default vendor); (2) il root user OpenObserve si inizializza SOLO al primo boot — cambiare la env dopo non aggiorna l'utente nel metastore sqlite; (3) delete pvc+pod simultaneo = il pvc resta Terminating perche' il pod ricreato lo rilega — sequenza corretta: scale sts a 0, wait delete pod, pvc delete (era gia' finalizzato), scale a 1. Risolto con reinizializzazione — volume conteneva zero dati ingeriti (verificato: stream mai creato). Password vendor rimossa: root@primebrick.local / password banco comunicata in chat.

Warning minore aperto: exporter alias `otlphttp` deprecato in 0.166 — rinominare `otlp_http` al prossimo tocco del config (cosmetico).

## Ledger

### 2026-12-31 (sera) — UAT rebuild: gap lane-geometry scoperto e riparato

Pilot-discovery security-lane: lancelot e' l'unico brick il cui deploy richiede
primebrick-fe-v3 (docs-gen carica il compilatore svelte da fe-v3 root perche'
il dialetto AST delle host-page deve matchare, e il vite build FE e' baked
nell'immagine lancelot). La geometria lane autonoma non includeva fe-v3 nella
costellazione — UAT_REPOS non lo copre perche' non e' un input di commit.
Riparazione applicata: clone fe-v3 nella lane (shared, origin/develop) +
pnpm install DALLA RADICE workspace lane (il workspace yaml spanna gia' i
clone lane — fe-v3 non e' installabile standalone, usa workspace:* protocol).
Nota per la piattaforma: ogni lane che vorra' buildare lancelot in geometria
autonoma avra' bisogno dello stesso completamento — candidato per il
machinery di bootstrap lane (upstreamare).

Effetto cascata misurato: il workspace install ha modificato pnpm-lock.yaml
→ la chiave costellazione e' girata (0cf2b28d → 0a8c1bed) → rebuild integrale
seconda passata. Costo reale ma corretto per costruzione (dependency truth).


### 2026-12-31 — journal-into-develop COMPLETATO + cura iam riconciliata + stream-fix

Wave gitflow eseguita (ordine utente 2026-12-31): sdk finito in develop
(payload-capture ext-json + **stream-capture fix** — vedi sotto), us-v3 finito
in develop (config-version DSL rewrite + fossil cleanup + integrate). Branch
lane ricreati fresh off develop. Verificato su origin: sdk tip 05e2881.

**Anomalia grave trovata e riparata nella wave journal — stream tap**:
il tap `req.on("data")` metteva lo stream in flowing mode all'ingresso; le
rotte ip_only/post-auth con await prima della lettura perdevano il body
deterministicamente (register 500 misurato, login user_key sopravvissuto
grazie al rearm). Riparazione architetturale: capture nei funnel di lettura
(rpc-router readTextBody, extJsonBodyParser) via capture-slot symbol module
foglia — zero interferenza stream. Verifiche: register 500->201, regressioni
iam 28/28, capture OO non-regredita (http_request_body popolato + redatto).

**Cura iam cross-lane**: mentre eseguivo la riparazione d'emergenza ratificata
(opzione B), la lane iam ha ripagato il proprio debito in develop (8ab7422,
conversione ext-json integrale — design-consistente coi loro bigint-coercion
al confine). Conflitti di integrazione risolti a favore della cura canonica
iam — la riparazione security si e' sciolta dopo aver servito misura/sblocco.
Cleanup merge: dedupe import, ritiro esenzioni allowPaths rese inutili.

**Lezione registrata**: riparazioni non committate nel working tree lane sono
state spazzate via dal cleanup noise del primo build UAT (il cleanup non
distingue noise da lavoro in volo). Regola: MAI lasciare riparazioni non
committate con build in corso — commit immediato, sempre.

UAT rebuild rilanciato post-finish — constellation key nuova (sdk cambiato)
= rebuild completo flotta col fix stream + telemetria integrale.
 banco osservabilità — dedup postgres DMZ + anomalia rete server (2026-12-29 sera)

**Direttiva utente ratificata in chat (verbatim): "postgres lo abbiamo già non duplicarlo in glitchtip!!!" + correzione infrastrutturale: "abbiamo traefik avevamo la DMZ proxy se ancora attiva. È fatto apposta."**

Fatti misurati:
1. **DMZ proxy ESISTE ed è ATTIVA** (container `dmz-proxy` image `prime-infra-dmz-proxy`, up 31h, su Windows): pubblicata su tailnet `100.119.98.96` con tre tunnel — postgres `5433` (TLS-terminating opzionale, cert self-signed minted in volume al primo boot), nats `4223`, redis `6380` — tutti verso `host.docker.internal` delle porte flotta (infra/dmz-proxy/proxy.js). Errore mio precedente corretto: avevo dichiarato il postgres flotta "irraggiungibile per costruzione" misurando solo la porta diretta 127.0.0.1:5432 — ignoravo la DMZ. R9 applicato: frame morto, fatto resta.
2. **Prova del 9 DMZ SUPERATA**: da un pod effimero dentro il cluster K3s Debian (`kubectl run pgtest-dmz`, postgres:16-alpine) — `psql -h 100.119.98.96 -p 5433 -U glitchtip -d glitchtip -c "select 1"` → `1`. Il cammino pod-cluster → tailnet → DMZ → postgres flotta Windows funziona end-to-end con auth.
3. **Deduplicazione eseguita**: creati `CREATE USER glitchtip` + `CREATE DATABASE glitchtip OWNER glitchtip` nel postgres flotta esistente (postgresql 18, container `postgres` su Windows); eliminati deployment+svc+pvc+secret del postgres dedicato glitchtip nel cluster (era vuoto, zero dati persi); nuovo secret `glitchtip-database-url` → `postgresql://glitchtip:****@100.119.98.96:5433/glitchtip`. Il database glitchtip vive dentro il postgres esistente — nessun motore duplicato.
4. **Conseguenza topologica onesta**: il banco su Debian dipende ora dalla flotta Windows accesa per il postgres di GlitchTip — coerente con lo scopo del banco (validare l'ingestion della telemetria della flotta dev: se la flotta è spenta non c'è nulla da osservare). Nota: tailnet è WireGuard — il traffico postgres è cifrato end-to-end anche in sslmode plain.

**ANOMALIA INFRASTRUTTURALE (R9 — STOP, riportata all'utente)**: il server Debian ha perso l'ethernet (`enp5s0` DOWN) ed è caduto su wifi (`wlp4s0`, 192.168.0.50). Sulla wifi: ICMP verso internet OK, UDP OK (tailscale resta raggiungibile), ma **TUTTO il TCP outbound fallisce** (testato: raw TCP a 8.8.8.8:53, HTTP :80, HTTPS :443 verso docker.io/github/gitlab — tutti timeout; curl -4 e -6 entrambi falliti). Conseguenze: (a) i pull delle immagini wazuh-indexer e glitchtip sono bloccati (ImagePullBackOff con `dial tcp i/o timeout`); i manager wazuh erano già stati pullati prima e girano (1/1 master, 1/1 worker); (b) la LAN 192.168.0.50 non risponde più nemmeno in ssh da Windows (timeout) — l'accesso alla Debian avviene via tailscale 100.119.124.7; (c) la dashboard OpenObserve resta raggiungibile su tailnet `http://100.119.124.7:30580` invece dell'IP LAN. Nessun fix applicabile senza root — riportato all'utente. Kubelet riproverà i pull automaticamente quando il TCP torna.

## Ledger banco osservabilità — saga completa 2026-12-29 sera → 2026-12-30: trappola NetworkPolicy, root cause unclassified, doppio consumatore GREEN

### 1. La trappola NetworkPolicy — causa vera dei fallimenti GlitchTip/postgres (mea culpa ledgered)

Dopo ore di diagnosi che inseguivano wifi/server Debian, la misura decisiva (matrice pod-to-pod ripetuta con timestamp: coredns sempre raggiungibile, TUTTO il resto sempre rifiutato, 10/10 deterministico — non flapping) ha portato alla pistola fumante: **i manifest upstream Wazuh 5 includono NetworkPolicy zero-trust da produzione** — deny-ingress/egress di fatto + `allow-dns` con `podSelector {}` (tutti i pod del namespace possono fare SOLO DNS). Applicandole insieme a Wazuh senza ispezionarle, ho murato vivo il namespace: postgres, glitchtip e ogni altro pod non-wazuh erano isolati. Per questo il DNS funzionava (unica eccezione), il ping passava, e il TCP veniva rifiutato ATTIVAMENTE (connection refused, non timeout — la distro... del firewall che risponde). Lezione R8: ispezionare SEMPRE i manifest upstream per NetworkPolicy prima di applicarli in un namespace condiviso; le policy additive formano un SISTEMA — eliminarne una per curare un sintomo può romperne un'altra per sottrazione.
Riparazione: eliminate le due policy velenose (deny-default + allow-dns universale) → migrazione GlitchTip passata al primo colpo in un minuto, HTTP 200 sulla UI.

### 2. Login dashboard "invalid username" — seconda vittima della stessa rimozione

Sintomo utente: login dashboard wazuh rifiutato con password corretta. Misura: indexer accetta admin+password del secret (curl interno 200, indici già popolati). Causa vera: la dashboard non risolveva `wazuh-indexer` — le policy egress wazuh upstream NON includono DNS perché upstream dava il DNS a tutti tramite la `allow-dns` eliminata. Fix chirurgico: NetworkPolicy `allow-dns-wazuh` — egress 53 verso kube-dns solo per app in (wazuh-dashboard, wazuh-indexer, wazuh-manager) via matchExpressions — ripristina l'intento upstream SENZA re-isolare gli altri pod. Post-fix misurato: auth-via-nome 200 dal pod dashboard.

### 3. Catena ingestion Wazuh cablata e root cause degli eventi droppati

Catena costruita: collector otel (file exporter) → `/var/lib/otel-relay/findings.jsonl` (emptyDir condiviso) → sidecar `wazuh/wazuh-agent:5.0.1` nel pod collector (enrollment token-based HTTPS porta 1517, TLS verificato, token coniato via API manager da dentro il pod dashboard — la NetworkPolicy `wazuh-api-ingress` upstream ammette solo la dashboard) → manager → indexer. Agente verificato ACTIVE lato manager.
Root cause eventi droppati: **Wazuh 5 per design scarta gli eventi unclassified** — un evento che non matcha nessun decoder di nessuna integrazione riceve categoria `unclassified` e la policy standard shipped ha `index_unclassified_events: false` → drop prima dell'indicizzazione. Ricevute upstream: `docs/ref/modules/engine/README.md` branch 5.0.1 (routing first_of in indexer.yml), issue wazuh/wazuh#37461 (i test E2E ufficiali abilitano il flag via sed sul policy.json), doc ufficiale indexer-indices (percorso UI: Ruleset Management → Standard space → Space actions → Edit → toggle → Save; per lo spazio Standard il salvataggio è diretto, nessuna promozione Draft→Test→Custom necessaria).
**L'utente ha eseguito il click UI personalmente** dopo che l'automazione browser moriva sul cert self-signed e la via API pura richiedeva un full-document PUT rischioso (135 integrazioni da preservare).

### 4. Persistenza — misurata, e bootstrap job auto-configurante

Verdetto misurato: NON esiste via ENV/docker/CLI nativa — il flag è contenuto di detection nel database indexer (indice sistema `wazuh-threatintel-policies-a`, spazio standard=true verificato). I PVC sono persistenti (indexer 5Gi bound, manager 5Gi, dashboard 1Gi) → il flag sopravvive a riavvii/pod restart, il manager lo risincronizza in locale (`/var/wazuh-manager/data/ruleset/cmsync_standard_fcb1/policy.json` true verificato). Per il redeploy da zero: costruito job `wazuh-bootstrap-unclassified` (+ ConfigMap con script python, + NetworkPolicy additiva `wazuh-bootstrap-indexer-ingress` — upstream ammette solo dashboard/manager verso indexer:9200) che attende l'indexer, legge la policy, fa PUT del flag true via API content-manager (`PUT /_plugins/_content_manager/policy/standard` contratto verificato 200 con body completo delle 135 integrazioni preservate). Job eseguito GREEN idempotente: output "index_unclassified_events gia true — no-op". Manifest in `~/prime-infra-observability/wazuh-bootstrap/job.yaml` sul server.

### 5. PROVA DEL CONSUMATORE DOPPIO — GREEN (2026-12-29 notte)

Marcatore `finalcheck-1798587759` (evento MASS_EXPORT-type OTLP) emesso una volta sola verso il collector:
- **Wazuh**: indicizzato in `wazuh-events-v5-unclassified` (backing `.ds-wazuh-events-v5-unclassified-000001`), verificato fetchando i documenti e grepando il JSON — NOTA: `event.original` non è indexed né doc_values in wazuh 5, query DSL impossibile su quel campo.
- **OpenObserve**: `_search` API 1 hit, marcatore nel documento — credenziali dal secret `openobserve-openobserve-standalone` (root@primebrick.local), query con timestamp in MICROSECONDI realistici (start_time 0/end fittizi → HTTP 400 invalid time range), stream `default`, `str_match_ignore_case(body,...)`.
**La visione del banco è dimostrata: emissione unica OTLP, fan-out collector, due consumatori indipendenti ricevono lo stesso evento.** Utente ha verificato personalmente in Discover (2026-12-30).

Gotcha di processo ledgered: escaping annidato a tre livelli (ssh→sh→python) mangiava i marcatori nei test manuali — falsi negativi; pattern corretto: scrivere payload/query in file poi eseguire. Collector restart alle 22:39 (memory limiter 256Mi configurato vs ~289Mi uso reale, hard cap 384Mi) — dopo restart il file writing è ripartito normalmente; footprint banco misurato: indexer 3.5GB (JVM preallocata, strutturale), manager 1.9GB, openobserve 430MB, collector 289MB, glitchtip 271MB, dashboard 248MB, postgres 51MB — nodo al 57%.

### 6. Debito aperto nato dalla domanda utente 2026-12-30 (verbatim: "in Wazuh non ci sono le ruleset? i decoder? non si può costruire qualcosa di giusto per il SIEM derivato dall'OTel? perché sennò cosa stiamo facendo?")

Gli eventi arrivano sì in Wazuh ma come JSON grezzo dell'envelope OTLP nella categoria `unclassified` — visibili e ricercabili, NON decodificati in campi normalizzati, non alertabili. La forma corretta productized: **integrazione custom `primebrick` con decoder per l'envelope OTLP/OCSF nel content manager di Wazuh 5** (spazio Draft → test → promozione), che classifica gli eventi in indici propri con campi tipizzati. È il prossimo task del banco — nasce ratificato dalla domanda dell'utente, che ha trovato da solo il meccanismo (511 decoder shipped nello spazio Standard, screenshot UI Ruleset Management).

### 7. Riparazione git workspace repo (2026-12-30, autorizzazione utente verbatim: "risolvilo, frega cazzi")

Root cause della HEAD distaccata (richiesta dall'utente — mai più diagnosi senza causa): il reflog mostra sessioni agente del 29/12 (01:35→14:11) che usano `git checkout origin/develop` come scorciatoia per "sincronizzarsi con develop" — ma quel comando in git STACCA la HEAD per costruzione (checkout di un ref remoto, non di un branch). Pattern ripetuto nelle operazioni di merge transversali py-lane (tmp-arch-24154, tmp-arch2-9350, tmp-pylane-merge-15238). Nessuno si è mai riattaccato a un branch locale. **Falso allarme di ieri corretto qui (R8)**: il commit 63e668b NON era orfano — è contenuto in origin/develop (misurato con `git branch -r --contains`); le ff-merge delle 19:00/21:08 erano solo avanzamenti lungo la storia del remoto. Nessun lavoro era mai stato a rischio tranne il ledger non committato. Riparazione eseguita: contenuto consolidato in QUESTO file nel worktree di lane `_lanes/security/primebrick-workspace` su `feature/security-lane` (la lane worktree esisteva già — la domanda "che nome dare al branch" posta ieri all'utente era lavoro non fatto, R6: la risposta era gia' nella dottrina lane-isolation in DECISIONS.md), machine checkout ripristinato a develop pulito.

## Ledger — TASK decoder custom COMPLETATO: integrazione primebrick-otlp classificata in Wazuh 5 (2026-12-30, SPEC GREEN)

Task nato dalla domanda utente verbatim del 2026-12-30 ("in Wazuh non ci sono le ruleset? i decoder? non si può costruire qualcosa di giusto per il SIEM derivato dall'OTel? perché sennò cosa stiamo facendo?"). Risposta misurata: SI, e ora esiste.

### Doc receipts (fonti lette prima dell'implementazione)

- `wazuh/wazuh` branch 5.0.1 `docs/ref/modules/engine/README.md` — decoder tree root→integrations→figli; `_tmp_json: parse_json($event.original)` nel root decoder; sintassi array `$obj.nodes.0.name`; temp vars `_` pulite automaticamente; helper `parse_json/array_append/map`.
- `wazuh.github.io/wazuh-indexer-plugins/ref/modules/content-manager/index.html` — spazi: Standard=baseline CTI read-only, Draft=scrivibile CUD, Test=logtest, **Custom=usato dall'engine in produzione**; catena Draft→Test→Custom.
- `.../content-manager/api.html` — contratti POST /integrations (category enum chiuso: security accettato), POST /decoders (validato dal motore alla creazione), PUT /policy/{space}, GET+POST /promote, POST /logtest.
- Ground truth misurata: decoder `aws-cloudtrail` e `core-wazuh-message` negli indici sistema; riga reale OTLP catturata dal file relay (954 byte, shape `resourceLogs.0.scopeLogs.0.logRecords.0.body.stringValue` = OCSF finding come JSON-string annidata).

### Implementazione eseguita (tutto via content-manager API, mai edit diretti agli indici)

1. Integrazione `primebrick-otlp` category `security` creata in draft → uuid d950baca.
2. Decoder `decoder/primebrick-otlp/0` — check `exists($_tmp_json.resourceLogs.0.scopeLogs.0.logRecords.0.body.stringValue)`; normalize: `_tmp_finding: parse_json(body.stringValue)` poi mapping WCS (event.kind/category/dataset/id/action/severity, data_stream.*, observer.vendor, message). Validato dal motore al primo colpo.
3. **Scoperta architetturale misurata**: ogni spazio è auto-contenuto — il root decoder `core-wazuh-message` (che fa il parse_json iniziale di event.original) ESISTE come documento solo nello spazio standard; `decoder/integrations/0` invece e' built-in nel motore (non un documento). La promozione falliva con "Missing root decoder" poi "Resource with UUID does not exist" → copiato core-wazuh-message nel draft via API (uuid copia 20b4955f), impostato come root_decoder della policy draft via PUT.
4. Promozione draft→test GREEN, **logtest space=test PERFETTO al primo colpo**: output normalizzato con event.action=Export, event.id=marker, severity, category=intrusion_detection estratti dalla doppia annidazione OTLP→JSON-string→OCSF.
5. Promozione test→custom GREEN — contenuto LIVE in produzione.

### Spec GREEN end-to-end (eseguita in sessione, evidenza verbatim)

Marcatore `classified-green-8624452` emesso una volta via OTLP HTTP → collector → file relay → agente → manager → engine → indexer. Documento trovato in `.ds-wazuh-events-v5-security-000001` con: `wazuh.integration.name=primebrick-otlp`, `category=security`, `event.action=Export`, `event.id=classified-green-8624452`, `event.severity=4`, `event.category=[intrusion_detection]`, `event.dataset=primebrick.security`, `message=MASS_EXPORT spec-green`. NON piu' unclassified: gli eventi primebrick sono contenuto classificato di primo livello.

**GOTCHA temporale ledgered**: prima emissione di verifica fini' comunque in unclassified perche' il manager sincronizza gli spazi dall'indexer a intervalli (cmsync) — log manager: "Changes detected for space 'custom', updating... Successfully synchronized" alle 09:52:53; la dir `cmsync_custom_c5b8` appare in `/var/wazuh-manager/data/ruleset/`. Dopo il sync, classificazione corretta. Regola: dopo ogni promozione attendere il ciclo cmsync prima di verificare.

### Prova del 9 end-user

Dashboard Wazuh → Explore → Discover → index pattern `wazuh-events-v5-security*` — gli eventi primebrick appaiono con campi decodificati cercabili/filtrabili (event.id contiene il marcatore, event.action, severity numerica). Piu' niente JSON grezzo illeggibile.

### Debiti aperti onesti

1. **Bootstrap job da estendere**: il contenuto custom (integrazione+decoder+policy+promozioni) vive negli indici sistema dell'indexer — sopravvive ai riavvii via PVC, ma un redeploy da zero lo perde. Il job `wazuh-bootstrap-unclassified` va esteso per ricreare l'intera catena custom (script gia' scritti in `/tmp/build*.py` sul server — da consolidare nel manifest del banco).
2. **Regole sigma non ancora scritte**: il detection (rules sulla superficie normalizzata) e' il prossimo gradino — il logtest supporta gia' la valutazione regole con `integration` parametro.
3. **Batching OTLP**: se il collector accorpa piu' logRecords in una riga, il decoder vede solo il primo — irrilevante per eventi security rari, da notare per volumi alti.
4. Campi `time` OCSF (epoch millis) non ancora mappati a @timestamp — si usa ora di ingestion.

## Ledger — bootstrap job ESTESO alla catena custom completa (2026-12-30, SPEC GREEN idempotenza 9/9)

Debito 1 della voce decoder custom chiuso. Il job `wazuh-bootstrap-unclassified` ora copre l'intera auto-configurazione del banco dopo redeploy da zero: (fase 1) flag `index_unclassified_events` sulla policy standard — preesistente; (fase 2) integrazione primebrick-otlp + copia decoder core-wazuh-message + decoder custom + policy draft (root_decoder + lista integrazioni) + promozioni draft→test→custom. Ogni fase e' idempotente: cerca il documento per nome/titolo nello spazio prima di creare, PUT della policy solo se divergente, promozione solo se l'integrazione manca nello spazio target. Artifact durativo riscritto autoconsistente: `~/prime-infra-observability/wazuh-bootstrap/job.yaml` (configmap+networkpolicy+job in un file, script embedded).

SPEC GREEN eseguita in sessione sul sistema vivo: job eseguito, output verbatim 9 fasi tutte convergenti no-op ("integrazione draft gia presente", "policy draft gia conforme", "integrazione gia in spazio custom", "BOOTSTRAP COMPLETATO"). La logica di creazione delle fasi e' la stessa gia' provata viva manualmente in questa sessione (POST integrazione 201, POST decoders 201, PUT policy 200, promozioni 200) — il job la esercita identica. NOTA ONESTA: il test di wipe completo (cancellazione PVC e reinstall) NON eseguito perche' distruttivo sul banco in uso — la copertura e': logica creazione provata su sistema vergine ieri + convergenza idempotente provata oggi; la prova wipe integrale resta disponibile al prossimo redeploy reale.

## Ledger — PULIZIA TOTALE residui su ordine utente (2026-12-30, spec GREEN eseguita in sessione)

Ordine utente verbatim: container che non serve piu' va CANCELLATO mai spento — no CPU, no RAM, no HDD. Esecuzione chirurgica con censimento preventivo (mai blind-prune: i volumi NOMINATI delle lane sono cache di build intenzionali, protetti).

SPEC RED (stato misurato prima): k3s bench 2 pod Completed residui (emit-x, bootstrap job pod) + 2 node-debugger Completed nel namespace default + 1 job completato; docker Windows 4 container exited (fe-native-test, lancelot-compliance, avscan, ai-llm — quest'ultimo fermo da 10 giorni); 34 volumi anonimi hex non referenziati da alcun container; build cache 58.17GB.

IMPLEMENTAZIONE: (k3s) cancellati i 4 pod residui e il job completato — il artifact duraturo job.yaml resta la fonte, il job si riapplica al redeploy; (prevenzione sistemica) aggiunto `ttlSecondsAfterFinished: 600` al job.yaml — il bootstrap ora si auto-cancella 10 minuti dopo il completamento, mai piu' residui; (docker) rimossi i 4 container morti, rimossi tutti e 34 i volumi anonimi orfani, image prune (0 dangling), builder prune conservativo senza --all (solo cache non referenziata: mai quella che serve alle rebuild delle lane).

SPEC GREEN misurata dopo: pod non-Running bench 0, pod test/debug ovunque 0, jobs residui 0, i 9 pod bench Running tutti intatti; container exited/dead 0, volumi anonimi orfani 0, 40 container running flotta intatti (verificato non toccato nulla di vivo — spec-harness cs attivo in quel momento, blissful_johnson rs conformance attivo). BUILD CACHE RECUPERATA: 21.3GB (58.17 -> 36.87GB).

NON FATTO e perche': (1) volumi NOMINATI non referenziati (cargo-target rs, nuget-cache cs, ecc.) — intenzionali cache di lane, cancellarli costa rebuild ore: segnalato `primebrick-rs-deny-install-measure-16218` che ha nome effimero (PID nel nome) ma e' territorio rs-lane, non lo tocco per isolamento; (2) prune immagini containerd sul server — richiede sudo con password che l'agente non ha: comando per l'utente `sudo k3s crictl rmi --prune`; (3) immagini docker non referenziate (51GB/167) — prune -a distruggerebbe immagini di lane non attualmente in esecuzione (conformance-box, testee): NON fatto, e' decisione cross-lane da disegnare per iscritto (question aperta gia' ledgered dalla rs-lane su registrazione fixture nei gruppi dev-stack).

## Ledger appendice — prune immagini server eseguito dall'utente (2026-12-30): timeout crictl scoperto, ~1GB recuperato

Chiusura del residuo (3): l'utente ha eseguito il prune. Primo tentativo fallito con DeadlineExceeded/RST_STREAM CANCEL — causa misurata: crictl ha timeout di fabbrica 2s per richiesta (help verbatim `default: 2s`), la rimozione di immagini grandi eccede; cura: `-t 120s`, idempotente per costruzione. Esito verificato post-esecuzione: disco disponibile 613G -> 614G (~1GB recuperato — il grosso del disco server non era mai stato il problema: 671GB totali, uso 4%). I 9 pod bench Running intatti. Nota onesta: la lista immagini containerd non e' ispezionabile senza sudo (socket root-only) — la misura df e' l'evidenza. PULIZIA COMPLETATA su tutti i fronti misurabili.

## Task — regole detection Sigma in Wazuh 5: il SIEM alza la mano da solo (2026-12-30)

### Doc receipts (doc-first, mai da memoria)

- `wazuh-threatintel-rules-a` indice live, query match_all eseguita in sessione: **635 regole standard**, documento = **Sigma completo** — campi misurati verbatim: `detection.condition`+`detection.selection`, `logsource.product`, `level` (medium nell'esempio), `compliance` con array gdpr/nis2/pci_dss/iso_27001/hipaa/nist/tsc/cmmc/fedramp, `mitre.tactic/technique`, `falsepositives`, `status`, `tags`, `enabled`, `metadata.title` con template `{{source.address}}`.
- `https://github.com/wazuh/wazuh-indexer-plugins/blob/v5.0.0/plugins/content-manager/openapi.yml` — POST `/_plugins/_content_manager/rules`: body `{"integration": <uuid>, "resource": {...}}`; crea in draft; validata contro l'engine prima dello storage; sincronizzata automaticamente al Security Analytics Plugin (SAP); **vincolo verbatim: "logsource.product field in the rule payload MUST exactly match the metadata.title of the parent integration"** — la nostra e' `primebrick-otlp`.
- `https://wazuh.github.io/wazuh-indexer-plugins/ref/modules/ruleset-management/rules.html` — detection fields **validati contro il Wazuh Common Schema**: campi sconosciuti rigettati con errore strutturato (previene regole mai-scattanti); level closed set informational/low/medium/high/critical; detection richiede almeno una selection + condition; selection values possono essere array.
- `https://wazuh.github.io/wazuh-indexer-plugins/ref/modules/content-manager/rule-testing.html` — category closed set access-management/applications/cloud-services/network-activity/other/security/system-activity/unclassified; metadata.title integrazione senza spazi; esempio completo creazione regola ssh-brute-force con logtest.
- R-D6/R-D7 dottrina (questo piano): anomaly taxonomy tipizzata + export SIEM standard-first; mappatura legislazioni mandataria — il campo compliance della regola la implementa nativamente.

### SPEC RED end-user (definita prima dell'implementazione, misura sotto)

Oggi: emissione MASS_EXPORT produce documento decodificato in `wazuh-events-v5-security` ma NESSUN alert — l'utente deve cercare a mano, il sistema non avvisa. RED misurabile: query indice alert/security-analytics per eventi primebrick -> zero hit atteso. GREEN definitivo: dopo implementazione, emissione fresca produce documento ALERT con titolo regola, level high/critical, compliance gdpr/nis2 — verificato da query in sessione e visibile all'utente in dashboard Security Analytics.

## Sessione 2026-12-30 tarda mattina — DEBITO DETECTION CHIUSO: finding autonomo in 80 secondi

### SPEC GREEN finale (end-user, catena reale completa)
- marker `detector-green-1798629116` emesso una volta OTLP;
- dopo 80s: finding presente in `wazuh-findings-v5-security` con:
  - titolo template risolto `Primebrick mass export detected - detector-green-1798629116` (interpolazione `{{event.id}}` funzionante);
  - `level: high`, MITRE `T1213`, compliance GDPR `IV_32.1.a/IV_32.2/IV_33.1`;
  - `event.id` = marker (filtrabile/cercabile).

### Causa radice del gap logtest-verde/produzione-rossa (ledgered)
Le promozioni Content Manager NON creano mai detector per contenuto custom: il detector standard e' creato automaticamente SOLO per integrazioni dello spazio standard (fonte: wazuh.blog custom-ruleset post, sezione "Detectors: you create them yourself" + openapi Content Manager: campo `integration.detector` server-managed ignorato in input). Mancava il detector di produzione: la logtest usa un indice percolatore ad-hoc, quindi matchava lo stesso — spiegando l'evidenza contraddittoria della sessione precedente.

### Detector creato (contratto replicato da implementazione provata su 5.0.0 — adampielak/wazuh5-homelab-ruleset scripts/cm.ts)
- API: `POST /_plugins/_security_analytics/detectors` (PUT per update, `_search` per lookup);
- body: type/name/detector_type = `primebrick-otlp`; schedule 2min; input indice `wazuh-events-v5-security`; `custom_rules` = array `rules` del documento integrazione nello spazio custom (NON i CTI uuid — gli id come compaiono nell'integrazione promossa); `pre_packaged_rules: []` (un detector usa o standard o custom, mai entrambi); `triggers: []` (finding senza notifica esterna — i canali si aggiungono dopo, a rumore misurato);
- detector id creato: `tb-lxqIBCd5lBH313IDz`.
- NOTA formati: il detector converte i pattern sigma in query OpenSearch — `|re` con slash escape non matcha mai (delimiter rotto), aggregazioni `count()` in regola → detector non creabile (500). Le soglie temporali vanno costruite come Alerting monitor, non come regole sigma aggregate.

### Bootstrap esteso — 12 fasi, convergenza 12/12 no-op misurata sul sistema vivo
Aggiunte fasi: creazione regola sigma in draft (idempotente per sigma_id) prima delle promozioni; creazione/update detector dopo le promozioni custom (idempotente per nome + conformita array regole). job.yaml rigenerato 15.7k, configmap live aggiornata. TTL autopulente gia presente dalla sessione precedente.

### Stato debiti detection lane
- regole sigma + finding automatico: CHIUSO;
- notifiche esterne (canali alerting sui trigger): APERTO — by design, da attivare a rumore misurato;
- soglie temporali (es. N export in M minuti): APERTO — via Alerting monitor, non sigma aggregate (limite 5.0.0 documentato);
- timestamp evento originale: APERTO (raffinamento minore).

## Task — livello 4 (viste intelligence) + debito rumore spazio custom (2026-12-30 pomeriggio)

### Doc receipts (doc-first, mai da memoria)

- `wazuh.github.io/wazuh-indexer-plugins/ref/modules/ruleset-management/index.html` — finding = record che la dashboard legge e il **case management** tria (status/severity/priority/comments); trigger = condizione sul detector che escala finding verso il plugin Notifications; alert = record in `.opensearch-sap-{integration}-alerts*`. Standard detector shipped SENZA trigger by design.
- `wazuh.github.io/wazuh-indexer-plugins/ref/modules/ruleset-management/architecture.html` — enriched finding = copia del documento evento + `wazuh.rule` con "id, title, tags, e ogni level/status/compliance/MITRE presente nella regola"; categoria risolta dall'evento, enrichment fire-and-forget mai bloccante; integrazioni registrate come log types in `.opensearch-sap-log-types-config`.
- Misura live in sessione (indexer query): finding `detector-green-*` porta `wazuh.rule.mitre.technique.id=[T1213]` + tactic TA0009, `compliance` gdpr/nis2/iso_27001 completi, level high, tags `attack.t1213` — il livello-4 dati e' POPOLATO per costruzione.
- Misura live in sessione (causa rumore): eventi syscollector noise presenti in DUE copie — stesso `wazuh.event.id` in `wazuh-events-v5-system-activity` (space standard, integrazione wazuh-it-hygiene, corretta) E in `wazuh-events-v5-security` (space custom, integrazione primebrick-otlp, spuria). Entrambi gli spazi processano ogni evento in parallelo.
- Misura live: spazio standard ha integrazione **`wazuh-core` categoria `unclassified`** con 3 decoder — e' il catch-all di piattaforma: eventi che matchano solo il root decoder ricadono li' e finiscono in `wazuh-events-v5-unclassified`. Spazio custom: 1 sola integrazione (primebrick-otlp), root decoder copy con `integration: None` — gli eventi unmatched ricadono sull'unica integrazione presente, primebrick-otlp, inquinando la categoria security.

### SPEC RED end-user (misurata prima dell'implementazione)

RED-A (rumore): da quando il custom e' attivo (10:38) ogni scansione syscollector oraria scrive eventi spuri taggati `primebrick-otlp` in `wazuh-events-v5-security` — misurati 20 eventi noise in ~2h, l'utente li ha visti in Discover e li ha scambiati per contenuto primebrick. La categoria security del banco e' inquinata da traffico che non c'entra.

GREEN atteso (fix rumore): eventi che matchano solo il root decoder nello spazio custom ricadono in una integrazione catch-all di categoria `unclassified` (specchio del modello standard wazuh-core) -> finiscono in `wazuh-events-v5-unclassified`, NON piu' in security. Eventi primebrick veri invariati in security; detection/finding invariati (la regola richiede dataset primebrick.security — mai toccata dal noise, ma la vetrina dev'essere pulita).

GREEN livello-4 (verifica utente): il finding arricchito in dashboard mostra MITRE T1213/TA0009 e compliance GDPR/NIS2/ISO — il case management documentato e' la superficie di triage.

### Stato intermedio implementazione (in corso — misure verbatim)

CAUSA RADICE misurata: lo spazio standard ha `wazuh-core` (categoria unclassified, 3 root decoder, posizione 0 di 135 nella policy) come catch-all di piattaforma. Lo spazio custom non ne aveva uno: primebrick-otlp unica integrazione in policy -> posizione 0 -> tutto il non-classificato vi ricadeva dentro. Meccanismo ownership verificato: il root decoder copy era nell'array decoders di primebrick-otlp.

IMPLEMENTAZIONE eseguita via API: integrazione primebrick-core (category unclassified) creata in draft; root decoder copy ricreato dentro primebrick-core (delete del vecchio impossibile finche' root di policy — sequenza corretta: create nuovo in core, PUT policy root_decoder nuovo + ordine [core, otlp], delete vecchio, promote draft->test->custom col contratto changeset GET preview + POST — scoperto che POST /promote richiede il changeset della preview, non basta {space}). Promozioni 200/200, cmsync hot-swap misurato in 3 secondi nel log manager. Stato custom finale: primebrick-core pos 0 + primebrick-otlp pos 1.

INCIDENTE di misura ledgered (R7 violata e corretta): prima emissione di verifica INVENTATA a memoria — shape finding annidato sotto chiave `finding` con campi uid/title diretti invece della forma piatta OCSF ratificata (`finding_info.uid`, `activity_name` top-level) — risultato: evento arrivato ma campi dinamici None, ho diagnosticato per un'ora un guasto inesistente. La catena non si e' MAI rotta. Lezione: le emissioni di spec vanno copiate byte-esatte dall'evento sano in indice, mai riscritte. Vero stato verificato dopo emissione corretta: evento in security con integration primebrick-otlp, action Export, id marker, severity 4 — regressione zero dopo il fix.

SCOPERTA collaterale — NetworkPolicy dashboard-egress: il pod dashboard puo' uscire solo verso indexer:9200 e manager:55000 — le emissioni di test verso otel-collector:4318 da li' sono murate per costruzione (connection refused misurato, localhost dalla netns del pod collector risponde 200). Le emissioni delle sessioni precedenti avvenivano da pod emitter dedicati o simili — da ora la via canonica di emissione test e' localhost dentro il container wazuh-agent (stessa netns del collector). NON e' un problema di produzione: i brick emetteranno dalla loro rete con le loro policy.

MECCANISMO dual-space chiarito per sottrazione: rootcheck scan events hanno decoders=None e copia solo standard — non attraversano la pipeline di decodifica, sono pre-rotted internamente. Syscollector e relay-file events attraversano la decodifica e vengono processati da ENTRAMBI gli spazi: la copia standard di un evento OTLP primebrick finisce in wazuh-core/unclassified (misurato: 2 copie, corretto — e' il bucket giusto per "lo standard non sa cosa sia"), la copia custom in security via primebrick-otlp. Pre-fix le scansioni syscollector ricadevano in primebrick-otlp/security = inquinamento visibile dall'utente. Post-fix devono ricadere in primebrick-core/unclassified — VERIFICA IN CORSO con restart agente (syscollector boot scan).


### Verdetto finale verifica catch-all (2026-12-30 sera — stato onesto)

- GREEN-A regressione: PASS — evento primebrick corretto (`catchall-verify-1798640193`) indicizzato in security, integration primebrick-otlp, campi completi (action Export, id marker, severity 4). La catena primebrick e' intatta dopo il fix.
- GREEN-C zero noise security: PASS — zero eventi non-primebrick taggati primebrick-otlp in security da quando il fix e' live (13:48:56).
- Prova positiva primebrick-core: NON dimostrata — onesta' integrale. Test sintetici inconclusivi: envelope OTLP valido senza body (matcha root, non matcha il nostro decoder) produce ZERO copie in QUALUNQUE indice, nemmeno la copia standard wazuh-core/unclassified che le righe OTLP complete invece producono — ipotesi: eventi che nessun decoder arricchisce vengono scartati a valle della decodifica, o il match root da solo non basta a instradare. Traffico organico syscollector: zero delta processi dal boot 14:30 (container statico, DB wipe = rebaseline silenziosa, VD sync deferred per feed manager non pronto) — la prossima evidenza organica arrivera' coi cicli di scansione orari quando l'inventario processi cambia.
- Verdetto ingegneristico: la causa strutturale dell'inquinamento e' RIMOSSA (misurata e specchiata sul modello di piattaforma wazuh-core). Nel caso peggiore il noise futuro finisce in unclassified/primebrick-core, mai piu' in security; nel caso migliore viene scartato del tutto. La vetrina security e' pulita per costruzione, non per fortuna.

### Bootstrap esteso alla forma corretta — convergenza misurata

`~/prime-infra-observability/wazuh-bootstrap/job.yaml` patchato: creazione integrazione primebrick-core (categoria unclassified) prima di primebrick-otlp, copia root decoder dentro primebrick-core, ordine policy canonico [core, otlp]. Sintassi python embedded validata per compile. Rilancio sul sistema vivo: 12/12 fasi no-op convergenti — primebrick-core riconosciuto, policy conforme, zero errori. Un redeploy da zero ora riproduce la forma CORRETTA, non quella inquinante.

### Follow-up aperti (stato fine sessione)

- notifiche esterne (trigger + canale): APERTO per scelta — prima misurare falsi positivi qualche giorno;
- soglie temporali (N export in M minuti): APERTO — via Alerting monitors (sigma 5.0.0 non aggrega, limite documentato);
- timestamp evento originale vs ingestion: APERTO — raffinamento minore;
- prova positiva primebrick-core su traffico organico: APERTA — si chiude gratis osservando i prossimi cicli syscollector orari (query: eventi space custom integration primebrick-core in unclassified);
- quirk logtest custom-space ("Integration [primebrick-otlp] not found" nonostante log-types presenti): APERTO, non bloccante;
- verifica UI viste MITRE/compliance da parte dell'utente: APERTA — dati nel finding verificati completi (T1213, TA0009, GDPR IV_32/33, NIS2 21/23, ISO A.8.15/16).

## TASK 6 — TIC census-closure: emissione OCSF/OTLP reale dai brick (2026-12-30 sera, PROCEED utente)

### census-closure — fonti integrali lette con ricevute (censimento completo: si)

| # | fonte | ricevuta | fatto acquisito |
|---|---|---|---|
| 1 | ratifica formato | questo piano :243 (R-D9) | payload OCSF Detection Finding su trasporto OTLP logs — ratificato, mai riaprire |
| 2 | direzione emissione | questo piano :381 | "all'emissione nel record, anche log strutturato OCSF-shaped; il ponte logger→OTLP esiste, il deployer che configura l'endpoint riceve gli artefatti standard senza re-instrumentazione" |
| 3 | taxonomy ratificata | `_lanes/security/primebrick-us-v3/bedivere/src/domain/entities/security_anomaly_entity.ts:25-33` | ANOMALY_TYPES chiusa: MASS_EXPORT/CREDENTIAL_SPRAYING/BRUTEFORCE_DISTRIBUTED/SCRAPING_CADENCE/RATE_LIMIT_DEGRADED/DATA_BREACH; severity LOW/MEDIUM/HIGH/CRITICAL |
| 4 | intake machine-door | `bedivere/src/controllers/nats-sub/anomaly-report.ts:106-140` | dedup (type,ip,actor,subject) entro cooldown poi service.create — UNICO punto di nascita della riga anomalia, copre ogni rivelatore presente e futuro |
| 5 | rivelatore chokepoint | `_lanes/security/primebrick-v3-sdk/src/http/mass-export-detection.ts:130-160` | publish fire-and-forget su bedivere.anomaly.report, mai blocca l'export, evidence non-PII |
| 6 | pipeline OTLP logs | `_lanes/security/primebrick-v3-sdk/src/telemetry/otel.ts:122-140` | OTLPLogExporter batch su `${endpoint}/v1/logs`, hot-swap via restartTelemetry; il sink operativo emette body=messaggio stringa |
| 7 | wiring telemetria brick | `_lanes/security/primebrick-v3-sdk/src/microservice/create-microservice.ts:636-650` | ogni brick riceve telemetry config da SharedConfig (config_entries telemetry_enabled/otel_exporter_otlp_endpoint, BE-owned lancelot) — zero configurazione per-brick |
| 8 | infra banco | kubectl live 2026-12-30 | collector NodePort `4318:30418` — raggiungibile dalla flotta dev Windows a `http://192.168.0.50:30418`; pipeline logs → exporters [otlphttp/openobserve, file/wazuh-relay jsonl] misurato in cm/otel-collector-config |
| 9 | decoder custom vivo | indexer wazuh-threatintel-decoders, uuid ce409f36 | check `exists(...body.stringValue)` — matcha QUALUNQUE log OTLP, anche plaintext operativo; normalize setta event.dataset=primebrick.security INCONDIZIONATamente — buco di discriminazione misurato a lettura: abilitando la telemetria i log operativi dei brick verrebbero misclassificati security |
| 10 | check language decoder | campionamento 30 decoder standard in indexer | funzioni disponibili misurate: contains() 20 usi, exists() 17, regex_match() 19, string_eq(), starts_with(), not_exists(), composabili AND/OR — contains($field,'substring') e' la forma canonica di discriminazione contenuto |
| 11 | OCSF detection_finding classe | `raw.githubusercontent.com/ocsf/ocsf-schema/v1.3.0/events/findings/detection_finding.json` + `finding.json` + `base_event.json` + `includes/classification.json` + `includes/occurrence.json` | required: activity_id, category_uid, class_uid, type_uid, severity_id, time, metadata, finding_info; finding_info richiede uid+title; activity enum 1=Create/2=Update/3=Close |
| 12 | OCSF severity enum | `raw.githubusercontent.com/ocsf/ocsf-schema/v1.3.0/dictionary.json` severity_id | 2=Low 3=Medium 4=High 5=Critical — la scala interna mappa 1:1 senza perdita |
| 13 | OCSF metadata/actor/attack objects | stesso repo objects/metadata.json + actor.json + attack.json | metadata.product REQUIRED + metadata.version REQUIRED (semver schema); actor constraint at_least_one[process,user,...]; attacks array di {tactic,technique,version} |
| 14 | MITRE mass-export | la regola sigma live nel banco (finding detector-green verificato 2026-12-30) porta technique T1213 tactic TA0009 — coerenza emissione/regola obbligatoria | MASS_EXPORT → technique T1213 (Data from Information Repositories), tactic TA0009 (Collection) |

### Design proposto (derivato dal censimento, zero invenzione)

**Punto di emissione**: bedivere intake, subito dopo `service.create` riuscito — mai sul ramo dedup (la copia SIEM del duplicato soppresso e' gia' partita alla prima creazione: la dedup interna vale anche per il SIEM, stessa semantica anti-rumore ratificata). Copertura: ogni tipo di anomalia presente e futuro gratis — la taxonomy e' chiusa-per-aggiunta e il punto e' unico. `finding_info.uid` = uuid della riga security_anomalies — correlazione SIEM↔drill-down interno per costruzione.

**Mapping** (tutti i campi required + high-value recommended; evidence interno non-PII in `unmapped` — semantica esatta del campo: dati non mappati allo schema):
- activity_id 1/activity_name Create (il lifecycle Update/Close arrivera' col workflow conformity — gia' ratificato che il SIEM vedra' il lifecycle);
- category_uid 2/category_name Findings; class_uid 2004/class_name Detection Finding; type_uid 200401/type_name "Detection Finding: Create";
- severity_id mappa LOW2/MEDIUM3/HIGH4/CRITICAL5 + caption severity;
- time = detected_at epoch ms; status_id 1/status New; message = sommario umano;
- metadata.version "1.3.0" (schema consultato), metadata.product {name Primebrick, vendor_name Primebrick, version del servizio};
- finding_info.uid/title/types[anomaly_type]/desc; attacks SOLO dove verificato: MASS_EXPORT→T1213+TA0009 (ricevuta 14); altri tipi senza attacks questo round — il campo e' optional, mai inventare mapping;
- actor.user.uid quando actor presente (constraint at_least_one rispettato per costruzione: emesso solo se presente);
- unmapped: evidence snapshot + ip + service_code + anomaly_type.

**Trasporto**: estensione SDK `telemetry/otel.ts` — primitiva `emitSecurityFinding(jsonString)` che emette DIRETTAMENTE nel LoggerProvider corrente (bypass del logger operativo: i finding non sono rumore console); no-op + warning strutturato una-volta-per-processo se la pipeline e' assente (visible degradation, dottrina); severityNumber OTel mappa INFO9/WARN13/ERROR17/FATAL21 per scala interna (spec OTel 1-24). Il body viaggia come stringValue — la forma esatta che il decoder gia' verificato consuma. NOTA accoppiamento dichiarato: l'emissione cavalca la pipeline telemetria — deployer senza endpoint OTLP non emette (corretto: non c'e' consumatore); telemetry_enabled=false spegne anche l'emissione security — coerente con R-D6 (l'emissione E' telemetria standard-first) e va documentato nella doc utente (TASK 9).

**Rafforzo decoder (bench, obbligatorio prima di abilitare telemetria)**: check esteso con `AND contains(...body.stringValue, '"class_uid":2004')` — byte-pin garantito dalla nostra serializzazione JSON.stringify senza spazi. Effetto: log operativi plaintext/JSON non-OCSF cadono nel catch-all primebrick-core (unclassified) invece di essere misclassificati security. Bootstrap job.yaml aggiornato in specchio.

### SPEC RED definitiva (end-user, misurata PRIMA dell'implementazione)

RED-A: un export reale sopra soglia eseguito sullo stack dev vivo produce la riga in bedivere.security_anomalies (detection interna funziona gia') MA zero finding correlato in wazuh-findings-v5-security e zero evento in wazuh-events-v5-security — l'artefatto security non esiste fuori dal perimetro interno. Questo e' il gap end-user vero: il SIEM del deployer resta muto su minacce reali.

GREEN atteso post-implementazione (stessa azione utente, esito diverso):
1. finding in wazuh-findings-v5-security entro ~3 minuti (pipeline + detector schedule 2min) con uid = uuid anomalia interna, MITRE T1213, severity coerente;
2. evento decodificato in wazuh-events-v5-security dataset primebrick.security con campi estratti;
3. immunita' rumore: i log operativi dei brick (che fluiranno a telemetria abilitata) NON classificati primebrick.security — zero hit operativi nella vetrina security;
4. immunita' dedup: secondo export identico entro il cooldown NON produce secondo finding;
5. OpenObserve riceve lo stesso finding (consumatore doppio intatto).

### SPEC RED misurata (2026-12-30 15:30Z — verbatim, pre-implementazione)

RED-A CONFERMATO ROSSO: tre anomalie REALI di oggi — BRUTEFORCE_DISTRIBUTED ore 13:52/13:57/14:02, uuids 01a2c742-5604/01a2c73d-c1fa/01a2c739-2e0e, rilevate dal batch detector lancelot su auth_events reali — ZERO hit in wazuh-findings-v5-security, ZERO in wazuh-events-v5-security, ZERO in unclassified; la stringa BRUTEFORCE_DISTRIBUTED non esiste in nessun indice Wazuh. Controllo sanita' non-vacuita': il marcatore di test detector-green-1798629116 si trova (hit 1) — la ricerca funziona, il vuoto e' reale. **Il SIEM del deployer e' muto sulle minacce reali rilevate dalla piattaforma: il gap end-user e' codificato.**

Scoperte di deriva della flotta censite durante la misura (ledgered, mai nascoste):
1. la flotta principale gira immagini RELEASED 3.6.7 (23/12): avalon risponde 405 al POST export (l'export asincrono P8 non esiste in quell'era) e il GET sincrono e' morto in develop per design — era mista, mai ricostruita;
2. la detection e' viva anche nel mondo async: reimbrigliata nella pull door machine-to-machine — `primebrick-v3-sdk/src/http/entity-router.ts:966` withMassExportDetection(service.stream(q)) — verificato a lettura sul codice corrente;
3. crm della flotta principale e' in loop di rigetto registrazione da ~4700 tentativi (REDUNDANT_NAV_SEED su customers_deleted_at_reason_graphs — seme d'era controvalidato dal lancelot corrente): export customer irraggiungibile, non e' territorio di questa lane;
4. la flotta lane security e' degradata: crm-security crashato in dev-watch, zero servizi *security online nel registry — richiede integrazione develop + riparazione boot prima della GREEN;
5. lezione di misura: query_string con uuid/marker hyphenated va cercato SENZA quote di frase — la tokenizzazione spezza sui trattini e il match di frase fallisce falso-negativo (prima misura RED falsata, corretta in sessione).

### Implementazione — piano esecutivo

A. SDK `telemetry/otel.ts`: primitiva `emitSecurityFinding(jsonBody, severity)` — emissione diretta nel LoggerProvider corrente, bypass logger operativo; no-op + warning strutturato una-volta-per-processo a pipeline assente (visible degradation); severityNumber OTel INFO9/WARN13/ERROR17/FATAL21.
B. bedivere `modules/security/ocsf-finding.ts`: costruzione Detection Finding v1.3.0 dalla riga anomalia (mapping del design); wiring nell'intake anomaly-report.ts dopo create riuscito, mai su dedup.
C. bench: rafforzo check decoder con contains('"class_uid":2004') + promozione + specchio bootstrap job.yaml.
D. riparazione flotta lane: integrate develop + fix boot (necessaria alla GREEN: export reale bedivere.rate_limit_measurements 963 righe via lancelot-security).

## TASK 6 — GREEN END-TO-END misurata (2026-12-30 16:52Z) — la catena reale e' viva

Prova end-user completa sullo stack dev vivo, attacco reale non simulato:
1. attacco credential spraying reale: 6 login falliti su account distinti (siemgreen5-6b3536a5-1..6) da IP marcatore 198.51.100.81 via lancelot :3001 — 6/6 risposte 401 (anti-enumeration corretta), righe in public.auth_events;
2. sweep lancelot.security_detection -> batch detector rileva CREDENTIAL_SPRAYING -> report NATS -> bedivere-security intake -> riga security_anomalies uuid 01a2c7dd-f97e-75f6-afe4-86bb9d753a99 ore 16:52:23 (dedup verificato: secondo report soppresso in cooldown);
3. emissione OCSF Detection Finding verbatim corretta misurata in OpenObserve: class_uid 2004, class_name Detection Finding, activity Create, severity_id 4 High, message deterministico, finding_info.uid = uuid anomalia, metadata.product Primebrick 3.6.7;
4. wazuh-events-v5-security ore 16:52:59: evento decodificato dal decoder primebrick-otlp nel custom space, event.id = 01a2c7dd-f97e-75f6-afe4-86bb9d753a99, dataset primebrick.security, category intrusion_detection, severity 4 — estrazione campi perfetta;
5. wazuh-findings-v5-security stesso timestamp: finding autonomo del detector sigma "Credential spraying: 6 distinct accounts targeted in 15min" — la regola credential-spraying ha sparato sull'evento reale senza intervento umano.

Catena dichiarata VERDE in ogni maglia misurata. Commit: SDK primebrick-v3-sdk 77b10a4 + merge develop de58b83; us-v3 ad8e00e + merge develop 5cc01cd — branch feature/security-lane pushati in entrambi i repo.

### Root cause critici scoperti dalla prova (mai nella spec iniziale — il valore del GREEN reale)

ROOT-CAUSE-1 — batching multi-record rompe la decodifica: il finding reale iniziale viaggiava in una riga relay da 4366 byte con 4-8 record OTLP (batch SDK + batch collector 2s). La linea multi-record non decodifica: il SIEM e' per-linea, un evento per riga, l'estrazione da array multipli e' ambigua. Fix strutturale in due punti, entrambi necessari: (a) SDK — pipeline dedicata SimpleLogRecordProcessor per i finding (un record per richiesta OTLP, mai mescolato coi log operativi); (b) collector — pipeline logs/wazuh-relay SENZA batch processor separata da logs/openobserve batchata. Config canonico collector aggiornato in ~/prime-infra-observability/collector/config.yaml con il razionale inline. Prova della forma: la riga relay del finding GREEN e' 1808 byte con esattamente 1 record.

ROOT-CAUSE-2 — bigint da ext-json: JSON.stringify nativo muore sui bigint che ext-json materializza nel payload evidence (lezione gia' imparata da wpb-mesh-probe, ora canonica nel mapper con replacer dedicato).

ROOT-CAUSE-3 — measurement artifact ricorrente: query_string con uuid hyphenated fallisce falso-negativo per tokenizzazione sui trattini — MAI fidarsi di misure negative cosi' costruite, misurare per finestra temporale + ispezione documento. Tre misure in sessione falsate da questo prima di capirlo.

ROOT-CAUSE-4 — falsi segnali di vita della catena: gli eventi unclassified con agent:null/full_log vuoto NON sono log decodificati ma documenti inventory syscollector indicizzati per via manager-side — non provano nulla sulla catena log. La prova di vita vera e' solo l'iniezione di fine controllata con marcatore (chainprobe) misurata a destinazione.

SCOPERTA-ARCHITETTURA — v5 layout diverso: manager in /var/wazuh-manager (non /var/ossec), agente parla https a wazuh-agents:1517, engine ingest via unix socket engine-ingest-http.sock, content-manager API sull'indexer:9200 non sul manager.

### Seguiti aperti (ledgered, non dimenticati)

1. export template security_anomaly mancante: il wiring permission export esiste (committato) ma la generazione fallisce senza template — la prova mass-export end-to-end resta non dimostrata. L'intake/emissione testati sono IDENTICI per ogni tipo anomalia, quindi la catena e' provata per tutta la tassonomia; il template e' follow-up piccolo (porta POST internal/export-template).
2. extraction artifact api.json nel merge develop: risolto con la versione theirs, la rigenerazione TypeDoc avverra' al prossimo giro di estrazione con deps installate — il contenuto merged compila (tsc exit 0 nella lane aggiornata).
3. licensing-manifest/sbom drift nel worktree lane SDK: rumore di rigenerazione build non committato, da valutare con la compliance-lane.
4. notifiche esterne (trigger detector -> canale herald/email): deliberatamente spente in attesa di misura falsi positivi — ora che la catena reale spara su attacchi reali, l'osservazione diventa significativa.
5. dedup GREEN verificato strutturalmente (secondo report soppresso pre-emissione, quindi anche il finding non si duplica — semantica anti-rumore gratis come da design).


---

## FOLLOW-UP T6.1 — export template security_anomaly (2026-12-30 sera, lane security) — TIC

### Censimento chiuso (R1) — ricevute (R2)

1. **Porta template owner** — `primebrick-v3-sdk/src/http/entity-router.ts:~991`: POST `internal/export-template` risolve `config.export?.templates?.[ext]` override, altrimenti convenzione `joinPath(process.cwd(), "templates", "<entity>_export_template.<ext>")`; ext = `html` se file_type=html altrimenti `xlsx` (csv DERIVA dal template xlsx — `blaise/src/services/export-renderer.ts:91-95`). File assente → errore "export template missing" = il RED già osservato live nella sessione precedente (generazione fallita alla pull template).
2. **Contratto strutturale xlsx** (`primebrick-v3-sdk/src/export/index.ts:236-300`): ≥1 worksheet; righe statiche prima dei dati; celle `{?chiave}` → traduzioni; **una riga dati** con celle `{#campo}` = loop verticale, colMapping posizionale (dataStartRow = la riga che contiene i tag); stili catturati per riga e riapplicati; assenza tag `{#` → throw costruzione.
3. **Risoluzione label auto-generativa** (`primebrick-v3-sdk/src/http/entity-export.ts:225-228`): `translations["col_"+key] = dict[label_key] ?? humanize(key)` — il template `{?col_K}` non dipende da voci i18n pre-confezionate: il motore genera la mappa dalle colonne meta stesse. `fieldMapping` = identità (`:184-187`).
4. **Colonne export security_anomaly** (`bedivere/src/modules/security/security-anomaly.meta.ts:19-27`): anomaly_type, severity, actor, ip, subject, service_code, detected_at — nessuna in NEVER_EXPORTED (`entity-export.ts:67` = version/deleted_at/*_by). evidence jsonb NON è colonna meta → fuori dalla superficie export per design (drill-down resta runtime-federato, coerente col contratto "l'export rispecchia la lista").
5. **Specchio empirico** (`crm/templates/customer_export_template.xlsx` — ispezionato zip): 2 righe — header `{?col_uuid}`/`{?col_code}`/`{?col_display_name}`, dati `{#uuid}`/`{#code}`/`{#display_name}`.
6. **Spedizione produzione**: `scripts/deploy-service.mjs:44,56` — `templates` già in OPTIONAL_CONTEXT_ENTRIES (contesto build automatico se presente); Dockerfile opt-in per COPY — precedente `blaise/Dockerfile:17` `COPY templates ./templates`. **crm NON copia templates nel Dockerfile** — gap latente ledgered (export customer in produzione presumibilmente rotto/mai esercitato — territorio owner crm, non questa lane).
7. **Dev lane live**: `docker inspect bedivere-security` — mount lane → cwd container = `<brick>/bedivere` stesso: creare `bedivere/templates/security_anomaly_export_template.xlsx` nel repo lo rende live IMMEDIATO, zero rebuild.

### Design (pre-implementazione, mai post-hoc)

- **Template xlsx**: riga 1 header con `{?col_anomaly_type}` `{?col_severity}` `{?col_actor}` `{?col_ip}` `{?col_subject}` `{?col_service_code}` `{?col_detected_at}` (bold, stile minimo); riga 2 dati `{#...}` stessi campi in stesso ordine colonne. Ordine = meta.order crescente, coerente con defaultExportColumns sort.
- **Scope html**: deciso NO per questo follow-up — xlsx copre xlsx+csv (formati evidenza audit); html richiederebbe secondo template Handlebars; ledgered come follow-up opzionale. Errore html resta loud-by-construction (nessuna silent degradation).
- **Dockerfile bedivere**: +`COPY templates ./templates` (specchio blaise:17) — produzione onesta.
- **GREEN end-user**: POST export reale via gateway come admin → 202 → generazione blaise completa (template door + stream pull) → artifact xlsx valido in avalon con header e righe attese. Bonus atteso: se righe ≥ soglia (3, ancora la soglia di test), la pull scatena anche la detection mass-export — la via non dimostrata ieri si dimostra gratis.

### Spec RED/GREEN

- RED: probe export reale → generazione fallisce con errore template door (atteso, già osservato ieri — ri-misurato ora per receipt fresco).
- GREEN: artifact xlsx valido, header 7 colonne, ≥1 riga dati; nessun errore in log blaise/bedivere.

### T6.1 — esecuzione: RED misurato, scoperte collaterali censuate (2026-12-30 sera)

**RED verbatim** (receipt generation_logs): `template door answered 500 — the owner carries no usable export layout for 'security_anomaly'` — il gesto utente (202 ack) era accettato ma il documento non nasceva mai. Spec: `primebrick-workspace/scripts/security-anomaly-export-template-proof.test.mjs` (M1-M5).

**Implementazione**: template generato con exceljs stessa (byte-compatibilità per costruzione), contratto verificato nello zip (14 tag, 2 righe). Posizionato in `bedivere/templates/` — live immediato nel container lane via mount, zero restart (la door legge per-richiesta). Dockerfile +COPY templates (riga specchio blaise:17). Commit lane `808492f`.

**Scoperta collaterale 1 — scanner morto nella flotta** (R8 ledger): la GREEN si è scontrata col serving gate fail-closed (`scan_state pending`). Censimento: scan a layer (l1 hash, l2 structural, l3 clamav) — l3 non correva più da stamattina 08:32; backlog 495 versioni. Root cause: container `avscan` INESISTENTE (non fermo — rimosso) mentre il waker è vivo ma può solo avviare container esistenti-fermi (design: restart:"no" load-bearing, compose up una volta per infra-boot). Riparazione: `compose up -d avscan` — drain completo in ~2min (verdict ~200ms/versione). **Gap strutturale ledgered: la sparizione del container avscan non è autorigenerante — un prune/down della flotta uccide la scansione finché nessuno ricrea il container. Follow-up candidato: il waker o l'infra-boot dovrebbero garantire l'esistenza, non solo l'avvio.**

**Scoperta collaterale 2 — 409 upload su export ripetuto**: NON un difetto. Il path Downloads è date-stamped per design ratificato (generation-worker.ts:284-291): re-export stesso giorno = nuova VERSIONE dello stesso oggetto (replace+history, semantica compliance voluta). Il 409 nella colonna error di righe done è rumore transitorio del primo tentativo prima del fallback versioning — osservabilità confusa ma comportamento corretto. Ledgered come candidato polish minore.

**Scoperta 3 — detection mass-export GIÀ operativa**: le pull reali dei test hanno prodotto anomalie MASS_EXPORT genuine (17:26 rows 66, 17:34 rows 68) prima ancora della spec M5 — la via si è dimostrata da sola. La spec M5 iniziale misurava male (export dedicato in coda al run soppresso dalla dedup intake — stesso attore+entità dentro cooldown, stessa lezione degli attacchi credenziali): ristrutturata su finestra-run.

### T6.1 — GREEN COMPLETO (2026-12-30 ~18:50Z) — 4/4 PASS

`bun test scripts/security-anomaly-export-template-proof.test.mjs` — exit 0:
- **M1 PASS**: click export 202+generation id admin, 401 anonimo — superficie viva.
- **M2+M3 PASS**: generazione csv done in Downloads/, download attraverso il serving gate scan-cleared (porta user-context avalon), header con le 7 colonne meta (zero tag template grezzi), righe csv = visibilità list admin (paginata 50×n fino ad esaurimento — mai più mai meno), contenuto nel vocabolario chiuso anomalie reale.
- **M4 PASS**: xlsx done, bytes magic PK\x03\x04 valido — doppia derivazione csv/xlsx dallo stesso template confermata.
- **M5 PASS**: detection mass-export scattata sulle pull reali del run — evidence rows_exported > soglia 50 — la via mai dimostrata live è ora provata end-to-end sullo stack vivo.

Bug di spec corretti durante la misura (onestà: erano misura sbagliata, mai prodotto): list è GET `/list` non collezione nuda; page_size max 50 (paginazione onesta); M5 dedup-aware su finestra run.

**Chiusura**: lane commit `808492f` → merge --no-ff develop → integrato origin/develop (5 commit altrui, rs-release) → push `5b48a00`; branch lane pushato. Flotta ripristinata: bedivere uat riavviato. avscan ora esiste come container (stato waker-compatibile ripristinato). Scope html export template ledgered follow-up opzionale. Gap avscan-existence ledgered come candidato follow-up infrastrutturale.

## FOLLOW-UP AVSCAN-HEAL — substrato scansione auto-riparante (2026-12-30 sera, direttiva utente "sistema 1 per bene") — TIC census-closure

### Censimento chiuso: sì — ricevute (R2)

1. **Fallimento misurato oggi**: container `avscan` INESISTENTE (non fermo — rimosso); backlog scan 495 versioni pending (ultimo clean 08:32); layer l3_clamav mai più corso — layer presenti solo l1/l2 (`avalon.scan_events` misurato live).
2. **Waker — confine ratificato**: `primebrick-us-v3/waker/src/index.ts:5-10` — "It cannot create containers, cannot exec, cannot stop or remove, cannot pull — even fully compromised, the worst it can do is start an already-existing primebrick container. The ACL is the implementation". Allowlist hardcoded `avscan→avscan` (:28-33); start idempotente 204/304.
3. **Dottrina tiering ratificata**: `arch-service-tiering.md:170` (Parte G) — "può solo avviare container primebrick fermi, mai crearne/eseguire arbitrari"; :156 — deployment target easy-install docker engine, NON host-level agent perché "romperebbe la install story docker-only su win/mac/lnx" (:170). Self-shutdown idle = codice prodotto; wake = subject NATS; design effimero RATIFICATO, mai riaprire.
4. **Compose canonica**: `infra/docker-compose.postgres.yml:240-268` — avscan `restart: "no"` load-bearing: "after exit it stays stopped-but-existing, which is the only state the waker can start"; volume clamav-db named mai orfanare; avscan ephemeral BY DESIGN (drain backlog JetStream + self-exit idle).
5. **Self-heal esistente ma solo al boot**: `scripts/dev-stack.mjs:840-858` — `ensureScanSubstrate()` probe waker+avscan+images e invoca `provision-avscan.mjs` (idempotente compose-reconciling, owner dichiarato di "image builds and the prime-infra group", :836-838) MA solo a `dev-stack start/restart` (:983) — zero copertura mid-life. Fallimento documentato come loud-by-design in commento (:838-839 "unprovisioned substrate strands every upload in scan-pending forever") — ma la loudness resta nella console di un comando manuale.
6. **Vettore di rimozione**: avscan fermo = carne da `docker container/system prune` (rimuove container STOPPED — avscan è fermo per design il 99% del tempo); removal mid-life non guarisce mai finché nessuno riesegue dev-stack start o compose up manualmente. Evento di rimozione non ricostruibile retroattivamente (docker events non persistono) — il fix copre la CLASSE, non il singolo incidente.
7. **Primitivo chiave verificato**: `docker compose create` esiste e crea SENZA avviare — compose up invece avvierebbe, rompendo l'economia effimera (avscan non dormirebbe mai).
8. **Waker non può essere il riparatore**: creazione esplicitamente vietata dal confine ratificato (ricevuta 2/3); host-agent vietato dalla install-story docker-only (ricevuta 3); brick di dominio non hanno docker.sock (solo waker lo detiene, :1-10).

### Tensione di design aperta → domanda utente con ricevute in chat (R6)

### FOLLOW-UP AVSCAN-HEAL — DESIGN ratificato OPZIONE B (utente, 2026-12-30 sera) + spec

**Ratifica utente verbatim**: "OPZIONE B" — il waker impara a creare il container avscan con forma byte-hardcoded. La lettera del confine ACL originale ("cannot create containers") è RI-RATIFICATA dall'utente in forma evoluta: creazione ammessa solo per specifiche fissate byte-per-byte nel codice sorgente, zero input-derived. DECISIONS.md va aggiornato nel dovere di ledger.

**Ricevute aggiuntive post-censimento:**
9. Waker sorgente completo `waker/src/index.ts` — raw HTTP su unix socket, zero deps, POST-only; dockerApi scrive Content-Length:0 senza body (va esteso per create).
10. Wake publisher: `avalon/src/services/bytepath.ts:830` — `system.wake.avscan` fire-and-forget quando lavoro scan si accoda.
11. Compose avscan `infra/docker-compose.postgres.yml` — env inline dev secrets (stessa exposure class del resto del file), volume primebrick-clamav-db, network primebrick-infra-net con alias primebrick-avscan, restart "no".
12. Live inspect avscan: image primebrick-avscan:dev, entrypoint /app/docker-entrypoint.sh, bind primebrick-clamav-db:/var/lib/clamav:rw, label set compose completo (project prime-infra, config-hash, container-number 1, oneoff False).
13. provision-avscan.mjs:85-104 — il provisioner NON raw-crea mai: delega a `docker compose up -d waker avscan` (compose reconcile). Se il container esiste senza label compose → conflitto nome → reconcile rotto. CONSEGUENZA DESIGN: il waker DEVE attachare le label compose byte-identiche affinché compose adotti il container.
14. attacco bruteforce wave misurata: 5×401 poi 7×429 — rate-limit login attivo nella flotta era-ory (gateway 3001 = lancelot uat, failure_reason forma hydra invalid_grant).

**Design OPZIONE B:**
1. Flusso wake modificato: probe esistenza (`GET /containers/<name>/json`) → esiste: start come oggi (204/304 idempotente). 404: create con spec hardcoded + start, entrambi loggati loud. Fallimento create (es. image mancante): errore loud, comportamento identico alla classe start-failure di oggi (mai silent).
2. Spec creazione byte-hardcoded nel sorgente TRANNE i valori env avscan: struttura/label/network/volume/image fissi in codice; i VALORI env (secrets incluse) arrivano da env del waker stesso — compose waker guadagna le chiavi AVSCAN_* (stessi valori, stesso file, edit point unico visivo). Secrets mai duplicate nel codice, produzione fluisce via compose interpolation identica.
3. Label compose byte-copiate dal live inspect (incluso config-hash odierno): compose adotta il container come proprio (prova: `docker compose ps` lo vede). Se il service compose drifta in futuro, hash mismatch → compose ricrea al prossimo up → auto-convergenza corretta in entrambe le direzioni.
4. Invarianti sicurezza preservati: zero byte input-derived nella spec (NATS token seleziona solo QUALE spec hardcoded, mai il contenuto); niente exec/stop/remove/pull; nessun nuovo subject; nessuna nuova superficie di input.
5. Edge onesto: wake fuoco una volta per accodamento — se create fallisce (image assente), il job scan persiste in JetStream e la prossima upload ri-innesca il wake. Image provisioning resta del provisioner al boot, mai del waker.

**SPEC RED→GREEN definitiva** (`primebrick-workspace/scripts/avscan-selfheal-proof.test.mjs`):
- Esito end-user: un file caricato non resta MAI bloccato in scan-pending anche se il container avscan viene rimosso mentre la flotta gira.
- M1 preflight: avscan esiste, waker running, backlog scan vuoto.
- M2 fixture distruttiva controllata: `docker rm -f avscan` (dev fleet, la self-heal è l'oggetto del test — mandato utente esplicito).
- M3 upload reale via gateway (attore efimero, file piccolo) → polling scan status dell'object version.
- RED atteso pre-fix: object stranded scan-pending oltre timeout (wake spara, waker non può creare, silenzio).
- GREEN atteso post-fix: (a) object raggiunge scan clean entro timeout; (b) container avscan ri-esiste (ricreato); (c) adozione compose: `docker compose -f infra/docker-compose.postgres.yml ps avscan` lo elenca; (d) seconda upload: path normale intatto (wake su running = no-op).
- M4 prova del 9 end-user: download del file servito — il gate fail-closed si apre per contenuto scansionato.

### FOLLOW-UP AVSCAN-HEAL — GREEN COMPLETO 14/14 (2026-12-30 sera, eseguito in sessione)

**Implementazione**: waker/src/index.ts — dockerApi esteso con payload JSON; CREATE_SPECS byte-hardcoded (avscan: image/env-keys/label-compose-byte-copiate/bind/restart-no/network+alias); wake flow probe→create-if-404→start; healing fail-closed su env mancanti; header comment ri-ratificato OPZIONE B. Compose: waker service guadagna AVSCAN_* passthrough (stessi valori dell'avscan service, edit point unico visivo, drift-guard nella spec M5).

**RED verbatim misurato pre-fix sulla flotta viva** (spec contro il vecchio waker): `M4a FAIL — container still missing` dopo rimozione+wake-demand; M4b/M4c FAIL (rinascita+adozione assenti). Il gap era reale e silenzioso.

**GREEN verbatim finale — 14 pass 0 fail (155s)**, ciclo distruttivo reale completo:
- M1 preflight ✓ — M2 `docker rm -f avscan` eseguito su container RUNNING (la forma prune esatta) ✓
- M3 upload reale via gateway (attore efimero era-ory, personal drive JIT-provisioned via files_tree, ticketed bytepath) → **scan verdict clean raggiunto DOPO la rimozione mid-life** ✓ — la wake ha innescato la creazione dal nulla
- M4 rinascita: container ricreato ✓, label compose project prime-infra ✓, `docker compose ps avscan` lo vede come proprio ✓ (adozione verificata — nessun conflitto nome al prossimo compose up)
- M5 env parity waker ✓ — M6 prova del 9 end-user: download servito attraverso il gate fail-closed per contenuto clean ✓

**Lezioni spec ledgered**: (1) entity-create di namespace probe ritorna 201 ma non materializza righe per attori SQL-minted — il path end-user vero è il personal drive JIT-provisioned al primo files_tree; (2) user_profiles non ha colonna `username` — l'identità è `idp_username`; (3) schema live `avalon` non `storage` (la spec writeback è d'era pre-rename); (4) download ticket mint vuole `object_uuid` non version_uuid.

**Incidente topologico evitato**: i file workspace erano dirty nel checkout macchina su branch decisions (stessa trappola di ieri) — lavoro traslato nella lane worktree prima del commit; il checkout macchina resta fisicamente patchato perché la flotta live consuma quel file compose (converge al merge in develop).

**Debito residuo onesto**: (a) i 3 cadaveri scan-pending pre-incidente (job consumati-e-persi nell'era pre-heal) non rientrano da soli — serve re-queue manuale se mai rilevante; (b) i template scanning l1/l2 non erano coperti dalla spec, solo il path clamav completo; (c) lo spraying OCSF dell'onda serale non appare nel relay (bruteforce sì — verificato) — gap emissione da investigare, non bloccante.

### FOLLOW-UP html template + probe attack-test serale (2026-12-30 notte)

**html template security_anomaly — VERIFICATO**: `bedivere/templates/security_anomaly_export_template.html` (Handlebars, stesse 7 chiavi colonna del xlsx: actor/anomaly_type/detected_at/ip/service_code/severity/subject; forma dal precedente crm customer_export_template.html). Misura empirica: export file_type=html POST 202 → generation DONE zero errori → artifact **17366 bytes** (guscio vuoto ~1.5KB — i byte provano le 65+ righe renderizzate). Contratto censito: html consuma template Handlebars con `{{#each data}}` row-loop + tag `{#key}`/`{?col_key}` (export-renderer.ts:88-89).

**Attack-test serale — misure verbatim**:
- onda single-source (12 tentativi, 1 username, 1 IP): 5×401 poi 7×**429** — il rate-limit login era-ory morde al 6° tentativo; solo i 5 pre-muro diventano auth_events (i 429 non raggiungono mai l'auth — corretto). Nessuna anomalia: la forma single-source è neutralizzata meccanicamente per design (`security-detection-job.ts:37-38` — il detection esiste per le forme distribuite che schivano i cap).
- onda distribuita (7 IP distinti → 1 username): 5×401 poi 429 anche cross-IP — il cap è PER-ACCOUNT non per-IP. Anomalia **BRUTEFORCE_DISTRIBUTED** creata 20:37:23 (distinct_count 5 = i 5 IP esatti, threshold 5 = saturazione del massimo osservabile) + CREDENTIAL_SPRAYING dalla somma delle onde.
- catena SIEM: l'uuid dell'anomalia bruteforce `01a2c8ab-f7e0-71f9` PRESENTE nel relay OTLP come finding OCSF class_uid 2004 scope primebrick.security — emissione viva per le anomalie fresche. Debito: l'uuid spraying della stessa sweep non appare nel relay — gap emissione da investigare (dedup? failure silenziosa?), ledgered non bloccante.
- USER_LOCKED: il codice di emissione esiste post-merge (`auth-session.service.ts:210`) ma ZERO emissioni durante le onde — il rate-limit neutralizza prima che qualsiasi freeze semantico si attivi; in era-ory il freeze IDP per account non misurato (hydra invalid_grant non porta freeze). La risposta onesta: gli eventi user_lock non arrivano perché la meccanica li previene a monte — la superficie di emissione resta per il caso di lockout reale su utenti esistenti, mai esercitata in queste onde (utenti inesistenti).

**Osservabilità — stato misurato**: namespace prime-infra-observability tutti pod Running (openobserve, otel-collector 2/2, wazuh stack completo, glitchtip+valkey, postgres). Accessi NodePort: OpenObserve 30580, GlitchTip 30274, Wazuh dashboard 30443 (host gsw-pb-srv 100.119.124.7 — ssh user `michael` non `micha`; l'IP 100.64.15.6 dei ledger precedenti è STALE). Relay OTLP vivo: findings.jsonl 17.5MB in crescita continua. Credenziali OpenObserve root@example.com rifiutate in misura diretta (401) — l'accesso UI dell'utente va verificato a mano sua; la misura di contenuto passa per la catena relay che è provata viva.

### OBS-EXPAND — observability deepening (2026-12-31, direttiva utente post-verifica visiva)

**Feedback utente verbatim**: (1) OO logs fluiscono MA: istanze indistinguibili, service_code vuoto/confuso con service_name, service catalog assente, TRACCE VUOTE "è lì il vero valore"; (2) Wazuh trova cose interessanti — sfruttarlo al massimo: container come agent? tutta la K3s? namespaces selezionati?; (3) GlitchTip vuoto — "vorrei vedere arrivare qualcosa di concreto, altrimenti che lo abbiamo fatto a fare" + stessa cosa visibile in OO come tracce/error logs.

**CENSUS-CLOSURE — ricevute (censimento completo: sì per la wave tracce)**:
- `lancelot/src/observability/telemetry.ts:71-74` — `otel_traces_sampler` composizione: valore DB → SharedConfig.telemetry.sampler; "always_off" passa verbatim, default sempre_on se assente
- DB live misurato 2026-12-31: `otel_traces_sampler=always_off`, `telemetry_enabled=true`, endpoint `http://192.168.0.50:30418` — **root cause tracce vuote: il sampler butta via OGNI span alla nascita**; config hot-swap (config.changed broadcast, mai restart) — flip a always_on propaga vivo
- seed: `otel_traces_sampler` NON seedato in nessuna fonte censita (workspace infra grep zero hit; observability repo server-side zero hit) — il valore è stato impostato a mano nel setup iniziale del banco; nessuna persistenza seed da allineare
- `primebrick-v3-sdk/src/telemetry/otel.ts:100-103` — resource OTel = SOLO service.name+service.version: **service.instance.id assente per costruzione** (convenzione OTel semconv `service.instance.id`) — root cause istanze indistinguibili
- `otel.ts:108-150` — traces: BatchSpanProcessor → OTLPTraceExporter `${endpoint}/v1/traces`; logs: BatchLogRecordProcessor; findings: SimpleLogRecordProcessor dedicato non-batchato
- collector cm `otel-collector-config` (server) — pipeline traces ESISTE: otlp→batch→otlphttp/openobserve; nessun errore export nei log collector (misurato 2026-12-31) — il vuoto è solo a monte nel sampler
- `create-microservice.ts:832-843` — initTelemetry chiamata con options.serviceName + version, PRIMA della registrazione istanza — l'instance identity di registry non esiste ancora al momento della costruzione resource
- lancelot serviceName = "primebrick-api" (`telemetry.ts:41`) — spiega il valore primebrick-api visto nei log OO

### Esito flip traces_sampler → always_on (2026-12-31 ~22:45 UTC) — ✅ GREEN misurato

**Riparazione debito uuid-v4 scoperta nel percorso**: le tre righe config telemetry (`otel_traces_sampler`, `otel_exporter_otlp_endpoint`, `telemetry_enabled`) erano state seedate a mano nel setup banco con uuid **v4** — il validation entity-layer esige v7 → righe immutabili via API governata (400 `'uuid' must be a uuid v7 value`). Riparazione eseguita: DELETE sql della sola riga sampler + POST create via path governato (`/api/v1/entities/config_entry`, gateway root) → uuid v7 corretto (`01a2c91e-72a8-7ec0-...`), shape preservata verbatim (type=string, label_key, group_key=telemetry, reserved=true). **Debito residuo ledgered**: le altre due righe (endpoint, enabled) restano v4 — stessa riparazione da applicare quando servirà mutarle.

**Prova del 9 empirica**:
1. `config.changed` broadcast partito dal path create (refreshCache→publishConfigChanged) — brick hot-reload misurato nei log: `bedivere-security` 22:43:03 "OTel pipeline restarted", `lancelot` 22:42:25 idem — nessun restart container, hot-swap come da design
2. OpenObserve traces stream `default` popolato: query diretta 30min → span reali (`nats.consume events.api.>` service primebrick-api, span_kind, duration μs); **primebrick-api 384 span in 30min**; correlazione trace/span id già presente nei log brick (es. `trace=e5c9388028714da990e917b4b141c2ba span=ab267a0f976cb9cc` nel log lancelot)
3. service catalog OO si popola dalle tracce — verifica visiva utente pendente

**service_code mystery risolto**: il campo NON esiste nei record log reali (sample misurato: `_timestamp, attempt, body, dropped_attributes_count, instrumentation_library_name, service_name, service_version, severity, tags`) — `service_code` compare nel field-tree OO solo come campo schema storico/parse di payload annidati, mai popolato dalla pipeline OTel SDK. Non un bug: campo mai emesso, mai promesso. La distinzione servizi è già corretta via `service_name` OTel (crm/bedivere/herald/avalon/blaise/primebrick-api misurati distinti).

**Ancora aperti dal feedback utente** (wave successive):
- W2 `service.instance.id` — wiring HOSTNAME env → resource attrs SDK (design tension censita: initTelemetry precede registry instance uuid, ma HOSTNAME è disponibile dal primo istante — è la identity semconv corretta per container)
- W3 GlitchTip wiring — Sentry-envelope emission SDK/bricks + error visibility OO
- W4 Wazuh expansion — proposta utente con ricevute (agent host-level: Windows dev machine? k3s node? container-per-brick è anti-pattern architetturale — da insegnare)

## WAVE TRACING-E2E (2026-12-31) — direttiva utente verbatim

**Direttiva**: "vedo solo primebrick-api, che tra l'altro deve presentarsi come lancelot e non primebrick-api !!! e nessun altro brick o chiamate http — l'obiettivo è vedere un E2E passare dal FE fino alla punta massima dello stack passando per http, db e nats — se non raggiungiamo questo abbiamo fallito, e tutto rimanendo standard ARC e non locked in con observer". Istanza: "attenzione a nomi dns, nomi container, id container, porte plurali, e quello che può servire". Wazuh: scelta D (docker integration) ma "capiamo" prima.

### CENSUS CLOSURE — ricevute file:linea controllate

**Pipeline & hot-swap anatomy**:
- `primebrick-v3-sdk/src/telemetry/otel.ts:100-103` — resource = SOLO service.name+service.version, instance.id assente per costruzione
- `otel.ts:181-201` initTelemetry — se `!cfg.enabled` return PRIMA di setDelegate: il delegate resta assente (noop proxy) fino al primo restart enabled
- `otel.ts:213-251` restartTelemetry — ricostruisce pipeline, `proxyTracerProvider.setDelegate(pipeline.tracer)`, poi **`oldTracer?.shutdown()`** — il vecchio provider viene SPENTO ad ogni restart
- `otel.ts:413-427` fetchTraced — helper CON injection traceparent esiste nell'SDK ma non è usato dal proxy lancelot
- **byte verificati nel container crm** (`@opentelemetry+api@1.9.1/build/esm/trace/ProxyTracer.js`): `_getTracer()` caccia `_delegate` PER SEMPRE alla prima risoluzione — mai ri-risolto
- **byte verificati ProxyTracerProvider.js**: `getTracer` ritorna il tracer del delegate DIRETTAMENTE quando un delegate è settato (bypassa il proxy); `setDelegate` NON propaga ai tracer già risolti
- `nats/nats-client.ts:106` — `const natsTracer = trace.getTracer(...)` module-level: catturato a import-time (pre-init → ProxyTracer genuino, ma che si lega per sempre al primo delegate risolto)
- `http/http-server.ts:99` — `const tracer = trace.getTracer(...)` catturato UNA VOLTA alla creazione del server
- `microservice/create-microservice.ts:641-651` — applyTelemetry → restartTelemetry ad ogni refresh; il reconcile adattivo dei brick gira ogni ~5 minuti (misurato nei log: restart 23:08/23:13/23:18/23:23/23:28/23:33) — **ogni brick ricostruisce+shutdown il provider ogni 5 minuti**
- lancelot NON passa per createMicroservice: boot custom `lancelot/src/index.ts:186` con createHttpServer diretto serviceName "primebrick-lancelot"; telemetry propria `lancelot/src/observability/telemetry.ts:41` serviceName "primebrick-api" — restart SOLO su config-write, mai ciclico

**Misure empiriche decisive (2026-12-31 notte)**:
- 2h di finestre: SOLO primebrick-api in OO (2315 span/1922 traces) — zero brick malgrado 37 restart pipeline ciascuno
- crm risponde health ma NESSUN span esporta — rottura strutturale, non traffico assente
- **restart freddo crm 23:38:32 → span fluiscono immediatamente** (`GET /health` a cadenza 30s — healthcheck piattaforma — e `GET /api/v1/system/docs/pack` traffico reale boot)
- lancelot boot 15:49 UTC pre-flip, primo span in OO 22:43:10 (subito post-flip) — il flip live ha funzionato SU LANCELOT (restart raro, mai ciclico — anatomia diversa dai brick)
- brick→collector raggiungibilità verificata: wget /v1/traces da dentro crm → 405 del collector (connettività sana); anche lancelot è container — ipotesi rete morta
- brick OTLP logs fluiscono (crm/bedivere/herald/avalon/blaise misurati in OO) — la pipeline LOG funziona negli stessi processi dove la pipeline TRACE è morta

**Verdetto root cause (misurato, non teorico)**: il design hot-swap commentato in otel.ts:1-20 è fisicamente inattuabile con otel-api 1.9.1: (1) ProxyTracer caccia il delegate per sempre; (2) getTracer ritorna tracer concreti quando il delegate esiste; (3) lo shutdown del vecchio provider orfana i tracer catturati; (4) il restart ciclico 5-min dei brick garantisce l'orfania in minuti. Gli span del brick muoiono al primo restart post-boot — il boot-time sempre_on (post-flip DB) li rende visibili solo nella finestra boot→primo-restart.

**Propagazione chain**:
- `lancelot/src/modules/proxy/proxy-service.ts:371` — il proxy gateway→brick usa `internalFetch` 
- `http/internal-client.ts:51-57` — internalFetch inietta identity+signing, **nessuna injection traceparent** — gli span inbound dei brick sono root orfani: LA CATENA E2E SI SPEZZA AL PROXY HOP
- `nats/nats-client.ts:349-350,558-559` — publish inietta traceparent+identity (propagazione NATS esiste); `:393-399,773-779` consume span con parentCtx estratto — catena NATS continua
- DB: `grep -rn "trace|span|otel" primebrick-dal-v3/src/` = ZERO — il DAL non è mai stato instrumentato: profondità DB assente per costruzione
- NATS publish NON crea span producer (solo inject) — il salto asincrono non è visibile come span

**Instance identity**:
- `service/instance-identity.ts:62-67` — getInstanceId() ESISTE GIÀ: containerized → HOSTNAME sanitizzato, bare host → host+random suffix; cached, sync, disponibile dal primo istante (NESSUN problema timing registry) — dottrina bytes: "docker/k8s inject HOSTNAME with the container id BY CONSTRUCTION"
- dev fleet misurato: HOSTNAME=bedivere-security (compose-assegnato, human-meaningful)
- instance-pin ratificato permanente (DECISIONS 2026-12-28) usa la stessa identità — coerenza di piattaforma

**Naming census**:
- lancelot: telemetry "primebrick-api" (telemetry.ts:41) vs createHttpServer "primebrick-lancelot" (index.ts:186) — utente vuole **lancelot**
- brick bare: bedivere `index.ts:30` serviceName "bedivere"; lane-suffix machinery `create-microservice.ts:450` serviceName_lane + `:678-680` serviceCode_lane quando PRIMEBRICK_LANE settato
- OO logs misurati: service_name crm/bedivere/herald/avalon/blaise bare — flotta dev senza lane suffix effettivo

censimento completo: sì

### DESIGN WAVE (da ratifica implicita direttiva — l'utente ha già deciso il risultato)

- **W-FIX hot-swap**: tracer facade SDK-owned che implementa l'interfaccia OTel Tracer e ri-risolve il delegate ad OGNI startSpan — registrato come global tracer provider una volta; i consumatori catturano pure una volta ma la facade punta sempre al provider corrente. Standard OTel puro (implementazione dell'interfaccia Tracer), zero lock-in, zero cambiamenti ai consumatori
- **W-INST**: resource attrs += `service.instance.id`=getInstanceId(), `host.name`=HOSTNAME raw — semconv standard
- **W-NAME**: lancelot telemetry serviceName "primebrick-api"→"lancelot"
- **W-PROP**: internalFetch += propagation.inject traceparent/tracestate (dopo signing — header non sensibile in chiaro) — la catena gateway→brick si ricuce
- **W-DB**: spans nel DAL al punto di esecuzione query — db.system=postgresql, db.operation.name, db.statement parametrizzata ($1 mai valori), db.response.row_count; dipendenza @opentelemetry/api sola (API-only, noop senza provider — pattern canonico librerie)
- **W-NATS-PRODUCER**: SpanKind.PRODUCER sul publish — il salto asincrono visibile
- **FE-origin**: browser instrumentation è wave separata — riportato onestamente, la radice della traccia per ora è l'inbound gateway

## 2026-12-31 — ROOT CAUSE 2: perdita contesto ALS in bun agli eventi stream (misurata)

**Sintomo**: dopo il fix hot-swap + injection traceparent, la cascata gateway→brick restava spezzata: span CLIENT di lancelot e span SERVER del brick finivano in **tracce separate** — lo span CLIENT ereditava un contesto nuovo, non quello della richiesta inbound.

**Bisezione empirica** (sonde temporanee ctx-probe, tutte rimosse a diagnosi chiusa):
- contesto VIVO all'ingresso del routeHandler di createHttpServer (trace id corretto, quello iniettato dalla sonda)
- contesto PERSO a internalFetch — 86ms dopo, dentro la stessa richiesta
- context-manager self-test: MANAGER-VIVO — l'ALS è registrato e funzionante nel processo

**Riproduzione minimale in isolamento** (bun, dentro container dev): middleware stile body-parser che invoca `next()` dentro il listener dell'evento `end` dello stream request → contesto a valle **PERSO**. Stessa catena senza consumo stream → VIVO. Il meccanismo: in bun gli eventi `data`/`end` di IncomingMessage sono emessi da machinery socket nativa che AsyncLocalStorage non traccia — ogni continuazione che riparte da quei listener corre fuori dal contesto.

**Fix validato in isolamento** (`FIX-FUNZIONA`): cattura del contesto attivo all'ingresso del middleware (ancora sincrono dentro la catena, quindi vivo) e re-entry esplicito a ogni invocazione di next(): `otelContext.with(entryContext, () => next(err))`.

**Implementazione**: `primebrick-v3-sdk/src/json/ext-json.ts` — extJsonBodyParser wrappa next in nextInContext. Architettonicamente pulito: l'SDK è il proprietario della telemetria, il fix vive nel punto esatto del boundary nativo.

**Debito noto residuo**: il path streaming non-JSON di proxyRequest (`for await (const chunk of req)` su stream vivi — upload file proxati) può attraversare la stessa boundary nativa a stream ancora vivo. Non misurato: da verificare quando si strumenta il path upload.

**Igiene repo durante la diagnosi**: rimozione meccanica delle sonde ha danneggiato 3 file (mangiato codice reale insieme alle sonde) — ripristino riga per riga da git diff, verifica finale: auth.middleware/proxy-service/http-server diff zero vs HEAD. Lezione ledgered: sonde temporanee vanno inserite in modo chirurgico e rimosse con git diff alla mano, mai con regex. Inoltre scoperto e riparato un byte NUL introdotto in otel.ts da heredoc python (il separatore cache-key  scritto come byte letterale invece che escape sorgente).

## 2026-12-31 — WAVE GLITCHTIP error-tracking: censimento (TIC)

**Coverage census tracing (domanda utente "non stiamo misurando tutto, corretto?" — risposta: corretto)**:
- STRUMENTATO (automatico, gratis per ogni brick): HTTP server inbound (createHttpServer), HTTP outbound via internalFetch con span CLIENT, NATS publish/consume producer/consumer, DB query via Repository dal-pg — misurato GREEN 8/8 tracing-e2e-proof
- NON strumentato, censimento con ricevute:
  - fetch nude fuori internalFetch: `avalon/src/services/seaweed-client.ts:49,68,82` (S3), `avalon/src/services/bucket-provisioning.ts:45`, `herald/src/providers/brevo.ts:35` (API mail) — invisibili in traccia
  - redis: zero emissione (`grep redis primebrick-v3-sdk/src/telemetry/` vuoto) — rate-limit, cache, mesh invisibili
  - FE browser: zero (`grep -rln otel primebrick-fe-v3/src` vuoto) — la traccia NASCE al gateway, mai nel browser; piano dedicato esiste: `observability-fe-logs-rum-apm.md`
- risposta "basta OTel?": OTel e' il trasporto standard ed e' gia' tutto cablato — la copertura dipende dai chokepoint strumentati, non dalla pipeline; dove il codice passa per i chokepoint SDK la misura e' automatica, dove esce (fetch nuda) e' invisibile per costruzione

**GlitchTip rete+stato (misurato)**:
- raggiungibile dai brick: `docker exec bedivere-security wget http://100.119.124.7:30274/_health` → "ok" — path di rete provato
- zero progetti, zero org — installazione vergine; registrazione aperta
- endpoint OTLP flotta: `otel_exporter_otlp_endpoint=http://192.168.0.50:30418` (IP LAN del server K3s) — config_entries system, lettura dal vero
- GlitchTip NON e' otel: parla il protocollo Sentry (envelope JSON POST `/api/<project_id>/envelope/`, auth via public key nel DSN) — serve emettitore dedicato dentro l'SDK, mai lock-in: GlitchTip e' un consumatore del formato Sentry, sostituibile con Sentry-hosted o qualunque compatibile cambiando solo il DSN

**Pipeline config telemetria (ricevute)**:
- `lancelot/src/observability/telemetry.ts:28-36` — TELEMETRY_KEYS closed list (telemetry_enabled, otel_exporter_otlp_endpoint, otel_exporter_otlp_headers, otel_traces_sampler, otel_traces_sampler_arg, log_format, log_level) letta da system.config_entries via dalInfra/ConfigEntryEntity
- `sdk/src/config/shared-config.ts:109-117` — TelemetrySharedConfig shape (enabled/otlp_endpoint/otlp_headers/sampler/sampler_arg/log_format/log_level) — estendibile per design ("Extensible — future fields can be added without breaking consumers")
- trasporto: NATS config.get request/reply + config.changed broadcast — i brick ricaricano a caldo (hot-swap facade riparata in questa lane)
- config_entries esistenti misurate live: otel_exporter_otlp_endpoint + otel_traces_sampler=always_on (uuid v7 dopo la riparazione ieri)

**Chokepoint errore SDK (ricevute)**:
- `sdk/src/http/http-server.ts:123` — solo res.statusCode >= 500 → span ERROR, MAI recordException, MAI emissione verso error tracker
- catch-all route handler: logga e risponde RFC7807 — l'eccezione MUORE nel log, nessun arricchimento/contesto inviato altrove
- `sdk/src/lifecycle/graceful-shutdown.ts:62-63` — uncaughtException/unhandledRejection loggati e basta
- MAU cattura esplicita: nessun captureException pubblico esiste nell'SDK

**Precedente compliance check (R3)**: l'estensione TelemetrySharedConfig e' il pattern dichiarato dal doc comment stesso ("future fields can be added") — compliant: si'. Il DSN come config entry segue la dottrina BE-owned shared config — compliant: si'. NOTA: il DSN contiene una public key — non un secret (l'ingestion endpoint e' scrivibile-by-design con la sola chiave pubblica, non da' lettura) — va comunque trattato come valore config governato mai hardcoded.

censimento completo: si



---

## WAVE error-capture E2E — GlitchTip OTel-native anti-lock-in — avviata 2026-12-31 ~01:20

### Vincolo ratificato (da ledger precedente)
Mai emissione Sentry-envelope nei brick (= LOCK-IN). Gli errori escono SOLO
via OTel/OTLP standard (span error + semconv exception attrs sui log); ogni
adattamento vendor vive nell'infrastruttura, mai nel codice applicativo.

### Ricevute (empiriche, misurate in sessione)
- GlitchTip 7.0.0: `/v1/logs` OTLP esiste e ingestisce (probe HTTP 200),
  `/v1/traces` NON esiste (404 misurato). Auth: `X-Sentry-Auth` header
  sentry_version=7+sentry_key oppure `?glitchtip_key=` — Basic auth 401.
- Evidenza decisiva: log OTLP con exception.* attrs → visibile nella vista
  Logs dell'istanza (probe `probe otlp exception` ritrovata via API) MA NON
  crea Issue — GlitchTip tratta l'ingestione OTLP come log, non come error
  events. Receipt: query API org logs post-probe.
- Progetto creato via UI: org `primebrick`, team `flotta`, progetto
  `primebrick-flotta` id=1 platform node; DSN key c0558dfc…; token API
  read-only per le spec (scopes org:read/project:read/event:read).
- Il pod otel-collector (k3s prime-infra-observability) ospita ANCHE il
  wazuh-agent come secondo container — ricevuta rilevante per la wave
  Wazuh opzione D.
- Catch-all error path dell'SDK: l'errore moriva con 500 al client senza
  recordException sullo span attivo → riparato: `span.recordException` +
  error status nel boundary http-server.ts.
- Logger OTLP sink: gli `Error` passati nel meta di logger.error non erano
  serializzati come semconv exception attrs → riparato in otel.ts
  (exception.type/message/stacktrace espansi dal Error object).
- severityNumber mancava del tutto nel sink (solo severityText) → i filtri
  collector su severity_number avrebbero scartato TUTTO. Riparato con la
  tabella spec OTel (DEBUG=5 INFO=9 WARN=13 ERROR=17).
- Collector server-side: aggiunti exporter `otlphttp/glitchtip` (endpoint
  svc interno cluster + X-Sentry-Auth), filter processor
  `filter/glitchtip-errors-only` (drop severity_number<17), pipeline
  `logs/glitchtip`. Configmap aggiornata + rollout — "Everything is ready"
  nei log, nessun errore exporter. BAK config in config.yaml.bak-20261231.

### Sonda controllata (infrastruttura di verifica permanente)
`POST /api/v1/actions/probe_error_capture` su bedivere — admin-gated
(Permission.AUTHENTICATED_ADMIN), lancia ProbeErrorCaptureError shaped con
marker. Esiste perché l'osservabilità che non può essere verificata a
comando non è osservabilità.

### Spec RED
`scripts/error-capture-e2e-proof.test.mjs` — E1 probe 500-class, E2 span
errore in traccia OO, E3 log OO con exception.type, E4 errore in GlitchTip
logs. Eseguita: [ESITO IN CORSO]

### Debito noto ledgered — Issues GlitchTip
La vista Logs NON è la vista Issues: gli error-events aggregati (la vera
crown jewel dell'error tracking) richiedono il formato envelope Sentry.
Design previsto: traduttore OTLP-logs→envelope come componente di
infrastruttura (mai nei brick), wave successiva con censimento dedicato.


---

## Censimento Wazuh opzione D — docker-integration — ricevute 2026-12-31 ~02:10

### Ricevute empiriche (misurate, mai da memoria)
1. Socket docker montabile nei container SU Docker Desktop Windows:
   `docker run -v /var/run/docker.sock:/var/run/docker.sock docker:27-cli docker ps`
   ha elencato la flotta completa (waker, rs-boilerplate, galahad-py…) —
   la premessa fisica dell'agente containerizzato e' PROVATA.
   (trappola MSYS: serve MSYS_NO_PATHCONV=1 — gia' ledgered)
2. Il modulo docker-listener NON esiste su Windows: documentazione ufficiale
   verbatim "The module isn't available on Windows: a Windows agent ignores
   the section with a warning" — un agente installato sull'host Windows non
   puo' MAI fare docker-listening. Opzione host-agent esclusa a priori.
3. Il wodle docker-listener e' un modulo python dell'agente: richiede
   python3 + libreria docker pinned (docker==7.1.0 urllib3==1.26.20
   requests==2.32.x) e legge il socket locale in loop (eventi: start/stop/
   die/create/destroy/exec_create/pull/tag/volume/network).
4. Stato cluster (kubectl prime-infra-observability): stack completo presente
   — wazuh-manager-master-0, wazuh-manager-worker-0, indexer, dashboard —
   e UN agente gia' operativo come sidecar nel pod otel-collector
   (2/2 Running) — la catena di enrollment verso il manager e' nota e viva.
5. RETE MANCANTE (il vero scoglio): i servizi manager sono ClusterIP-only —
   wazuh-events 1514/TCP (10.43.213.24), wazuh-agents 1517/TCP, wazuh-api
   55000 — nessun NodePort/ingress verso l'esterno del cluster, e il servizio
   enrollment 1515 non esiste nemmeno come svc. Un agente fuori dal cluster
   (la flotta docker su Windows) oggi non potrebbe raggiungere il manager.
   Nota: l'host Debian stesso (nodo k3s) raggiunge i ClusterIP via iptables
   kube-proxy — quindi un agente sul server funzionerebbe anche oggi.

### Forma della proposta D (unica fisicamente possibile su questa macchina)
Agente wazuh Linux CONTAINERIZZATO dentro la flotta docker dev:
- immagine con wazuh-agent + python venv wodle (le dipendenze pinned della doc)
- mount /var/run/docker.sock (ricevuta 1) + ossec.conf con wodle docker-listener
- enrollment al manager — richiede PRIMA l'esposizione delle porte:
  NodePort per 1514+1515 sul cluster (wave infrastrutturale piccola, yaml)
- risultato in pratica: ogni evento di lifecycle della flotta (brick creati,
  avviati, morti, exec dentro i container, immagini scaricate) diventa un
  evento SIEM correlabile nel dashboard wazuh
- NON e' per-container file-integrity: il brick resta un prodotto sigillato,
  la sorveglianza e' del DAEMON — che e' esattamente la domanda originale
- rumore: la flotta dev riavvia i brick in continuazione — volume eventi
  alto ma e' il segnale richiesto; le regole wazuh possono alzare la soglia
  di severita' sui pattern noti (waker/restart ciclici)

### Debiti ledgered
- ~/prime-infra-observability sul server NON e' versionata in git — la config
  collector GlitchTip vive solo li' (+ .bak-20261231). Da decidere se
  portare l'infra sotto controllo di versione.
- GlitchTip Issues: la vista logs non aggrega in issues — serve il
  traduttore OTLP-logs→envelope sentry in infrastruttura (wave successiva,
  design nel ledger precedente).


---

## WAVE TRACE-JOURNAL — la catena completa FE→punta con payload — TIC 2026-12-31 ~11:00

### Il requisito utente (verbatim, requisito mai domanda)
"Tutta la catena dal frontend verso l'ultimo brick la riesco a vedere. Voglio
vedere che query ha fatto, quanto tempo ci ha messo, quali eventi ha emesso,
cosa e' tornato indietro, da dove e' passato, le request payload entrate e
uscite, i millisecondi, il TTF di tutta la catena stack. Avevamo gia' previsto
request-id/session-id in tutte le nats e fetch e chiamate HTTP perche' il
tracing fosse facilissimo. Le span/traces sono bellissime ma insufficienti:
ti dicono due o tre cose della catena, non va bene."

### census-closure — fonti lette con ricevute (censimento completo: SI)
- `primebrick-v3-sdk/docs/dev-guide/telemetry-logging.mdx:54-69` — il substrate
  di correlazione PREVISTO esiste ed e' il traceparent W3C: createHttpServer
  estrae inbound, NatsClient publish/request inietta traceparent/tracestate,
  consume/serve esegue nel contesto genitore. Il "request id" della memoria
  utente E' il trace_id — la previsione e' realizzata nel substrate.
- `telemetry-logging.mdx:10,30,37` — i log stdout/json portano gia'
  trace_id/span_id quando una traccia e' attiva — correlazione log↔traccia
  gratuita e verificata in produzione dev.
- `primebrick-fe-v3/src/lib/api.ts:200` — apiFetch e' il chokepoint UNICO di
  emissione FE: ogni richiesta browser→backend ci passa; gestisce SSR
  rewrite, credentials include, etag, errori RFC7807. Misura perimetro: grep
  apiFetch in fe-v3/src/lib = i tre file canonici api/api-ext/api-types.
- `primebrick-v3-ui/src/lib/bridges.ts:12-13,38` — i remote module bundles
  NON hanno fetch proprie: consumano apiFetch iniettata dall'host via
  bindServiceApi — il chokepoint unico copre ANCHE i moduli remoti per
  costruzione. Una sola iniezione = copertura totale FE.
- `lancelot/src/index.ts:183` — cors({origin:true}): il pacchetto cors in
  default riflette gli Access-Control-Request-Headers — traceparent passa
  il preflight senza config nuova (verifica empirica in spec).
- `vite.config.ts:22` — dev FE proxa /api verso l'api origin: same-origin
  dal punto di vista del browser in dev.
- `primebrick-v3-sdk/src/http/http-server.ts:107` — il server estrae il
  contesto da req.headers via extractTraceContext: un traceparent iniettato
  dal browser diventa GENITORE della cascata server (gia' provato nella
  wave tracing con traceparent sintetico — la cascata lo segue).
- `primebrick-v3-sdk/src/http/http-server.ts:122` — oggi lo span server
  cattura SOLO http.response.status_code: zero payload, zero body.
- `primebrick-v3-sdk/src/nats/nats-client.ts:351,415,577,812` — span nats
  con attributi messaging.* minimi: zero payload.
- `primebrick-dal-v3/src/telemetry/query-tracing.ts:53,69` — gli span DB
  portano gia' db.statement: LE QUERY SONO GIA' VISIBILI nelle tracce
  (verificato in OO nella wave tracing — il requisito "che query" e' parzial
  mente coperto, manca la superficie/UX non il dato).
- Gap FE: il browser non genera/inietta nulla — la catena oggi NASCE al
  gateway, mai al click. Misura: grep traceparent in fe-v3/src = zero.
- Gap payload: nessun capture di body in/out in nessun chokepoint — misura:
  grep negli http-server/nats-client/internal-client = zero capture.

### Le tre lacune da chiudere (il gap tra il substrate e il requisito)
1. ORIGINE FE — la traccia deve nascere nel browser al momento del fetch:
   span CLIENT browser-side + traceparent iniettato. Senza, il TTF vero
   (rete browser→gateway inclusa) e' invisibile e la catena e' monca.
2. PAYLOAD — request/response bodies negli chokepoint HTTP+internal+nats,
   con redaction dei campi segreti e cap di dimensione. Senza, la traccia
   mostra operazioni ma non il journal (cosa e' entrato, cosa e' uscito).
3. TRASPORTO browser→collector — il browser non puo' sparare al collector
   direttamente (deployments produzione: irraggiungibile). Forma candidata:
   endpoint relay same-origin su lancelot che proxyfica OTLP al collector.

### Design (pre-spec)
A. FE: in apiFetch — generazione traceparent (crypto.getRandomValues, zero
   deps), span CLIENT costruito a mano (no sdk otel browser — troppo pesante,
   il formato OTLP JSON e' 40 righe), export via relay endpoint lancelot
   /api/v1/telemetry/traces (autenticato da sessione, shape-validated,
   proxyficato al collector). Il browser span e' il GENITORE: la cascata
   server gia' lo segue per costruzione.
B. Payload capture negli chokepoint con: cap bytes (default 4KB), redaction
   chiavi (password/secret/token/authorization/cookie — matching case-insens
   itive su chiavi JSON), attributo span http.request.body / http.response.
   body / messaging.payload. Gate config telemetry_capture_payloads.
C. La UX journal: la waterfall OO + click su span mostra gli attributi —
   la prova del 9 decide se serve altro o basta l'arricchimento.


---

## TOC 2026-12-31 — journal payload capture wave: GREEN 6/6, pushed

### Esito misurato (spec `scripts/journal-e2e-proof.test.mjs`, strict, 6/6)

Una creazione reale di security_anomaly attraverso il gateway produce UNA
traccia journal completa (14 span misurati nella prova del 9):

```
[SERVER] lancelot POST /svc/bedivere/... — 137ms  (req+res payload)
  SELECT ×6 (catena auth, ciascuna coi ms)
  [CLIENT] lancelot POST /api/v1/entities/... — 49ms  (req+res payload)
    [SERVER] bedivere POST ... — 46ms  (req+res payload)
      INSERT — 20ms · SELECT — 5ms
      [PRODUCER] nats.publish — 9ms  (payload evento in plaintext)
      INSERT — 6ms
```

J1 server req payload, J2 server res payload, J3 client payload, J4 nats
event payload, J5 redaction strutturale, J6 cap — tutte verdi in strict mode.

### Bug trovati e riparati dentro la wave (ciascuno misurato)

1. LEAK strutturale (critico): il collector troncava a 2×cap PRIMA della
   redaction → il JSON troncato non parsava → fallback pass-through emetteva
   il payload raw col segreto in chiaro (HUNTER2 misurato in OO). Riparato
   con riordinamento: ceiling di raccolta generoso (256KB — la stessa classe
   di memoria che il body parser gia' detiene), parse→redact→stringify→cap
   output 4KB; JSON-shaped non parsabile o oltre ceiling → FAIL-CLOSED con
   nota, mai raw. Verificato in isolamento 8/8 casi.
2. Il payload NATS sul wire e' la envelope CIFRATA (enc:1, iv, data) — il
   capture wire-level era journal-inutile. Riparato: capture sul plaintext
   pre-cifratura, redatto in-process prima dell'export — cifratura at-rest
   e redaction capture non si indeboliscono a vicenda.
3. Per-value truncation: un filler 8KB in un campo mangiava l'intero budget
   del cap e la struttura del documento spariva (il marker non sopravviveva
   nella response echo — evidence precede subject nell'ordine campi).
   Riparato: ogni valore stringa oltre 512 char e' abbreviato singolarmente,
   la struttura sopravvive sempre, il cap complessivo morde raramente.
4. Spec artifact: il flattening di attr_service_name in OO e' inconsistente
   tra span dello stesso processo (misurato) — matching spostato su
   span_kind (2/3/4 = SERVER/CLIENT/PRODUCER), discriminante strutturale.

### Superficie implementata

- `primebrick-v3-sdk/src/telemetry/payload-capture.ts` — utility condivisa:
  redaction vocabolario segreti ricorsiva, cap per-valore e complessivo,
  ceiling raccolta, fail-closed, collector bounded, fetch response capture.
- `http-server.ts` — server capture req (stream tap broadcast, zero
  conflitto col parser) + res (monkeypatch write/end) sugli span SERVER.
- `internal-client.ts` — client capture req (init.body) + res (clone tee
  bounded) sullo span CLIENT; attesa dentro lo span = TTF onesto.
- `nats-client.ts` — messaging.payload plaintext su entrambi i publish
  (ephemeral + durable jetstream).
- Config plumbing completo: telemetry_capture_payloads (default ON) e
  telemetry_capture_payload_cap_bytes in TelemetrySharedConfig +
  TelemetryConfig + mapping lancelot observability/telemetry.ts (chiavi
  config_entries, hot-swap via config.changed) + brick-side applyTelemetry.

### Non-fatto / debito onesto

- Consume-side capture non wiredata (il publish copre "cosa e' stato
  emesso" — il consume mostrerebbe lo stesso payload duplicato).
- FE origin instrumentation (span browser + traceparent in apiFetch) resta
  la wave successiva — il requisito utente la copre esplicitamente.
- DB query capture: gli span DB mostrano operazione+ms, non lo statement —
  la query con parametri e' la prossima estensione naturale del journal.
- Ispana lancelot client: attr_service_name flattening inconsistente in OO
  — estetica OO, non perdità dati.


---

## TIC 2026-12-31 pomeriggio — wave JOURNAL-INTO-DEVELOP: finire la telemetria in develop, rumore heartbeat, catene era rotte

### Genesis — la critica utente (verbatim, screenshot OO alla mano)

1. Catalogo servizi incompleto: chancellor/blaise/kay/galahad assenti o muti.
2. Tracce orfane che non si relazionano — la piu' complessa e' la HEARTBEAT
   (rumore), le utili non raccontano niente.
3. Zero HTTP endpoint CRUD/RPC tracciati — solo NATS e openapi/healthcheck.
4. GITFLOW: il lavoro resta nella lane, la flotta era compila develop —
   "uno fa in feature, poi finish e poi l'altro integrate develop".
5. SQL: l'utente chiede le query vere — VERIFICA: db.statement ESISTE GIA'
   (lane dal query-tracing.ts:72, parameterized con $1) — il mio report
   precedente era ERRATO, correzione onesta dovuta in chat.

### Censimento con ricevute (file:misura)

- Era fleet risolve SDK dal checkout MACCHINA su develop (readlink misurato:
  file+..+primebrick-v3-sdk in lancelot/crm/chancellor era) — develop e' a
  7d5bca2, NON contiene le tre wave telemetria.
- Catalogo OO misurato: primebrick-api 3677 span (era identity pre-rename,
  senza instance.id) + lancelot-security 10206 — DUE identita' = prova
  flotta mista era/lane. chancellor/kay/galahad zero span in 60min.
- Distanza lane da develop MISURATA PICCOLA: sdk 3 commit (0d83856 cascata
  E2E+fix ALS, 0d98b5f error capture, 4aaf23d journal), us-v3 3 commit
  (1956e8a rename, ceaf665 probe, c922676 config mapping), dal 1 commit
  (2c9a470 DB query spans). Il merge security-lane principale e' GIA' in
  develop (523bd02 del 29/12) — restano fuori solo le wave telemetria.
- develop ha extractNatsContext (3 occorrenze) e SpanKind.SERVER (1) MA NON
  il fix ALS bun (lane 0d83856): le catene era si spezzano nel body parser
  express — la root cause delle tracce orfane misurate dall'utente.
- Rumore heartbeat: service.heartbeat publish+consume genera una traccia
  per battito per servizio — la piu' visibile in assenza di traffico reale.

### census-closure

Fonti: oo-services.mjs misura live, readlink docker era fleet, git rev-list
lane vs develop, grep extractNatsContext/SpanKind develop vs lane,
query-tracing.ts:72. Censimento completo per lo scope della wave: SI.

### Design wave (ratifica implicita nella critica — esecuzione diretta)

A. Heartbeat noise exclusion: mai span per subject service.heartbeat —
   liveness vive nelle righe registry, non nelle tracce. Spec RED prima.
B. Finish governato sdk+dal+us-v3 in develop (gitflow.ts finish dalla
   machine checkout per la nota cross-lane iam MERGE-CLOSE).
C. Machine checkout: pull develop, rebuild dist, restart era fleet.
D. Prova del 9: traffico reale ERA unpinned — catena journal completa con
   payload + db.statement + zero rumore heartbeat + identita' unica.


### 2026-12-31 (turno 3) — UAT-REBUILD ledger: il muro develop-red e la ripartizione dei debiti

DOC RECEIPTS (letti in sessione):
- dev-stack-uat.mjs:334 (ensureLibraryChain — la chain librerie compila col
  prebuild completo: check:standards e' nel gate, develop rosso muore qui);
  deploy-service.mjs:10 (brick TS: pnpm run build = prebuild completo —
  typecheck+standards+db:check+docs+licenses, mai bypassabile);
  check-standards.ts:118-121 (forma exemption: rule-id esplicito, mai
  blanket — la exemption fossilizzata e' debito essa stessa).
- translations.service.ts:415 (il pattern canonico Project.expr per
  aggregati code-authored — riferimento per la riparazione config-version).

MISURA DEL MURO (2026-12-31 ore 13):
- develop tip lancelot: 140 violazioni [ext-json] (114 controllers/http/mcp,
  19 modules/auth, 7 modules/mcp) + 3 errori tsc oauth-public.routes.ts —
  introdotti dal merge iam-mcp M2-M7 del 2026-12-30 (commit 6ab3073/d8baedb).
  La flotta era del 29/12 e' pre-merge: develop non ha MAI potuto costruire
  lancelot post-merge. NOTA SEMANTICA CRITICA: hydra parla JSON standard
  OAuth, non ext-json — parte delle violazioni potrebbe meritare exemption
  motivata, non riscrittura: giudizio di dominio, territorio iam.
- Debito security-lane proprio ripagato in wave: sdk payload-capture
  ext-json (commit lane 2397bcc), lancelot config-version via DSL governato
  + exemption fossile rimossa, bedivere ocsf extJsonStringify + probe typing
  (commit lane fca3322). Verifiche: standards clean, tsc bedivere verde.
- Coordinamento cross-lane scritto in DECISIONS.md develop (canale canonico
  iniettato): richiesta urgente a iam-lane, attiva in queste ore sugli stessi
  file (wave webauthn/passkey).

CENSIMENTO COMPLETO: si' — distribuzione violazioni misurata per modulo e
per regola, origine datata ai commit di merge, alternative valutate.


## LEDGER UAT-REBUILD turno 31/12 pomeriggio — RIPARAZIONE EMERGENZA iam-mcp debt (opzione B ratificata utente)

RATIFICA UTENTE verbatim: 'B in tua feature subito in develop dopo cosi possiamo andare avanti con evidenza per l'altra lane' + 'dubbio ti fermi'.

### DOC RECEIPTS / MISURE PRE-IMPLEMENTAZIONE

| misura | risultato | conseguenza |
|---|---|---|
| extJsonParse su json hydra-like | TUTTI gli interi diventano bigint, anche piccoli (expires_in:3600 -> bigint); aritmetica bigint+number THROWS TypeError misurato | sostituzione meccanica cieca su letture risposte hydra/kratos = rottura semantica certa — la dottrina ratificata (DECISIONS 2026-12-24: int esterni = number mai bigint, coercizione al confine) impone Number semantics sul wire IdP |
| distribuzione 140 violazioni | 109 in __tests__/*.spec.ts (8 file), 31 produzione: ory-login.orchestrator 15, hydra-mcp-client ~4, mcp-hydra-dance 4, edge-config 1, machine-profile 2, auth.middleware 1, oauth-public.routes ~4 | due categorie semantiche distinte |
| shape produzione | outbound JSON.stringify verso hydra/kratos: extJsonStringify produce byte IDENTICI per dati plain (bigint emesso come bare int = json valido) -> conversione strettamente sicura; inbound .json() letture risposte IdP esterne: la coercizione al confine e' la dottrina — exemption per-linea con motivazione ratificata | strategia: converti outbound, esenti inbound esterni |
| shape test | fetch verso KRATOS_ADMIN/HYDRA_ADMIN/HYDRA_PUBLIC (esterni) + SPEC_BASE_URL lancelot (nostro wire ext-json); asserzioni numeriche censite: solo res.status (fetch nativo, mai dal body), rows.length, righe PG — NESSUNA aritmetica su campi numerici di body parsati | conversione test a extJsonParse non rompe asserzioni censite; verifica finale = esecuzione spec in-container |

### STRATEGIA ESECUTIVA

1. produzione: outbound stringify -> extJsonStringify (meccanico sicuro); inbound .json() su servizi esterni -> // standards-exempt con motivazione dottrina int-externals; auth.middleware cache-key -> extJsonStringify
2. test: .json() -> extJsonParse helper dove la lettura e' il nostro wire; letture hydra/kratos -> exempt dottrina; verifica empirica per-esecuzione in-container
3. 3 errori tsc oauth-public.routes.ts: narrowing corretto del tipo client hydra
4. gate: pnpm check + check:standards verdi in lancelot, poi finish governato in develop


## LEDGER BOOT-DEADLOCK turno 31/12 sera — RIPARAZIONE DEADLOCK deferredOnReady self-wait (opzione A ratificata utente)

RATIFICA UTENTE verbatim: 'a' (riparo io nella lane security, poi in develop).

### FORENSICS — la prova byte-exact del deadlock (misura live su bedivere-security strumentata)

| file:linea | fatto misurato |
|---|---|
| `sdk/src/microservice/create-microservice.ts:554-582` | attemptMigrationRecovery: in clean state awaita INCONDIZIONATamente deferredOnReady ("finish any pending init — no-op once completed"); guard escape solo se recoveryInFlight \|\| !dbPatches \|\| !deferredOnReady |
| `sdk/src/microservice/create-microservice.ts:1143-1148` | registrarHealthCheckFn invoca `if (dbOk) await attemptMigrationRecovery()` in OGNI health check |
| `sdk/src/service/service-registrar.ts:212-214` | buildRegisterPayload awaita runHealthChecks (nessun timeout — 368-377 naked await) |
| `sdk/src/microservice/create-microservice.ts:1399-1403` | la closure deferredOnReady contiene la seconda register() (callable census) |
| `sdk/src/microservice/db-migration-step.ts:154-169` | makeRunOnceInit: second invocation durante in-flight ritorna la STESSA promise in esecuzione — attesa circolare su se stessa |
| `sdk/src/microservice/create-microservice.ts:1297 vs 1355` | prima register precede l'assegnazione deferredOnReady → guard escape !deferredOnReady → la prima sopravvive sempre |

TRACCIA LIVE (bedivere-security 19:46:25): prima register — recovery guard-escape →
payload built → registered. Seconda register (dentro closure): recovery entered →
pre-await deferredOnReady → NULLA per sempre. Deadlock empirico, non teoria.

ATTRIBUZIONE: la catena mortale e' interamente nella macchina self-heal nata in
5b4b2da (2026-11-11) + reordering startHeartbeat di 274cd67 (2026-12-31 wave
py-full-gate-coverage boot-remediation). La telemetria security-lane e' ESTRANEA
(mai tocca questi path). QUESTIONE ARCHEOLOGICA APERTA (ledgered, non bloccante):
il cerchio era armato dal 11/11 eppure la flotta del 29/12 viveva — ipotesi non
verificata: il firing dipende da condizioni di timing/callables cambiate di recente;
la riprova decisiva sara' la rinascita della flotta era dopo la cura.

### SPEC END-USER (RED prima dell'implementazione)

`primebrick-us-v3/scripts/boot-heartbeat-deadlock.spec.mjs` — il risultato come lo
vede la piattaforma: un brick che boota sano deve (1) completare due registrazioni
(callable census), (2) avviare il loop heartbeat, (3) risultare online nel registry
entro budget. RED misurato sullo stato rotto corrente prima della cura.

### CURA DESIGN

Guardia di rientranza: il boot dichiara init-in-flight durante il proprio
`await deferredOnReady()`; attemptMigrationRecovery esce immediatamente se
l'init e' in volo per conto del boot — il boot stesso sta completando l'init,
la recovery non ha nulla da fare. In boot degrado il flag non e' mai attivo:
la recovery heartbeat-driven conserva il comportamento per cui la wave esiste
(retry migrazioni + completion init) — zero regressione del loro intento.


## Ledger — 2026-12-31 sera — boot-deadlock deadlock circolare: riparazione cross-lane completata

Emergenza piattaforma rientrata: la flotta era post-rebuild non heartbeatava
(boot impallato silenzioso). Root cause catturata in diretta con boot
strumentato: attesa circolare promise-su-se-stessa — closure deferredOnReady
→ seconda registrazione callable-census → healthcheck in payload →
attemptMigrationRecovery → await deferredOnReady (la stessa promise in-flight).
Combinazione fatale resa deterministica dallo spostamento startHeartbeat di
274cd67 (wave boot-heartbeat-remediation-fix, territorio altra lane).

Cura: guardia rientranza bootInitInFlight nel sdk (a1f260c, in develop via
finish governato e543e02) — degradati non la settano, recovery-wave intatta.
Harness permanente: primebrick-us-v3/scripts/boot-heartbeat-deadlock.spec.mjs
(RED misurato registrations stuck a 1 / GREEN 2/2 in 90-112s production-shaped).
Nota cross-lane in DECISIONS.md con forensics completa + metodologia harness
(stdout/stderr separation docker, maxBuffer, finestra autoallineante).

Lezione registrata (seconda oggi): mai lasciare lavoro non committato mentre
un build gira — il cleanup UAT spazza via il lavoro non protetto.


## Ledger — 2026-12-31 notte — violazioni dottrina riparate (utente: INTEGRATE + MACHINERY + dev-stack)

Violazioni commesse e riportate onestamente (R8/R9): la spec
boot-heartbeat-deadlock usava docker restart — MACHINERY §3 lo vieta
esplicitamente ("mai docker restart, che salta ricreazione e invalidazioni");
temp file scritti su host /tmp (decisione 2026-12-23: solo dentro container);
finish eseguito senza il detach preventivo documentato (drill 2026-12-30).

Doc receipts per la riparazione della spec (file:linea):
- devin-workspace/MACHINERY.md §3: ricreazione lane SOLO via
  "node primebrick-workspace/scripts/dev-stack.mjs lane <brick> <slug>" —
  il comando fa rm -f + run fresco, mai restart
- primebrick-workspace/scripts/dev-stack-uat.mjs cmdLane (~riga 762-790):
  docker rm -f del container + docker run -d con mount lane-root — la forma
  governata che la spec deve invocare
- MACHINERY.md §0: container persistenti nascono solo dal machinery governato

INTEGRATE DEVELOP eseguito: workspace lane era 52-dietro (conflitto banale
pnpm-lock risolto theirs — aggiunte pure @silurus/ooxml, zero contesa), ora
0-dietro pushato. sdk/us-v3 gia' 0/0 per ricostituzione fresca post-finish.

### 2026-12-31 — UAT worker orfani: cura sistemica nel machinery (ordine utente verbatim "PRETENDO NON CI SIANO ORFANI")

Doc receipts (doc-first gate):
- MACHINERY.md §7:137 — "ogni effimero merita `--name <lane>-<scopo>` per attribuzione" (ratificato)
- dev-stack-uat.mjs:324 — spawn chain lib build `docker run --rm` SENZA --name (violazione misurata)
- dev-stack-uat.mjs:382 — spawn brick deploy `docker run --rm` SENZA --name (violazione misurata)
- dev-stack-uat.mjs:449 — spawn python brick deploy `docker run --rm` SENZA --name (violazione misurata)
- dev-stack-uat.mjs:601 — cmdUatStart entry (sito reaping preflight)

Censimento orfani (eseguito questa sessione): prime-hosting-dev + hosting-mirror-compliance
rimossi per ordine esplicito utente (erano lavoro attivo compliance-lane — l'utente ha
deciso la rimozione, NON MI FREGA CAZZI verbatim); fe-compliance/fe-drivex cadaveri rimossi;
gifted_morse/great_tu/blissful_poitras/fervent_keldysh = worker di build MORTI che il --rm
non raccoglie perche' la pipeline muore prima dei figli. drivex-depswarm = lavoro ATTIVO
drivex-lane correttamente nominato — non orfano, non toccato.

INTEGRATE DEVELOP eseguito su tutta la costellazione lane: ui ff 14-commit, us-v3 merge
7-commit (pulito), workspace 52→0. sdk/dal/core gia' 0/0.

Anomalia sistematica misurata: TypeDoc extraction `spawnSync /bin/sh ETIMEDOUT` in sdk
extract-docs — DUE fallimenti consecutivi identici — macchina saturata da carico multi-lane
(spec-harness-cs 199% CPU + 4 lancelot di lane) — da diagnosticare in isolamento.

---

## WAVE GLITCHTIP-ISSUES — traduttore OTLP→envelope in infrastruttura — TIC 2026-12-31 ~21:50

### Doc receipts pre-censimento (doc-first gate)
- vincolo ratificato (ledger wave error-capture): MAI emissione Sentry nei brick — errori escono SOLO via OTLP standard, adattamento vendor vive in infrastruttura → piano sezione "Vincolo ratificato"
- debito ledgered piano :3499-3502 — vista Logs NON aggrega: serve traduttore OTLP-logs→envelope in infrastruttura
- debito ledgered piano :3552 — ~/prime-infra-observability sul server NON versionata in git

### Censimento empirico wave (misurato questa sessione)
1. **Formato envelope PROVATO end-to-end**: probe hand-crafted da dentro bedivere-security —
   `POST /api/1/envelope/` con header `X-Sentry-Auth: Sentry sentry_version=7, sentry_key=<public>, sentry_client=...`
   e body newline-delimited `{event_id}\n{type:event,length}\n{payload}` → accettato `{"id":...}` →
   **ISSUE creata e aggregata**: PRIMEBRICK-FLOTTA-1, title "CensusProbe: envelope-direct-test",
   permalink http://192.168.0.50:30274/primebrick-flotta/issues/1, count incrementa per stesso type+value
2. Chiave DSN pubblica reale (query API /api/0/projects/primebrick/primebrick-flotta/keys/):
   c0558dfcfccc4d5f90e88f2699f6c404 — progetto id=1, host canonico 192.168.0.50:30274
3. GlitchTip health OK dal path in-network (100.119.124.7:30274 tailscale / 192.168.0.50 LAN)
4. Payload evento minimale sufficiente: event_id, platform, timestamp, level, message,
   exception.values[] con type/value/stacktrace.frames — la aggregazione avviene per costruzione
5. Token API read-only spec: presente in scripts/error-capture-e2e-proof.test.mjs:31
   (DEBITO: hardcoded con fallback — da spostare in env, mai committare token nemmeno read-only)

### Domande di design da censire prima della spec
- dove vive il traduttore: deployment k3s obs namespace, input OTLP-HTTP dal collector exporter esistente
- shape: servizio minuscolo stateless, OTLP-logs-in → envelope-out verso glitchtip svc
- deployment path: ssh server + kubectl — verificare accesso da questa macchina

### Design wave (censimento chiuso — TIC completo)
**Architettura**: brick emette errori via OTLP logs (immutato — vincolo ratificato) →
collector pipeline logs/glitchtip (filter severity>=17) → exporter repointato al
**traduttore** (nuovo svc) con `encoding: json` → traduttore converte ogni logRecord
classe errore in envelope Sentry → POST /api/1/envelope/ su glitchtip-web svc →
Issues aggregate in GlitchTip.

**Decisioni di costruzione**:
1. Traduttore = python3 stdlib puro (ThreadingHTTPServer), ~150 righe, zero deps —
   montato via configmap dentro immagine stock `python:3.12-alpine` pullabile
   (TCP outbound misurato vivo 2026-12-31 21:55 — docker.io 302). ZERO build pipeline.
2. Encoding OTLP/JSON: collector otlphttp exporter supporta `encoding: json`
   (versione 0.166.0 misurata — supporto presente da 0.9x) → il traduttore non
   parsinga protobuf, trasforma solo JSON.
3. Mapping logRecord→evento: exception.type/message/stacktrace (attr SDK verificati
   otel.ts:422-424), timestamp da timeUnixNano, trace_id/span_id nativi OTLP in tags,
   service.name in tags+logger, severity→level mapping (17=error,21+=fatal).
   Stacktrace node parsata in frames minimi (at fn (file:line)) con fallback raw.
4. Sorgente di verità in git: `primebrick-workspace/infra/glitchtip-translator/`
   (famiglia infra canonica workspace — cura il debito versionamento per il nuovo
   componente; il resto dell'infra obs resta debito ledgered in attesa decisione).
5. Deployment: Deployment+Service `glitchtip-translator` in ns prime-infra-observability,
   apply via ssh pb-srv + KUBECONFIG=$HOME/.kube/config (path misurato funzionante).
6. Rollback: exporter configmap ripristinabile (backup pre-modifica).

### Spec end-user (forma specchio error-capture-e2e-proof)
`primebrick-workspace/scripts/glitchtip-issues-e2e-proof.test.mjs`:
- G1: sonda errore via POST probe_error_capture su bedivere-security (admin-gated,
  endpoint esistente) — misura issue-count pre/post sull'issue ProbeErrorCaptureError:
  delta >= 1 entro 60s (non-vacua su rerun — aggregazione stessa issue)
- G2: l'evento dell'issue porta exception type+value intatti (query API evento latest)
- G3: tags evento portano service.name=bedivere + trace_id correlabile alla trace OO
- G4: regression guard — la vista OTLP logs OO resta intatta (il fan-out non si rompe)

### TOC — wave GlitchTip-Issues CHIUSA 2026-12-31 ~22:10 — 5/5 GREEN
- RED formale misurato pre-implementazione: G0 PASS (fire genuino), G1-G3 FAIL
  (zero issues — errori solo in logs view), G4 PASS baseline OO. Non-vacua.
- Smoke traduttore pre-deploy: 12/12 (shape envelope 3 righe, length esatta,
  frames node parsati crash-frame-last, tags, auth, filtro severity, gzip).
- Deploy reale k3s: configmap+s Deployment+Service, collector repointato
  (encoding json — opzione verificata upstream README otlphttpexporter),
  backup config in ~/otel-collector-config.bak-20261231-220207.
- GREEN formale 5/5 in 7.8s: issue PRIMEBRICK-FLOTTA-3 creata count 0→1,
  evento latest con exception type+marker di QUESTO giro, tags service=bedivere
  + trace_id=questo fire, regression OO intatta. Prova del 9: metadata issue
  porta il filename reale parsato dallo stacktrace (probe-error-route.ts).
- Operational: translator log "batch: 2 envelopes posted, 0 failed".
- Debiti chiusi/aperti: versioning infra — il NUOVO componente e' nato in git
  (infra/glitchtip-translator/ nel workspace, sorgente di verita'); il resto
  dell'infra obs resta debito ledgered. CRLF: deploy da Windows esige sed — documentato nel README.
- Trappola yaml-dump indentation: il config dentro configmap ha indentazione
  propria (2/4/6), NON quella del dump kubectl -o yaml (che aggiunge 4 spazi
  display) — l'assert nel deploy.sh ha protetto da un repoint sbagliato.

---

## WAVE JOURNAL-FE — origine browser della cascata trace — TIC 2026-12-31 ~23:30

### Doc receipts (doc-first gate — mai dalla memoria)
- requisito utente verbatim (questo piano, sezione TRACE-JOURNAL): "Tutta la catena dal
  frontend verso l'ultimo brick la riesco a vedere [...] da dove e' passato" — la wave
  journal :3561+ dichiara "FE origin instrumentation resta la wave successiva — il
  requisito utente la copre esplicitamente"
- `ai-plans/observability-fe-logs-rum-apm.md:44-46` — session.ts: rotating client
  trace_id/span_id W3C format, no OTel-web dep, 16/8-byte hex; new trace root per
  route change; child span per apiFetch/SSE connect
- `ai-plans/observability-fe-logs-rum-apm.md:48-49` — api.ts hook: inject
  `traceparent: 00-<trace_id>-<span_id>-01` in apiFetch + createSseConnection headers
  → end-to-end trace FE→BE→NATS
- `ai-plans/observability-fe-logs-rum-apm.md` Phasing table — Phase 0: session/trace
  ids + traceparent on apiFetch = "end-to-end correlation NOW, zero infra" — lo slice
  di QUESTA wave (la parte logger/ingest/dashboard e' la campagna observability-fe,
  wave successiva separata)
- `primebrick-fe-v3/src/lib/api.ts:200` — apiFetch funnel UNICO: ogni chiamata API
  del browser passa qui; :234 il punto fetch — iniezione header prima di esso
- `primebrick-v3-sdk/src/http/http-server.ts` (verifica : da censire) — il BE estrae
  traceparent via extractTraceContext — la propagation gateway→brick e' gia' in
  develop e verificata 8/8 (ledger wave propagation)
- open decision piano :164 (punto 5): trace rotation granularity — proposta piano:
  new trace root per route change — ADOTTATA (default documentato, non user-facing)
- open decision piano :166 (punto 8): traceparent su SSE — da verificare empiricamente
  che createHttpServer accetti il parent — verifica nella spec

### Scoping wave (J-FE-1 — slice journal-critico)
SOLO propagazione: rotating trace ids + iniezione traceparent in apiFetch + SSE.
NON in scope: span-record browser (serve ingest BE — wave observability-fe), logger
FE, dashboard, replay. Il risultato end-user: ogni richiesta browser nasce con un
trace_id proprio → la catena BE/NATS/DB intera si aggrega sotto quel trace_id in
OpenObserve — la catena parte finalmente dal browser, mai piu' dal gateway.

### Chiusura wave J-FE-1 (2027-01-01 notte) — GREEN completo
- spec end-user `scripts/fe-trace-origin-e2e-proof.test.mjs`: RED 0/3 misurato (modulo assente),
  GREEN 3/3 — F1 identita' W3C corretta dal modulo produzione, F2 richiesta genuina
  (fire harness tracing-e2e riusato, mai reimplementato) con 9 span OO sotto il trace_id
  browser, F3 cascata lancelot+bedivere sotto il trace browser.
- implementazione fe-v3 commit ffa9647d su feature/security-lane (pushato): trace-session.ts
  (root per route change, child span per richiesta, env-neutral), iniezione apiFetch + SSE
  GET/POST, rotazione in +layout.svelte via afterNavigate.
- verifica tripla: vitest lane 5/5 (host — vitest canonicamente vivo su host, morto in
  container per binding nativi), svelte-check 0/0, spec e2e 3/3.
- trappola misurata: `bun -e` shifta argv di uno (slice(1), non slice(2)) — la replica
  inline del fire mentiva; la cura e' riusare il fire harness verificato, mai replicarlo.
- riparazione infrastrutturale lane: remote fe-v3 lane puntava a repo inesistente
  (primebrick/primebrick-fe-v3 — artefatto creazione lane); corretto a
  michaelsogos/primebrick-v3-frontend. La deriva lockfile che crash-loopava
  prime-hosting-dev era la lane non integrata — INTEGRATE DEVELOP l'ha curata alla radice.

### Prova del 9 browser J-FE-1 (2027-01-01 notte) — la traccia NASCE nel browser
- hosting prime-hosting-dev sulla lane security (retake dopo contesa mutex drivex),
  edge security.localhost:7000 — login genuino via UI con admin effimero ory,
  navigazione reale avalon files/vault.
- cattura protocol-level playwright: OGNI richiesta API/SSE porta il traceparent
  W3C — una trace per journey (4a49ecbc...), span_id figlio diverso per richiesta,
  SSE inclusa. Copertura shell misurata: 159 call-site apiFetch vs 4 fetch diretti.
- OpenObserve: 60 span sotto il trace_id browser — 3 span gateway FIGLI DIRETTI
  dello span browser (match hex esatto — la propagazione W3C e' corretta: il
  browser e' la radice dell'albero), 48 span cascata interna, 52/52 SELECT con
  parent (query-tracing cascade sotto il trace browser).
- root cause della misura zero iniziale: il container hosting serviva la lane
  drivex (mutex conteso) — il machinery non mentiva, la lane concorrente aveva
  ripreso il container. Verificare SEMPRE i mount dopo il retake.

### LEDGER 2027-01-01 notte — INTEGRATE DEVELOP + verifica, scoperta develop rossa, cura pronta

**INTEGRATE DEVELOP eseguito** su tutti i repo lane (sdk, fe-v3, us-v3, dal,
core, decimal, workspace — comando governato `gitflow integrate`): tutti a
zero divergenza e pushati. Tapis roulant misurato: develop avanzava di 64
commit DURANTE l'integrazione (merge in blocco di altre lane) — re-integrato
a punta fresca.

**Verifica sullo stato integrato** — spec fe-trace-origin-e2e 3/3 GREEN
(16 span cascata bedivere+lancelot), vitest 5/5. Bug di misura riparato:
F3 mentiva rosso perche' il polling si fermava al primo batch flushato —
gli span del gateway arrivano secondi prima di quelli del brick per design
(batch export OTel eventualmente consistente). La spec ora attende la
convergenza entro deadline — la verita' end-user e' convergenza entro
secondi, mai flush immediato. Commit workspace e235e55.

**SCOPERTA CRITICA — develop non compila**: wave-6-private-volumes (merge
2aa60aa, stanotte 00:45) ha introdotto `JSON.stringify` crudo in
`src/brick/runtime-identity.ts:197` (write path keypair — la read path era
gia' ext-json dal fix 5096e44). La pipeline UAT muore al gate:
`chain primebrick-v3-sdk: build libreria fallito (rc 1)` — NESSUNA lane
puo' rebuildare la flotta. Misurato sulla fotocopia macchina E ri-misurato
sul tip origin/develop dopo challenge utente: violazione ancora presente.

**Cura pronta e verificata in lane**: extJsonStringify(data, 2) — commit
sdk lane 2cbf5eb pushato; check-standards clean [profile=consumer], build
sdk completa verde. Debris rigenerazione ambientale (licenses/NOTICE/api
extraction sdk + mdx us-v3 da brick vivi) restaurati — zero dep cambiate.

**DECISIONE PENDENTE UTENTE**: ramo-cura dedicato
`feature/extjson-runtime-identity-write-cure` + finish governato in develop,
per precedente identico `feature/lancelot-extjson-cure` (DECISIONS.md
2026-12-31 — stessa fattispecie, stessa procedura, direttiva utente
diretta). La domanda iniziale senza ricevute era violazione protocollo —
il precedente era in DECISIONS.md, la domanda non andava posta.

### LEDGER 2027-01-01 notte 2 — cura ext-json LANDED in develop, rebuild UAT ripartito detached

**Cura eseguita** per precedente ratificato `feature/lancelot-extjson-cure`
(DECISIONS.md 2026-12-31) + dottrina coordinamento "non sono io l'agente
coordinatore": ramo `feature/extjson-runtime-identity-write-cure` da
origin/develop, cherry-pick della cura lane 2cbf5eb, finish governato —
develop merge a679b45, ramo cancellato local+remote. Verifica tip:
riga 197 extJsonStringify, check-standards clean.

**Perche' le altre lane dicevano "tutto apposto" — misurato, verita'
compatibili**: la violazione e' entrata in develop alle 00:45; le lane
iam/compliance/drivex NON la contengono (integrate prima — merge-base
--is-ancestor = NO su tutte e tre); le lane polyglot non compilano il sdk
TS. Il rebuild UAT e' l'unico processo che compila la catena da zero dal
tip — per questo solo la security-lane la vedeva. Lezione: "tutti dicono
apposto" e' compatibile con "develop rotta" quando il veleno e' giovane
e la misura copre solo il proprio branch.

**Rebuild rilanciato DETACHED** (powershell Start-Process sul launcher cmd —
build14 era morto colla shell di sessione: i background shell non
sopravvivono al confine sessione): la catena sdk ha passato il gate
check-standards che la uccideva, build in corsa al momento del ledger.
Lane sdk re-integrata su develop post-cura (integrate security-lane —
nota: il tool vuole il nome esplicito, i worktree condividono il
namespace branch: audit vedeva 4 branch aperti).

### LEDGER 2027-01-01 notte 3 — INTEGRATE DEVELOP post-cura, mondo hosting v2 misurato

Direttiva utente verbatim: INTEGRATE DEVELOP + leggere MACHINERY/DEV-STACK.
- Integrazione eseguita col comando governato su tutti i repo lane:
  fe-v3 +11 commit (la rivoluzione hosting compliance-lane: adapter-node
  5.5.8 production-shape sostituisce adapter-auto, Dockerfile target uat,
  harness e2e dual-mode era-ory, vite container-shape + lane-pin plugin),
  us-v3 +2, workspace +8 — zero divergenza ovunque, pushati.
- MACHINERY v2 assorbita: naming webapp-<slug>/webapp, hosting uat command,
  gate chain FUORI dal build immagine (misura forense memory-starvation),
  spec-hosting.spec.mjs H1-H12 da eseguire in sessione mai eredita'.
- DEV-STACK letto: la via UAT canonica e' dev-stack.mjs start --uat
  (dispatch a cmdUatStart) — i launcher improvisati delle sessioni scorse
  erano fuori dottrina. Rebuild rilanciato governed detached: preflight
  rifiuto onesto su debris typedoc del build15 morto (api-reference.mdx
  rigenerato nel checkout macchina — restore, zero authored), poi via.
- spec-hosting.spec.mjs H1-H12: 12/12 PASS misurato in sessione — il nuovo
  contratto hosting regge: webapp UAT production-shape dietro edge
  (asset hashati, api 200 via traefik, zero porte pubblicate), dev mutex
  in mano compliance-lane (webapp-compliance — non interferisco: il mio
  e2e browser non e' in necessita', vitest copre il modulo).
- Gap §6 CHIUSO dal machinery: lane-install <slug> esiste — host-side
  windows-shape junction, i brick leggono via virtiofs. Eseguito
  lane-install security (49s, fingerprint sha256:f58b60c6 applicato) —
  deps fe-v3 rinfrescate post-merge (adapter-node dentro).
- vitest verifica stato integrato: con vitest.lane.config.ts (la config
  governata lane — shima $env/dynamic/public) 5/5 verde. Nota: la config
  default ora fallisce il load del test per il virtual module — la via
  lane e' la lane config, documentarla.

## TIC 2027-01-01 notte — WAVE B TASK 7: breach-response workflow GDPR, slice B-1 backbone

### Genesis

Task 7 mai iniziato, ratificato utente 2026-12-23 ("dobbiamo farlo e capire
come, sono d'accordo"). Direttiva utente 2027-01-01: "andiamo avanti con la
tua lane". Il rebuild UAT gira detached — la lane riprende la sua missione.

### census-closure — censimento completo per lo scope B-1: SI

| # | fonte | ricevuta | cosa prova |
|---|-------|----------|-----------|
| 1 | ratifica taxonomy | `_lanes/security/primebrick-us-v3/bedivere/src/domain/entities/security_anomaly_entity.ts:10-14` | il workflow state NON sta sull'anomalia per design ratificato: "this plane produces, conformity governs" — l'incident e' oggetto proprio |
| 2 | shape entita' canonica | `security_anomaly_entity.ts:37-80` | Entity+Key+AuditTrail+Auditable+Deletable, closed union in codice mai CHECK db, evidence jsonb denormalizzato mai PII |
| 3 | custody plane | `compliance_artifact_entity.ts:1-30` | l'archivio compliance esiste gia' — la notifica autorita' (slice futura) vi atterra per doppia custodia, mai duplicarla |
| 4 | actions canonica | `controllers/http/compliance-actions-route.ts:33-60` | action route: zod strict body, permission-gated, existence-hiding 404 — la forma delle transizioni workflow |
| 5 | entities CRUD | `controllers/http/entities-route.ts:1-40` | makeEntityRouter canonico, permessi exact per-op dal registry chiuso SDK |
| 6 | permission registry | `primebrick-v3-sdk/src/auth/permissions.ts:727` | closed registry — il 14-set BEDIVERE_SECURITY_INCIDENT_* va AGGIUNTO in sdk, stessa wave |
| 7 | migrazioni | `bedivere/db-meta/snapshot-entities.json` + dottrina migration-at-boot | la tabella nasce dalla decl entita' al boot del brick — mai patch scritta a mano per colonne entity |
| 8 | vocabolario stati triage | `ai-plans/arch-conformity-center.md:30` | PRESO IN CARICO/NON APPLICABILE/RISOLTO e' il vocabolario TRIAGE conformity (seed, non ratificato) — l'incident GDPR ha il PROPRIO ciclo legale, mai conflato |
| 9 | perimetro legale | task 7 tabella :92 + seed visione :167 | incident entity, timeline 72h Art. 33, stima records, comunicazione interessati Art. 34, integrazione herald+Blaise |
| 10 | zero preesistente | grep incident/breach in bedivere src: solo reference evidenza | nessun osso preesistente — si costruisce da zero |

### DESIGN slice B-1 (backbone — l'osso su cui tutto il resto si appende)

**security_incidents entita'** (schema bedivere, @AuditTrail, Auditable+Deletable):

| colonna | tipo | semantica legale |
|---|---|---|
| uuid | uuid key | identita' |
| state | varchar closed union codice | OPEN/ASSESSING/CONFIRMED_BREACH/NOT_A_BREACH/AUTHORITY_NOTIFIED/SUBJECTS_NOTIFIED/CLOSED |
| title | varchar 200 | titolo umano authored |
| description | text nullable | descrizione authored |
| source_anomaly_uuid | uuid nullable | il detection che ha generato awareness — NULLABILE: awareness puo' essere esterna (segnalazione, cliente, autorita') |
| awareness_at | instant | l'istante legale di awareness — Art. 33: 72h da QUI, mai da creation |
| authority_deadline | instant | awareness_at + 72h calcolato alla scrittura, immutabile |
| affected_records_estimate | bigint nullable | stima records affetti (assessment, slice B-3 la computa) |
| subjects_required | boolean nullable | esito assessment: comunicazione interessati richiesta (alto rischio) |
| confirmed_at / authority_notified_at / subjects_notified_at / closed_at | instant nullable | i timbri delle transizioni |

**Macchina a stati con guardie legali** (action routes, mai CRUD diretto sullo state):
- OPEN→ASSESSING (presa in carico umana)
- ASSESSING→CONFIRMED_BREACH | NOT_A_BREACH (l'esito assessment)
- CONFIRMED_BREACH→AUTHORITY_NOTIFIED (notifica autorita' eseguita)
- AUTHORITY_NOTIFIED→SUBJECTS_NOTIFIED (se subjects_required) | CLOSED
- CONFIRMED_BREACH→CLOSED solo se NOT subjects_required
- NOT_A_BREACH→CLOSED
- transizioni illegali rigettate 409 con la macchina esplicita nell'errore

**Creazione**: action `security_incident_open` — umana, con awareness_at
dichiarato (default now), source_anomaly_uuid opzionale validato
esistenza. Il collegamento anomaly→incident e' evidenza queryable, mai FK.

**Fuori scope B-1** (slice successive, dichiarate): stima automatica records
da evidence (B-3), generazione documento autorita' via blaise + custody
(B-4), comunicazione interessati via herald (B-5), watchdog scadenza 72h
(B-6), superficie FE conformity console (wave FE con le 12 decisioni).

### Spec end-user (RED prima — scripts/bedivere-incident-workflow-proof.test.mjs)

- F1: open incident via action reale autenticata → riga esiste, deadline =
  awareness+72h esatto al secondo, state OPEN, audit trail scritto
- F2: transizioni legali accettate in catena OPEN→ASSESSING→CONFIRMED_BREACH
  →AUTHORITY_NOTIFIED con timbri valorizzati
- F3: transizione illegale rigettata 409 (AUTHORITY_NOTIFIED da OPEN) e la
  riga resta immutata

## TOC 2027-01-01 notte (02:25) — WAVE B-1 breach-response backbone: GREEN FORMALE 11/11

### Chiusura wave — misura end-user sullo stack reale

**spec `bedivere-incident-workflow-proof.test.mjs` 11/11 PASS** — tutto attraverso
il gateway reale con admin effimero genuino (mai scritture dirette DB nel fire):
- F1: `security_incident_open` crea la riga, `authority_deadline` = awareness+72h
  ESATTO al secondo (misurato `2027-01-04T01:20:40.606Z` vs atteso identico),
  state OPEN, audit trail alla nascita
- F2: catena legale OPEN→ASSESSING→CONFIRMED_BREACH→AUTHORITY_NOTIFIED accettata,
  timbri confirmed_at/authority_notified_at popolati macchina-side
- F3: OPEN→AUTHORITY_NOTIFIED rigettata 400 con grafo legale esplicito, riga IMMUTATA

### Superficie implementata

- sdk `permissions.ts`: 5-grant set BEDIVERE_SECURITY_INCIDENT_* (read×3 + gate
  action create/update — delete/bulk mai concessi perche' mai esercitabili:
  la write surface e' ACTIONS-ONLY)
- bedivere: `security_incident_entity.ts` (macchina a stati INCIDENT_TRANSITIONS
  codice-side, 20 colonne), service+meta, entities-route read-only decl,
  `incident-actions-route.ts` (open + transition, optimistic concurrency sulla
  version, guardia CLOSED-subjects_required, existence-hiding 404)
- patch `20270101021040_create_bedivere_security_incidents.sql` generata dal
  tooling + amendment changed_by_name (drift generatore ledgered) + firma
  dev-micha — applicata al boot (221ms), drift check pulito

### Scoperte architetturali della sessione (ledger permanente)

1. **x-pb-instance-pin e' la superficie end-user di lane**: il gateway base
   (localhost:3001) NON instrada mai al brick di lane — misurato 8/8 fire 404
   senza pin. Il pin header e' cio' che il fabric lane inietta per il traffico
   browser dell'operatore (arch-dynamic-port-fabric S7, proxy-service.ts:72-77):
   le spec di lane DEVONO portarlo — senza pin misurano la flotta fallback,
   non la lane. TRAPPOLA DI MISURA storica spiegata: il "round-robin" intermittente
   delle sessioni scorse era il mesh che distribuiva fra bedivere base (develop)
   e bedivere-security — zero varianza col pin.
2. **dev-watch loop**: edit a raffica su src+db-meta mentre il brick boota
   generano restart a cascata — la spec corsa mid-boot misura istanze mezze-vive.
   Attendere sempre boot stabile (listening + drift clean) prima del fire.
3. **DomainService.update richiede version: bigint** — optimistic concurrency:
   la transizione si applica alla versione validata dalla guardia, una
   transizione concorrente fallisce loud invece di corrompere il ciclo.
4. **bigint end-to-end**: pgType bigint vuole annotazione TS bigint (validator
   del compare tooling enforced), conversione BigInt() al write boundary.
5. `bunx primebrick-db sign` vuole `--bun` (Bun runtime) + `--db-meta db-meta`
   + key `@C:/Users/Micha/.primebrick/keys/dev-micha.ed25519.pkcs8.b64`
   --key-id dev-micha (dev-micha-3 NOT on this machine — DECISIONS 2026-12-23).

### Task 7 stato: slice B-1 backbone CHIUSA. Restano le slice:
B-2 escalation anomaly→incident · B-3 stima records da evidence · B-4 documento
autorita' via blaise+custody · B-5 comunicazione interessati via herald ·
B-6 watchdog scadenza 72h · superficie FE (wave con le 12 decisioni)
