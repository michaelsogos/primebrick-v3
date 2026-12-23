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

## Status: ⚪ SEED+TIC — evidenze censite e direttive utente ledgered; in attesa della ratifica sul perimetro SIEM — Plan date: 2026-12-23 12:10 UTC / 13:10 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Censimento evidenze (export chokepoint, auth_events, herald rules, conformity vision, OTel, job machinery, verità F1) | ✅ done | 2026-12-23 | census-closure sotto — completo: sì |
| 2 | DECISIONE UTENTE — perimetro SIEM interno vs responsabilità esterna (domanda posta in chat con ricevute) | ⏳ not done | — | proposta in § Perimetro proposto |
| 3 | TIC detection job — pattern chiusi (spraying, scraping cadence, mass-export) su auth_events/audit + indice ip (link rows 6/8 bruteforce) | ⏳ not done | — | dopo ratifica perimetro |
| 4 | TIC export alerting — emissione evento export-performed con row count nel chokepoint `streamEntityExport` + soglia 250 come regola di allarme — MAI tetto righe (ratificato) | ⏳ not done | — | dopo ratifica perimetro |
| 5 | TIC breach-response workflow GDPR — incident entity, timeline 72h Art. 33, stima records affetti, comunicazione interessati Art. 34, integrazione herald+Blaise | ⏳ not done | — | after TIC conformance-center coordination |
| 6 | Coordinamento conformity-center — gli allarmi vivono nella superficie ratificata là (workflow stati); questo piano produce eventi/regole | ⏳ not done | — | mai duplicare la superficie |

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

## Perimetro proposto — risposta alla domanda SIEM (da ratificare, mai implementare prima)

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

- **Opzione A (consigliata)**: perimetro come sopra — detection chiusa + alerting + breach workflow dentro; SIEM/SOC fuori. Costo contenuto, copre il caso Unieuro (detection + risposta), nessuna duplicazione.
- **Opzione B**: solo emissione eventi + niente detection interna — tutto alla SIEM del deployer. Costo minimo ma il deployer medio non ha SIEM: gli allarmi non suonerebbero mai per la maggior parte delle installazioni. Il caso Unieuro resta scoperto.
- **Opzione C**: SIEM interno completo — sconsigliata: costo enorme, duplica OTel-backend, scope infinito, distrae dal prodotto.

---

## Note di coordinamento (binding)

- Le rows 6/7/8 bruteforce RESTANO nel loro piano (direttiva separati-e-collegati): questo piano le cita come dipendenza — la detection su auth_events è il primo rivelatore dell'insieme chiuso.
- La superficie allarmi NON si disegna qui: è conformity-center ratificata. Qui si produce ciò che quella superficie mostra.
- Push notification: se il perimetro ratificato include alerting in-app/push, serve il driver — aprire la conversazione nel piano notification-system o in uno nuovo, mai implementare qui.
- R.2 endpoint security compliance-campaign ("il nostro compito è dare una soluzione perfetta e non fare endpoint security") NON è in tensione: questo piano è detection/response applicativo, non endpoint security di rete.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
