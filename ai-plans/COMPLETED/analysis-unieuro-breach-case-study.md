# Analysis — Unieuro Club breach case study applied to Primebrick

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

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-workspace/ai-plans/_template.md:26-37` | DOC RECEIPTS + VERIFICATION LEDGER obbligatori prima di agire | questo piano li compila prima della sintesi |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md` §1-2 | piani nel workspace, mai nei repo; onestà degli stati; tabella task aggiornata ogni sessione | la tabella sotto riflette lo stato reale, incluse le correzioni row 18/19 del bruteforce-plan |
| `primebrick-be-v3/docs/ai/workflow.md` (canonico) | ogni claim di stato porta file:line; la negazione dichiara il perimetro di ricerca | la chiusura censimento sotto elenca TUTTE le fonti con ricevute file:line e i perimetri delle assenze |
| `primebrick-us-v3/lancelot/src/modules/auth/services/auth-session.service.ts:523-531` | `casdoorAuthError` fa `void errorText` e risponde 401 byte-uniforme "Invalid credentials" | prova che l'oracolo di enumerazione login è CHIUSO (correzione rispetto alla bozza thread 3) |
| `primebrick-be-v3/src/modules/mcp/oauth/oauth-transaction.service.ts` (file esistente) + commit BE `ebe2763` / FE `d7e28a87` | lo store transazionale Redis fail-closed per MCP OAuth è implementato e pushato | prova che l'exploit OAuth row-19 è CHIUSO — la riga di tabella bruteforce era stale |
| `primebrick-v3-sdk/src/http/rpc-router.ts:637` | enforcement rate-limit attivo SOLO su `trafficClass === "auth-public"` | prova live-code del debito Surface-2: la superficie autenticata non è throttled |
| `primebrick-v3-sdk/src/http/rpc-router.ts:540-544` | warn boot "traffic rate-limit class derived but enforcement is deferred in Phase 1" per authed/internal/webhook | la deriva è visibile a boot, non un bypass invisibile — ma la protezione non esiste |
| `primebrick-v3-sdk/src/http/rpc-router.ts:709-714` | errore consume → "request allowed fail-open" con security_event log | il rate-limit auth-public degrada a illimitato se Redis/config fallisce (dottrina fail-open deliberata) |
| `primebrick-v3-sdk/src/http/traffic/rate-limit.ts:270-341` | doppio bucket IP+user; reward cancella SOLO il bucket user; escalation IP [steps] via Lua | il ceiling IP è assoluto per route-pattern (50/300s), quello user si resetta ai successi |
| `primebrick-v3-core/src/list.ts:8` | `PAGE_SIZE_MAX = 250` | ceiling paginazione fail-closed (reject, mai clamp silenzioso) |
| `primebrick-dal-v3/src/entity/entity-service.ts:2047-2073` | `async *stream(q)` con `stream: true` senza ceiling; commento verbatim "exports carry plaintext for granted users" | il canale export è unbounded e decifra al bordo — l'analogo Primebrick preciso del canale di scraping Unieuro per sessioni legittime/compromesse |
| `primebrick-v3-sdk/src/http/entity-router.ts:532-556` | `stripSecuredForUser`: piece 8.3 — il `*` super-wildcard e is_admin NON onorano MAI il namespace fieldsecurity; grant assente → proprietà RIMOSSA dal wire | anche una system-key god-mode leaked non decifra colonne FLE senza grant espliciti `fieldsecurity.{entity}.{col}.read` |
| `primebrick-v3-sdk/src/http/entity-router.ts:558-590` | `stripSecuredAuditDeltasForUser` — i delta audit delle colonne secured collassano a change-object vuoti senza grant | la storia versioni non leak-a valori secured |
| `primebrick-v3-sdk/src/http/entity-router.ts:830,846-856` | route `${base}/export` con asse `fieldsecurity.{entity}.{col}.export` separato (piece 8.5) | read ≠ export sono assi ortogonali di grant |
| `primebrick-us-v3/lancelot/src/modules/auth/user_profile_entity.ts:46-122` | user_profile: tutte colonne `@Column` plain (email, display_name, idp_*, roles jsonb, avatar) — ZERO `@FieldSecured` | l'unico store mass-PII della piattaforma NON protetto da FLE |
| `primebrick-be-v3/src/modules/auth/auth_event_entity.ts:51-80` | `@Retention("12 months")` su event_at; `failure_reason` preservato; attempted_username/ip_address/user_agent colonne | piano audit immutabile con vera ragione dei fallimenti + retention governed |
| `primebrick-us-v3/crm/src/domain/entities/customer_entity.ts:118-131` | `email`/`tax_code` `@FieldSecured({hot:true, personal_data:true})`; `display_name` plaintext deliberato (pseudonimo informale, :61) | nel CRM le PII di contatto sono ciphertext-at-rest, il nome visualizzato no per design |
| `primebrick-us-v3/lancelot/src/modules/proxy/proxy-service.ts:287-365` | serializzazione AuthUser in header sealed + `internalFetch` firmato; streaming SSE/attachment con teardown propagato | il proxy è dumb plumbing autenticato: identità sealed, mai cleartext interno riusabile |
| `primebrick-workspace/ai-plans/security-auth-bruteforce-hardening.md` task table rows 6/7/8/13/17 | detection pipeline, alerting, indice ip, Surface-2 enforcement, budget numerici — tutti ⏳ not done | i debiti di detection/enforcement citati dallo studio sono censiti e aperti nel loro piano madre |
| `primebrick-workspace/ai-plans/security-auth-bruteforce-hardening.md` § TOC row 19 verdict GREEN 2026-12-10 | exploit MCP OAuth chiuso: spec GREEN 5/5, prova del 9 browser end-user completata, commit pushati | la tabella task row 18/19 è STALE — il corpo del piano prova l'esecuzione; questo studio cita il corpo |
| `primebrick-workspace/ai-plans/arch-conformity-center.md:71` | Status ⚪ SEED — conformity center non implementato | nessun workflow incident/breach-notification di prodotto esiste oggi |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-22/23 (thread 1-2) | web research multi-fonte caso Unieuro (tecnoandroid, tomshw, batista70phone, pryv.ai, leaked.fyi) + EUR-Lex/EDPB Art. 33/34 | ✅ fonti convergenti | finestra 15-17 dicembre, enumerazione automatizzata endpoint integrazione e-commerce↔loyalty, PII anagrafiche+punti, no password, Garante notificato | sintesi |
| 2026-12-22/23 (thread 3) | censimento exposure gateway: proxy.router.ts /svc wall + eccezioni exact-path; route-gate boot refusal; provenance interna HMAC/sealed; api_keys SHA-256 + is_system | ✅ censito | ricevute in § fonti Primebrick sotto | sintesi |
| 2026-12-22/23 (thread 3-4) | censimento FLE/CRM: customer email/tax_code secured hot; crm-customer-secured-search.spec GREEN (frammento email cifrata trova 1/393); query-oracle fleAssertNoSecuredQueryRefs | ✅ censito | ricevute sotto | sintesi |
| 2026-12-22/23 (thread 4) | config live system.config_entries: ip 50/300s, user 5/300s block 900, escalation [60,300,900,3600] reset 86400, behind_reverse_proxy=false | ✅ letto live | query psql dev DB | sintesi |
| 2026-12-22/23 (thread 4) | telemetry keys (telemetry_enabled/otel_*) NON seeded in dev DB | ✅ assenza con perimetro | query psql su system.config_entries — perimetro: dev DB seed | sintesi |
| 2026-12-23 11:00 UTC | git log ebe2763 (BE) + d7e28a87 (FE) + esistenza oauth-transaction.service.ts | ✅ exploit OAuth CHIUSO | commit presenti, file presente, corpo bruteforce-plan § TOC row 19 GREEN 5/5 + prova browser | correzione report |
| 2026-12-23 11:05 UTC | lettura rpc-router.ts:480-716 + rate-limit.ts completo | ✅ Surface-2 non enforced + fail-open confermati in live code | solo auth-public consume; authed/internal/webhook derivano e passano; errori → fail-open loggato | report |
| 2026-12-23 11:10 UTC | entity-service stream dal-v3:2047-2073 + export route entity-router:830 | ✅ canale export unbounded plaintext confermato | commento verbatim nel codice | report |
| 2026-12-23 11:15 UTC | stripSecuredForUser entity-router:532-590 + piece 8.3 | ✅ `*`/admin mai onorano fieldsecurity | filtro esplicito `p !== "*"` prima del check | report |
| 2026-12-23 11:20 UTC | user_profile_entity.ts colonne | ✅ zero @FieldSecured, email/display_name plaintext | grep colonne :46-122 | report |
| 2026-12-23 11:20 UTC | auth_event_entity.ts:51-80 retention 12 mesi + failure_reason | ✅ audit plane immutabile con vera ragione | `@Retention("12 months")` | report |
| 2026-12-23 11:25 UTC | customer_entity.ts:118-131 FLE + conformity-center ⚪ SEED + assenza piani backup/DR in ai-plans | ✅ stato censito | grep + status line plan | report + sintesi chat |
| 2026-12-23 11:30 UTC | scrittura piano + report chat italiano + commit/push workspace | ✅ done | questo file + report in chat + commit plan() path-scoped | decisioni utente |

## Status: ✅ COMPLETATO — analisi consegnata in chat (deliverable chiuso); le tre decisioni di programma della Part E sono re-homed in tech-debt-register #21/#22/#23 come decisioni utente aperte (censimento chiusura lane 2027-01-01) — archiviato

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Raccolta fonti pubbliche verificabili sul caso Unieuro | ✅ done | thread 1-2 | fonti convergenti multi-source + testo GDPR primario |
| 2 | Censimento documenti/codice/runtime Primebrick (exposure, rate limiting, GDPR, FLE, auth, gateway, detection, notifica) | ✅ done | thread 3-4 + 2026-12-23 | chiusura censimento sotto — "censimento completo: sì" |
| 3 | Piano di studio con doc receipts, censimento chiuso, evidenze e gap | ✅ done | 2026-12-23 | questo file |
| 4 | Verifica nel codice dei punti architetturali citati | ✅ done | 2026-12-23 | ledger sopra — incluse 2 correzioni su righe stale (R18, row19) |
| 5 | Report in chat con impatto pratico e next step | ✅ done | 2026-12-23 | consegnato in italiano, next-step first |
| 6 | Ledger, commit path-scoped e push primebrick-workspace | ⏳ not done | — | ultimo passo del turno |
| 7 | DECISIONE UTENTE — priorità dei 3 fronti aperti | ⏳ partial | 2026-12-23 | risposte arrivate: export alerting SÌ/no-ceiling, breach workflow SÌ, perimetro SIEM attesa ratifica — esecuzione in `arch-security-detection-alerting-breach-response.md` |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Chiusura censimento — censimento completo: SÌ

### Fonti pubbliche Unieuro (task 1)
- tecnoandroid.it/news/unieuro-attacco-hacker-…-2038946 — tecnica "tutt'altro che sofisticata… efficace quando trova un servizio esposto e poco protetto"; finestra 15-17 dicembre 2026; strumenti automatizzati contro il servizio IT che connette e-commerce ↔ gestione carta fedeltà.
- tomshw.it (23/12/2026), batista70phone.com, pryv.ai guide, leaked.fyi/breach/unieuro-club-2026 — convergenti su: dati nome/cognome/data nascita/numero+stato carta/saldo punti; password NON compromesse; reset precauzionale forzato; ~2M clienti Unieuro Club attivi; Garante notificato (Art. 33); servizio bloccato; denuncia penale annunciata.
- EUR-Lex GDPR Art. 33/34 + EDPB guidelines — notifica autorità 72h; comunicazione interessati se rischio alto "without undue delay"; Art. 34(3)(a): esenzione comunicazione se dati resi inintelligibili (es. cifrati) — rilevanza diretta per FLE.

### Fonti Primebrick — ricevute file:line per claim
| claim | ricevuta |
|---|---|
| superficie pubblica = solo gateway; `/svc/:serviceCode/*` dietro `rbacHandler([Permission.AUTHENTICATED_USER])` | `primebrick-us-v3/lancelot/src/controllers/http/proxy.router.ts` (census thread 4: eccezioni exact-path = S3 SigV4 `/svc/:serviceCode/s3*` self-authenticating + 3 path capability avalon download/upload/share con token 256-bit verificati fail-closed service-side) |
| microservizi mai esposti su HTTP pubblico | dottrina microservice-anatomy (docs us-v3); il proxy è l'unica porta |
| route-gate: boot RIFIUTATO se una route non è factory-governed o opt-out dichiarato con motivo | `enforceRouteGate` — census thread 4 |
| RBAC default-deny declare-first; `customer.export` foglia distinta; campo traffic obbligatorio su auth-public body-capable | `primebrick-v3-sdk/src/http/rpc-router.ts:562-585` |
| enforcement rate-limit SOLO auth-public | `primebrick-v3-sdk/src/http/rpc-router.ts:637` + deferred warn `:540-544` |
| fail-open deliberato su errore store/config | `primebrick-v3-sdk/src/http/rpc-router.ts:709-714` |
| meccanica dual-bucket: IP ceiling assoluto, user bucket con success-reward, escalation IP progressiva | `primebrick-v3-sdk/src/http/traffic/rate-limit.ts:270-341` |
| config live dev: ip 50/300s, user 5/300s block 900s, escalation [60,300,900,3600] reset 86400, behind_reverse_proxy=false, trusted_proxies vuoto | query psql `system.config_entries` dev DB (thread 4) |
| paginazione fail-closed: ceiling 250, reject mai clamp | `primebrick-v3-core/src/list.ts:8` + DAL `coercePageSize` throw `PageSizeExceededError` |
| export stream unbounded + decifra al bordo | `primebrick-dal-v3/src/entity/entity-service.ts:2047-2073` |
| stripping wire secured: `*`/is_admin MAI onorano fieldsecurity | `primebrick-v3-sdk/src/http/entity-router.ts:532-556` (piece 8.3 verbatim) |
| stripping delta audit stessa dottrina | `primebrick-v3-sdk/src/http/entity-router.ts:558-590` |
| asse export separato `fieldsecurity.{entity}.{col}.export` | `primebrick-v3-sdk/src/http/entity-router.ts:846-856` |
| query-oracle: filtri/sort su colonne secured in SQL proibiti; hot-secured valutate in RAM owner-process | `primebrick-dal-v3/src/entity/query-builder.ts:45-56,525-529` (fleAssertNoSecuredQueryRefs) |
| ricerca end-user su ciphertext funziona via indice RAM | `crm-customer-secured-search.spec.ts` GREEN — frammento email cifrata trova 1 row di 393 |
| login byte-uniform anti-enumerazione | `primebrick-us-v3/lancelot/src/modules/auth/services/auth-session.service.ts:523-531` + `auth-uniform-responses.spec.ts` 9/9 GREEN (bruteforce-plan ledger R18 2026-12-10) |
| webauthn begin conia opzioni finte ben-formate per utenti inesistenti | bruteforce-plan § R18 ledger |
| vera ragione fallimento preservata in audit plane | `primebrick-be-v3/src/modules/auth/auth_event_entity.ts` failure_reason + immutabilità (no deleted_at/version — è essa stessa audit log) |
| retention audit/auth_events 12 mesi partitioned, override governed | `primebrick-be-v3/src/modules/auth/auth_event_entity.ts:60` `@Retention("12 months")` + `primebrick-dal-v3/src/dal/partition-maintenance.ts` |
| MCP OAuth exploit CHIUSO | commit BE `ebe2763`, FE `d7e28a87`; `primebrick-be-v3/src/modules/mcp/oauth/oauth-transaction.service.ts`; bruteforce-plan § TOC row 19 GREEN 5/5 + prova browser end-user |
| FLE CRM: email/tax_code ciphertext-at-rest hot | `primebrick-us-v3/crm/src/domain/entities/customer_entity.ts:118-131` |
| display_name customer plaintext deliberato | `customer_entity.ts:61` (pseudonimo informale) |
| customer_contact value+label secured hot; customer_consent ip/user_agent secured opaque; local_address street…lat/lng secured hot | census FLE thread 3-4 (entità crm) |
| FLE live: 760 righe ciphertext, rotation gen-4 provata | FLE plan ledger (M2/M5/M6/M7/M8/M9 done) |
| user_profile interamente plaintext | `primebrick-us-v3/lancelot/src/modules/auth/user_profile_entity.ts:46-122` |
| user_profile read-only via `/api/v1/entities/user_profile` dietro USER_PROFILE_READ_ALL/READ_SINGLE/READ_AUDIT; mutazioni solo `/api/v1/auth/users` con permessi dedicati | census thread 4 |
| api_keys: SHA-256 hash storage, per-key permissions, is_system → `*` — MA `*` non onora fieldsecurity | census thread 3-4 + entity-router.ts piece 8.3 |
| provenance interna: HMAC per-servizio vault-derived su HTTP (method+path+timestamp+nonce+body-hash), sealed envelopes NATS, AES-GCM su x-user-* headers, nonce replay protection Redis SET NX PX fail-closed | census thread 4 (arch-internal-trust-and-transports) |
| zero campi birth/loyalty/points/card nel data model | census thread 4 — perimetro: grep su tutti gli schemi entità; unici match rate-limit "points" e polygon SVG avatar (non correlati) |
| herald = servizio notifiche email multi-provider con outbound domain policy | `primebrick-us-v3/herald/src/services/email-service.ts` |
| conformity center non implementato | `primebrick-workspace/ai-plans/arch-conformity-center.md:71` ⚪ SEED |
| detection pipeline scraping/bruteforce NON esistente | bruteforce-plan rows 6/7/8 ⏳ (job aggregazione, alerting channel, indice auth_events(ip_address,event_at)) |
| Surface-2 + budget numerici NON esistenti | bruteforce-plan rows 13/17 ⏳ + live code rpc-router |
| telemetry/OTel non seeded in dev | query psql system.config_entries dev DB (thread 4) — chiavi telemetry_enabled/otel_* assenti |
| backup/DR: nessun piano/infra censito | perimetro: ai-plans grep backup/dr/disaster = zero risultati; nessun doc dev-guide dedicato |

### Perimetri di negazione (R4)
- "nessun workflow breach-notification": perimetro = herald/src, be-v3/src grep breach/incident; arch-conformity-center.md status ⚪ SEED; nessun altro modulo candidato censito in us-v3 (avalon/avscan/boilerplate/chancellor/crm/galahad/herald/kay/lancelot/nimue/waker).
- "nessun backup/DR": perimetro = ai-plans listing + dev-guide indexes; NON verificato livello infrastruttura deployer (fuori scope codice piattaforma — il deployer può avere backup propri, la piattaforma non li governa).
- "telemetry dormiente": perimetro = dev DB seed. In produzione il deployer PUÒ configurare OTel (config_entries governed) — l'assenza è del default dev, non della capability.
- "zero campi loyalty/birth": perimetro = entità censite in lancelot/crm/herald/avalon/chancellor domain folders.

---

## Part A — Il caso Unieuro: fatti tecnici chiusi

1. **Finestra**: 15-17 dicembre 2026 (2-3 giorni di scraping prima del blocco).
2. **Vettore**: strumenti automatizzati contro UN servizio di integrazione esposto — quello che connette l'e-commerce al sistema di gestione della carta fedeltà. Enumerazione massiva (scraping) di record clienti. Tecnica "tutt'altro che sofisticata" — efficace perché il servizio era esposto e poco protetto.
3. **Dati sottratti**: nome, cognome, data di nascita, numero e stato carta fedeltà, saldo punti. Password NON compromesse (reset precauzionale forzato comunque).
4. **Scala**: non dichiarata; bacino ~2M clienti attivi Unieuro Club.
5. **Risposta**: notifica Garante ex Art. 33, blocco del servizio, denuncia penale. Rischio residuo utenti = phishing personalizzato.
6. **Angolo GDPR rilevante**: Art. 34(3)(a) — la comunicazione agli interessati NON è richiesta se i dati erano resi inintelligibili ai non autorizzati (es. cifratura). È l'aggancio normativo diretto del valore FLE.

## Part B — Lo stesso attacco contro Primebrick: cosa regge PER COSTRUZIONE

Mappatura del pattern Unieuro (servizio integrazione esposto → enumerazione automatizzata → esfiltrazione massiva PII) sulle difese Primebrick:

1. **Superficie esposta ridotta al solo gateway** — i microservizi non rispondono su HTTP pubblico; tutto passa da `/svc/:serviceCode/*` dietro AUTHENTICATED_USER. Le uniche eccezioni exact-path sono self-authenticating (S3 SigV4) o capability-token 256-bit fail-closed (avalon share). Un "endpoint di integrazione dimenticato aperto" non può esistere senza che il boot stesso si rifiuti (route-gate) o senza una dichiarazione esplicita `auth:"public"` con campo traffic obbligatorio.
2. **Enumeration non-autenticata inesistente** — non c'è nulla di enumerabile senza sessione: la lista entità è dietro login. L'attaccante esterno anonimo può solo colpire le route auth-public (login/otp/oauth), che sono l'UNICA classe con rate-limit enforcement attivo (IP 50/300s hard ceiling + escalation progressiva 60→3600s, user 5/300s con block 900s e success-reward).
3. **Anti-enumerazione identità byte-uniform** — login/welcome/webauthn rispondono byte-identico per utente esistente/inesistente/bloccato (R18 verificato live); webauthn conia opzioni finte ben-formate. L'oracolo "questo utente esiste?" è chiuso.
4. **Paginazione fail-closed** — una singola pagina non può mai superare 250 righe (reject, non clamp): il costo-per-riga dell'esfiltrazione via list resta alto anche per una sessione valida.
5. **FLE: ciphertext-at-rest sulle PII CRM** — email/tax_code/indirizzi/contatti/consensi sono cifrati per-colonna con grant read/export ortogonali. Punto chiave piece 8.3: nemmeno una chiave di sistema god-mode (`*`) o un admin possono leggere quei valori senza grant espliciti fieldsecurity — il wire li RIMUOVE. Art. 34(3)(a) diventa una posizione argomentabile per le colonne secured anche in caso di esfiltrazione del DB.
6. **Query-oracle chiuso** — filtri/sort SQL su ciphertext proibiti per costruzione (throw); la ricerca avviene nell'indice RAM del processo owner. Non si può "cercare dentro" i dati cifrati dall'esterno.
7. **Trasporto interno proof-of-possession** — traffico interno sniffato non yield nulla di riusabile (HMAC per-servizio, nonce anti-replay, identità sealed AES-GCM): il movimento laterale dentro la VLAN non scala a esfiltrazione.
8. **Audit plane immutabile** — auth_events registra la VERA ragione di ogni fallimento (anche quando il wire è uniforme), con IP e user-agent, retention 12 mesi. La superficie investigativa esiste per costruzione.
9. **Session-theft precondition MCP OAuth CHIUSA** — l'exploit end-to-end dimostrato (RED 4/5: token vittima ottenibile) è stato chiuso il 2026-12-10 con store transazionale server-side fail-closed, PKCE S256 obbligatorio, binding client/redirect/verifier/subject, consumo atomico monouso; spec GREEN 5/5 + prova browser end-user.

## Part C — Cosa NON regge / debiti aperti (la risposta onesta)

1. **Surface-2: la superficie AUTENTICATA non è throttled** — il caso Unieuro nella sua forma Primebrick: una sessione legittima compromessa (o un insider, o una api-key leaked) può enumerare list/export senza alcun rate-limit. Le classi authed/internal/webhook derivano ma passano illimitate (rpc-router.ts:637 — enforcement solo auth-public; warn boot visibile). I budget numerici non esistono nemmeno come config seeded. Debiti censiti: bruteforce-plan rows 13/17.
2. **Il canale export è unbounded per costruzione** — `stream()` bypassa la paginazione interamente (by design, per export legittimi) e decifra al bordo per i granted: "exports carry plaintext for granted users". Per una sessione con grant `customer.export` + fieldsecurity export, l'intera tabella clienti esce in plaintext in un solo stream. È il canale di scraping perfetto — legittimo per design, indistinguibile da un attacco senza detection.
3. **Detection pipeline inesistente** — nessun job aggrega auth_events per rilevare spraying/scraping (row 6), nessun canale alerting deciso (row 7), manca persino l'indice DB per le query di detection (row 8). Unieuro non ha visto nulla per 2-3 giorni; Primebrick oggi non vedrebbe nulla affatto — non per carenza di dati (auth_events li ha) ma per carenza del pipeline che li legge. Anche la telemetry OTel è dormiente nel dev default.
4. **Nessun workflow breach-notification di prodotto** — il conformity center è ⚪ SEED. Herald può tecnicamente spedire email, ma non esiste il flusso governed "incident → valutazione → notifica autorità 72h → comunicazione interessati" che il GDPR richiede. In caso di breach reale la risposta sarebbe interamente manuale.
5. **user_profile è l'unico store mass-PII non FLE-protetto** — email e nomi degli utenti piattaforma in plaintext. Richiede il grant USER_PROFILE_READ_ALL (quindi non anonimo), ma una volta ottenuto è mass-enumerabile senza throttling (Surface-2) e leggibile in chiaro.
6. **Fail-open del rate-limit** — se Redis/config fallisce, anche la protezione auth-public degrada a illimitato (loggato come security_event, ma nessuno lo legge senza detection pipeline — vedi punto 3).
7. **Backup/DR non governati dalla piattaforma** — nessun piano censito; rilevanza breach: la valutazione dell'estensione di un'esfiltrazione e la capacità di recovery dipendono interamente dal deployer.
8. **Debito copy MCP consent (minore)** — la consent page mostra copy semanticamente inaccurata su transazione invalida; comportamento security corretto, fix copy rinviato.

## Part D — Correzioni di censimento emerse in QUESTO turno (2026-12-23)

1. **CORRETTO il thread-4 summary sulla riga 19**: il summary diceva "exploit OAuth PROVEN UNPATCHED — attende PROCEED utente". FALSO: la riga di tabella era stale; il corpo del bruteforce-plan documenta implementazione completata, pushata e verificata (GREEN 5/5 + prova browser) il 2026-12-10. Le commit esistono nei repo. Questo elimina il finding più severo della bozza — la session-theft precondition dimostrata non esiste più.
2. **Confermata la riga 18 stale allo stesso modo**: login byte-uniform è live (già noto dal thread 4).
3. **Pattern lesson**: la tabella task del bruteforce-plan ha almeno 2 righe stale su 19. Le righe 13/17/6/7/8 sono state verificate contro il live code prima di essere citate come debiti — rpc-router.ts conferma che restano aperte per davvero.

## Part E — Le decisioni per l'utente (presentate in chat, mai nel piano)

Tre fronti aperti in ordine di rilevanza-per-il-caso-Unieuro, ciascuno con costo/beneficio spiegato in chat:

1. **Surface-2 enforcement + budget numerici** (rows 13/17) — chiude il gap strutturale: anche una sessione compromessa incontrerebbe un ceiling.
2. **Detection + breach-notification workflow** (rows 6/7/8 + conformity center) — chiude il gap di rilevamento e risposta: senza di esso anche un attacco riuscito resta invisibile.
3. **Hardening/canale export** — valutare ceiling/alerting specifico sullo stream export (unico canale unbounded plaintext).

Nessuna riapertura di decisioni ratificate: il perimetro endpoint-security ratificato (R.2) resta chiuso; lo studio non lo mette in tensione — lo conferma (la superficie pubblica non è il problema; il debito è dentro il perimetro autenticato).

**Seguito 2026-12-23 sera**: le direttive utente sui tre fronti sono arrivate — export alerting >250 SÌ + tetto righe MAI (ratificato), breach-response workflow GDPR SÌ (ratificato), perimetro SIEM interno/esterno in attesa di ratifica. L'esecuzione vive nel piano dedicato `arch-security-detection-alerting-breach-response.md` (separato e collegato, per direttiva utente). Nota F1: l'utente credeva il rate limiter già enforcement-attivo ovunque — evidenza empirica integrale (rpc-router.ts:637-716 unico consume, nimue bespoke, bruteforce-plan:228 ratifica Fase-1) presentata in chat con ricevute: la classificazione è universale e opt-out-only (vero), l'enforcement su authed non è attivo (vero) — attivazione = wiring+calibrazione+decisione numerica, non machinery nuovo.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
