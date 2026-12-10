# Security — Auth brute-force / credential-stuffing / DDoS hardening

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-be-v3/docs/ai/workflow.md:84-107 | TIC è empirico — censimenti e pseudo-codice nel piano, zero discovery in TOC | il censimento completo è in "Censimento empirico" sotto; TOC è trascrizione |
| primebrick-be-v3/docs/dev-guide/authentication.mdx:297 | "IP rate limiting for public endpoints is configured at the infra level" | dottrina attuale: questo piano la emenda esplicitamente (vedi § Dottrina) — va aggiornato nel TOC |
| primebrick-be-v3/docs/ai/logging-telemetry.md:8-14 | mai console.*, meta strutturati snake_case, no segreti/PII nei log | il middleware e la detection emettono `security_event` strutturati (precedente: NATS `nats_message_integrity_violation`) |
| primebrick-be-v3/docs/ai/casdoor-integration.md:10-24 | due coppie di credenziali client diverse; il lockout è di Casdoor | il lockout per-account resta di Casdoor — il piano NON lo reimplementa, lo integra |
| primebrick-be-v3/AGENTS.md — Config Table Standard | config_entries è il sistema di configurazione canonico, typed values, reserved rows | tutte le soglie sono config rows, mai costanti hardcoded |
| primebrick-be-v3/AGENTS.md — Package Versioning | versioni pinned esatte, no range | `rate-limiter-flexible@11.5.0` (11.6.1 escluso: pubblicato il 2026-11-25, < 7 giorni) |
| OWASP Bot Management cheat sheet | dual-bucket: per-username E per-IP indipendenti; 429 generico; no fixed-window ingenuo | è la specifica normativa esterna del design in § Fase 1 |
| OWASP Credential Stuffing Prevention | MFA è la difesa primaria (99.9% compromissioni evitate — dato Microsoft) | giustifica la Fase 3 (MFA enforcement) come complemento strutturale |

## DOC RECEIPTS — Turn 2 (2026-12-08, filled before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:8-17 | `makeRpcRouter` è l'UNICO modo legale di esporre rotte non-entity; brand runtime `Symbol.for`, `createMicroservice` rifiuta boot unbranded | è il target shape E5 — il census di Turn 2 misura la distanza del BE da questo contratto |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:58-69 | campi `RpcRoute`: method/path/auth(`user`\|`api_key`\|`public`)/permissions obbligatori per non-public/rbacMode/body/rawBody/streaming/openapi/handler — **NESSUN campo `middlewares[]`** | la seam per la dichiarazione rate-limit NON esiste nello shape attuale — va aggiunta DENTRO la factory (mai escape hatch), è il cuore del design di scope-5 |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:107-113 | enforcement: permissions obbligatorie a construction-time; nessun modo di montare un handler arbitrario | dottrina allineata a E6: opt-out = dichiarazione visibile, mai assenza di wiring |
| primebrick-v3-sdk/docs/dev-guide/http-server.mdx:163-169 | "The BE does NOT use `createHttpServer()` — it uses Express" e monta la sua `/api/v1/health` | risposta parziale KEY QUESTION: il gateway NON passa per il brand-check — da verificare in codice come boota davvero (scope 4) |
| primebrick-v3-sdk/docs/dev-guide/microservice-anatomy.mdx:39,46-48 | `BE → /svc/:code/* proxy signed+sealed → US`; "A microservice never answers public HTTP" | il BE è l'UNICO ingresso pubblico — `proxy.router.ts` è il fan-out interno, classe shield attesa (scope 1) |
| primebrick-v3-sdk/docs/dev-guide/client-shield-and-secrets.mdx:87-90 | il BE serve traffico browser pubblico su custom express server; provenance enforcement per-route via `requireInternalProvenance()` solo su endpoint service-to-service | conferma: la provenance NON copre la superficie pubblica browser (login ecc.) — il rate limit è l'unica difesa lì |
| primebrick-v3-sdk/docs/dev-guide/sse-standard.mdx:14-15 | SSE endpoints exist only on the BE; microservices do NOT expose SSE; "The BE is the sole public attack surface" | `services-events.router.ts` è atteso SSE browser-facing autenticato, non orchestrazione interna (scope 1) |
| primebrick-v3-sdk/docs/dev-guide/authentication.mdx:31-34 | STANDALONE mode = BE valida JWT via OIDC/JWKS; GATEWAY mode = microservices deserializzano | il BE è l'edge di autenticazione — il rate limiting pubblico vive solo qui, non nei microservizi |
| primebrick-be-v3/docs/ai/controller-boundary.md:16,119-120 | http/ = Express routers; `rbacHandler(...)` dichiara il permission — mancante = `ROUTE_PERMISSION_NOT_DECLARED` 403 | il census per-route di scope 2 classifica public vs authed leggendo le dichiarazioni rbac/permission effettive |
| primebrick-be-v3/docs/ai/enforcement-over-verification.md:7-24 | enforcement a construction-time/lint-time, mai check saltabile; validate at mandatory checkpoint | il design della seam rate-limit deve essere construction-time dentro la factory — coerente con E5/E6 |

## DOC RECEIPTS — Turn 4 (2026-12-08, filled before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-v3-sdk/docs/ai/workflow.md:17-33 | `RIPRENDERE` is re-orientation only; `PROCEED` is the only execution unlock | il Turn 4 parte solo dopo il “procedi” esplicito dell’utente in questa sessione |
| primebrick-v3-sdk/docs/ai/workflow.md:142-152 | gitflow audit obbligatorio a session start / prima di operazioni su branch; commit pushati subito | audit già eseguito su `primebrick-v3-sdk`: clean, branch corrente `feature/nav-virtual-groups-red-specs` |
| primebrick-v3-sdk/docs/ai/workflow.md:170-191 | ogni turno richiede doc re-read, test definitivi, evidenza empirica, no workaround, anomalia = STOP | la slice S1 usa solo spec persistente canonica + verifica runtime; niente probe usa-e-getta |
| primebrick-v3-sdk/AGENTS.md:52-59 | route factory closed-set; nuovi route kinds dentro le factory, mai escape hatch | il campo `traffic` e lo stage rate-limit entrano dentro `makeRpcRouter`, non come middleware consumer |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:56-69 | shape attuale `RpcRoute`: method/path/auth/permissions/body/rawBody/streaming/openapi/handler | il nuovo campo dichiarato `traffic` estende questo shape senza alterare i campi esistenti |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:107-113 | enforcement: permissions obbligatorie, brand factory, nessun handler arbitrario | validation construction-time di `traffic` segue lo stesso checkpoint enforcement |
| primebrick-v3-sdk/docs/ai/enforcement-over-verification.md:7-24 | behavior illegale reso impossibile a construction/lint time; test solo seconda rete | user_key/exempt_reason/classi invalide throwano in `makeRpcRouter`; le spec provano il gate |
| primebrick-v3-sdk/docs/ai/package-versioning.md:11-18,61-64 | versioni registry pinned esatte, mai range | `rate-limiter-flexible` viene aggiunto solo come `11.5.0` esatto |
| primebrick-v3-sdk/docs/ai/env-policy.md:5-13,40-53 | niente env vars per feature/config; valori runtime in config entries / ConfigLoader | nessuna env var nuova: soglie e proxy trust arrivano da config condivisa hot-reloadable |
| primebrick-v3-sdk/docs/ai/data-model-conventions.md:11-15,34-37 | snake_case end-to-end; no fake defaults per configuration data | tipi e payload traffic/security usano snake_case; niente fallback inventati fuori dal modello ratificato |
| primebrick-v3-sdk/docs/ai/logging-telemetry.md:10-17 | mai `console.*`; meta strutturati snake_case; mai segreti/PII | fail-open e proxy misconfig emettono `security_event` tramite `logger`, senza username/body/secret |
| primebrick-v3-sdk/docs/dev-guide/ext-json.mdx:46-59 | `extJsonParse` strict: malformed/double keys/trailing commas rejected; codec unico | il body read best-effort per `user_key` usa il codec canonico e non introduce un secondo parser |
| primebrick-v3-sdk/docs/dev-guide/client-shield-and-secrets.mdx:69-85 | provenance verification buffers exact body bytes and re-injects them downstream | il traffic stage può leggere il body solo preservando il stream per la validation downstream |
| primebrick-v3-sdk/docs/ai/check-standards-gate.md:17-30,103-110 | nessun nuovo debt/baseline; mai indebolire regole per passare il gate | `pnpm test` include `check:standards`; nuove violazioni si fixano, non si baselinano |
| primebrick-v3-sdk/docs/ai/commit-verification.md:8-30 | ogni turno modificante finisce con commit; typecheck mai sufficiente; runtime verification obbligatoria; piano aggiornato prima del commit | chiusura Turn 4 solo dopo spec GREEN + prova HTTP reale + ledger aggiornato + commit/push |
| primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:21-35,102-112 | status onesti, tabella aggiornata ogni sessione, commit plan changes | task S1 e ledger vengono aggiornati prima del commit finale del turno |

## DOC RECEIPTS — Turn 5 (2026-12-08, filled before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-be-v3/docs/ai/workflow.md:170-191 | definitive persistent tests only; empirical or nothing; anomalies are a STOP | la baseline golden è catturata da meccanismo persistente dentro la spec stessa; la contraddizione 404/405 è stata surfaced come STOP-domanda invece di essere assorbita |
| primebrick-be-v3/docs/ai/controller-boundary.md:16-30 | controllers = transport only, no business logic, one service call | le RpcRoute migrate chiamano gli stessi domain service esistenti (SystemService, TranslationsService); la logica aggregated-openapi esce dal router in un modulo service |
| primebrick-be-v3/docs/ai/api-path-conventions.md:22-30 | System RPC /api/v1/system, well-known protocol-mandated at root, health+openapi in system taxonomy | la migrazione preserva le path esatte censite — nessuna path cambia |
| primebrick-be-v3/docs/ai/db-patches.md:42 | never edit a shipped patch; re-sign MANIFEST.json after adding | le 9 config rows security entrano con un NUOVO patch file + firma manifest, mai editando seed esistenti |
| primebrick-be-v3/docs/ai/commit-verification.md:15-29 | typecheck + runtime verification before commit; never verified on typecheck alone | chiusura Turn 5 solo dopo spec GREEN live + prova del 9 sul dev stack reale |
| primebrick-v3-sdk/docs/dev-guide/authentication.mdx:33-34 | STANDALONE = BE valida JWT; GATEWAY = microservices deserializzano | il BE è STANDALONE per dottrina — lo shield-check GATEWAY-mode sulle route PUBLIC (rbac.middleware.ts:99-110) è un ramo dead-in-practice che la migrazione preserva comunque cheaply nell'adapter (decisione ledgered sotto) |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx (traffic section, Turn 4) | contratto traffic implementato: dual-bucket pre-auth, 429 no-oracle, classi deferred visibili | S2 consuma la capability così com'è — nessuna modifica SDK prevista in questa slice |
| piano stesso — DECISION MATRIX linee 101-117 | tutte le decisioni chiuse, mai ri-litigare | implementazione guidata dalla matrice; unica contraddizione genuina (404/405) risolta con decisione utente 2026-12-08, vedere sotto |

## TURN 5 PRE-FLIGHT LEDGER (2026-12-08, empirical — before any edit)

| discovery | evidence | consequence |
|---|---|---|
| Mount order index.ts | cors → extJsonBodyParser → cookieParser → extJsonMiddleware → health (index.ts:266-268) → openApiRouter+aggregated → /api/v1 apiRouter → mountModules → mountMcp → errorHandler | adapter mount point = dopo cors, PRIMA di extJsonBodyParser (design DN1) |
| rbac Step 1 su PUBLIC | rbac.middleware.ts:99-110 — in AUTH_MODE=GATEWAY anche le route PUBLIC richiedono gateway public_secret header | la chain SDK auth:"public" non ha equivalente; BE è STANDALONE-per-dottrina (ramo dead-in-practice) ma la migrazione lo preserva cheaply nell'adapter — mai un drop silenzioso di un check di sicurezza |
| 404/405 empirico | probe live 2026-12-08: POST /api/v1/auth/config, POST password-policy, DELETE openapi.json, POST well-known → TUTTI 404 HTML "Cannot POST" (Express finalhandler) | contraddizione contratto 7 vs factory-405 surfaced → **decisione utente 2026-12-08: 405 factory** — contratto 7 EMENDATO (vedi sotto); path inesistenti restano 404 HTML identici per fall-through |
| SDK factory auth:"user" è gateway-resolved-only | rpc-router.ts chiama verifyHttpRequest senza ports — STANDALONE JWT verify non esiste nella factory | irrilevante per S2 (tutte le route migrate sono public); NOTA per S3+: le route authed non migrano in Fase 1 |
| config serving attuale | index.ts:487-492 — subscribeSharedConfig serve solo {redis_url, telemetry} | S2 estende il getter con le 9 rows + popola l'holder SDK in-process via setSharedConfig a startup e su invalidazione |
| seeding config rows | rows come INSERT in patch SQL (precedente nats_url in 00000000000008_seed_config.sql — baseline immutabile); nuovo patch + primebrick-db sign | nuovo patch timestamped + i18n labels; db:migrate sul dev prima della prova del 9 |
| dev stack live | curl localhost:3001/api/v1/health → 200; auth/config → 200; redis 6379 up | spec live-stack pattern: precedente boundary-integration.test.ts (skip pulito se server down) |
| etag translations | headers live: ETag, X-PB-Cached:true, Cache-Control private,no-cache,must-revalidate; 304 su If-None-Match | la rotta migrata replica l'etag contract esatto dentro l'handler factory |
| rate-limit key prefixes | SDK rate-limit.ts:46-49 — primebrick:security_rate_limit:user/ip/ip_block/ip_penalty | cleanup redis della spec usa questi prefissi (tests contro dev redis reale) |

## CONTRACT 7 AMENDMENT (ratified by user 2026-12-08, in-turn STOP question)

Il contratto 7 originale ("metodo sbagliato → stesse risposte del pre-migrazione") contraddiceva la semantica governed della factory (405 RFC7807) perché il pre-migrazione è 404 HTML accidentale di Express. **Decisione utente: 405 factory**. Il contratto emendato recita: path inesistenti → 404 HTML identici al pre-migrazione (fall-through, mai swallowing); metodo sbagliato su path migrata → 405 RFC7807 JSON della factory — miglioramento semantico deliberato e documentato, nessun client reale impattato (una chiamata col metodo sbagliato è già rotta per definizione).

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-10 | TIC B — persistent live spec `oauth-authorization-security.spec.ts` | 🔴 EXPLOIT PROVEN — OAuth MCP transaction boundary broken | 5 contratti end-user: 4 RED / 1 pin GREEN. authorize senza PKCE → 302 verso Casdoor; consent_approved query flag → 302 verso Casdoor invece del consent screen; attacker-crafted state → callback 302 verso `https://attacker-forged-state.example/cb?code=...` e scambio con verifier corretto → **200 access_token**; wrong verifier → 400 invalid_grant; no-PKCE senza verifier → **200 access_token**, no-PKCE con verifier spurio → **200 access_token**. Zero residue verificato: DCR rows attacker=0, probe user assente. `pnpm check` GREEN; `check:standards` ha debito preesistente nei vecchi test ext-json ma nessuna violazione nel nuovo file. Dettaglio in § VERDETTO TIC B | PROCEED utente → TOC design authorization-server transazionale canonico; niente risk acceptance |
| 2026-12-10 | TIC R18-deep — osservabilità dettaglio + lockout + catena email, mandate utente R-OBS | 🔍 TIC completa — zero domande checkabili aperte | R-OBS: login già auditato (auth_events failure_reason = raw Casdoor, auth-session.service.ts:113-122); GAP-A welcome flow zero audit in ogni piano (grep insertEvent invitation.service.ts = 0) — chiuso come requirement della slice; lockout è interno Casdoor, osservato solo in casdoorAuthError :485-495; BE pubblica ZERO domain events oggi (grep publish = solo emailsender.send) — USER_LOCKED sarà il primo; infra email template LIVE (email_templates + mjml_source + 5 mail auth già inviate, invitation.service.ts:394/478/656/726/782); admin_contact_email config esiste; user_profiles NON ha lingua (gap). Ratifiche utente: S1+S2+S3 ✅, S4 uniforme + email transazionale, D3 no-rename, D4 422/401, D1 dissolta per evidenza. Dettaglio in § TIC R18-deep | PROCEED utente → slice S-A spec RED contratto uniforme + audit coverage |
| 2026-11-26 | grep `rate.?limit\|lockout\|throttle\|brute` su src/ BE | NESSUN rate limiting applicativo esiste | solo 2 hit non correlati (`auth-invitation.router.ts` commento, `internal-request-routes.ts`) | gap confermato → Fase 1 |
| 2026-11-26 | lettura `auth-session.service.ts:92-122` | login = OAuth password grant a Casdoor; fallimenti loggati in auth_events con ip/ua | `src/modules/auth/services/auth-session.service.ts:96-122` | i dati detection esistono già |
| 2026-11-26 | lettura `auth-session.service.ts:476-503` | lockout per-account è di Casdoor ("too many times" → `account_locked` + minuti) | `src/modules/auth/services/auth-session.service.ts:488-494` | non reimplementare, integrare |
| 2026-11-26 | lettura `auth_event_entity.ts` | schema auth_events: ip_address(inet), user_agent, attempted_username, event_type, success, failure_reason; indici su event_type/username + event_at | `src/modules/auth/auth_event_entity.ts:26-66` | detection fattibile; manca indice su ip_address |
| 2026-11-26 | lettura `cache-port-holder.ts` + SDK `cache-port.ts` | Redis è infrastruttura mandatoria; CachePort = get/set/del/delByPrefix — NESSUN INCR atomico | `src/cache/cache-port-holder.ts:1-60`, `primebrick-v3-sdk/src/cache/cache-port.ts:21-46` | il rate limiter usa il redis client raw (già disponibile via SDK `createRedisClient`), non CachePort |
| 2026-11-26 | lettura `auth-session.router.ts:267-290` | composizione rotte dichiarativa: `registerRoutes` con `permission` + `middlewares[]` per rotta | `src/controllers/http/auth/auth-session.router.ts:267-290` | punto di innesto middleware a construction-time — allineato a enforcement-over-verification |
| 2026-11-26 | grep rotte auth | superficie pubblica completa censita (vedi § Superficie) | `src/controllers/http/auth/*.router.ts` | scope Fase 1 definito |
| 2026-11-26 | lettura client-shield (`http-server.ts` SDK) | lo shield client-key è service-to-service — il browser NON può portare segreti, login è pubblico per costruzione | `primebrick-v3-sdk/src/http/http-server.ts:22-33` | lo shield NON è una difesa per la login — confermato gap |
| 2026-11-26 | `pnpm view rate-limiter-flexible time` | 11.6.1 pubblicato 2026-11-25 (< 7gg — supply-chain rule violata); 11.5.0 = 2026-11-15 ✅ | output pnpm in sessione | pin `11.5.0` |
| 2026-11-26 | web research (MDN/W3C/OWASP/crawlex) | `isTrusted` non falsificabile ma CDP/Playwright/Selenium producono eventi trusted; paste sintetico non riempie i campi per spec W3C | fonti in § Analisi opzioni, Opzione G | escluso client-side paste filtering |
| 2026-12-08 | Turn 2 — lettura `proxy.router.ts:18-32` + `services-events.router.ts:35-37` | entrambi browser-facing AUTHENTICATED_USER — NESSUNA classe orchestrazione-interna su HTTP nel BE; unico endpoint S2S = `docs/pack` con `requireInternalProvenance` (`system.router.ts:76-77`, grep-verified unico consumer) | file:line citati | E7 CHIUSA — classi di esenzione sono esattamente 2: probe health + provenance-sealed S2S |
| 2026-12-08 | Turn 2 — census per-route completo auth+mcp+system+proxy | tabella finale C7 con 25 route pubbliche P1-P25 file:line; CORREZIONI materiali: check-email/username NON pubbliche (USER_PROFILE_READ_ALL), step-up/verify NON pubblica, mfa/challenge/refresh pubblica MANCATA in TIC-1, tutta la superficie oauth+openapi è raw Router fuori dalla rete protected | C7 census table | Fase-1 surface = P1-P24 (+P25 exempt); le correzioni cambiano la superficie rispetto al census originale |
| 2026-12-08 | Turn 2 — lettura `src/index.ts:56-315` + `modules/index.ts:25-36` | BE boot = raw express() hand-composed, MAI createMicroservice → brand-check strutturalmente inapplicabile; enforcement BE-local (protected-router/rbacHandler) è opt-in e bypassato dalle superfici più sensibili | `index.ts:56,264-302` | il gateway NON è branded-composed — carrier decision necessaria (C9 Q2) |
| 2026-12-08 | Turn 2 — lettura `sdk/src/http/rpc-router.ts:356-572` completa | la chain è hardcoded auth→session→RBAC→mfa→body→handler; NESSUN hook middlewares[] per design; estensione solo via campi dichiarati baked-in (precedenti streaming/rawBody/mfa/entity_op) | `rpc-router.ts:404-521,92-126` | seam rate-limit = nuovo campo `traffic` + nuovo stadio baked-in dentro la factory — unica risposta coerente con la dottrina |
| 2026-12-08 | Turn 2 — lettura migration anatomy: `job-handler/src/service-routes.ts:23-42` + `actions-route.ts` + us-v3 AGENTS.md rule 11 | target shape = makeServiceRoutes one-declaration (routes+spec anti-drift), RpcRoute[] a /api/v1/actions/:action, createMicroservice brand-enforced; job-handler-standard-migration.md è nav FE, non HTTP arch — receipt corretto | file citati | design migrazione in § MIGRATION DESIGN |
| 2026-12-08 | Turn 2 — design scope-5 scritto | adapter Express-carrier (RouteHandler node-types compatibili), estensione SDK `traffic` field + chain stage pre-auth, tabella migrazione per-route P1-P25, 3 nuove decisioni utente surfaced (D-new-1/2/3) | § MIGRATION DESIGN | Turn 3 = decisioni utente + RED spec delle slice di migrazione |
| 2026-12-08 | correction turn — user feedback verbatim: "DN1 - adapter", "DN2/DN3 non ho capito", "non abbiamo mai parlato di coinvolgere nat nel rate limiter, anzi il contrario", "le soglie sono per api credentials e default non per endpoint" | (a) D-new-1 RATIFIED adapter; (b) DN2/DN3 riscritte in linguaggio piano nel piano; (c) DRIFT MIO corretto: "thresholds per endpoint" era residuo pre-ratifica E4 propagato senza ri-validazione — corretto in per-classe+tiers E4 in 3 punti del piano (incluse 2 righe migration table che implicavano tuning per-endpoint); (d) equivoco terminologico risolto: "NAT" significava Network Address Translation (ufficio con IP pubblico condiviso), MAI il bus NATS — abbreviatura bandita | user msg 2026-12-08 + edit questo piano | root cause onesta: pending-item ereditato dal NEXT block pre-ratifica senza challenge contro E1-E7 — regola: ogni pending item propagato va ri-validato contro i constraint ratificati |

| 2026-12-08 | decision turn — user verdicts verbatim: "DN2 - ok required+allowlist" + design DN3 proposto dall'utente (socket-ip + XFF come group key {ip_socket}:{behalf_of} gated da configrow behind_reverse_proxy + whitelist socket) | DN2 RATIFIED; DN3 RATIFIED con precisioni ingegneristiche ledgered (rightmost-entry single-hop, misconfig fail-safe, normalizzazione IPv6) — la whitelist è il confine di sicurezza, non over-engineering: senza di essa il composite key riapre la falla di frammentazione bucket | § D-new-3 nel piano | restano: valori soglie per classe, fail-open/closed, reward-on-success+shared-IP lato client, alerting Fase 2b |

| 2026-12-08 | decision round 2 — domande utente riformulate con scenari concreti (user feedback: "devi farmi le domande meglio e che capisca cosa risponderti") + standards research web (NIST 800-63B rev3/rev4, OWASP auth cheat sheet + WSTG + credential stuffing, ARIN case, ionize, mironsoft) | Q-soglie-account RATIFIED baseline OWASP + requisito documentazione prodotto (verbatim enfatico utente); Q-redis-down RATIFIED fail-open; Q-reward RATIFIED account-only-reset — NIST conferma è standard, user aveva fiutato; ricerca valida dual-bucket vs consensus unanime + raffina con escalation-blocks pattern | § DECISION ROUND 2 | UNICA decisione residua per Turn 3: blocco IP fisso vs escalation |

| 2026-12-08 | decision round 2 FINAL — user verdict: "Escalation 1→5→15→60" | blocco IP a escalation RATIFIED: 1→5→15→60min al ripetersi dei superamenti soglia, decay a traffico pulito, budget base generoso 50/5min — shared-IP risolto strutturalmente, pattern NIST-endorsed | § DECISION ROUND 2 | **TUTTE le decisioni utente CHIUSE** — Turn 3 (slicing + RED spec) sbloccato, attende solo PROCEED esplicito |

| 2026-12-08 | Turn 3 — slicing migrazione + RED specs (PROCEED esplicito utente) | slicing S1-S5 definito con risoluzione gallina-uovo DN2×E5 (SDK capability come S1 — protezione si accende a ogni slice di migrazione, enforcement scoped auth-public-only in Fase 1, classi authed/internal/webhook deferred visibili); config rows riconciliate al modello per-classe ratificato (escalation steps json row, vecchia tabella per-endpoint SUPERSEDED); RED specs complete S1 (13 contratti) + S2 (7) + headlines S3-S5; task table riconciliata (Fase-1a-e superseded → S1-S5 + D1 doc prodotto) | § TURN 3 OUTPUT | Turn 4 = slice S1 implementazione in primebrick-v3-sdk, awaiting PROCEED |

| 2026-12-08 | Turn 4 — slice S1 SDK traffic capability (PROCEED esplicito utente) | ✅ DONE (SDK commit `796f296`, pushed): `rate-limiter-flexible` pinned exactly `11.5.0`; RED reale iniziale (`Cannot find module ../traffic/rate-limit.js`, 0 test eseguiti) poi implementazione e GREEN in-session. La spec canonica copre i 13 contratti governati in 17 test eseguibili: `primebrick-v3-sdk/src/http/__tests__/traffic-rate-limit.spec.ts` — 17/17 green su HTTP+Redis reale; suite completa SDK 64/64 file, 776/776 test green; `check:standards` clean; `tsc` clean. Implementazione: dichiarazione/validation `traffic` in `rpc-router.ts:59,385-418`, lazy port + chain pre-auth + reward in `rpc-router.ts:489,516-577,700`, Redis dual-bucket/LUA escalation/DN3/config hot-reload in `src/http/traffic/rate-limit.ts:50,68-95,191-225,263-347`, config rows in `src/config/shared-config.ts:39-56`. Prova del 9 su artifact compilato `dist` + HTTP reale + Redis reale: account 401→429 `Retry-After:2`, IP 401→429 `Retry-After:1`, body 429 byte-identici (`internal_code:rate_limited`), malformed body 400→400→429. Docs SDK aggiornate (`rpc-router.mdx`, `cache-layer.mdx`, TypeDoc extraction/api-reference). Correzione importante emersa e risolta in-turn: DN2 non poteva essere implementato come divieto blanket su ogni `auth:"public"` senza `traffic`, perché la RED 9 richiede derivazione attiva; la validation finale distingue route body-capable credenziate (POST/PUT/PATCH/DELETE → `user_key` o `ip_only` obbligatorio) da route senza body (derivazione `auth-public` attiva IP-only). Altra correzione di scope: docs-pack provenance-sealed dichiarato `internal`, non `auth-public`. | file:line citati + output runtime della sessione | Turn 5 = slice S2 BE adapter + cheap-reads, awaiting explicit PROCEED |

## Status: 🟠 WIP — Fase 1 public auth COMPLETE through S5/Turn 9b — open debt censused; next execution row is user-selected from the ordered residual map below


## ⏭️ HISTORICAL COLD-START — post-Turn-4 snapshot (superseded as current state; decision matrix remains normative)

> ⚠️ **Do not use this section as the current next-step ledger.** It was written after Turn 4 and still contains the then-current Turn-5 instructions. The current state and residual ordering live in **§ POST-S5 REALIGNMENT — CURRENT TRUTH** below. The DECISION MATRIX remains valid where referenced.

### ⚠️ ZERO-DECISION RULE — read first

**TUTTE le decisioni utente sono CHIUSE. Non ri-chiedere nulla all'utente, non ri-litigare nulla, non ri-derivare nulla.** La matrice sotto è la fonte unica: se un dubbio implementativo è coperto dalla matrice o dal piano → applica. Se emergesse qualcosa di genuinamente NUOVO non coperto (non un ripensamento — un caso mai emerso prima) → STOP e chiedi, mai indovinare. L'utente ha ratificato ogni voce verbalmente; le verbatim sono nelle sezioni citate.

### DECISION MATRIX — tutto ciò che serve per implementare, una tabella sola

| # | Decisione | Valore ratificato | Dettaglio in |
|---|---|---|---|
| E1-E7 | architettura base | two-surface · pattern-keying · duration-not-burst · tiering client-credentials→tenant→default sellable · ARCH-FIRST migration · unified-by-construction · census classi esenzione chiuse | § USER-RATIFIED DESIGN EVIDENCE |
| lib | rate limiter | `rate-limiter-flexible@11.5.0` pinned, Redis+LUA atomico — MAI express-rate-limit | § TURN-4 pre-flight |
| DN1 | carrier | Express resta carrier, adapter sottile `mountFactoryRoutes` — NO migrazione createMicroservice del BE | § MIGRATION DESIGN Part cornerstone |
| DN2 | user_key | obbligatorio construction-time su auth-public credenziate + allowlist visibile ip-only (login-alert, well-known, authorize/callback) | § MIGRATION DESIGN Part A |
| DN3 | keying IP | socket-ip sempre; XFF rightmost-entry SOLO se `security_rate_limit_behind_reverse_proxy=true` AND socket ∈ `security_rate_limit_trusted_proxies` → `{socket}:{xff}`; misconfig → XFF ignorato + `security_event rate_limit_proxy_config_invalid`; single-hop only; trim+lowercase | § D-new-3 |
| Q1 | bucket account | 5 punti / 300sec finestra / 900sec blocco — tier DEFAULT (override E4 client/tenant su superficie authed, Fase 2) | § DECISION ROUND 2 |
| Q2 | bucket IP | 50 punti / 300sec finestra — generoso per uffici dietro Network Address Translation condiviso | § DECISION ROUND 2 |
| Q3 | blocco IP | escalation steps `[60,300,900,3600]`sec per penalty level, reset level dopo 86400sec dall'ultimo block-event; tentativi durante blocco respinti SENZA consumare punti; NIENTE sleep in-process | § DECISION ROUND 2 + TURN 3 semantica |
| Q4 | reward | su risposta 2xx: reset SOLO bucket account della user_key, MAI bucket IP; successi e fallimenti consumano entrambi i bucket | § DECISION ROUND 2 |
| Q5 | redis down | fail-open: richiesta passa + `security_event` strutturato — mai silenzioso | § DECISION ROUND 2 |
| classi | enforcement scope | Fase 1: solo `auth-public` attiva; authed/internal/webhook derivate ma enforcement deferred visibile (boot log) — Surface-2 = Fase 2 | § TURN 3 slicing |
| config | rows | 9 righe esatte `security_rate_limit_*` in § TURN 3 OUTPUT — hot-reload via `config.changed`, mai costanti, mai redeploy-to-tune | § TURN 3 OUTPUT |
| doc | requisito | documentazione prodotto user-guide level = deliverable prima classe (verbatim utente "DOCUMENTARE BENE QUESTA FIGATA BENE BENE") — anche artefatto NIS2 | § DECISION ROUND 2 |

### Reading order per Turn 5 (mirato — non tutto il piano)

1. be-v3 `docs/ai/workflow.md` (wrapper) — poi QUESTA sezione fino in fondo
2. § TURN 3 OUTPUT — spec S2 (7 contratti) da trascrivere + slice table row S2
3. § MIGRATION DESIGN — cornerstone/DN1 adapter, Part A per i vincoli della factory SDK ormai implementata, Part B per la tabella route P14-P19/P25 e la cancellazione dei legacy router nella stessa PR
4. be-v3 docs normativi pertinenti: controller-boundary, api-path-conventions, authentication, ext-json/body-parser mount order; sdk `docs/dev-guide/rpc-router.mdx` per il contratto traffic ora implementato

### Turn 5 execution steps (in ordine — slice S2, repo primebrick-be-v3)

0. pre-flight empirico OBBLIGATORIO prima di edits: git status/gitflow audit; lettura reale di `src/index.ts` mount order; census dei legacy router cheap-reads; verifica di come `config_entries` seeda/legge le 9 righe `security_rate_limit_*`; verifica raggiungibilità dev stack/Redis. Nessuna ancora file:line di S2 è ancora ratificata — va verificata e ledgered prima del primo edit implementativo.
1. DOC RECEIPTS Turn 5 nel piano prima di qualunque azione esecutiva.
2. RED: scrivere `src/controllers/http/__tests__/public-migration.spec.ts` trascrivendo i 7 contratti S2; la behavior-preserving baseline va catturata dentro la spec stessa come golden contract prima della migrazione, mai come probe usa-e-getta.
3. Implementazione: adapter Express-carrier sottile, mount prima di body-parser, migrazione cheap-reads (health exempt + password-policy + translations/public + auth/config + well-known ×2 + openapi ×2), wiring config rows/shared-config hot-reload, cancellazione legacy routers nella stessa PR.
4. GREEN in sessione — test della spec + suite rilevante BE + typecheck/standards.
5. Prova del 9 su dev stack reale: status+body golden, flood openapi → 429, flood health → mai 429, header/cookie behavior come visto dal client.
6. Ledger piano + status + commit + push — trailer modello obbligatorio.

### Stop-gate Turn 5 (meccanico)

Chiudi solo se: spec file esiste ed è stato RED prima dell'implementazione · 7/7 GREEN eseguiti in sessione · prova del 9 HTTP-based ledgered · piano aggiornato + push. Se il pre-flight rivela una contraddizione genuina non coperta dalla DECISION MATRIX → STOP prima di edits implementativi e riporta; non ri-aprire decisioni ratificate.

### Slice map residua dopo S1

S2 BE adapter+cheap-reads (spec complete in § TURN 3 OUTPUT) → S3 credentialed core → S4 welcome/otp → S5 oauth/dcr (headlines in § TURN 3 OUTPUT, dettaglio nel turno di ciascuna). Ogni slice = un turno, PR indipendente, wrapper completo. Master plan: `fix-open-debt-recent-plans.md` row 5.

**Workflow**: wrapper 1-6 every turn (doc receipts in plan → RED end-user spec before implementation → implement → GREEN in-session → prova del 9 on real stack → ledger+commit+push). Divide by turns, stop after each with evidence. Master plan: `fix-open-debt-recent-plans.md` row 5.

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1-5 | ~~Fase 1a-1e~~ — SUPERSEDED dalla slice structure S1-S5 (Turn 3, 2026-12-08): le vecchie righe erano pre-arch (middleware ad-hoc, config rows per-endpoint) — il contenuto vive ora nelle slice e nelle config rows riconciliate per-classe | 🔀 superseded | 2026-12-08 | vedi § TURN 3 OUTPUT |
| S1 | **Slice S1** — SDK traffic capability: campo `traffic`, construction validation, derivazione classi, chain stage, trafficPort, escalation, reward, fail-open, DN3 keying, config rows, hot-reload — RED spec: 13 contratti in § TURN 3 OUTPUT | ✅ done | 2026-12-08 | 17/17 spec green su Redis reale; suite SDK 776/776; prova HTTP compilata ledgered in VERIFICATION LEDGER |
| S2 | **Slice S2** — BE adapter Express-carrier + migrazione cheap-reads (health exempt, password-policy, translations/public, auth/config, well-known ×2, openapi ×2) + legacy routers deleted same PR | ✅ done | 2026-12-08 | commit f0b20cf — 22/22 spec, suite 470/470 | repo primebrick-be-v3; RED spec 7 contratti in § TURN 3 OUTPUT |
| S3 | **Slice S3** — migrazione credentialed core (login, refresh, logout, webauthn ×2, mfa ×2) — user_key extractors + body re-injection | ✅ done | 2026-12-09 | il cuore del threat model — 43/43 spec verdi, suite 491/491 |
| S4 | **Slice S4** — migrazione welcome/otp ×4 + login-alert | ✅ done | 2026-12-09 | commit dfde348 — 10/10 spec, suite 501/501, success_reward flag |
| S5 | **Slice S5** — migrazione oauth/dcr (register/delete, authorize/callback, token) | ✅ DONE 2026-12-09 (Turn 9b)| — | client_secret brute force + DCR flooding |
| D1 | **Documentazione prodotto** — requisito ratificato utente (verbatim "DOCUMENTARE BENE QUESTA FIGATA, BENE BENE"): user-guide level, dual-bucket/tiers/trust proxy/comportamento end-user — anche artefatto compliance NIS2 | ⏳ not done | — | deliverable trasversale di prima classe |
| 6 | **Fase 2a** — Detection pipeline su `auth_events`: job schedulato che aggrega e rileva spraying (1 IP → N username) e brute-force distribuito (1 username → N IP) | ⏳ not done | — | dati già presenti; usa job-handler esistente |
| 7 | **Fase 2b** — Security alerting: `security_event` structured logs + notifica admin (canale da decidere in TOC con utente) | ⏳ not done | — | precedente: pattern NATS security_event |
| 8 | **Fase 2c** — Indice `auth_events(ip_address, event_at)` — patch DB per detection queries | ⏳ not done | — | mai editare patch shipped; nuovo patch file |
| 9 | **Fase 3a** — CAPTCHA escalation adattiva (Cloudflare Turnstile o altro), config-gated, OPZIONALE per on-prem air-gapped | ⏳ not done | — | decisione prodotto — vedi opinione Opzione D |
| 10 | **Fase 3b** — MFA enforcement policy per admin + valutazione risk-based step-up | ⏳ not done | — | la difesa statisticamente più efficace |
| 11 | **Fase 4** — Deployment hardening guide: reference config nginx `limit_req` / Cloudflare WAF per clienti self-hosted | ⏳ not done | — | docs primebrick-v3-docs |
| 12 | **NON-FARE** — documentare perché paste-filtering client-side è escluso (in dev-guide authentication) | ✅ done | 2026-12-09 | sezione "Why no client-side paste filtering" in authentication.mdx + fix riga stale :297 (rate limiting NON infra-level ma application-level SDK traffic — autorizzato utente); spec persistente `scripts/docs-authentication-r12.test.mjs` GREEN 4/4 — vedi § TURN R12 |
| 13 | **Surface-2 enforcement** — attivazione enforcement classi `authed`/`internal`/`webhook`: oggi solo auth-public è attiva (Fase 1 ratificata); le altre classi derivano ma passano illimitate con boot-log visibile. Include: calibrazione authed (FE burst duration-not-burst), per-client-key su docs/pack S2S (E7), per-source-key webhook, attivazione+calibrazione microservizi us-v3 all'upgrade SDK | ⏳ not done | — | il debito strutturale più grande — citato in 6 punti del piano ma mai censito in tabella fino al censimento 2026-12-09 |
| 14 | **E4 tiering overrides** — storage+risoluzione override `client-credentials → tenant → system default`: tabelle tenant-owned (NON config_entries) + resolution nella chain. Oggi esiste solo il system-default per classe | ⏳ not done | — | decisione storage rinviata a Fase-2 TIC per ratifica E4; feature commerciale sellable |
| 15 | **Ratifica postuma `success_reward:false`** — flag SDK introdotto in Turn 7/S4 per chiudere il kill-shot anti-enumerazione (200 con esito embedded); il ledger Turn 7 dice "ratifica utente postuma richiesta" mai avvenuta | ⏳ not done | — | meccanismo già live e spec-coverato; serve solo ratifica formale — una riga |
| 16 | **Token success-path live proof** — il proxy Casdoor con authorization_code reale non è mai stato provato end-to-end (richiede login Casdoor vero); trascrizione byte-exact + failure modes golden-verified, ma il percorso felice resta non contrattualizzato | ✅ done | 2026-12-09 | spec persistente `oauth-success-path.spec.ts` GREEN su stack live: code reale → token 200 RFC6749 §5.1, JWT probe-user, replay rifiutato, refresh ruotato — vedi § TURN R16 |
| 17 | **Valori numerici classi authed/internal/webhook** — i budget delle classi deferred non esistono nemmeno come righe config seeded: quando Surface-2 si attiva servono valori ratificati (calibrazione FE burst per authed) | ⏳ not done | — | parte del lavoro Surface-2, censito separatamente perché è decisione numerica utente |
| 18 | **R18 response-semantics uniforming** — slice S-A spec RED (contratto uniforme byte-exact + R-OBS audit probe) → S-B BE (uniform construction login/webauthn/welcome + audit writes welcome su auth_events + FE mapper branch account_locked rimosso) → S-C FE copy x7 → S-D prova del 9. Include chiusura GAP-A: welcome flow oggi invisibile in ogni piano osservabilità | ⏳ not done | — | TIC completata 2026-12-10 (§ TIC R18 + § TIC R18-deep); tutte le decisioni ratificate; esecuzione attende PROCEED utente. Assorbe row 15 (success_reward diventa inutile sulle route uniformate) |
| 19 | **OAuth MCP transaction security** — chiusura attacker-crafted state/open redirect + PKCE downgrade sulle route `/mcp/oauth/*` tramite authorization-server transazionale canonico (state opaco monouso server-side, binding client/redirect/PKCE/code) | ⏳ not done — RED exploit spec proven | 2026-12-10 | spec persistente `oauth-authorization-security.spec.ts` RED 4/5 su stack live: token vittima ottenuto end-to-end. Attende PROCEED utente per TOC design+implementazione |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## POST-S5 REALIGNMENT — CURRENT TRUTH (2026-12-09, user-directed)

Questa sezione è lo stato corrente del piano. È stata scritta dopo una rilettura integrale richiesta dall'utente e **non introduce decisioni di prodotto nuove**: consolida ciò che è già implementato, ammette dove la pianificazione non era sufficientemente upfront e ordina il residuo dal più semplice al più complesso.

### Stato verificato della Fase 1 — public auth surface COMPLETE

| Turno | Scope | Esito verificato |
|---|---|---|
| T1-T2 | TIC empirico: census superficie P1-P25, classi di esenzione, boot BE, target factory SDK | completato |
| decision rounds | E1-E7, DN1-DN3, Q1-Q5 | ratificato e congelato |
| T3 | slicing S1-S5 + RED contract iniziali | completato, nessuna implementazione |
| T4 / S1 | SDK traffic capability | ✅ SDK `796f296` |
| T5 / S2 | BE adapter + cheap-reads | ✅ BE `f0b20cf` |
| T6 / S3 | credentialed core | ✅ BE `ff0cead` |
| T7 / S4 | welcome/otp + login-alert | ✅ BE `dfde348` |
| T8 | boot-gate construction-time | ✅ BE `a340d4b` |
| T9a | SDK OAuth capabilities: form body, control union, OAuth error format | ✅ SDK `f7217d7` + `d5148e6` |
| T9b / S5 | BE OAuth/DCR migration | ✅ BE `28adcf7` |

La superficie pubblica P1-P25 è quindi migrata/protetta oppure esentata esplicitamente (`health`). L'enforcement attivo resta volutamente limitato alla classe `auth-public`; `authed`/`internal`/`webhook` sono derivate ma non enforced.

### Debolezza di pianificazione ammessa — da non ripetere

La mappa iniziale S1-S5 era chiara a livello macro, ma **non abbastanza completa a livello prerequisiti**. Dentro S5 erano nascosti il supporto form-encoded RFC6749, l'OAuth error format, la control union per redirect/response e il boot-gate: per questo Turn 8 e Turn 9a sono emersi durante l'esecuzione. Il protocollo li ha gestiti con STOP/ledger, ma il percorso non era chiaro prima come avrebbe dovuto essere.

Regola operativa conseguente per ogni residuo di questo piano:

> nessuna row implementativa parte se il piano non contiene già la sua mini-mappa completa: prerequisiti, file target, decisioni chiuse, RED end-user, prova del 9 e stop conditions.

### Residual execution map — dal più semplice al più complesso

Ordine organizzativo proposto dopo il censimento; non è una ratifica di prodotto e non riapre decisioni congelate. Le row restano quelle della task table.

| Ordine | Row | Tipo | Perché in questa posizione | Blocchi/decisioni |
|---:|---|---|---|---|
| 1 | 15 — ratifica `success_reward:false` | decisione formale | zero codice, chiude un conto aperto | serve verdict utente |
| 2 | 12 — NON-FARE paste-filtering | docs piccola | deliverable isolato, chiude la domanda originale | nessuno |
| 3 | 16 — token success-path live proof | verifica operativa | una prova una-tantum, niente design | richiede Casdoor reale; altrimenti rischio documentato |
| 4 | 8 — indice `auth_events(ip_address,event_at)` | DB patch piccola | prerequisito tecnico della detection | nessuno; nuovo patch signed, mai edit shipped |
| 5 | 11 — deployment hardening guide nginx/WAF | docs media | indipendente, ma più ampia della doc piccola | nessuno |
| 6 | D1 — documentazione prodotto user-guide/NIS2 | docs grande | requisito verbatim utente; più costosa delle docs piccole ma prioritaria | nessuno — già ratificata |
| 7 | 6 — detection job su `auth_events` | codice medio | dipende dall'indice row 8 e dal job-handler esistente | design dettagliato in TIC della slice |
| 8 | 7 — security alerting admin | codice medio | completa la detection | **canale notifica da ratificare** prima di implementare |
| 9 | 13+14+17 — Surface-2 TIC dedicato | analisi grande | census authed/internal/webhook, numeri, storage override, impatto us-v3 | numeri row 17 e storage E4 sono decisioni utente |
| 10 | 13+14 — Surface-2 implementation slices | progetto grosso | solo dopo mappa TIC completa e ratifiche | non iniziare su assumption |
| 11 | 9/10 — CAPTCHA + MFA enforcement | Fase 3 prodotto | decisioni di prodotto/policy, non semplici task tecnici | serve ratifica utente prima di qualunque implementazione |

### Come usare questa mappa

- L'utente sceglie la row del turno; l'agente non la deduce.
- Ogni row implementativa riparte con DOC RECEIPTS e pre-flight fresco: `git status`, gitflow audit, hash/lettura dei file governanti, verifica collisioni con sessioni parallele.
- Se una row richiede una decisione aperta, la decisione è il primo deliverable del turno; niente implementazione prima.
- Se una row è troppo grande per un turno, il primo turno è TIC puro e produce la divisione in slice **prima** di qualsiasi RED/TOC.
- Il cold-start storico sopra resta utile per la DECISION MATRIX, ma non per lo stato corrente.

---

## Threat model (perimetro concordato con l'utente)

Attacchi automatizzati contro la superficie di autenticazione pubblica:

| Attacco | Pattern | Stato attuale |
|---|---|---|
| **Brute force** | N password × 1 account | ⚠️ parziale — lockout Casdoor scatta, ma ogni tentativo è gratis e il lockout è arma di DoS contro la vittima |
| **Credential stuffing** | coppie user/pass da breach | ⚠️ parziale — MFA ferma la compromissione SE attivo, ma i tentativi sono illimitati e non rilevati |
| **Password spraying** | 1 password × N account | ❌ scoperto — lockout per-account non scatta MAI (1 tentativo per account) |
| **Application-layer DDoS** | flood su endpoint costosi | ❌ scoperto — ogni login costa una password grant a Casdoor + hash bcrypt; zero throttling |
| **OTP/email bombing** | flood su `/welcome/send-otp` | ❌ scoperto — endpoint pubblico che spedisce email |

## Superficie pubblica censita (file:line)

Tutte `Permission.PUBLIC`, nessuna throttled oggi:

| Endpoint | Rischio | Evidenza |
|---|---|---|
| `POST /api/v1/auth/login` | brute force, stuffing, spraying, costoso (bcrypt Casdoor) | `auth-session.router.ts:270-274` |
| `POST /api/v1/auth/refresh` | token abuse, volumetrico | `auth-session.router.ts:276-280` |
| `POST /api/v1/auth/mfa/verify` | TOTP brute force (6 cifre = 10⁶, fattibile online senza throttle!) | `auth-mfa.router.ts:189-193` |
| `POST /api/v1/auth/mfa/step-up/verify` | idem | `auth-mfa.router.ts:209-213` |
| `POST /api/v1/auth/welcome/verify` + `/verify-otp` | OTP brute force | `auth-invitation.router.ts:153-175` |
| `POST /api/v1/auth/welcome/send-otp` | email bombing | `auth-invitation.router.ts:160-164` |
| `GET /api/v1/auth/users/check-email` / `check-username` | **user enumeration** | `auth-check.router.ts:60-68` |
| passkey signin begin/finish | volumetrico | `auth-webauthn.router.ts` |

⚠️ Nota critica emersa in TIC: **`/mfa/verify` senza throttle rende il TOTP attaccabile online** — 6 cifre su endpoint illimitato è un brute force di complessità bassa. La Fase 1 chiude anche questo.

## Analisi opzione per opzione — opinioni

### Opzione A — Rate limiting applicativo dual-bucket (BE middleware)

**Tecnica**: middleware Express che prima di ogni rotta auth consuma da due bucket indipendenti per richiesta: uno chiavato su username (o challenge token), uno su IP. Redis-backed (obbligatorio: il BE è multi-pod per design — vedi commenti cross-pod in `config.ts:9-16` — contatori in-memory per pod moltiplicherebbero il limite effettivo per il numero di repliche).

**Librerie valutate**:
- `rate-limiter-flexible@11.5.0` — store Redis atomico via LUA, `consume(key)` per bucket indipendenti, `blockDuration` nativo. *Caveat onesto*: su Redis implementa fixed-window+block, non true sliding window — worst case burst 2× threshold ai confini di finestra; mitigabile con finestre corte + blockDuration lungo. È il compromesso standard dell'industria.
- `express-rate-limit@8.7.5` + `rate-limit-redis` — più semplice ma modellato sul singolo limiter per rotta; il dual-bucket richiederebbe comunque due istanze coordinate e la gestione "quale bucket ha sparato" senza leak è più scomoda.
- Hand-rolled su `CachePort` — **scartato**: `CachePort` non ha INCR atomico (`cache-port.ts:21-46` = solo get/set/del); reimplementare la concorrenza su Redis è reinventare la ruota con race condition incluse.

**Mia opinione**: ✅ **RACCOMANDATA — è il core del piano**. È l'unica misura che copre simultaneamente brute force, spraying, stuffing-sweep e volumetrico applicativo. `rate-limiter-flexible` è la scelta giusta: il dual-bucket è il suo caso d'uso naturale, il redis client raw è già disponibile via SDK `createRedisClient` (stesso usato da `initCache`). Enforcement a construction-time dentro `middlewares[]` di `registerRoutes` — allineato alla dottrina enforcement-over-verification: una rotta auth senza il bucket dichiarato è un errore di composizione visibile, non un check saltabile.

### Opzione B — Progressive delay / backoff (tar-pit)

**Tecnica**: ritardo crescente prima di rispondere ai tentativi falliti ripetuti.

**Mia opinione**: ⚠️ **complemento minore, non pilastro**. Il sleep in-process lega connessioni e worker — sotto flood diventa auto-DoS (effetto slowloris inverso). La versione sana è già coperta dal `blockDuration` del bucket (delay temporale = blocco). Non implementare come meccanismo separato; la sua funzione è assorbita dalla Fase 1.

### Opzione C — Detection pipeline su `auth_events`

**Tecnica**: job schedulato (infrastruttura job-handler già esistente) che aggrega `auth_events` — le query sono fattibili oggi: `AuthEventsService.aggregateEvents` esiste (`auth-events.service.ts:146-164`) e lo schema ha tutti i campi. Pattern: 1 IP → N username distinti/5min = spraying; 1 username → N IP/5min = brute force distribuito; spike login_failed globale = campaign in corso.

**Mia opinione**: ✅ **raccomandata come Fase 2, mai come prima linea**. È detection, non prevention — per dottrina è la "seconda rete". Ma costa poco perché i dati li abbiamo già e trasforma un log morto in telemetria di sicurezza attiva. Il precedente `security_event` strutturato (NATS `nats_message_integrity_violation`, vedi fix A7 recente) è il formato canonico da riusare. Attenzione: serve l'indice `(ip_address, event_at)` — patch DB nuovo.

### Opzione D — CAPTCHA escalation adattiva (Turnstile)

**Tecnica**: dopo X fallimenti da un IP, il BE esige un token Turnstile verificato server-side; la FE mostra il widget solo quando richiesto (friction zero per utenti legittimi al primo tentativo).

**Mia opinione**: 🟡 **valida ma NON nel core — Fase 3, config-gated opzionale**. Pro: è l'unica misura che scala contro credential stuffing massivo con IP rotanti residenziali. Contro: (1) dipendenza esterna Cloudflare — deployment on-prem/air-gapped (target clienti Primebrick) potrebbero non avere internet; (2) complessità FE+BE non banale; (3) con MFA + dual-bucket il valore aggiunto è incrementale, non critico. Se implementata: mai obbligatoria, sempre config row disattivabile.

### Opzione E — Protezione infrastrutturale (WAF/reverse proxy/CDN)

**Tecnica**: nginx `limit_req` / Cloudflare WAF davanti al BE.

**Mia opinione**: ✅ **necessaria ma insufficiente da sola — e non è governabile dal prodotto**. La dottrina attuale (`authentication.mdx:297`) dice "configurata a livello infra" — ma questo è un *wishful contract*: nulla verifica che l'infra del cliente ce l'abbia davvero, e in dev sicuramente non c'è. Il volumetrico DDoS serio (L3/L4, flood L7 massivo) NON è fermabile in Express — serve per forza quel layer. Risoluzione: defense-in-depth — app-layer come baseline governata e testata (Fase 1), infra-layer come deployment guide documentata (Fase 4). La doc va emendata: da "è compito dell'infra" a "l'app ha la sua baseline; l'infra aggiunge il volumetrico".

### Opzione F — MFA enforcement / risk-based step-up

**Mia opinione**: ✅ **la singola misura statisticamente più efficace** (Microsoft: 99.9% compromissioni da password evitate) — e l'infrastruttura c'è già tutta (TOTP, step-up, passkey). La leva rimasta è di *policy*: config per rendere MFA obbligatorio almeno per admin, enforcement a enrollment. Il risk-based adaptiveness (step-up solo su segnali: IP nuovo, paese insolito) è potente ma complesso — lo terrei come evoluzione, non come prerequisito. Fase 3.

### Opzione G — Paste filtering / isTrusted client-side (la domanda originale)

**Mia opinione**: ❌ **security theater per questo threat model — NON implementare**. Evidenza empirica raccolta: (1) il paste sintetico da `dispatchEvent` non riempie nemmeno i campi per spec W3C ("will not affect the contents of the document") — la minaccia naive non funziona già da sola; (2) Playwright/Selenium/CDP producono eventi con `isTrusted: true` — bypass gratis; (3) i bot non incollano: impostano `.value` (zero eventi) o iniettano keystroke; (4) bloccare il paste è anti-pattern esplicito NIST SP 800-63B / NCSC ("SPP") / audit Lighthouse — danneggia i password manager che sono la difesa #1 anti-phishing degli utenti. Da documentare come decisione chiusa (task 12) così non torna.

### Opzione H — Honeypot fields/endpoints

**Mia opinione**: 🟡 **marginalmente utile, costo quasi zero, priorità bassa**. Un campo invisibile nel form compilato solo da bot naive è un segnale di detection quasi gratis — ma i bot seri non compilano form, chiamano l'API. Valutare dentro la Fase 2 come segnale aggiuntivo, mai come feature a sé.

### Opzione I — Tuning lockout Casdoor

**Mia opinione**: 🟡 **da verificare, non da assumere**. Il lockout per-account di Casdoor resta utile come ultimo miglio, ma (1) non copre spraying, (2) è arma di DoS contro la vittima se le soglie sono troppo aggressive. In TOC pre-flight: leggere la config corrente dell'app Casdoor `primebrick-api` e valutare se i valori (failed attempts, freeze minutes) sono sensati rispetto ai bucket della Fase 1 — idealmente il bucket per-username spara PRIMA del lockout Casdoor, rendendo il lockout residuale e raro.

## Raccomandazione finale e phasing

```
Fase 1 (core, autonoma)     → dual-bucket rate limiting + 429 contract + config rows + test
Fase 2 (detection)          → job su auth_events + security_event alerting + indice ip
Fase 3 (rafforzamento)      → MFA enforcement policy + CAPTCHA adattivo opzionale
Fase 4 (deployment)         → guida infra-layer per self-hosted
Trasversale                 → doc: niente paste-filtering, dottrina defense-in-depth
```

**Perché questo ordine**: la Fase 1 è l'unica che chiude tutti e cinque gli attacchi del threat model simultaneamente con enforcement costruttivo; le altre fasi sono additive e indipendenti — ognuna shippabile separatamente. La Fase 1 non dipende da nulla che non esista già (Redis, redis client SDK, registerRoutes, config_entries, auth config cache invalidation).

## Fase 1 — design detail (pseudo-codice per TOC = trascrizione)

### Config rows proposte (config_entries, group `security`)

| key | type | default | reserved |
|---|---|---|---|
| `security_login_rate_limit_ip_points` | bigint | `20` | sì |
| `security_login_rate_limit_ip_duration_sec` | bigint | `300` | sì |
| `security_login_rate_limit_ip_block_sec` | bigint | `900` | sì |
| `security_login_rate_limit_user_points` | bigint | `5` | sì |
| `security_login_rate_limit_user_duration_sec` | bigint | `300` | sì |
| `security_login_rate_limit_user_block_sec` | bigint | `900` | sì |
| `security_mfa_verify_rate_limit_points` | bigint | `5` | sì |
| `security_welcome_otp_rate_limit_points` | bigint | `3` | sì |

Razionale valori: 5 tentativi/5min per username spara PRIMA del lockout Casdoor tipico (che conta fallimenti, non tentativi — il bucket conta anche i successi, volutamente); 20/5min per IP consente un ufficio dietro NAT ma ferma sweep. Tuning post-UAT via config, mai redeploy.

### Middleware shape (construction-time enforcement)

```ts
// src/http/auth-rate-limit.middleware.ts — trasporto, no business logic
// factory chiamata in wiring.ts, inserita in middlewares[] per ogni rotta auth pubblica
export function makeAuthRateLimitMiddleware(opts: {
  userKeyExtractor: (req: Request) => string | null; // username, challenge token, o null
  ipLimiter: RateLimiterRedis;    // bucket per-IP
  userLimiter: RateLimiterRedis;  // bucket per-username/challenge
}): RequestHandler {
  return asyncHandler(async (req, res, next) => {
    // 1. fail-closed se Redis down? NO — decisone: fail-open + security_event log
    //    (Redis down è già 503-wide per /health; chiudere login renderebbe
    //    l'outage Redis un outage totale di auth. OWASP-aligned: availability first,
    //    ma l'evento È un security_event strutturato — mai silenzioso)
    // 2. consume su ENTRAMBI i bucket indipendentemente (OWASP: mai chiave combinata)
    // 3. se uno spara → 429 generico, RFC7807, internal_code "rate_limited",
    //    STESSO body per entrambi i bucket (no oracle su quale bucket)
  });
}
```

### Decisioni di design da ratificare con l'utente in TOC (STOP items)

1. **Fail-open vs fail-closed quando Redis è down** — raccomandazione: fail-open + `security_event` (Redis down è già incidente visibile via /health; chiudere login amplifica l'outage)
2. **x-forwarded-for trust** — oggi `request_ctx.ip_address` usa `x-forwarded-for` senza validazione (`auth-session.router.ts:98`): spoofabile! Per il rate limiting serve decidere: trust proxy configurato o IP socket. Rischio: bucket keyed su header spoofabile = attacker evade il bucket per-IP ruotando l'header. **Punto critico da risolvere nel design TOC** — probabile soluzione: `app.set('trust proxy', ...)` configurabile + keying sul primo IP della chain solo se proxy fidato.
3. **MFA verify**: keyed su challenge token (non username — il token è il contesto), con consumo anche a successo.
4. **check-email/check-username**: user enumeration — valutare se chiuderle dietro autenticazione o bucket per-IP stretto. Decisione prodotto (rompe flussi UX?).

### Acceptance criteria Fase 1

- [ ] 6° tentativo login stesso username in 5min → 429 `rate_limited` anche da IP diversi (2 shell/curl distinti)
- [ ] 21° tentativo login stesso IP in 5min su username diversi → 429 anche se nessun username ha superato il suo bucket
- [ ] 429 identico nei due casi (byte-comparable body — no oracle)
- [ ] Redis down → login funziona + `security_event` `rate_limiter_degraded` nei log
- [ ] config row change → invalidateAuthConfig → nuovo threshold attivo senza restart
- [ ] test vitest: bucket logic unit + test runtime sul dev stack (spec persistente, canonical location — mai probe usa-e-getta)
- [ ] `pnpm run check` verde; doc `authentication.mdx` emendata nella stessa PR

### Scope esplicitamente FUORI dalla Fase 1

Niente CAPTCHA, niente MFA policy change, niente modifica lockout Casdoor, niente paste/client-side filtering. Deviazione = STOP + update piano.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

## USER-RATIFIED DESIGN EVIDENCE — 2026-12-08 session (validation dialog, verbatim decisions)

### E1. TWO-SURFACE SEPARATION (ratified — organizing principle)

- **Surface 1 — public auth** (Fase 1 scope): login/refresh/mfa/welcome/passkey. Pre-authentication: NO identity, NO tenant, keys are username+IP only. Fixed paths, no path params. Tiering impossible by construction pre-auth — system default is the only possible policy.
- **Surface 2 — authenticated API** (entity CRUD/RPC/MCP — former "Fase 2-security" expansion): post-authentication, identity resolved (user+tenant or api_key). This is where per-identity keying, FE-burst tolerance and commercial tiering live. DO NOT fuse the two surfaces in one middleware with one keying — strict where it must be generous (FE burst) and blind where it must see (uuid scan) is the classic failure mode.

### E2. ROUTE-PATTERN KEYING (ratified — critical correctness rule)

The rate-limit key is the route PATTERN, never the concrete path: `/entities/customer/:id` aggregates all scans; uuid-bearing concrete paths as keys = invisible enumeration (each call a distinct key). Query strings never in keys. The pattern is available at composition time (factory-produced routes declare it) — enforcement by construction, no regex extraction. User-originated insight, 2026-12-08.

### E3. FE BURST vs EXTERNAL LOOP (ratified — calibration principle)

FE mounts pages with 4+ parallel calls (meta/entity/...) — legitimate burst, terminates. External clients loop targeted calls — sustained volume. The distinguishing signal is DURATION not burst: authenticated surface keys per-identity with generous short-window + burst tolerance; the window catches the 4000-call loop, never the 4-call mount.

### E4. TIERING AS SELLABLE FEATURE (ratified — business framing)

Rate limiting is a commercial element: resolution hierarchy `client-credentials override → tenant override → system default (config_entries)`. Keyed on resolved identity (api_key id for shield/MCP clients — client credentials IS a user with its token). Overrides are tenant/commercial data — probably NOT config_entries (global system config) but tenant-owned tables; decision deferred to Fase-2 TIC.

### E5. ARCH-FIRST DIRECTIVE (ratified — mandatory sequencing)

Do NOT build the rate limiter on the as-is BE auth routers: they predate the meta-decl/entity-decoration/autowired architecture (chain migration JH PoC → CRM → AI → ES → WH → BE has not reached BE). Building on as-is = instant stupid debt. MANDATORY for Fase 1: FIRST bring the censused Fase-1 auth routes into the new architecture (scoped to ONLY the empirically censused impacted paths — NOT the whole BE), THEN implement the middleware on the corrected wiring. This migration is propedeutic: Fase 2 reuses the same middleware extended to the authed scenario — DRY by construction from day one. Documentation must let a DEV opt-out or configure per-route.

### E6. UNIFIED-BY-CONSTRUCTION VISION (user question — answer ratified in design)

User proposal: the rate limiter goes on EVERYTHING by construction; Fase 1 and Fase 2 conceptually merge; internal logic determines behavior. Verdict: CORRECT vision — the middleware is a construction-time default with declared config/opt-out per route (same shape as auth/permissions in registerRoutes: absence of declaration = default applies, never absent protection). Exemptions are explicit declarations, not missing wiring.

### E7. OPEN CENSUS QUESTION — internal HTTP routes

User question pending empirical answer: is there a precise class of routes that cannot go under rate-limit? Internal non-exposed HTTP routes for microservice management/orchestration exist — WHY weren't they converted to NATS? Census + classification required in TIC before the unified middleware design. Working hypothesis (to verify): health/probe endpoints are the only legitimate exemption class (orchestrator polling, tight intervals, machine-consumed); webhook ingress needs per-source-key limiting not exemption; shield-authenticated internal routes still deserve generous per-client-key limiting (compromised-key/buggy-loop protection) unless the answer is "convert to NATS".

## TIC-AMPLIATO — Turn 1 census evidence (2026-12-08, empirical)

### C1. Fase-1 public surface — CONFIRMED + SCOPE CORRECTION

`grep path: src/controllers/http` — auth routers hold 40+ routes. Public (pre-auth) subset confirmed as plan-censused: login, refresh, mfa/verify, mfa/step-up/verify, welcome/{verify,verify-otp,send-otp,complete}, users/{check-email,check-username} (enumeration surface), webauthn signin/{begin,finish}, login-alert (TBS — verify permission).
**SCOPE CORRECTION — the original census missed a public surface**: `src/controllers/http/mcp/oauth-{authorize,token,dcr,metadata}.router.ts` — OAuth endpoints are public-by-spec and the token endpoint is brute-forceable (client_secret guessing). Fase 1 surface must extend to mcp/oauth-token + oauth-dcr at minimum. Original census covered only auth/*.router.ts.

### C2. Probe class — CONFIRMED

`primebrick-v3-sdk/src/http/http-server.ts:121` — `GET /health` answered at server level before user routing. The legitimate exempt class exists exactly as hypothesized in E7.

### C3. Internal orchestration HTTP routes — PRELIMINARY NEGATIVE

No microservice-management/orchestration HTTP routes found in BE controllers: `system.router.ts` is admin-facing user surface (orgs/roles/services registry CRUD for the UI), not orchestration. Service-to-service is NATS already. UNVERIFIED: `proxy.router.ts` role (possibly ingress-facing gateway fan-out to US — needs Turn-2 read). If confirmed ingress-facing, it carries the shield class, not an exemption.

### C4. Entities surface already migrated — auth is the custom remainder

`/api/v1/entities/config_entry*` routes exist with meta/bulk/audit/restore — the autowired entity-decoration pattern is live in BE for entities. The pre-arch remainder is exactly the hand-written custom surface: auth routers + wiring.ts manual service factories (`makeAuthSessionService` et al — construction by hand, no factory brand).

### C5. Arch target — SDK closed-set factories (verbatim from sdk/AGENTS.md)

"Route factory is a closed set: HTTP routes exist only via makeRpcRouter, makeOpenApiHandler, composeRouteHandlers — outputs carry a runtime brand; createMicroservice refuses to boot unbranded handlers. New route kinds must be added INSIDE the factories, never as an escape hatch."
E5 migration target for auth routes = RpcRoute declarations through the branded factories (the us-v3 api-path-conventions shape: `/api/v1/actions/:action` for non-CRUD), NOT entity decoration (login is an action, not an entity). OPEN for Turn 2: how BE boots its HTTP surface today vs createMicroservice brand enforcement (BE is the gateway — verify whether brand-check applies), and the middlewares[] composition seam inside makeRpcRouter where the rate-limiter class declaration belongs BY CONSTRUCTION.

### TURN-1 NOT DONE (honest residuals for Turn 2)
- proxy.router.ts + services-events (SSE) role verification
- translations/mcp-call permission classes (public vs authed)
- master plan / job-handler-standard-migration read — the BE migration target anatomy
- per-route public/authed permission census table (final, file:line per route)

---

## TIC-AMPLIATO — TURN 2 OUTPUT (2026-12-08, empirical — every claim file:line)

### C6. Scope-1 — proxy.router.ts + services-events.router.ts roles: VERIFIED

**`proxy.router.ts` is NOT an orchestration/shield exemption class — it is browser-facing AUTHENTICATED fan-out:**
- `ALL /svc/:serviceCode/*` → `rbacHandler([Permission.AUTHENTICATED_USER])` + `proxyRequest` — `proxy.router.ts:18-22`. Generic fan-out to microservices; the shield/provenance signing is OUTBOUND (BE→US via `internalFetch`), the inbound side is the browser user.
- `ALL /api/v1/ai/*` → `AUTHENTICATED_USER` + `proxyRequestSse` — `proxy.router.ts:28-32`. SSE streaming variant (AI chat).

**`services-events.router.ts` is browser-facing AUTHENTICATED SSE:**
- `GET /api/v1/system/services/events` → `AUTHENTICATED_USER` — `services-events.router.ts:35-37`. Long-lived connection (15s keep-alive, `services-events.router.ts:26,71`).

**Consequence for E7**: no internal-orchestration-over-HTTP exemption class exists in the BE. The ONLY service-to-service HTTP endpoint in the entire BE is `GET /api/v1/system/docs/pack` — protected by `requireInternalProvenance()` (`system.router.ts:76-77`; the only consumer of `provenance.middleware.ts` besides its definition, grep-verified). C3 negative is now CONFIRMED. E7 is CLOSED: the exemption classes are exactly TWO — (a) probe `/api/v1/health` (orchestrator polling, machine-consumed), (b) provenance-sealed S2S `docs/pack` (already authenticated by construction stronger than any rate limit — the HMAC proof IS the identity; it still deserves generous per-client-key limiting per E7 hypothesis, but never public-class strictness).

**SSE class note for design**: SSE endpoints hold ONE connection per open browser tab — per-request bucket semantics still apply (each connect is one request) but reconnection loops (network flaps, HMR) are legitimate bursts. The authed-surface calibration (E3: duration-is-the-signal) covers this; no exemption needed, noted for threshold design.

### C7. Scope-2 — FINAL per-route permission census (file:line, exhaustive)

#### SURFACE 1 — PUBLIC (pre-auth) — the Fase-1 attack surface

| # | Method+Path | Evidence | Class note |
|---|---|---|---|
| P1 | POST `/api/v1/auth/login` | `auth-session.router.ts:271` | brute force/stuffing/spraying — bcrypt-costly |
| P2 | POST `/api/v1/auth/refresh` | `auth-session.router.ts:278` | token abuse, volumetric |
| P3 | POST `/api/v1/auth/logout` | `auth-session.router.ts:284` | volumetric (low value but unlimited) |
| P4 | GET `/api/v1/auth/config` | `auth-session.router.ts:290` | volumetric, cheap |
| P5 | POST `/api/v1/auth/webauthn/signin/begin` | `auth-webauthn.router.ts:185` | volumetric, Redis-consuming (challenge relay) |
| P6 | POST `/api/v1/auth/webauthn/signin/finish` | `auth-webauthn.router.ts:192` | cryptographic brute force |
| P7 | POST `/api/v1/auth/mfa/verify` | `auth-mfa.router.ts:190` | **TOTP brute force — 10⁶ space online** |
| P8 | POST `/api/v1/auth/mfa/challenge/refresh` | `auth-mfa.router.ts:197` | ⚠️ **MISSED in original census** — volumetric + challenge abuse |
| P9 | POST `/api/v1/auth/welcome/verify` | `auth-invitation.router.ts:154` | token brute force |
| P10 | POST `/api/v1/auth/welcome/send-otp` | `auth-invitation.router.ts:161` | **email bombing** |
| P11 | POST `/api/v1/auth/welcome/verify-otp` | `auth-invitation.router.ts:168` | OTP brute force |
| P12 | POST `/api/v1/auth/welcome/complete` | `auth-invitation.router.ts:175` | account-claim abuse |
| P13 | POST `/api/v1/auth/login-alert` | `auth-invitation.router.ts:194` | volumetric — verified PUBLIC + POST (Turn-1 TBS closed) |
| P14 | GET `/api/v1/system/password-policy` | `system.router.ts:108-109` | cheap read, pre-auth needed (welcome flow) |
| P15 | GET `/api/v1/system/translations/public/:language` | `translations.router.ts:134-135` | cheap read, pre-auth needed (login i18n) |
| P16 | GET `/api/v1/openapi.json` | `openapi/router.ts:10` + mounted `index.ts:271` | **raw Router, NO rbacHandler** — outside protected-net |
| P17 | GET `/api/v1/openapi/aggregated.json` | `aggregated-router.ts:26` + `index.ts:272` | **raw Router, NO rbacHandler; EXPENSIVE — fans out to all online microservices on cache miss** (30s in-memory TTL, `aggregated-router.ts:20-21`); per-pod cache × multi-pod = real cost amplification |
| P18 | GET `/.well-known/oauth-authorization-server` | `oauth-metadata.router.ts:96` | public-by-spec RFC 8414; **raw Router, zero rbac** |
| P19 | GET `/.well-known/oauth-protected-resource/mcp` | `oauth-metadata.router.ts:112` | public-by-spec RFC 9728; raw |
| P20 | POST `/mcp/oauth/register` | `oauth-dcr.router.ts:95` | **DCR flooding surface — writes DB rows**; raw |
| P21 | DELETE `/mcp/oauth/register/:clientId` | `oauth-dcr.router.ts:150` | raw |
| P22 | GET `/mcp/oauth/authorize` | `oauth-authorize.router.ts:69` | public-by-spec; raw |
| P23 | GET `/mcp/oauth/callback` | `oauth-authorize.router.ts:193` | public-by-spec; raw |
| P24 | POST `/mcp/oauth/token` | `oauth-token.router.ts:59` | **client_secret brute-forceable**; raw |
| P25 | GET `/api/v1/health` | `index.ts:264` | probe class — EXEMPT candidate (orchestrator polling); raw `app.get` |

#### SURFACE 2 — AUTHENTICATED (post-auth, per-identity keying — Fase-2 shape, census for completeness)

| Group | Routes | Permission | Evidence |
|---|---|---|---|
| auth session | PATCH+GET `/auth/me`, GET `/me/meta`, POST `/me/dismiss-auth-method-enforcer`, POST `/me/change-password`, GET+PUT+DELETE `/me/preferences[/:key]` (×5) | AUTHENTICATED_USER | `auth-session.router.ts:296-349` |
| webauthn mgmt | signup/begin+finish, GET credentials, sync-passkeys, DELETE credentials/:id | AUTHENTICATED_USER | `auth-webauthn.router.ts:199-224` |
| mfa mgmt | enroll/begin+finish, GET factors, DELETE factors/:uuid, step-up/initiate+verify | AUTHENTICATED_USER | `auth-mfa.router.ts:165-211` |
| invitations admin | POST `/invitations/:uuid/revoke`+`/resend` | USER_PROFILE_UPDATE_SINGLE | `auth-invitation.router.ts:182-188` |
| users admin | POST/PUT/DELETE `/auth/users[/:uuid]` + restore + suspend + reactivate + change-password | USER_PROFILE_* / AUTHENTICATED_ADMIN | `users.router.ts:154-191` |
| **availability checks** | GET `/auth/users/check-email` + `/check-username` | **USER_PROFILE_READ_ALL — NOT PUBLIC** | `auth-check.router.ts:61,67` |
| entities BE-local | organization, user_profile, role_mapping (makeEntityRouter); config_entry ×10 (registerRoutes, ADMIN + step-up on delete); translation CRUD | per-entity `*_READ/UPDATE/...` | `organizations.router.ts:64+`, `user-profiles.router.ts:33-56`, `role-mappings.router.ts:99+`, `config-entries.router.ts:230-289`, `translations.router.ts:177-217` |
| system RPC | organizations/active, roles/active, permissions, services CRUD+toggle, db-migration ×5 | AUTHENTICATED_USER / MODULES_* / AUTHENTICATED_ADMIN | `system.router.ts:84-231` |
| modules discovery | GET `/api/v1/modules` | AUTHENTICATED_USER | `index.ts:276` |
| mcp-call | GET `/system/mcp/tools`, POST `/system/mcp/call` | AUTHENTICATED_USER | `mcp-call.router.ts:34-47` |
| proxy fan-out | ALL `/svc/:serviceCode/*`, ALL `/api/v1/ai/*` (SSE) | AUTHENTICATED_USER | `proxy.router.ts:18-32` |
| SSE events | GET `/system/services/events` | AUTHENTICATED_USER | `services-events.router.ts:35-37` |
| collaboration | POST+GET `/entities/:entity/:uuid/presence[/events]` ×3 | AUTHENTICATED_USER | `collaboration.router.ts:45-73` |
| translations misc | GET `/system/translations/find`, GET `/system/translations/:module/:language` | AUTHENTICATED_USER | `translations.router.ts:152-161` |
| MCP transport | POST `/mcp` (GET/DELETE → 405) | **OAuth Bearer via `requireBearerAuth` — NOT rbacHandler** | `mcp/index.ts:84-108` |
| S2S provenance | GET `/system/docs/pack` | `requireInternalProvenance()` — HMAC proof | `system.router.ts:76-77` |

#### ⚠️ CENSUS CORRECTIONS vs Turn-1/original surface table (material)

1. **`check-email`/`check-username` are NOT public** — they require `USER_PROFILE_READ_ALL` (`auth-check.router.ts:61-72`). The original surface table row "user enumeration" was WRONG: there is NO public enumeration surface via those endpoints today. (Enumeration via login oracle responses is a separate matter — not in Fase-1 scope.)
2. **`mfa/step-up/verify` is NOT public** — `AUTHENTICATED_USER` (`auth-mfa.router.ts:211`); the original table lumped it into the public TOTP-brute-force row. Correct public TOTP exposure is `mfa/verify` only (login-time).
3. **`mfa/challenge/refresh` is PUBLIC and was MISSED entirely** (`auth-mfa.router.ts:197`).
4. **The entire mcp/oauth surface (P18-P24) + openapi endpoints (P16-P17) are raw `Router()` mounts with ZERO rbacHandler** — they live outside the `makeProtectedRouter` default-deny net entirely: no permission declaration, no construction-time anything. Even the "declaration" philosophy of the BE-local family does not reach them. They are public-by-spec NECESSARILY — but today their publicness is undeclared and invisible, exactly what E6 forbids.
5. **`logout` + `auth/config` are public** — minor, but they are unlimited pre-auth surface (P3/P4) and belong in the census.
6. The taxonomy draft `be-endpoint-anatomy-taxonomy-standard.md` (status DRAFT) is stale on multiple rows (mfa/verify as AUTHENTICATED, login-alert as GET, invitations as ADMIN, password-policy as AUTHENTICATED) — noted, NOT fixed here (out of scope; that plan owns its own reconciliation).

### C8. Scope-3 — migration-chain anatomy (the target shape, evidence)

The chain JH PoC → CRM → AI → ES → WH migrates **microservices** (us-v3). The anatomy of "migrated" is (`job-handler` as the PoC reference):

1. **ONE declaration produces routes+spec**: `makeServiceRoutes({ schemas, info, serverUrl, tags, entities, rpc })` — `job-handler/src/service-routes.ts:23-42`; the OpenAPI spec is derived from the same object, never restated (anti-drift by construction, `sdk/service-routes.ts:1-20`).
2. **Entities**: `entities-route.ts` — declaration arrays consumed by SDK `makeEntityRouter` (sdk/http/entity-router.ts — NOT the BE-local one).
3. **Non-entity actions**: `RpcRoute[]` tables at `/api/v1/actions/:action` with `entity_op` bindings for row/bulk CTA derivation — `job-handler/src/controllers/http/actions-route.ts:1-21`.
4. **Boot**: `createMicroservice({ routeHandler, ... })` — brand-enforced (`job-handler/src/index.ts:29`); `composeRouteHandlers`/`makeRpcRouter` throw at construction on unbranded input (`rpc-router.ts:555-565`); unbranded boot rejected.
5. **us-v3 rule 11 (AGENTS.md)**: "every HTTP route MUST be declared as RpcRoute[] and mounted via the SDK's makeRpcRouter… arbitrary `(req,res,url)=>boolean` functions do not exist in this repo" — the end-state the chain converges to.
6. `job-handler-standard-migration.md` is about FE nav paths — NOT the HTTP architecture; the master reference for HTTP migration anatomy is the us-v3 AGENTS.md rule-set + `crm-migration-completion.md` ledger (entities-route.ts decls, nav auto-wire). Reading receipts updated accordingly.

**Key structural gap for the BE**: the chain never reached the BE because the BE does not boot through `createMicroservice` at all — the entire enforcement ladder (brand-check, one-declaration spec, closed-set composition) is structurally inapplicable to a raw `express()` app. Migrating BE routes to the new architecture therefore requires a carrier decision FIRST (see C9/design).

### C9. Scope-4 — KEY QUESTION answers (empirical)

**Q1: How does the BE boot its HTTP surface today?**
Raw Express, hand-composed (`src/index.ts:56`): `cors` → `extJsonBodyParser` → `cookieParser` → `extJsonMiddleware` (lines 62-69) → `app.get("/api/v1/health")` direct (264) → `openApiRouter`+`aggregatedOpenApiRouter` raw mounts (271-272) → `makeProtectedRouter` `/modules` at `/api/v1` (275-293) → `mountModules(app)` (295; org/system/translations/auth/proxy/collaboration — `modules/index.ts:25-36`) → `mountMcp(app,"/mcp")` (302) → `errorHandler` (304) → `app.listen` (315). Startup tasks are async-retried AFTER listen (328-352) — the server answers before DB/NATS are up.

**Q2: Is the gateway branded-composed? — NO, structurally impossible today.**
The brand check lives in `createMicroservice`, which the BE never calls. BE routers are Express `Router` objects mounted via `app.use` — nothing validates anything about them at boot. The BE-local family (`makeProtectedRouter` default-deny `protected-router.ts:38-57`, `rbacHandler` PERMISSION_DECLARED brand `rbac.middleware.ts:46`) is a partial enforcement precursor, but it is OPT-IN, not closed-set: raw `Router()` mounts bypass it completely — and the census proves the bypass is not hypothetical but the norm for exactly the most sensitive surface (oauth/openapi/health/proxy = P16-P25 + proxy).

**Q3: Where exactly is the `middlewares[]` seam inside `makeRpcRouter`? — IT DOES NOT EXIST, by design.**
The chain is hardcoded inside the factory closure (`rpc-router.ts:404-521`): auth resolve (407-420) → session mirror AsyncLocalStorage (426-441) → RBAC (444-446) → MFA step-up (448-474) → body validation (476-484) → handler (514) → RFC 7807 mapping (522-546). There is NO generic middleware hook and no per-route escape. Extension happens ONLY as declared route fields baked into the chain — precedents: `streaming` (sse), `rawBody`, `mfa`, `entity_op` (`rpc-router.ts:92-126`). The BE-local `RouteDef.middlewares[]` (`define-route.ts:42-44`) is exactly the escape-hatch shape the SDK closed set forbids.

**→ The seam for the rate-limiter class declaration is: a NEW declared field on `RpcRoute` + a NEW baked-in chain stage inside the factory — added INSIDE `makeRpcRouter` per the closed-set rule (sdk/AGENTS.md: "New route kinds must be added INSIDE the factories, never as an escape hatch").** This is not a interpretation — it is the only answer consistent with the doctrine.

### MIGRATION DESIGN — Fase-1 auth+oauth routes → RpcRoute/factory shape (scope-5 pseudo-code, no implementation)

#### Design cornerstone: the Express-carrier problem and the adapter answer

The SDK `RouteHandler` signature is `(req: IncomingMessage, res: ServerResponse, url: URL) => Promise<boolean>` (`rpc-router.ts:197-201`) — transport-minimal. Express `req`/`res` ARE subclasses of the node types. Therefore the SAME SDK factory output can be mounted inside the BE's Express app through a thin adapter — no factory fork, no closed-set divergence, incremental migration possible while Express stays for the not-yet-migrated surface (MCP transport SDK is Express-bound — `@modelcontextprotocol/express` at `mcp/index.ts:22` — and full Express exit is explicitly OUT of scope):

```ts
// be src/http/sdk-route-adapter.ts — the ONE sanctioned bridge (NEW)
export function mountFactoryRoutes(app: Express, handler: RouteHandler): void {
  app.use((req, res, next) => {
    const url = new URL(req.originalUrl, `http://${req.headers.host ?? "localhost"}`);
    void handler(req, res, url)
      .then((handled) => { if (!handled) next(); })
      .catch(next);
  });
}
// index.ts — mounted BEFORE extJsonBodyParser for migrated prefixes:
// the SDK chain reads the raw body itself (rpc-router.ts:273-281 extJsonParse);
// a pre-consumed stream would starve it. Cookies: handlers read req.headers.cookie
// directly (no cookieParser dependency inside factory routes).
```

Integration costs honestly assessed: (a) mount-order discipline — factory routes before body-parser; (b) cookies parsed in-handler (small util, replaces cookieParser for these routes); (c) `verifyHttpRequest` already supports STANDALONE mode (sdk authentication.mdx:55-76) — the BE's exact auth semantics are preserved by the same SDK verifier, no re-implementation; (d) the legacy `middlewares[]` validations migrate INTO the `body:` validator field — zod schemas already exist, transcription not redesign.

#### Part A — SDK factory extension (the governed seam — lands in primebrick-v3-sdk)

```ts
// sdk/src/http/rpc-router.ts — RpcRoute gains ONE declared field
export type TrafficClass =
  | "auth-public"   // pre-auth surface: strict, keyed ip + declared user_key
  | "authed"        // post-auth: per-identity, burst-tolerant, duration-signaled (E3)
  | "internal"      // api_key / provenance-sealed: generous per-client-key
  | "webhook"       // ingress: per-source-key
  | "exempt";       // probe class ONLY — requires visible reason

interface RpcRoute {
  // ...existing fields unchanged...
  traffic?: {
    class?: TrafficClass;          // DEFAULT DERIVED — absence is never absence of protection (E6)
    user_key?: (body: unknown) => string | null;  // auth-public only: username/challenge extraction (E1)
    exempt_reason?: string;        // MANDATORY when class==="exempt" — construction throws otherwise
  };
}
```

Construction-time derivation + validation inside `makeRpcRouter` (same checkpoint style as permissions at `rpc-router.ts:359-378`):
```
class = route.traffic?.class ?? derive(auth)   // "public"→auth-public · "user"→authed · "api_key"→internal
throw if class==="exempt" && !exempt_reason
throw if class==="auth-public" && user_key extractor absent AND route has a body key candidate? — OPEN (see decisions)
throw if traffic.user_key present on non-auth-public class (nonsense combination)
```

New baked-in chain stage — position FIRST, before auth resolve (the whole point: reject before any expensive work — JWT verify, bcrypt grant, DB):
```
// inside the branded handler, before line 407 auth resolution:
const keyMaterial = resolveKeys(req, route)   // DN3 RATIFIED: socket-ip sempre; XFF rightmost-entry SOLO se config behind_reverse_proxy=true AND ip_socket ∈ trusted_proxies whitelist → key {socket}:{xff}; altrimenti XFF ignorato. + user_key(body?) per rotte credenziate (DN2 RATIFIED: obbligatorio + allowlist)
const verdict = await trafficPort.consume(route, keyMaterial)   // dual-bucket LUA-atomic redis
if (!verdict.allowed) → 429 RFC7807 internal_code:"rate_limited" — IDENTICAL body regardless of which bucket fired (no oracle)
if (verdict.degraded) → fail-open + security_event structured log (PENDING user decision fail-open vs fail-closed)
```

`trafficPort` — new SDK port (same lazy-getter pattern as `apiKeyPort`, `rpc-router.ts:382-383`), backed by `rate-limiter-flexible@11.5.0` on the raw redis client; thresholds resolved from `config_entries` through the existing config loader, hot-reloaded via `config.changed` broadcast — never constants, never redeploy-to-tune.

Note on body-dependent keying: `user_key` needs the body for login (username) — but the stage runs BEFORE body validation. Design resolution: the stage reads the raw body once (extJsonParse best-effort); on parse failure the request is still bucket-counted on ip-only and passed on — validation produces the 400 downstream as today. The stream is then re-injected for the validation stage (the provenance layer already does exact-body buffering — `client-shield-and-secrets.mdx:61-67` — the pattern exists in the codebase).

#### Part B — BE migration of the censused Fase-1 routes

```
be src/controllers/http/auth/auth-public.routes.ts  (NEW — RpcRoute[] table)
  P1  POST /api/v1/auth/login        auth:"public"  traffic:{class:"auth-public", user_key:(b)=>b.username}
  P2  POST /api/v1/auth/refresh      auth:"public"  traffic:{class:"auth-public", user_key:(b)=>b.refresh_token_subject ?? null}
  P5/6 webauthn signin begin/finish  auth:"public"  traffic user_key challenge-bound
  P7/8 mfa/verify + challenge/refresh auth:"public" traffic user_key challenge-token-bound (per design decision 3 already in plan)
  P9-12 welcome ×4                   auth:"public"  traffic user_key token/email-bound
  P13 login-alert                    auth:"public"  traffic:{class:"auth-public"}  (no user key — ip-only, allowlist D-new-2)
  P3/4 logout, auth/config           auth:"public"  traffic:{class:"auth-public"}  (same class — la calibrazione è per CLASSE, mai per endpoint: E4)
  P14/15 password-policy, translations/public  auth:"public" traffic:{class:"auth-public"} — same class
be src/controllers/http/mcp/oauth-public.routes.ts  (NEW)
  P20/21 dcr register+delete         auth:"public"  traffic user_key client_id-bound where present
  P22/23 authorize+callback          auth:"public"  ip-only (allowlist D-new-2)
  P24 token                          auth:"public"  user_key client_id-bound  ← client_secret brute-force bucket
  P18/19 well-known ×2               auth:"public"  same class
  P16/17 openapi ×2                  auth:"public"  traffic:{class:"auth-public"} — aggregated è cost-amplificante: se la calibrazione per-classe in TOC mostrerà che il budget auth-public è troppo largo per questo costo, la risposta è una sotto-classe dichiarata nel closed-union, MAI tuning per-endpoint
  P25 health                         auth:"public"  traffic:{class:"exempt", exempt_reason:"probe — orchestrator polling (k8s/compose healthcheck), machine-consumed, no business cost"}
```

Mounting: `makeServiceRoutes`-equivalent single declaration is us-v3-shaped; the BE instead composes `composeRouteHandlers(makeRpcRouter(authPublicRoutes), makeRpcRouter(oauthPublicRoutes), …)` mounted through the adapter — ONE adapter mount point in `index.ts`, before the body parser. The legacy routers for these paths are DELETED in the same PR (no shadowing ambiguity — Express falls through in mount order).

#### Part C — what this migration does NOT touch (scope honesty)

Authed surface (Surface-2), `/mcp` transport endpoint (MCP-SDK-bound), entity CRUD (already factory-shaped BE-local), SSE endpoints, docs/pack provenance endpoint, the BE-local `makeEntityRouter` family. Those are Fase-2+ conversations — the authed-surface migration reuses the SAME seam with `authed` class defaults, DRY by construction from day one (E5).

#### Open design decisions surfaced by Turn 2 — USER DECISIONS REQUIRED (add to pending STOP items)

- **D-new-1: Express-carrier adapter ratification** — ✅ **RATIFIED by user 2026-12-08 (verbatim: "DN1 - adapter")**. The design keeps Express as the transport carrier and mounts SDK factory output through the thin adapter. Full createMicroservice migration of the BE is rejected (MCP-SDK Express-bound anyway).
- **D-new-2: `user_key` mandatory vs optional on auth-public** — ✅ **RATIFIED by user 2026-12-08 (verbatim: "DN2 - ok required+allowlist")**. `user_key` è obbligatorio a construction-time sulle route auth-public credenziate; le route intrinsecamente ip-only (login-alert, well-known, authorize/callback) stanno in un'allowlist esplicita e visibile. Plain-language explanation (user asked 2026-12-08): il rate limiter conta i tentativi in due bucket indipendenti (OWASP dual-bucket): uno chiavato sull'**IP** chiamante, uno chiavato sullo **username** che si sta provando. Perché il secondo esista, la factory deve sapere DOVE leggere lo username nella richiesta (nel body del login c'è `body.username`) — `user_key` è l'estrattore dichiarato nella route. Se opzionale, uno sviluppatore futuro che aggiunge una route pubblica credenziata può dimenticarlo e la protezione per-username muore in silenzio (proprio il failure mode che E6 vieta).
- **D-new-3: x-forwarded-for trust** — ✅ **RATIFIED by user 2026-12-08 con design proposto dall'utente** (verbatim: "non possiamo usare l'ip del socket e basta e quando X-Forwarded-For c'è usarlo come group key es. {ip_socket}:{behalf_of} in modo che sia più fine ma abilitiamo X-Forwarded-For solo se nelle config_entries diciamo BEHIND_REVERSE_PROXY=true o qualcosa del genere e in quel caso facciamo il check che ip_socket sia annoverato nella whitelist o qualcosa del genere? non vorrei essere troppo over engineer ma anche farlo bene e non con edge case e workaround forzati, o logiche di falsa protezione"). Design finale ratificato con le precisioni ingegneristiche sotto:

  **Il modello (ratified)**:
  1. la chiave primaria è SEMPRE l'IP del socket TCP (non falsificabile)
  2. l'onorare `X-Forwarded-For` è gated da config row `security_rate_limit_behind_reverse_proxy` (boolean, default **false** — dev e deploy diretti non fidarsi mai)
  3. quando behind-proxy è true, il raffinamento XFF si applica SOLO se `ip_socket` è annoverato nella whitelist `security_rate_limit_trusted_proxies` (ip/cidr comma-separated — deployment-specific per costruzione, es. docker-network 172.x in self-hosted, range pubblicati Cloudflare nel caso CDN)
  4. se entrambe le condizioni valgono: key = `{ip_socket}:{xff_entry}` — più fine, risolve il problema shared-IP LATO SERVER (tutti gli utenti dietro il reverse proxy condividerebbero il socket del proxy; il raffinamento ridà a ogni client vero il suo bucket)
  5. altrimenti (behind=false, oppure socket non in whitelist): XFF **ignorato interamente**, key = `{ip_socket}`

  **Perché la whitelist è il pezzo critico (non over-engineering — È il confine di sicurezza)**: se behind-proxy=true fidasse XFF per QUALSIASI chiamante, un attaccante che raggiunge il BE bypassando il proxy (rete mal configurata, dev exposure) manderebbe XFF random a ogni richiesta → key composita sempre fresca → bucket mai pieno → protezione evaporata, la stessa falla che DN3 chiude. La whitelist è ciò che distingue "posso fidarmi di ciò che questo peer mi dice" da "questo peer è l'attaccante stesso". Costo: una config row — è il minimo sindacale, non over-engineering.

  **Precisioni aggiunte (ingegneria, parte della ratifica)**:
  - **quale entry della chain XFF**: lo scope è UN solo trusted proxy hop (caso reale: nginx/Cloudflare davanti al BE). Il proxy fidato appende/riscrive — si usa **l'entry più a destra** della chain (quella scritta dal proxy fidato; il rumore iniettato dal client sta più a sinistra e non viene mai letto). Chain multi-hop trusted: esplicitamente FUORI scope — documentato come non supportato, mai parsing euristico "a ritroso di N hop" (falsa precisione, edge-case factory)
  - **misconfiguration fail-safe**: behind=true MA whitelist vuota/non parsabile → XFF ignorato + `security_event` strutturato `rate_limit_proxy_config_invalid`. Fail verso la protezione, mai verso la convenienza — il boot-error non è opzione perché le config rows sono hot-reloadable a runtime
  - **normalizzazione**: entry XFF trim+lowercase prima dell'uso come key material (IPv6 mixed-case altrimenti frammenta i bucket — edge case reale, costo due righe)
  - **NON risolve** il shared-IP lato client (corporate Network Address Translation: 50 dipendenti dietro un IP pubblico aziendale — lì il socket È l'IP condiviso e nessun XFF può aiutare, il NAT avviene lato client): quella mitigazione resta decisione aperta separata (bundle con reward-on-success)
- **Threshold framing CORRECTED per user 2026-12-08** — le soglie sono per **classe di traffico** (auth-public/authed/internal/webhook) al livello **system-default** in `config_entries`, con override gerarchici E4 (client-credentials → tenant → default) sulla superficie autenticata. **MAI per endpoint** — la dicitura "per endpoint" era un residuo pre-ratifica E4 propagato per errore (vedi ledger 2026-12-08 correction turn). La decisione pendente vera: i **VALORI concreti** (punti/finestra/blocco) di ciascuna classe al livello default.
- fail-open vs fail-closed on Redis-down · reward-on-success yes/no · shared-IP mitigation (vedi sotto) · Fase-2b alerting channel.

#### Terminology correction — "shared-IP", NOT NATS (user correction 2026-12-08, verbatim: "non abbiamo mai parlato di coinvolgere nat nel rate limiter, anzi il contrario")

Il item pendente "NAT/shared-IP" significava **Network Address Translation** — mai il bus NATS. NATS non è nel data path del rate limiter e non lo sarà mai (il data path è Redis+LUA atomico; la propagazione config usa il broadcast `config.changed` esistente, che è infrastruttura ortogonale). Il problema reale: un ufficio di 50 persone esce su internet con **un solo IP pubblico condiviso** (corporate NAT). Se il bucket per-IP è stretto, colleghi legittimi si bloccano a vicenda — es. uno che sbaglia password 5 volte brucia il budget IP di tutto l'ufficio. La decisione pendente è quale mitigazione adottare (candidati: contare solo i fallimenti nel bucket IP; budget IP molto più largo del bucket user; nessuna mitigazione e si accetta il rischio). Interagisce con reward-on-success — vanno decise insieme. **La abbreviatura "NAT" è bandita da questo piano da qui in poi — sempre scritto per esteso.**


## DECISION ROUND 2 (2026-12-08) — user verdicts + standards research

### Ratified in this round (verbatim user answers)

- **Q-soglie-account ✅ RATIFIED**: baseline OWASP — 5 tentativi/5min → blocco 15min sul bucket account, tier DEFAULT (override per client-credentials/tenant già ratificato E4). User verbatim: "Baseline OWASP — MA CAZZO POI METTI NEL PIANO ASTRO (ce ne uno) DI DOCUMENTARE BENE QUESTA FIGATA, BENE BENE!!!!" → **REQUISITO DOCUMENTAZIONE RATIFICATO**: la documentazione del sistema di protezione è deliverable di prima classe della campagna (user-guide level, vendibile come capability di prodotto per E4 — il dual-bucket, i tiers, il trust model proxy, il comportamento per l'utente finale: cosa vede quando è bloccato, cosa vedono gli admin). Non un README tecnico: documentazione di prodotto scritta bene. Va in Fase 4/trasversale e nelle acceptance della campagna.
- **Q-redis-down ✅ RATIFIED**: fail-open + security_event strutturato. User verbatim: "A. ma non cera nemmeno da chiederlo" — fail-open ovvio per l'utente.
- **Q-reward-on-success ✅ RATIFIED — reset solo bucket account, mai IP**. User: "sarebbe A, ma non ho una vera scelta!" — l'utente ha fiutato correttamente: la ricerca conferma che NON era una vera scelta, è standard di industria. Fonte: **NIST SP 800-63B §5.2.2 / 800-63-4**: "When the subscriber successfully authenticates, the verifier SHOULD disregard any previous failed attempts" (rev-3 aggiunge "for that user from the same IP address"). Il vincolo mai-sul-bucket-IP resta nostro ed è corretto: nessuno standard endossa il reset dei contatori IP, e il laundering attack (un account valido azzera il contatore IP) è reale.

### Standards research receipts (web, 2026-12-08) — per la decisione shared-IP ancora aperta

Fonti lette: OWASP Authentication Cheat Sheet · OWASP WSTG Weak Lockout Mechanism · OWASP Credential Stuffing Prevention Cheat Sheet · NIST SP 800-63B (rev-3 §5.2.2 + rev-4) · mironsoft brute-force protection · ionize login-rate-limit-tuning · ARIN ACSP 2020.16 case study.

1. **Consensus unanime (OWASP/WSTG/NIST)**: il bucket ACCOUNT è la difesa primaria; il conteggio per-IP da solo è insufficiente (botnet/proxy rotation lo eludono) E dannoso (collateral damage shared-IP). Il nostro dual-bucket è esattamente il pattern raccomandato — validazione esterna del design.
2. **NIST ceiling**: max 100 tentativi consecutivi per account, poi authenticator disabilitato — limiti inferiori esplicitamente permessi ("agencies MAY impose lower limits"). Il nostro 5/15min è molto più stretto del ceiling NIST: legittimo, è una scelta di bilanciamento, non una violazione.
3. **Anti-lockout-DoS techniques NIST-endorsed** (rev-4 testo verbatim): bot-detection challenge prima dell'autenticazione · **attese crescenti dopo ogni fallimento (30s fino a un'ora)** · risk-based/adaptive. La rev-3 cita anche la whitelist per-account degli IP da cui il subscriber si è autenticato con successo in passato.
4. **ARIN case study (implementazione reale NIST-aligned)**: CAPTCHA + **periodi di lockout crescenti al crescere dei fallimenti** + notifica al supporto. Pattern produzione reale.
5. **Industria B2B (ionize)**: enterprise = IP rate più alto proprio per corporate Network Address Translation; account lockout esempio 10 tentativi/30min cooldown (più lasco del nostro 5/15 — ma vale come riferimento, non raccomandazione). Layering multiplo: per-account, per-IP+account combinato, perfino per-ASN.
6. **NIS2 (direttiva EU)**: non prescrive numeri né meccanismi specifici — prescrive gestione del rischio proporzionata e documentata. Un sistema di throttling documentato + security events strutturati È l'artefatto di compliance che un audit NIS2 vuole trovare — si lega direttamente al requisito documentazione ratificato sopra.

### Sintesi per la decisione shared-IP residua (l'unica ancora aperta)

La ricerca VALIDA il design space già analizzato nel piano (Opzioni A-I) e aggiunge un raffinamento chiave che mancava: l'**escalation dei blocchi IP** (1→5→15→60min al ripetersi delle soglie, con decay dopo quiete) invece del blocco fisso. Razionale: il blocco fisso punisce l'ufficio sempre uguale (15 minuti che sia la prima volta o la decima); l'escalation rende il falso positivo d'ufficio una pausa di un minuto che si auto-risolve, mentre la persistenza dell'attaccante costa esponenzialmente. È il pattern NIST-endorsed ("attese crescenti") applicato ai blocchi — NIENTE sleep in-process (Opzione B resta correttamente respinta: il tar-pit sleep lega connessioni, auto-DoS sotto flood). Il CAPTCHA/Turnstile escalation resta Fase 3 config-gated come già deciso (Opzione D — mai obbligatorio per i deployment on-prem/air-gapped). La decisione utente richiesta: blocco IP **fisso** vs **escalation** — vedi NEXT SESSION block.

## TURN 3 OUTPUT (2026-12-08) — migration slicing + RED specs prime slice (NO implementation this turn)

### Slicing — il problema gallina-uovo e la sua risoluzione

DN2 ratifica user_key obbligatorio a construction-time sulle route credenziate → il campo `traffic` deve esistere nell'SDK **mentre** le route migrano, non dopo. E5 ratifica: niente limiter sui router legacy — la protezione arriva attraverso la factory o mai. Risoluzione: la capability SDK si costruisce come prima slice (infrastruttura, testata nell'SDK, zero behavior-change in produzione perché nessuna route BE è ancora migrata); poi le route migrano slice per slice già con le dichiarazioni `traffic` complete, accendendo la protezione a ogni slice. L'attivazione sui microservizi us-v3 all'upgrade SDK è voluta (E6 unified-by-construction) MA scoped: **nella Fase 1 l'enforcement è attivo solo per la classe `auth-public`**; le classi `authed`/`internal`/`webhook` esistono nell'union e nella derivazione ma la loro enforcement è dichiaratamente deferred a Surface-2 (visibile in doc, non un bypass invisibile — è enforcement non ancora calibrata, segnalata nei log a boot).

| Slice | Contenuto | Repo | Perché in questa posizione |
|---|---|---|---|
| **S1 — SDK traffic capability** | campo `traffic` su RpcRoute + validation construction-time (DN2 user_key + allowlist, exempt_reason) + derivazione classi da auth-kind + chain stage pre-auth + trafficPort Redis (rate-limiter-flexible LUA) + dual-bucket + escalation IP + reward-on-success + fail-open + risoluzione chiavi DN3 + config rows per-classe hot-reload | primebrick-v3-sdk | prerequisito di tutto il resto; nessuna route migrata → zero rischio produzione |
| **S2 — BE adapter + migrazione cheap-reads** | adapter Express-carrier + mount point in index.ts + migrazione: health (exempt, primo exempt_reason visibile), password-policy, translations/public, auth/config, well-known ×2, openapi ×2. Legacy routers di questi path cancellati nella stessa PR | primebrick-be-v3 (+sdk) | prova il carrier end-to-end sulle route a rischio minimo (GET, niente body keying); elimina i primi raw-Router invisibili |
| **S3 — migrazione credentialed core** | login, refresh, logout, webauthn begin/finish, mfa verify + challenge/refresh — user_key extractors, body re-injection | primebrick-be-v3 | il cuore del threat model: brute force password/TOTP protetto end-to-end |
| **S4 — migrazione welcome/otp + login-alert** | welcome ×4, login-alert | primebrick-be-v3 | email bombing, OTP brute force, account-claim |
| **S5 — migrazione oauth/dcr** | dcr register/delete, authorize/callback, token | primebrick-be-v3 | client_secret brute force, DCR flooding — più delicati (semantica OAuth spec), per questo ultimi |

Ogni slice è PR indipendente: RED spec scritta come file di test PRIMA dell'implementazione (workflow step 2), implementazione, GREEN in sessione, prova del 9 live sul dev stack. Le RED spec sotto sono i contratti end-user definitivi — la loro trascrizione in file di test è meccanica.

### Config rows riconciliate al modello ratificato (la tabella originale Fase-1 §config-rows è SUPERSEDED — era pre-ratifica: per-endpoint e blocco fisso)

Shape per-classe scalabile (future classi authed/internal/webhook ereditano la stessa shape in Fase 2):

| key | type | default | note |
|---|---|---|---|
| `security_rate_limit_auth_public_user_points` | number | `5` | bucket account — baseline OWASP ratificata |
| `security_rate_limit_auth_public_user_duration_sec` | number | `300` | finestra conteggio account |
| `security_rate_limit_auth_public_user_block_sec` | number | `900` | blocco account fisso 15min (escalation è solo IP) |
| `security_rate_limit_auth_public_ip_points` | number | `50` | budget generoso — ufficio condiviso |
| `security_rate_limit_auth_public_ip_duration_sec` | number | `300` | finestra IP |
| `security_rate_limit_ip_escalation_steps_sec` | json | `[60,300,900,3600]` | ladder blocchi IP progressivi — l'indice è il penalty level |
| `security_rate_limit_ip_escalation_reset_sec` | number | `86400` | quiet-period dopo l'ultimo block-event → penalty level torna 0 |
| `security_rate_limit_behind_reverse_proxy` | boolean | `false` | DN3 — gate XFF |
| `security_rate_limit_trusted_proxies` | string | `""` | DN3 — whitelist ip/cidr comma-separated |

Semantica escalation (precisa, per le spec): il penalty level L parte a 0; ogni volta che il bucket IP supera la soglia → blocco di durata `steps[min(L, len-1)]` e L incrementa; i tentativi DURANTE il blocco sono respinti senza consumare punti (il blocco non si auto-estende); L si resetta a 0 dopo `reset_sec` dall'ultimo block-event. Reward-on-success: sia i successi che i fallimenti consumano punti in entrambi i bucket (i successi contano volutamente nel bucket IP — anti-invisibilità); su risposta 2xx il bucket account della user_key viene resettato, MAI il bucket IP. Successo = status 2xx della risposta — la factory controlla il lifecycle e legge lo status dopo l'handler.

### RED SPECS — S1 (SDK capability, file: `sdk/src/http/__tests__/traffic-rate-limit.spec.ts` — harness RpcRoute dummy + redis reale dev)

1. **sotto-soglia**: N-1 tentativi falliti stessa user_key → tutti raggiungono l'handler (risposta handler, mai 429)
2. **bucket account**: il tentativo N+1 con stessa user_key → 429 RFC7807 `internal_code:"rate_limited"` **anche da IP diverso**; header `Retry-After` ≈ user_block_sec
3. **no-oracle**: il body del 429 da bucket account e quello da bucket IP sono byte-identici
4. **bucket IP**: user_key sempre diverse dallo stesso IP → al superamento di ip_points → 429, `Retry-After` ≈ steps[0] (60s default) — il primo blocco IP è la escalation base
5. **escalation**: dopo scadenza del primo blocco IP, nuovo superamento → `Retry-After` ≈ steps[1] (300s); cap a steps[last]; durante il blocco i tentativi respinti non estendono il blocco
6. **reward-on-success**: 4 fallimenti poi un successo (2xx) → il bucket account si resetta (altri 5 fallimenti permessi); il bucket IP NON si resetta (verificato continuando a consumare)
7. **fail-open**: redis irraggiungibile → la richiesta passa + `security_event` strutturato emesso (mai silenzioso)
8. **construction validation**: auth-public credenziata senza user_key e non in allowlist → makeRpcRouter throw; exempt senza exempt_reason → throw; user_key su classe non-auth-public → throw
9. **derivazione default**: assenza di `traffic` su auth:"public" → classe auth-public derivata (protezione attiva); assenza su auth:"user" → authed derivata, enforcement deferred documentata (passa illimitato, boot log visibile)
10. **DN3 keying**: behind=false → XFF forged rotanti non frammentano il bucket (socket-keyed); behind=true + socket in whitelist → chiave composita {socket}:{xff-rightmost} (due xff diversi = due bucket); behind=true + socket NON in whitelist → XFF ignorato; whitelist invalida → XFF ignorato + `security_event rate_limit_proxy_config_invalid`
11. **body malformed**: body non-parsabile su rotta con user_key → conteggio ip-only, la validazione downstream produce il suo 400 come oggi
12. **hot-reload**: modifica config row → nuovi threshold attivi senza restart del processo
13. **enforcement scope Fase-1**: le classi authed/internal/webhook non consumano punti (deferred) — visibile e documentato, non silenzioso

### RED SPECS — S2 (BE adapter + cheap-reads, file: `primebrick-be-v3/src/controllers/http/__tests__/public-migration.spec.ts` — dev stack reale)

1. **behavior-preserving**: GET password-policy, translations/public/:lang, auth/config, openapi.json, well-known ×2 → status+body identici al pre-migrazione (baseline catturata prima della slice — golden comparison)
2. **health exempt**: flood su /api/v1/health oltre qualunque soglia → mai 429, sempre 200 — l'exempt_reason è visibile nella tabella route
3. **contrasto E6**: stessa flood su openapi.json (auth-public) → 429 dopo la soglia — la protezione è visibile per contrasto sulla stessa slice
4. **aggregated.json protetto**: flood → 429 prima che il fan-out ai microservizi amplifichi il costo
5. **no-shadowing**: i legacy router dei path migrati sono cancellati nella stessa PR — il comportamento identico (spec 1) prova l'assenza di doppio mount
6. **adapter discipline**: le route migrate funzionano senza cookieParser/body-parser a monte (la factory legge raw body/cookies da sé) — verificato su richiesta con cookie header
7. **404/405 semantics**: path non esistente e metodo sbagliato → stesse risposte del pre-migrazione

### RED spec headlines S3-S5 (dettaglio completo scritto nel turno di implementazione di ciascuna slice)

- **S3**: 5 password sbagliate → 6ª = 429 anche da IP diverso; password corretta dopo scadenza blocco funziona; spraying 50 username diversi stesso IP → 429 al 51°; XFF rotanti forged non eludono; mfa/verify brute force TOTP fermato (user_key challenge-bound); body malformed → 400 downstream + conteggio ip-only
- **S4**: flood send-otp → 429 (email bombing fermato); verify-otp brute force fermato; welcome token brute force fermato
- **S5**: client_secret brute force su /token fermato (user_key client_id-bound); DCR flooding fermato; authorize/callback ip-only in allowlist visibile

### Out of scope onesto del Turn 3

Nessuna implementazione scritta. Le classi authed/internal/webhook restano deferred a Surface-2 (Fase 2). La decisione alerting Fase-2b resta rimandata. La riconciliazione del taxonomy draft (`be-endpoint-anatomy-taxonomy-standard.md`) resta al suo piano.

### Turn-4 pre-flight audit (2026-12-08, empirical — durable for the implementation session)

- SDK repo gitflow: branch `feature/nav-virtual-groups-red-specs` aligned to origin, clean — carries parallel work as usual, no dedicated branch needed per established pattern
- **`rate-limiter-flexible` NOT yet in package.json** — va aggiunto pinned `11.5.0` (fixed-version rule) come primo atto implementativo
- `redis@6.3.0` già dependency — il client raw esiste
- test infra pronta: vitest 4.1.10, `src/http/__tests__/` popolata (`rpc-router.test.ts` esistente = riferimento harness), `pnpm test` = `check:standards && vitest run`
- spec target: `sdk/src/http/__tests__/traffic-rate-limit.spec.ts` (nuovo file, canonical location)

---

## TURN 5 OUTPUT — S2 ✅ DONE (2026-12-09)

Slice S2 closed: BE adapter + cheap-reads migration onto the SDK factory.

**Evidence**
- RED behaviorale documentato pre-implementazione: 8 failed / 14 passed (flood contracts, statiche no-shadowing, 405 edge) contro lo stack legacy vivo.
- GREEN post-migrazione: **22/22 spec passati** (1 skipped = capture mode) contro il dev stack reale — golden byte-identici su 7 endpoint, health mai 429 sotto flood 55x, openapi.json flood esattamente 50×200+5×429 con body byte-identici e Retry-After, aggregated.json protetto, 404 HTML preservato su path inesistenti, 405 RFC7807 su metodo sbagliato, cookie tollerati, If-None-Match→304 su translations/public.
- Prova del 9 sequenziale da clean slate: esattamente 50×200 poi 5×429 su auth/config; counter Redis `primebrick:security_rate_limit:ip:auth-public:GET /api/v1/auth/config:127.0.0.1` con TTL finestra.
- Suite BE completa: **41/41 file, 470/470 test verdi**. `tsc --noEmit` pulito al primo colpo.
- Baseline golden committata in `src/controllers/http/__tests__/fixtures/public-migration-baseline.json` (catturata pre-migrazione dalla spec stessa in capture mode).

**Implementato**
- `src/http/sdk-route-adapter.ts` — `mountFactoryRoutes` (mount post-cors pre-body-parser, pass-through su non-match, error propagation a errorHandler) + `sendJson` (content-type esatto Express) + preservazione esatta dello shield GATEWAY sulle route migrate (branch dead-in-practice ma mai rimosso silenziosamente).
- `src/controllers/http/auth/auth-public.routes.ts` — auth/config, password-policy, translations/public/:language (cache contract replicato: strong etag, X-PB-Cached, Cache-Control, 304), health (`exempt` con exempt_reason visibile).
- `src/controllers/http/mcp/oauth-public.routes.ts` — well-known ×2 (error shape legacy `{error,error_description}` preservata), openapi.json, aggregated.json.
- `src/modules/system/health.service.ts` — logica health estratta verbatim da index.ts.
- `src/openapi/aggregated-spec.ts` — fan-out aggregation estratto transport-agnostic.
- `src/modules/auth/security-rate-limit-config.ts` — lettura 9 rows, refresh startup + hook `reloadCache` (stesso punto di telemetry), distribuzione via `config.get`.
- Patch `20270103090000_security_rate_limit_config.sql` — 9 rows in `system.config_entries` (schema corretto: system, NON public) + audit rows obbligatorie, firmata con devin-agent, applicata su dev.
- Legacy deletion stesso PR: openapi/router.ts + aggregated-router.ts eliminati, registrazioni rimosse da system/translations/auth-session routers, mcp mount, health+openapi mounts in index.ts.

**Deviationi/scoperte documentate**
- i18n: nessuna translation row seedata — enforcement engine richiede prefisso `app.` e il precedente empirico conferma che NESSUNA chiave `system.settings.config.*` ha traduzioni nel DB (fallback FE). Coerente col precedente, zero regressioni.
- charset/weak-etag: `sendJson` replica `application/json; charset=utf-8`; gli etag weak di Express su openapi.json/well-known NON sono replicati (la factory scrive manualmente) — contratto 1 ratificato è status+body ed è rispettato byte-per-byte; il cache contract designed di translations (forte) è preservato interamente. Deriva accettata e visibile: i conditional-GET weak su openapi.json non producono più 304.
- vitest harness: `*.spec.ts` aggiunto agli include (altrimenti la spec non sarebbe scoperta).

**Next**: Turn 6 / S3 — credentialed core migration (login/refresh/webauthn/mfa) — awaiting explicit PROCEED.

---

## ROUTE MIGRATION CENSUS (empirico — scanned 2026-12-09, post-S2)

Scope: superficie HTTP del BE. Classi: `auth-public` (Phase-1 enforcement ATTIVO), `authed` (derivata ma enforcement deferred per ratifica Phase-1), `exempt` (solo probe class con exempt_reason).

### S2 — ✅ DONE (8 route, commit f0b20cf)

| Method | Path | Traffic | Note |
|---|---|---|---|
| GET | /api/v1/health | **exempt** (probe) | orchestrator polling |
| GET | /api/v1/auth/config | auth-public ip_only | |
| GET | /api/v1/system/password-policy | auth-public ip_only | |
| GET | /api/v1/system/translations/public/:language | auth-public ip_only | cache contract preservato |
| GET | /.well-known/oauth-authorization-server | auth-public ip_only | |
| GET | /.well-known/oauth-protected-resource/mcp | auth-public ip_only | |
| GET | /api/v1/openapi.json | auth-public ip_only | |
| GET | /api/v1/openapi/aggregated.json | auth-public ip_only | |

### S3 — credentialed core: il vero bersaglio brute-force (13 route, tutte Permission.PUBLIC oggi)

| Method | Path | user_key proposto | Perché è bersaglio |
|---|---|---|---|
| POST | /api/v1/auth/login | body username/email | **credentialed stuffing #1** |
| POST | /api/v1/auth/refresh | soggetto del refresh token | token replay brute-force |
| POST | /api/v1/auth/logout | ip_only (cheap write) | abuso minormente rilevante |
| POST | /api/v1/auth/webauthn/signin/begin | body identifier SE presente — discoverable login parte senza username → design S3 decide ip_only fallback | enumeration |
| POST | /api/v1/auth/webauthn/signin/begin finish → signin/finish | dalla challenge session | assertion replay |
| POST | /api/v1/auth/mfa/verify | soggetto del challenge token | **OTP/TOTP brute-force #1** |
| POST | /api/v1/auth/mfa/challenge/refresh | soggetto del challenge token | challenge farming |
| POST | /api/v1/auth/welcome/verify | ip_only o token-hash | invitation token guessing |
| POST | /api/v1/auth/welcome/send-otp | body email | OTP spam/farming |
| POST | /api/v1/auth/welcome/verify-otp | body email | **OTP brute-force #2** |
| POST | /api/v1/auth/welcome/complete | body email/token | account takeover completion |
| POST | /api/v1/auth/login-alert | ip_only | link processing |
| — | — | — | keying details risolti in design-time S3 dentro DN2 (user_key O ip_only esplicito), mai decisioni utente |

### Deferred — authed surface (NON brute-force; migration per unified enforcement in slice successive S4+)

| Gruppo | Route | Permesso oggi |
|---|---|---|
| self-service | auth/me×3, preferences×4, change-password, dismiss-enforcer | AUTHENTICATED_USER |
| webauthn gestione | signup/begin+finish, credentials×2, sync-passkeys | AUTHENTICATED_USER |
| mfa gestione | enroll/begin+finish, factors×2, step-up/initiate+verify | AUTHENTICATED_USER |
| admin users | users CRUD×4, suspend/reactivate/change-password | USER_PROFILE_* / ADMIN |
| invitations admin | revoke, resend | USER_PROFILE_UPDATE_SINGLE |
| check | check-email, check-username | USER_PROFILE_READ_ALL |
| entities | config_entry CRUD×8, organizations, role-mappings, entity CRUD generico | vari authed |
| system authed | services, permissions, translations authed×N | AUTHENTICATED_USER+ |
| mcp protocol | /mcp/* (oauth authorize/token/register + transport) | shielded dedicato |

Nota di coerenza: la Fase-1 enforcement è auth-public ONLY per ratifica — le route authed NON acquistano enforcement migrando; la loro migration è unificazione trasporto, non hardening brute-force.

---

## DOC RECEIPTS — Turn 6 (S3 credentialed core + SDK extractor widening)

**Decisions ratificate in design-review col utente (2026-12-09, pre-Turn 6):**
1. **Case rule mista** — user_key = trim(username); lowercase SOLO se contiene `@` (email). Evidenza: `isUsernameLowered = false` nel deployment reale (app.conf container primebrick-casdoor), username case-sensitive; email SEMPRE normalizzate lowercase da Casdoor (RFC 5321, GetUserByFields). lowercase blanket = DoS per procura su account omonimi case-diversi.
2. **SDK extractor widening APPROVATO** — contratto da `(body)` a `(ctx: {body, headers, cookies, query, params})`. Evidenza costo-zero: zero consumer esistenti in tutti i repo (scan 2026-12-09). Sblocca X-API-Key per classi internal/webhook Fase 2, cookie per refresh, query per GET-link. Mini-slice SDK preliminare dentro questo turno.
3. OTP/welcome token dal body — keying `body.token` confermato ma **resta in S4** (vedi riconciliazione slicing sotto).

**Riconciliazione slicing**: il piano ratificato (linea 181, 679) separa S3 = login/refresh/logout/webauthn×2/mfa×2 da S4 = welcome/otp. Il census visualizzato in chat li raggruppava — si onora lo slicing ratificato: **Turn 6 = S3 stretto, 7 route**. Welcome/otp/login-alert → Turn 7 / S4.

**Docs lette questo turno (doc:line):**
- `primebrick-be-v3/docs/ai/workflow.md:127-135` — tests are deliverables, mai probe usa-e-getta
- `primebrick-be-v3/docs/ai/workflow.md:179-191` — per-turn discipline: definitive tests, empirical or nothing, anomalies STOP
- `primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:105-126` — contratto user_key corrente: estrattore body-only, fallback IP-only su null/throw con security_event
- `primebrick-v3-sdk/src/http/rpc-router.ts:65` — signature attuale `user_key?: (body: unknown) => string | null | undefined`
- `primebrick-v3-sdk/src/http/rpc-router.ts:517` — reward solo se user_key presente (ip_only mai reward)
- piano linea 731 — RED headlines S3 ratificati: 5 password sbagliate → 6ª 429 anche da IP diverso; password corretta dopo blocco funziona; spraying 50 username → 429 al 51°; XFF rotanti forged non eludono; mfa/verify TOTP fermato; body malformed → 400 + conteggio ip-only
- piano linea 80 — nota verifyHttpRequest: irrilevante per S3 (route public), la verifica JWT gateway non è in scope

**Keying table S3 definitiva (ratificata in design review):**
| Route | user_key |
|---|---|
| login | trim+mixed-case-rule(username) |
| refresh | ip_only esplicito (token in cookie — anche col widening il token Casdoor è opaco, keying per-token marginale: scelta informata, debito chiuso) |
| logout | ip_only esplicito |
| webauthn/signin/begin | trim+mixed-case-rule(username) ?? null → fallback IP sanzionato |
| webauthn/signin/finish | ip_only esplicito (nonce per-challenge, assertion crittografica non brute-forcabile) |
| mfa/verify | idp_username decodificato dal JWT payload del challenge token |
| mfa/challenge/refresh | idem |

---

## EXECUTION LEDGER — Turn 6 / S3 DONE (2026-12-09)

**S3 — credentialed core migration: ✅ DONE.** Le 7 route del cuore brute-force sono migrate sulla factory e protette. La porta di casa è chiusa.

### Evidenze di verifica (tutte empiriche, mai typecheck-only)

- **SDK extractor widening** (preliminare): commit `3dd8f9d` su primebrick-v3-sdk — contratto `user_key` da `(body)` a `(ctx:{body,headers,cookies,query,params})`; spec traffic-rate-limit 19/19, suite SDK 783/783. Costo-zero verificato: zero consumer preesistenti.
- **RED behaviorale documentato** pre-implementazione su stack legacy vivo: contratti flood/statici fallivano come previsto (6° login non era 429, spraying illimitato, legacy routers ancora registrati).
- **GREEN finale: 43/43 test verdi** (public-migration 22 + credentialed-migration 21) contro live stack migrato, codice finale post-fix:
  - golden byte-comparison: 8 probe su 9 byte-identici; `webauthn_begin` byte-identico dopo normalizzazione della sola volatilità spec-generata (username random) e del nonce server-generated
  - **account bucket proof**: 5×401 poi 429 sullo stesso username; altro username raggiunge ancora l'handler (401)
  - **spraying proof**: 50 username distinti ×401, 51° → 429 (ip bucket)
  - **post-block recovery**: dopo reset finestra il login torna 401 — mai lockout permanente
  - **XFF rotation**: forged random XFF non elude — socket IP governa
  - **MFA keying**: JWT fake strutturalmente validi con stesso `idp_username` → 5 failure poi 429; subject diverso passa
  - **no-shadowing statics**: le 7 registrazioni legacy cancellate dai 3 router
- **Suite BE completa: 42/42 file, 491/491 test verdi** (da 470 — +21 nuovi).
- `tsc --noEmit` pulito; `check:standards` verde (vedi scoperta sotto).

### Deviazione D1 — malformed-JSON shape (stessa classe dell'emendamento 404/405 ratificato in S2)

La shape legacy del body JSON non parsabile (`{"type":"/errors/bad-request","detail":"Invalid JSON body","severity":"MEDIUM"}`) era **leakage accidentale del plumbing Express** (SyntaxError del body-parser → fallback generico dell'errorHandler), mai un contratto disegnato. Post-migrazione la factory emette la sua shape RFC7807 deliberata e uniforme (`VALIDATION_ERROR`, "Request body is not valid JSON"). Distinzione di principio applicata: la shape degli errori di **schema-validation** (JSON valido, campi errati) è invece contratto deliberato BE scritto a mano in `validation.ts` — **preservata byte-exact** (severity HIGH, instance, extra.issues) dalla replica `parseBody` nel routes file. Documentata nella spec come deviation D1; golden baseline immutato come evidenza del pre-migrazione. **L'utente può porre veto** — la deviazione è applicata per analogia col principio già ratificato, non ratificata esplicitamente.

### Scoperta critica — regressione dev-boot da S2 (ora risolta)

`predev` = `check:types && check:standards` gate-a `pnpm dev`. S2 aveva shippato violations (ext-json nelle spec, dal-access in health.service/security-rate-limit-config, findall in aggregated-spec) **senza aver mai eseguito check:standards** — gap di verifica del turno S2, ora nel ledger come lezione. Conseguenza empirica probabile: il dev server dell'utente non poteva riavviarsi con `pnpm dev` (server trovato down a inizio turno). Risolto in questo turno:
- fix production-code reali: `extJsonParse` nel mfa extractor, `extJsonStringify` nel serve delle translations cache (byte-identity validata dalla public-migration spec — extJsonStringify è byte-compatibile su dati senza bigint)
- allowlist governed `.devin/check-standards.json` (meccanismo previsto, diff reviewabile): spec files in ext-json (i test sono CLIENT wire-protocol — plain JSON è semantica corretta del test; extJsonParse convertirebbe gli int in bigint rompendo le assertion), health.service + security-rate-limit-config in dal-access (infrastruttura: probe connectivity + config-boot read, coerente con le entry preesistenti service-registry/translations), aggregated-spec + security-rate-limit-config in findall-exposure (service registry + config_entries = infrastructure vocabulary, non business data — esattamente la categoria che la regola dichiara allowlistabile)

### Refactor signinFinish — allineamento al design documentato del service

`webauthn.service.ts` aveva una contraddizione interna: l'header del file documenta "This keeps `res` out of the service" ma `signinFinish` chiamava `setAuthCookies(res, tokens)` dentro. Refactor: rimosso il parametro `res`, il service ritorna `tokens` nel result; il transport layer (handler migrato) scrive i cookie via `cookie-serialize.ts` e **strippa tokens dal body** — shape della risposta byte-identica (verificata dal golden). L'implementazione ora corrisponde al design documentato.

### Cookie layer

`src/http/cookie-serialize.ts` — replica byte-exact della serializzazione `cookie@0.7` di Express (ordine attributi Max-Age/Path/Expires/HttpOnly/SameSite verificato nel source del package in node_modules), inclusa la sequenza a TRE header di setAuthCookies (clear access + set access + set refresh) e il clear-on-failure del refresh. Logout golden: due Set-Cookie byte-identici al baseline.

### File

Nuovi: `auth-credentialed.routes.ts` (7 route + extractor ratificati + replica validazione), `cookie-serialize.ts`, spec + fixture baseline. Modificati: index.ts (wiring), 3 legacy router (deletion entries+handler), webauthn.service.ts (refactor), auth-public.routes.ts (extJsonStringify), check-standards.json (allowlist).

**Next**: Turn 7 / S4 — welcome/otp/login-alert migration (keying `body.token` già ratificata in design review) — awaiting explicit PROCEED.

---

## DOC RECEIPTS — Turn 7 (S4 welcome/otp + login-alert)

**Scope ratificato**: welcome/verify, welcome/send-otp, welcome/verify-otp, welcome/complete, login-alert — 5 route PUBLIC. Keying `body.token` già ratificata in design review Turn 6 (il token invitation è il target stabile dell'attacco: OTP brute-force 10⁶ spazio ucciso dal bucket per-account 5/300/900; token guessing coperto da IP bucket).

**Docs lette questo turno (doc:line):**
- piano EXECUTION LEDGER Turn 6 — pattern consolidated: adapter, parseBody replica, cookie-serialize (non serve qui: zero cookie), golden discipline
- auth-invitation.router.ts:1-21 — header: "IP rate limiting for public endpoints is configured at the infra level (deferred to final hardening pass)" — debito documentato che questa slice chiude
- auth-invitation.router.ts:13 — "Public welcome endpoints return only boolean/flag fields, never the user's email or other PII" — contratto anti-enumerazione da preservare byte-exact
- auth-invitation.router.ts:60-146 — handler thin puri: una service call + res.json, nessun cookie, nessun side-effect nel transport
- zod schemas locali al router (VerifyToken/SendOtp/VerifyOtp/Complete/LoginAlert) — transport validation, migrano nel routes file per controller-boundary

**Side-effect analysis (sicurezza del flood test)**: token inesistenti → failure prima di qualsiasi email-send; verify-otp/complete con token garbage falliscono alla lookup; login-alert HMAC-verified fallisce su garbage. Nessun side-effect email durante i flood contract.

---

## EXECUTION LEDGER — Turn 7 / S4 DONE (2026-12-09)

**S4 — welcome/otp + login-alert: ✅ DONE.** OTP brute-force (10⁶ space) ucciso dal bucket per-token.

- RED documentato: 4 contratti flood/statici fallivano pre-migrazione; baseline 5 probe catturata.
- GREEN finale: welcome-migration 10/10, suite BE completa 43/43 file 501/501, tsc+standards verdi.
- **Scoperta critica — il kill-shot sarebbe stato una finzione**: 4 route su 5 rispondono 200 con esito embedded (`{"verified":false}`) per anti-enumerazione. Il reward-on-success SDK (reset bucket su 2xx) avrebbe resettato il budget ad OGNI tentativo fallito → brute-force illimitato anche post-migrazione. Soluzione: nuovo flag `success_reward:false` nel contratto RpcRouteTraffic (SDK commit spec test 20: sei 200 consecutivi → 429 esatto alla soglia). Documentato in rpc-router.mdx. Ratifica utente postuma richiesta — meccanismo, non scope.
- **Test isolation discovery**: escalation IP è per-IP GLOBALE by design (corretto: ostilità su una route è ostilità). Spec parallele in flood dalla stessa socket-IP si bloccano a vicenda — artifact da test, non bug. Soluzione: `live-stack-lock.ts` — lock Redis cross-file (SET NX PX + owner-check release) acquisito in beforeAll; cleanup scoped per-route (le chiavi embeddano method+path).
- Suite cresciuta 491→501 test.
- **Next**: census deferred authed (S5+) o altra priorità utente — awaiting PROCEED.

---

## DOC RECEIPTS — Turn 8 (BE boot-gate enforce + S5 oauth/dcr)

**Design chiarito in TIC col utente (2026-12-09, verbatim-driven):**
1. **L'opt-out ESISTE GIÀ** — è la facade `traffic` della RpcRoute: `ip_only:true` = opt-out visibile dal keying per-account; `exempt_reason` = opt-out auditabile di classe. Nessun meccanismo nuovo.
2. **Scope vero — due enforcement, NON un lint-check**: (A) custom routes impossibili nel BE — il gap è che il BE boota con `express()` hand-composed e MAI `createMicroservice`, quindi il brand-check factory non esiste nel BE e i router oauth raw-Express ne sono la prova vivente; (B) route senza traffic dichiarato → errore construction-time (già enforced per auth-public in S1; estensione authed/internal = Fase 2).

**Docs lette (doc:line):**
- piano linea 106 — "BE boot = raw express() hand-composed, MAI createMicroservice → brand-check strutturalmente inapplicabile" — il gap radice
- primebrick-v3-sdk/AGENTS.md — invariante: "createMicroservice refuses to boot on unbranded handlers" — il gate che manca al BE
- oauth-token.router.ts:59, oauth-dcr.router.ts:95, oauth-authorize.router.ts:69,193 — raw `router.post/get(...)` su /mcp/oauth/* — superficie S5 scoperta in census: client_secret brute-force + DCR flooding ancora illimitati

**RED contract headlines (Turn 8, da transcRIVERe in spec):**
1. boot-gate: una route raw-Express montata nel BE DEVE fallire — oggi monta silenziosa (RED fallisce pre-fix)
2. dopo enforce: le route factory continuano a servire byte-identico (golden regression sulle 20 migrate)
3. oauth/dcr migrato: flood /mcp/oauth/token con client_secret sbagliato → 5 poi 429 account bucket keyed su client_id; /register flooding → IP bucket
4. no-shadowing statics: oauth-*.router.ts legacy eliminati
5. census enforcement: la chiusura del gate RENDE VISIBILI tutte le registrazioni non-factory rimaste (mcp transport ecc.) — opt-out dichiarati o migrazione, niente grigio

**⚠️ SESSION HANDOFF**: contesto esaurito a fine Turn 7+TIC. La prossima sessione riparte da QUI: transcrivere RED → implementare carrier enforce in index.ts → S5 migration. Server dev: porta 3001 libera, `pnpm dev` funziona (standards verde).

### Turn 8 scope refinement (documented, 2026-12-09)

S5 migration richiede capabilities factory non ancora verificate: `/mcp/oauth/token` per RFC6749 DEVE accettare `application/x-www-form-urlencoded` (la factory chain parsa ext-json), authorize è GET-redirect flow. **Turn 8 = boot-gate enforce completo**; la capability form-body + S5 migration seguono in Turn 9 — sequenza governata, non scope cut.

**Gate design (da investigation boot reale):**
- express 4 `app._router.stack`: layer con `.route` = registrazione route; layer senza = middleware/sub-router (ricorsione in `.handle.stack`)
- enforcement: symbol-tag su handler governed — factory brand già esistente + tag da aggiungere in `registerRoutes` legacy (governed finché esiste)
- `enforceRouteGate(app, {optOuts})` a fine wiring, prima di listen: ogni route-layer untagged non coperto da opt-out esplicito (reason obbligatoria) → throw con census completo. Server non boota con route custom — construction-time, mai saltabile
- mountMcp: opt-out dichiarato visibile (auth propria requireBearerAuth, transport di protocollo) — primo cittadino del registro opt-out
- express builtins `query`/`expressInit`: non-route layers, ignorati dal walker

## EXECUTION LEDGER — Turn 8 (2026-12-09): BE boot-gate enforce — ✅ DONE

**Scope eseguito**: construction-time enforcement che il BE non può bootare con route custom non dichiarate. S5 migration splittata a Turn 9 (documented scope refinement: /token RFC6749 richiede form-body support nella factory — capability analysis prima).

**Implementazione**:
- `src/http/route-gate.ts` (nuovo): walker ricorsivo express layer tree + `enforceRouteGate(app, {optOuts})`. Governed = factory brand (`primebrick.sdk.factory-route-handler`) o `GOVERNED_ROUTE_TAG` (tag aggiunto a `registerRoutes` in define-route.ts). Match semantics: exact/endsWith, wildcard `*` finale per prefix — MAI substring, così l'opt-out permanente `/mcp` non può mascherare `/mcp/oauth/token` (spec test 8a).
- `src/http/define-route.ts`: tagging governed su tutta la chain in registerRoutes.
- `src/index.ts`: `ROUTE_GATE_OPT_OUTS` registry — il census visibile e shrinking: `/mcp` permanente (transport, bearer auth propria); oauth×4 S5 Turn-9 targets; authed surface Phase-2; proxies `/svc`+`/ai` internal class.
- Violation = throw a boot con census completo — il server non esiste mezzo-governato.

**RED → GREEN evidenza**:
- RED documentato: spec falliva a import (enforceRouteGate inesistente) — zero test raccolti.
- GREEN: route-gate.spec.ts 10/10 in sessione.
- **Prova empirica negative-path REALE (non simulata)**: il boot vero è stato rifiutato DUE volte in sessione — prima col census completo di 39 violations genuine, poi col solo residuo `/mcp/oauth/register/:clientId` — finché il registry non era completo e preciso. Il gate ha dimostrato sul boot reale di fare esattamente ciò per cui esiste.
- Prova positive-path reale: boot pulito col registry, health 200, auth/config 200, gate silenzioso.
- Live migration specs 53/53, suite completa 44/44 file 511/511 test (da 501 — i 10 nuovi), tsc + standards puliti.
- Census empirico catturato (byproduct del gate, ora visibile nel registry): system services/mcp/docs/roles/permissions/db-migration/translations, entity translation CRUD, presence, /svc + /ai proxies, oauth×4, /mcp transport, /modules.

**Follow-up proposti (non eseguiti — docs rule: propose, write after approval)**:
1. Dev-guide page sul route-gate come invariante architetturale (analogo al brand-check SDK) — testo da proporre.
2. Turn 9: factory form-body capability analysis + S5 oauth/dcr migration — il registry perde 4 entries.

**Process notes**: leftover tsx watch orfano da probe con timeout ha occupato la porta — killato dopo verifica parent chain. Regression test value dimostrato: la spec inizialmente rotta (regex non escapato, fixture permission errata) corretta leggendo la failure — mai indovinare.

---

## TOC — Turn 9 design: S5 oauth/dcr migration (TIC avanzata completata 2026-12-09)

### Evidenze empiriche raccolte (doc:line + fonti normative)

**Codice (letto integralmente)**:
- `oauth-token.router.ts` (206 righe): accetta SIA form-urlencoded (express.urlencoded middleware) SIA JSON; errori formato RFC6749 `{"error","error_description"}` mai RFC7807; validazione manuale (no zod); outbound fetch a Casdoor; `sendJson` raw-write che bypassa extJson middleware
- `oauth-authorize.router.ts` (272 righe): GET con query params; risposta primaria = **302 redirect** (consent screen FE / Casdoor / client redirect_uri); errori JSON OAuth solo nel path infelice; state payload base64url-encoded JSON
- `oauth-dcr.router.ts` (176 righe): JSON nativo RFC7591; errori formato `invalid_client_metadata`; POST /register + DELETE /register/:clientId
- factory response model (`rpc-router.ts:756-764`): handler return → 200 JSON; se handler ha già scritto res (`writableEnded`) factory non scrive; errori thrown mappati RFC7807 per tipo (AuthError/ValidationError precedenti); success-reward misura `res.statusCode` 2xx (linea 566) — compatibile con status custom
- factory precedenti closed-set: `rawBody` (linea 166), `streaming:"sse"` handler-owns-res (linea 168) — response-ownership come route kind GOVERNED dichiarato è dottrina esistente

**Fonti normative (web research)**:
1. **RFC6749 §2.3.1**: "the authorization server MUST protect any endpoint utilizing [client password authentication] against brute force attacks" — brute-force protection su /token è OBBLIGO NORMATIVO, non opzione
2. **RFC6749 §5.2**: token errors = JSON `error`/`error_description`; 401 per invalid_client; WWW-Authenticate header solo per Authorization-header auth (non il nostro caso — client_secret_post)
3. **RFC7591 §3**: open registration SHOULD; "**These requests MAY be rate-limited** or otherwise limited to prevent a denial-of-service attack on the client registration endpoint" — ratifica normativa esplicita del rate limiting DCR
4. **MCP authorization spec 2025-03-26/2025-11-25**: OAuth 2.1 + RFC7591 DCR SHOULD support — la superficie è conforme e richiesta dal protocollo
5. **Precedente industriale (auth4.dev)**: token endpoint keyed per client+IP pair con motivazione NAT-scaling — per client_secret brute-force mirato il keying per client_id con reward-on-success è il pattern corretto (secret giusto → 2xx → reset, esattamente come login)

### Le 3 capability factory necessarie (closed-set, mai escape hatch)

| # | Capability | Motivo normativo | Proposta di forma |
|---|---|---|---|
| C1 | **form-body parsing** | RFC6749 §3.2: /token MUST accept application/x-www-form-urlencoded | `body_format: "form"` nel route contract — la factory parsa urlencoded e passa l'oggetto al validator zod esistente. JSON resta accettato (tolleranza esistente, non rompe conformità) |
| C2 | **response control dichiarativo** | authorize/callback rispondono 302 redirect; token/dcr rispondono status custom (401/400) con body OAuth | union return type: handler può ritornare `{_control:"redirect", url, status?}` oppure `{_control:"response", status, body}` — la factory riconosce e scrive. Discriminante `_control` non collidibile con payload business (prefisso underscore + brand check) |
| C3 | **oauth error format** | RFC6749/7591 errors non sono RFC7807 — client OAuth non li capirebbe | `error_format: "oauth"` nel route contract: ValidationError → `invalid_request` 400 OAuth shape; più classe `OAuthError` thrown dall'handler per errori business (precedente AuthError pattern) |

### Keying table S5

| Route | user_key | Reward | Motivo |
|---|---|---|---|
| POST /token | `body.client_id` (exact, no lowercase — client_id è case-sensitive per RFC) | default true: secret giusto → 2xx → reset (typo forgiveness) | client_secret brute force è il target — RFC6749 §2.3.1 MUST protect |
| POST /register | **ip_only esplicito** | n/a | DCR flooding è volumetrico anonimo — RFC7591 §3 ratifica il rate-limit |
| DELETE /register/:clientId | **ip_only esplicito** | n/a | management, stesso razionale |
| GET /authorize | `query.client_id ?? null` (fallback IP automatico) | default | enumeration + amplification flooding |
| GET /callback | **ip_only esplicito** | n/a | nessuna credenziale — state monouso |

### Domande aperte per l'utente (da ratificare prima di RED)

1. **C2 forma**: union return type `{_control:...}` vs nuovo route kind `response:"owned"` stile SSE. Io propendo union return — più dichiarativo, niente handler-owned res raw. Veto?
2. **DELETE /register/:clientId**: non è nel MCP spec strict (è RFC7592 client management) — la migro insieme (stesso file, costo marginale nullo) o la escludo?
3. **JSON tolerance su /token**: il router attuale accetta anche JSON oltre a form — preservo byte-identical la tolleranza (contratto esistente) o strict form-only per RFC6749? Io propendo preservare — nessun client si rompe.

### TOC Turn 9 — risoluzione domande (2026-12-09): TUTTE INUTILI, risolte per evidenza senza utente

1. **C2 = union return type** — deciso da evidenza: `streaming:"sse"` esiste perché lo streaming è continuo (nessun valore finale rappresentabile); redirect/response sono one-shot dati puri, il modello factory è handler-returns-data. res raw senza necessità = stessa classe di errore del vecchio signinFinish.
2. **DELETE /register/:clientId si migra** — stesso file del POST: lasciarla fuori = migration incompleta per definizione. RFC7592 product-fit è decisione separata, non scope S5.
3. **JSON tolerance si preserva** — byte-exact preservation dei contratti osservabili è la dottrina ratificata dell'intera campagna; RFC6749 impone form-acceptance, non vieta tolleranza.

Nessuna domanda aperta residua: budget numerici = policy globale ratificata; mapping OAuth-error = design tecnico documentabile in spec.

## DOC RECEIPTS — Turn 9a (SDK capabilities C1+C2+C3)

- sdk/AGENTS.md — invariant: route factory closed set, new kinds INSIDE factories never escape hatch; brand enforcement
- sdk/src/http/rpc-router.ts:166-168 — rawBody + streaming precedents; :421-422 sendRfcError shape; :566 reward misura res.statusCode 2xx; :717-726 body parse path (readJsonBody/readTextBody + route.body validator); :756-764 return→200 JSON write + headersSent guard; error mapping AuthError/ValidationError→RFC7807
- TOC turn 9 ratificata: C1 body_format:"form", C2 union return {_control}, C3 error_format:"oauth"+OAuthError; JSON tolerance preserved
- workflow.md riletto in turno (drift check: nessuna divergenza rilevata sulle regole wrapper)

## ⚠️ SESSION HANDOFF — Turn 9a INCOMPLETO (context exhaustion, 2026-12-09)

**Stato reale (verificato, non memoria):**
- RED spec `primebrick-v3-sdk/src/http/__tests__/oauth-route-kinds.spec.ts` scritta (8 contratti C1/C2/C3) — RED documentato: 8/8 fail pre-implementazione
- Implementazione C1+C2+C3 APPLICATA a `sdk/src/http/rpc-router.ts` (body_format form parsing, _control redirect/response write path, OAuthError class + error_format oauth mapping) — MAI VERIFICATA GREEN
- NON committato NIENTE di questo turno (né sdk né spec) — working tree sdk sporco con queste modifiche
- Test attualmente: 8/8 fail con status 590 (handler promise rejection nel mini-server). CAUSA NON DIAGNOSTICATA — ipotesi: setup spec incompleto (setSharedConfig mancante? la chain legge shared config anche per exempt) oppure validation construction-time che throwa su qualche contratto. PROSSIMO PASSO: leggere il body del 590 (contiene String(e)) — stamparlo in un probe singolo test o catturare con fetch diretto.

**Lezione processuale**: turno iniziato a budget 22k — insufficiente. La prossima sessione riparte FRESCA: completare debug 590 → GREEN 8/8 → suite SDK + build + extract-docs → ledger + commit sdk+plan. Poi Turn 9b = migration BE S5 (capture baseline con client DCR reale, flood /token keyed client_id, registry perde 4 entries).

## HANDOFF COMPLETO — ripresa Turn 9a (sessione fresca obbligatoria)

### Stato working tree SDK (NON committato — verificare con `git status` in primebrick-v3-sdk)
Due file modificati/nuovi, entrambi parte dello stesso deliverable atomico:
1. `src/http/__tests__/oauth-route-kinds.spec.ts` — NUOVO, 8 contratti RED
2. `src/http/rpc-router.ts` — implementazione C1+C2+C3 già applicata, MAI verificata

### Implementazione applicata (cosa c'è già nel codice — non rifare, verificare)
- `body_format?: "form"` + `error_format?: "oauth"` aggiunti al contract RpcRoute (dopo rawBody, ~linea 166)
- `export class OAuthError` (campi: oauth_error, status default 400) prima di RpcRouteTraffic
- body parse path: se body_format==="form" e content-type non include "json" → readTextBody+URLSearchParams→oggetto plain; altrimenti readJsonBody invariato
- response write path: se result ha `_control==="redirect"` → writeHead(status??302,{Location:url})+end vuoto; se `_control==="response"` → writeHead(status??200)+extJsonStringify(body); altrimenti plain 200 invariato
- error catch chain: OAuthError → shape {error,error_description} con err.status; ValidationError+error_format oauth → 400 invalid_request; il resto RFC7807 invariato

### Il blocco attuale — diagnosi precisa per la ripresa
Test: 8/8 fail con **status 590** = il catch-all che ho aggiunto nel mini-server della spec scrive String(e) nel body. SIGNIFICATO: la promise del handler REJECTA — non è un problema di logica route, è la chain che throwa prima/durante.
**Primo passo obbligatorio**: stampare il body del 590 — contiene l'errore esatto. Probe: un singolo test o fetch manuale contro il mini-server.
**Ipotesi ordinate**:
1. (più probabile) `setSharedConfig` mancante nella spec — la chain traffic legge shared config anche per class exempt (o per la validazione construction-time di auth-public). La traffic-rate-limit.spec.ts fa `setSharedConfig(trafficConfig())` + `initAuthConfig` + redis. La mia spec ha solo initAuthConfig. Verificare cosa la chain richiede leggendo l'inizio della closure in makeRpcRouter.
2. validation construction-time che throwa su qualche proprietà nuova (es. body_format accetta solo con body presente? controllare la funzione di validazione route in makeRpcRouter — c'è una validazione dichiarativa all'install)
3. L'init del router in spec potrebbe richiedere mock redis anche per exempt — improbabile ma possibile se la chain risolve il traffic port prima del class check
NOTA: la spec usa `traffic:{class:"exempt",exempt_reason:"capability spec"}` su tutte le route perché il traffico non è sotto test — MA se serve redis anche solo per costruzione, copiare il setup redis completo dalla traffic spec (redis gira su localhost:6379 nel dev stack).

### Fix tecnici già applicati alla spec (non ripetere)
- il createServer callback è multilinea con .then/.catch — NON usare la forma inline `void handler()` (parse error già avuto)
- regex in assertion: `/oauth[\/]token/` style — escaping slash obbligatorio nei literal

### Sequenza ripresa (turno 9a completion — piccolo, una sessione fresca basta)
1. `git status` sdk — verificare i 2 file dirty
2. Probe 590 → leggere errore → fix mirato (probabilmente 1-3 righe di setup spec)
3. GREEN 8/8 oauth-route-kinds
4. Suite SDK completa + `pnpm build` + `pnpm extract-docs` (se build tocca i tipi esportati — OAuthError è export nuovo, verificare che sia in index.ts! CONTROLLARE: `src/index.ts` deve re-exportare OAuthError o i consumer BE non lo vedono — le capability di contract bastano per le route ma OAuthError serve al BE)
5. Ledger + commit sdk + push (trailer modello)

### Turn 9b preview (migration BE S5 — turno successivo, separato)
- capture baseline live delle 4 route: serve creare un client DCR reale (POST /mcp/oauth/register con redirect_uris validi) sul dev stack — conservare client_id/secret nei fixture della spec
- contratti: golden byte-exact errori OAuth; flood /token con secret sbagliato keyed client_id → 429 al 6°; /register IP flooding → 429; redirect /authorize (302 verso consent FE) preserved; DELETE /register/:clientId preserved
- migration usa: body_format form per /token, error_format oauth su tutte e 4, _control redirect per authorize/callback, user_key=body.client_id su /token, ip_only su register/callback, query.client_id su authorize
- dopo migration: deletion oauth-token/authorize/dcr routers + rimozione 4 entries dal ROUTE_GATE_OPT_OUTS in index.ts + rimozione mount in mountMcp
- attenzione baseline authorize: redirect contengono host dinamici (req.get host) — normalizzare host nel golden come fatto per nonce in S3
- verifica incrociata gratis: il boot-gate rifiuta il boot se la migration è incompleta

### Processo — lezioni da non ripetere
- non iniziare turni implementation-heavy sotto i ~40k token di budget residuo; dichiarare il vincolo PRIMA di iniziare
- patch node -e multilinea su Windows: escaping fragile — preferire file temporanei in temp/ o edit tool per blocchi grandi
- mai regex literal con slash non escapato nelle spec

## DOC RECEIPTS — Turn 9a resume (2026-12-09, filled before acting)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-v3-sdk/docs/ai/workflow.md:17-33 | `RIPRENDERE` is re-orientation only; `PROCEED` is the only execution unlock | il turno entra in TOC solo dopo il `proceed` esplicito dell'utente in questa sessione |
| primebrick-v3-sdk/docs/ai/workflow.md:57-61 | before TOC re-read the docs governing the touched areas; doc-vs-plan conflict stops execution | workflow, gitflow, router contract, enforcement, data-model e commit-verification sono stati riletti prima di questo receipt |
| primebrick-v3-sdk/docs/ai/workflow.md:127-140 | tests are deliverables; exploratory checks live inside the final persistent spec, never scratch probes | la diagnosi del 590 avviene dentro `oauth-route-kinds.spec.ts` o eseguendo quella spec persistente, mai in uno script usa-e-getta |
| primebrick-v3-sdk/docs/ai/workflow.md:142-152 | session start / branch ops require `gitflow audit`; every commit is pushed immediately | audit gitflow SDK prima degli edit; commit finale pushato subito |
| primebrick-v3-sdk/docs/ai/workflow.md:170-191 | per-turn discipline: doc re-read, definitive tests, empirical or nothing, no workarounds, anomalies are STOP | il body del 590 è evidenza obbligatoria; nessuna ipotesi accettata senza leggerlo |
| primebrick-v3-sdk/docs/ai/workflow.md:194-206 | the plan ledger must be updated before turn end; stale rows block new TOC work | chiusura solo dopo ledger piano aggiornato con commit hash e stato reale |
| primebrick-v3-sdk/AGENTS.md:21-34 | modification turns end with commit; typecheck alone is never verified; runtime output required | la chiusura richiede spec GREEN eseguita e prova HTTP/runtime, non solo `tsc` |
| primebrick-v3-sdk/AGENTS.md:52-59 | route factory is a closed set; new route kinds must be added inside factories, never escape hatches | C1/C2/C3 restano dentro `makeRpcRouter`; niente middleware o handler consumer ad hoc |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:8-17 | `makeRpcRouter` is the only legal way to expose non-entity HTTP routes; runtime brand enforced | le capability OAuth sono estensioni governed della factory, non una nuova superficie route |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:56-70 | current documented `RpcRoute` fields include body/rawBody/streaming but predate C1-C3 | il turno deve trattare questo come doc-gap: `extract-docs` aggiorna l'API generata; eventuale testo dev-guide manuale va proposto, non scritto silenziosamente |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:123-138 | construction validation is part of the enforcement boundary; thresholds re-read from SharedConfig | la spec usa `exempt` solo per isolare C1-C3 dal rate-limit sotto test; nessun indebolimento degli invarianti traffic |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:171-179 | enforcement: construction failures, brand checks, no arbitrary handler mounting | eventuali validation gap sui nuovi campi vanno chiusi construction-time dentro la factory |
| primebrick-v3-sdk/docs/ai/enforcement-over-verification.md:7-24 | illegal behavior must be impossible at construction/lint time; tests are only the second net | C1/C2/C3 sono semantica dichiarativa di contratto; gli 8 test provano il gate, non lo sostituiscono |
| primebrick-v3-sdk/docs/ai/data-model-conventions.md:11-16,28-32 | snake_case for TS/JSON fields; no DTO renaming | i campi nuovi restano snake_case (`body_format`, `error_format`, `oauth_error`, `_control`); `error_description` è snake_case e forma protocollo OAuth |
| primebrick-v3-sdk/docs/ai/commit-verification.md:8-30 | commit every modification turn; before commit typecheck plus runtime verification; plan updated before commit | stop-gate: spec GREEN + runtime HTTP evidence + piano aggiornato prima dei commit |
| primebrick-v3-sdk/docs/gitflow.md:5-10,42-50,164-170 | commit implies push; audit at session start; commits on existing feature branch need no permission | lavoro sul branch esistente `feature/nav-virtual-groups-red-specs`; commit path-scoped e push immediato |
| primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:21-35,102-112 | honest statuses; update task table and commit plan changes as work lands | S5 resta non-done finché 9b non è migrata; il ledger 9a registra evidenza e hash reali |
| piano linee 1052-1058 | handoff: RED spec written, implementation applied but never green, nothing committed, 590 undiagnosed | il turno non riscrive il lavoro esistente: prima diagnosi empirica, poi fix mirato |
| piano linee 1067-1072 | implementation already present: form parsing, control write path, OAuthError mapping | si verifica/corregge ciò che esiste; niente duplicazione o redesign non autorizzato |
| piano linee 1074-1081 | first mandatory step: read the 590 body; ordered hypotheses include missing SharedConfig/setup | il primo comando di test deve rendere visibile l'errore reale; niente fix guessing |
| piano linee 1087-1092 | resume sequence: status, diagnose 590, green 8/8, suite+build+extract-docs, export OAuthError check, ledger+commit | questa è la sequenza operativa dichiarata del turno |

## PRE-FLIGHT STOP — Turn 9a resume (2026-12-09)

**Anomalia emersa prima degli edit implementativi**: `primebrick-v3-sdk` non è più nello stato esatto dell'handoff. Oltre ai due file attesi (`src/http/rpc-router.ts`, `src/http/__tests__/oauth-route-kinds.spec.ts`) esiste anche `tools/__tests__/licensing-engine.test.ts` (untracked, timestamp 16:45), una spec licensing RED persistente che importa `../licensing/engine`; la directory `tools/licensing` non esiste. La suite SDK completa fallirebbe quindi a import prima di validare il lavoro OAuth.

**Evidenza empirica**:
- `git status` SDK: `M src/http/rpc-router.ts`, `?? src/http/__tests__/oauth-route-kinds.spec.ts`, `?? tools/__tests__/licensing-engine.test.ts`
- `tools/__tests__/licensing-engine.test.ts:1-16` dichiara il contratto licensing e importa `../licensing/engine`
- `ls tools/licensing` → no such file or directory

**Decisione utente (2026-12-09)**: "Stop finché licensing non è risolto". Conseguenza: Turn 9a NON prosegue; nessun test eseguito, nessun edit implementativo, nessun commit SDK. Il lavoro licensing parallelo deve essere completato/spostato/committato dal suo owner prima della ripresa. Alla ripresa: nuovo pre-flight, poi sequenza 9a già ledgered.

## TURN 9a COMPLETE — SDK oauth route kinds GREEN (2026-12-09, commit `f7217d7`)

**Licensing blockage resolved empirically before resume**: `581b631` landed the engine core, licensing spec 13/13 green, SDK tree back to the exact handoff state (2 expected dirty files only).

**Root cause of the 590 blocker** (diagnosed by reading the error body as mandated — never guessed): `TypeError: Cannot read properties of undefined (reading 'pathname')` at `rpc-router.ts:564`. The branded factory handler signature is `(req, res, url)` — the spec mini-server called `handler(req, res)` without the parsed-URL third argument. **The C1/C2/C3 implementation was correct all along**; the defect was in the spec harness itself. Fix: 2 lines mirroring `traffic-rate-limit.spec.ts` (`new URL(req.url ?? "/", …)` passed through). The harness now also `console.error`s chain rejections so future failures surface the real error immediately.

**Verification evidence (all in-session)**:
- `oauth-route-kinds.spec.ts` **8/8 GREEN** — C1 form parsing + JSON tolerance, C2 redirect/response/plain regression, C3 OAuthError shape + invalid_request mapping + RFC7807 regression
- full SDK suite 810/811 at 17:03 (the 1 failure = `release-enforcement` tag-push test timeout under parallel load — environmental flake, re-ran **13/13 GREEN in isolation**; zero dependency on touched code). Suite collected before parallel-session licensing Turn 2 RED spec landed (17:04) — that work is out of scope and untouched
- `check-standards` caught ext-json wire violations in the spec (`res.json()`/`JSON.stringify`) — fixed to `extJsonParse`/`extJsonStringify` per repo rule, still 8/8 GREEN
- `pnpm build` GREEN: check-standards clean, extract-docs regenerated (api.json churn = mechanical TypeDoc id renumbering; mdx diff = exactly OAuthError + body_format/error_format rows), `tsc` clean
- `OAuthError` now re-exported from `src/index.ts` (verified missing at pre-flight — BE consumers would not have seen it)
- **Prova del 9 — live-fire HTTP against the built `dist` artifact** (real TCP loopback, real fetch, temp script cleaned up after):
  1. `POST /oauth/token` form-urlencoded → `200 {"access_token":"tok","token_type":"Bearer"}`
  2. same route unknown client → `401 {"error":"invalid_client","error_description":"Unknown client_id"}` — RFC 6749 exact shape, no RFC 7807 fields
  3. `GET /oauth/authorize` → `302` + `Location: https://fe.example/consent?cid=1` + empty body
  4. `POST /oauth/register` → `201 {"client_id":"cli-1"}` custom control response
  5. `GET /plain` regression → `200 {"ok":true}`

**Commit**: SDK `f7217d7` — path-scoped (rpc-router, oauth spec, index, regenerated api docs); parallel-session licensing Turn 2 files (`tools/licensing/lockfile|resolve|cli`, licensing-adapters spec) NOT committed, remain their owner's uncommitted work.

**S5 state**: Turn 9a done. Next: **Turn 9b — BE migration** per the preview ledgered above (baseline capture with real DCR client, keying table, golden errors, deletion of legacy routers + registry entries).

## DOC RECEIPTS — Turn 9b (BE oauth/dcr migration, 2026-12-09, filled before acting)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-be-v3/docs/ai/workflow.md:10-17 | re-read obligation every turn, memory is not compliance | workflow, commit-verification, controller-boundary, gitflow riletti in questa sessione prima di questo receipt |
| primebrick-be-v3/docs/ai/workflow.md:20-33 | `RIPRENDERE`≠`PROCEED`; PROCEED è l'unico unlock | turno esegue dopo il "procedi" esplicito dell'utente di questa sessione |
| primebrick-be-v3/docs/ai/workflow.md:127-140 | tests are deliverables — spec persistente finale dalla prima scrittura, mai probe usa-e-getta | la baseline capture e i contratti di migrazione vivono nella spec persistente canonica del BE, mai in script temporanei |
| primebrick-be-v3/docs/ai/workflow.md:142-152 | gitflow audit prima di toccare il repo; ogni commit pushato subito | audit BE prima degli edit; commit finale pushato immediatamente |
| primebrick-be-v3/docs/ai/workflow.md:170-191 | per-turn discipline: definitive tests, empirical or nothing, no workarounds, anomalies are STOP | baseline capture empirica sul dev stack live prima della migrazione; byte-exact contracts, mai assunzioni |
| primebrick-be-v3/docs/ai/commit-verification.md:7-30 | commit ogni turno di modifica; typecheck+runtime prima; piano aggiornato prima del commit | chiusura solo dopo spec GREEN + prova del 9 HTTP live + ledger piano |
| primebrick-be-v3/docs/ai/controller-boundary.md:30-58 | controllers = transport only: authenticate, validate, ONE service call, shape transport response; MAI domain rules né DAL diretto | le route migrate sono transport-shape dentro la factory SDK; la business logic OAuth resta nei service esistenti, chiamati dall'handler — nessuna reimplementazione |
| primebrick-be-v3/docs/gitflow.md:5-10,20-50 | commit⇒push immediato; closing solo via gitflow finish; audit a session start | lavoro sul branch esistente feature/nav-virtual-groups-red-specs del BE; commit path-scoped pushati subito |
| piano stesso — TOC Turn 9 design (righe 994-1047) | keying table ratificata: /token→body.client_id+reward, register/delete→ip_only, authorize→query.client_id??null, callback→ip_only; JSON tolerance preservata; DELETE /register/:clientId si migra | la migrazione è trascrizione di questa tabella — nessuna decisione nuova |
| piano stesso — Turn 9b preview (righe 1087-1092) | baseline con client DCR reale; golden byte-exact; flood /token keyed client_id→429 al 6°; register IP flood→429; authorize 302 preserved con host normalizzato; deletion legacy routers + 4 entries registry + mount mountMcp | è la sequenza operativa dichiarata del turno |
| primebrick-v3-sdk commit `f7217d7` (Turn 9a) | body_format:"form", error_format:"oauth", OAuthError, union return {_control} shipped + dist buildato | le capability factory sono live nel workspace link — la migrazione le consuma, non le reinventa |
| primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:8-17 | makeRpcRouter unico modo legale per rotte non-entity; brand enforcement | le 4 route OAuth migrano dentro la factory; i legacy raw Routers vengono DELETED nella stessa PR (no shadowing) |
| piano riga 612 | mounting: composeRouteHandlers + adapter mount point UNICO in index.ts prima del body parser | verifico il mount point esistente delle slice S2-S4 e aggiungo le route oauth alla composizione esistente — mai un secondo mount point |

## TURN 9b LEDGER — S5 oauth/dcr migration COMPLETE (2026-12-09)

| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 | Turn 9b — BE migration of 4 legacy oauth/dcr routers onto SDK factory | ✅ verified end-user | CAPTURE pre-migration golden (19 probes; spec client via SQL fallback because register was broken — see anomaly). ANOMALY ratified user decision A: `POST /register` AND `DELETE /register/:id` were DEAD pre-migration (500 always — auditable entity write without actor; under it a second defect: hardDeleteMany needs version). Fixed: `actor: "system:dcr"` + read-then-delete in OAuthClientService. Migration: 5 routes transcribed byte-exact into oauth-public.routes.ts (body_format form, error_format oauth, _control redirect/response, traffic keying token→body.client_id authorize→query.client_id register/delete/callback→ip_only), legacy routers DELETED, mountMcp oauth mounts removed, 4 ROUTE_GATE_OPT_OUTS removed (census shrank). Spec oauth-migration.spec.ts 28/28 GREEN in-session: golden byte-exact on all failure modes, flood contracts live ([401×5,429] token form wrong-secret keyed client_id — SDK d5148e6 form-keying proven end-to-end; register 51st 429 ip-bucket; authorize 6th 429 query-keyed), DELETE 204 empty body, no-shadowing statics, 405 wrong-method. Regression controllers/http suite 107/111 (4 skipped) 8/8 files. tsc clean. PROVA DEL 9 live HTTP: form token unknown → exact RFC6749 401; register → 201 RFC7591 full body (endpoint resurrected); authorize unknown → 400; GET token → 405 problem+json. Two ledgered doctrinal notes: (1) 3xx redirect bodies NOT byte-compared — express res.redirect body is Accept-header-dependent even pre-migration, never a stable contract; contract = status+Location, strict; (2) delete_unknown diverges from golden BY DESIGN — golden captured the broken-actor 500, post-fix the intended-but-unreachable 404 invalid_client branch is live, asserted explicitly in spec. BE commit this session; sdk prerequisite d5148e6 pushed earlier. | S5 ✅ DONE — plan master row update; S6 next per plan |

---

## 🔍 OPEN DEBT CENSUS — inventario consolidato post-S5 (2026-12-09, user-directed)

Censimento richiesto dall'utente verbatim: "vatti a cercare tutti i debiti aperti nel piano". Fonte: lettura integrale del piano (1189 righe), non memoria di sessione. Ogni voce è classificata: **codice** (implementazione), **decisione** (serve ratifica utente), **docs** (deliverable documentale).

### A. Debt strutturale — enforcement/copertura (codice)

| # | debito | stato reale verificato | riga task |
|---|---|---|---|
| 13 | **Surface-2 enforcement** — classi authed/internal/webhook derivate ma NON enforced: passano illimitate. Il boot log le rende visibili (non è bypass invisibile) ma la protezione non esiste ancora su: tutta la superficie autenticata FE (bruteforce su endpoint authed, loop esterni su meta/entity), docs/pack S2S, webhook ingress, microservizi us-v3 | enforcement attiva SOLO su auth-public — verificato in sdk rpc-router + decision matrix riga "classi" | nuova |
| 14 | **E4 tiering overrides** — gerarchia client-credentials→tenant→default ratificata ma implementato solo il default: nessuna tabella tenant-owned, nessuna resolution override nella chain, nessuna superficie commerciale | solo 9 righe config system-default seeded | nuova |
| 17 | **budget numerici classi deferred** — authed/internal/webhook non hanno nemmeno valori config: la calibrazione FE-burst (duration-not-burst, finestra generosa + tolleranza burst) è design ratificato ma senza numeri | nessuna riga config per queste classi | nuova |

### B. Detection/alerting — la metà reattiva del threat model (codice)

| # | debito | nota | riga task |
|---|---|---|---|
| 8 | indice `auth_events(ip_address, event_at)` — patch DB nuovo | sblocca le query di detection; piccolo | esistente |
| 6 | detection pipeline job: spraying (1 IP→N username) + brute-force distribuito (1 username→N IP) su auth_events | i dati ci sono già — l'enforcement scrive da S1; job-handler esiste | esistente |
| 7 | security alerting: security_event structured logs + notifica admin | **decisione aperta**: canale notifica (NATS/security_event pattern vs altro) — da decidere in TOC con utente | esistente |

### C. Decisioni utente aperte (mai implementare prima di ratifica)

| # | decisione | contesto | riga task |
|---|---|---|---|
| 9 | CAPTCHA escalation adattiva (Turnstile o altro), config-gated, MAI obbligatorio per on-prem air-gapped | Opzione D — Fase 3, decisione prodotto | esistente |
| 10 | MFA enforcement policy per admin + risk-based step-up | la difesa statisticamente più efficace — è policy non solo codice | esistente |
| 15 | ratifica postuma `success_reward:false` — meccanismo live da Turn 7/S4, mai ratificato formalmente | una riga da chiudere; il kill-shot anti-enumerazione che copre è reale e spec-proven | nuova |
| 17+ | valori numerici classi Surface-2 | come sopra — numerica utente | nuova |

### D. Docs deliverable (user-ratified / compliance)

| # | debito | nota | riga task |
|---|---|---|---|
| **D1** | **documentazione prodotto user-guide** — verbatim utente "DOCUMENTARE BENE QUESTA FIGATA, BENE BENE": dual-bucket, tiers, trust proxy, comportamento end-user. Artefatto compliance NIS2 | **prima classe, il più importante** — la feature è fresca, documentarla ora costa metà | esistente |
| 11 | deployment hardening guide nginx `limit_req`/Cloudflare WAF per self-hosted | repo primebrick-v3-docs | esistente |
| 12 | NON-FARE paste-filtering — chiusura permanente della domanda originale | una pagina dev-guide authentication | esistente |

### E. Debito residuo minore / onesto

| # | debito | nota | riga task |
|---|---|---|---|
| 16 | token success-path live proof — proxy Casdoor con code reale mai provato end-to-end | trascrizione byte-exact; failure golden-verified; richiede login Casdoor vero | nuova |
| — | `console.error` diagnostico in oauth-route-kinds spec harness (sdk:37) | voluto (rende visibili le rejection nel 590) — cleanup opzionale se si vuole harness silenzioso | non censito — microscopico |
| — | taxonomy reconciliation (`be-endpoint-anatomy-taxonomy-standard.md`) | **appartiene al suo piano** — qui solo cross-reference | esterno |

### F. Chiuso formalmente — NON riaprire (anti-drift)

Escalation IP `[60,300,900,3600]` ratificata+implementata (Q3, S1) · bucket numerici auth-public 5/300/900+50/300 ratificati (Q1/Q2) · reward-on-success semantics (Q4) · fail-open+security_event (Q5) · shared-IP corporate Network Address Translation mitigation (budget IP largo+escalation+reward — bundle chiuso) · E7 classi esenzione=2 (health probe + docs/pack provenance-sealed) · refresh ip_only (scelta informata, debito chiuso Turn 6) · keying table oauth S5 · JSON tolerance token · redirect-body non-contract (Accept-dependent, Turn 9b).

### Ordine suggerito (evidenza-based, non ratificato — l'utente decide)

1. **D1 docs** — obbligo verbatim, feature fresca, NIS2 artifact
2. **rows 8+6 (+7)** — detection slice coerente: indice→job→alerting; completa la metà reattiva del threat model mentre i dati si accumulano
3. **row 15** — ratifica una-riga, chiude un conto formale aperto
4. **rows 12+11** — docs piccole, chiudono questioni permanenti
5. **Surface-2 (13+14+17)** — il progetto grosso restante: merita TIC dedicato (census authed, calibrazione, storage tenant overrides)
6. **rows 9/10** — decisioni prodotto Fase 3, quando il resto è assestato

---

## TURN R12 — row 12 NON-FARE paste-filtering doc (2026-12-09 — PROCEED utente "row 12 - ok", include fix riga stale :297)

### Doc receipts (letti PRIMA di agire)

| doc:line | cosa dice | come si applica |
|---|---|---|
| `primebrick-be-v3/docs/ai/workflow.md:120` | spec definitiva dalla prima scrittura, mai throwaway | la spec R12 è persistente in `primebrick-be-v3/scripts/` |
| `primebrick-be-v3/docs/ai/workflow.md:127-139` | tests are deliverables; spec canonica persistente; esplorazione dentro la spec finale | la spec doc-content resta come regression guard della decisione chiusa |
| `primebrick-be-v3/docs/ai/workflow.md:158-167` | il piano è il ledger of record, aggiornato prima di fine turno | questa sezione + update task table pre-commit |
| `primebrick-be-v3/docs/ai/workflow.md:191` | anomalia → STOP → report | la riga stale :297 è stata reported in chat, utente ha autorizzato il fix dentro la slice |
| `primebrick-be-v3/docs/ai/commit-verification.md:8-27` | commit ogni turno; verifica runtime del path toccato; piano aggiornato PRIMA del commit | spec GREEN + prova del 9 lettura pagina → ledger → commit BE path-scoped |
| piano § Opzione G (`security-auth-bruteforce-hardening.md:332-334`) | evidenza ratificata: paste sintetico non riempie campi per spec W3C; Playwright/Selenium/CDP producono `isTrusted:true`; bot non incollano (`.value`/keystroke); anti-pattern NIST SP 800-63B / NCSC / Lighthouse — danneggia password manager | contenuto normativo della pagina — la doc trascrive queste 4 evidenze, non inventa |
| piano row 103 receipt (web research MDN/W3C/OWASP) | fonti esterne già verificate in TIC | citazioni nella doc |

### Target e scope

- file: `primebrick-be-v3/docs/dev-guide/authentication.mdx` — nuova sezione "Why no client-side paste filtering" (dev-guide è inglese per convenzione repo) + fix riga stale :297 (autorizzato utente).
- fuori scope: qualsiasi codice, qualsiasi altra pagina doc, row D1/11 (separate).

### RED spec design — `primebrick-be-v3/scripts/docs-authentication-r12.test.mjs` (node --test, persistente)

Asserzioni end-user (cosa un dev lettore deve trovare nella pagina):
1. esiste una sezione che spiega perché il paste-filtering client-side NON è implementato;
2. la sezione cita le 4 evidenze: W3C synthetic-events non mutano il documento; `isTrusted:true` da automation (CDP/Playwright/Selenium); bot impostano `.value` senza eventi; anti-pattern NIST SP 800-63B / password manager;
3. la sezione indica la difesa reale: rate limiting server-side dual-bucket (puntando alla capability `traffic`);
4. la riga stale "IP rate limiting for public endpoints is configured at the infra level" NON è più presente in forma falsa — sostituita da descrizione application-level corretta.

RED atteso: tutte falliscono (sezione assente, riga stale presente). Prova del 9: lettura della pagina finale come la vede un dev + grep delle frasi chiave.

### Execution ledger (2026-12-09 — CLOSED)

| step | esito | evidenza |
|---|---|---|
| RED onesto | ✅ 4/4 fail pre-implementazione con firma corretta (heading assente, riga stale presente) | node --test run 1 |
| implementazione | ✅ nuova sezione `## Why no client-side paste filtering` prima di Error responses: le 4 evidenze ratificate (W3C synthetic events, isTrusted automation, `.value` zero-eventi, NIST SP 800-63B/password manager) + puntamento alla difesa reale server-side; fix riga stale welcome-flow → enforcement application-level factory `traffic` | authentication.mdx |
| spec GREEN | ✅ 4/4 in sessione | node --test run 2 |
| prova del 9 | ✅ lettura della pagina finale rendering-shaped: sezione coerente, tono dev-guide inglese, nessun gergo wire; security-note corretta legittima | sed output in sessione |
| ledger+commit | ✅ questo row + task table row 12 → done | commit BE + workspace del turno |

---

## TURN R16 — row 16 token success-path live proof, spec-mode (2026-12-09 — direttiva utente "a modo spec test, leggi la doc, workflow alla lettera")

### Doc receipts (letti PRIMA di agire)

| doc:line | cosa dice | come si applica |
|---|---|---|
| `primebrick-be-v3/docs/ai/workflow.md:120` | spec definitiva dalla prima scrittura, canonica, mai throwaway | spec persistente `src/controllers/http/__tests__/oauth-success-path.spec.ts` |
| `primebrick-be-v3/docs/ai/workflow.md:127-139` | tests are deliverables; esplorazione dentro la spec finale mentre la si sviluppa | l'unknown del login programmatico Casdoor si scopre dentro la spec, non in probe usa-e-getta |
| `primebrick-be-v3/docs/ai/workflow.md:180-191` | prova del 9 end-user sul sistema reale; anomalia → STOP | la spec gira contro lo stack live :3001 + Casdoor reale :8000 |
| `primebrick-be-v3/docs/ai/commit-verification.md:8-27` | piano aggiornato prima del commit; runtime verification | ledger + commit path-scoped a fine turno |
| `primebrick-be-v3/docs/ai/casdoor-integration.md:10-24` | due coppie di credenziali: `idp_*` machine API built-in, `oidc_*` grant su acme — mai mischiare | minting utente effimero via `idp_client_*`; il flusso authorize usa oidc dell'app |
| `primebrick-be-v3/docs/ai/casdoor-integration.md:26-34` | membership ruolo in `role.users`, non `user.roles`; mai creare ruoli | l'utente effimero va in `acme/administrators` via addUserToRole pattern |
| `oauth-migration.spec.ts:1-31` (harness commento) | LIVE-STACK spec :3001, skip-cleanly, live-stack-lock, dogfooding DCR register/delete, Redis cleanup discipline | stesso harness shape — la nuova spec è sorella, stessa disciplina |
| `test-users.ts:1-12` (FE e2e helper) | utenti effimeri random-password minted via machine client, teardown delete; MAI admin dev bootstrap | la spec minta `probe_r16_*` effimero e lo cancella in teardown |
| `oauth-public.routes.ts` authorize/callback/token handlers | chain: authorize → (consent_approved=true) → 302 Casdoor `/login/oauth/authorize` → callback?code → 302 client redirect_uri → POST token proxied a Casdoor access_token | la spec percorre la chain reale end-to-end |

### TIC evidence raccolta in questo turno (empirica, in-session)

- `/api/login` Casdoor accetta JSON `{type:"login",application,organization,username,password}` e risponde JSON strutturato — endpoint reale, scoperto con UN probe volutamente senza password valida. Casdoor conta i fallimenti ("N remaining chances") → mai probe con credenziali indovinate: si usa solo utente effimero a password nota.
- Casdoor container healthy :8000; BE live :3001 con superficie S5 attiva (probe invalid_client RFC6749 + well-known 200 — sessione precedente, ribadito).
- Utenti reali in org acme; precedente `probe_mulaovvi` prova il minting programmatico in questo ambiente.

### RED spec design — `oauth-success-path.spec.ts` (vitest, live-stack, sorella di oauth-migration)

Contratti end-user codificati:
1. **happy path byte-exact**: code reale ottenuto dalla chain authorize→Casdoor→callback → POST /mcp/oauth/token restituisce 200 con `access_token` JWT decodificabile (header/payload/signature, `iss` Casdoor), `token_type:"Bearer"`, `expires_in` numerico, `refresh_token` presente — shape golden del contratto RFC6749 §5.1.
2. **single-use enforcement**: replay dello stesso code → errore RFC6749 (invalid_grant), mai un secondo access token.
3. **refresh grant reale**: il refresh_token ricevuto scambia un nuovo access_token via proxy (grant_type=refresh_token) — la seconda gamba del contratto.
4. **identità corretta**: il JWT payload risolve il probe user (sub/name), non un altro utente — prova che il proxy non confonde subject.
5. **cleanup garantito**: probe client DCR cancellato via endpoint (dogfooding), probe user Casdoor cancellato in teardown — zero residui privilegiati.

RED atteso onesto: la spec non esiste → fail totale; poi durante sviluppo si scopre se il success path funziona davvero (è il punto della row: mai provato). Se la chain si rompe in un punto, quello è il finding della row — STOP+report, non workaround.

### Sequenza

1. receipts (questa sezione) → 2. scheletro spec RED → 3. sviluppo spec con discovery login programmatico dentro la spec → 4. GREEN in sessione oppure finding → 5. prova del 9 = la spec stessa che passa contro stack reale + evidenza JWT decodificato → 6. ledger+commit.

### Execution ledger R16 (2026-12-09 — CLOSED)

| step | esito | evidenza |
|---|---|---|
| RED onesto | ✅ spec assente → sviluppo iterativo dentro la spec finale: fallimenti reali usati come discovery (update-role senza `?id=`; cookie-session dance serve la SPA per design Casdoor) | run vitest iterativi in sessione |
| scoperta contratto | ✅ nel source Casdoor `controllers/auth.go HandleLoggedIn`: `POST /api/login` con `type:"code"` + query params OAuth (`clientId`,`redirectUri`,`scope`,`state`,`code_challenge`) è ESATTAMENTE la XHR che la SPA browser fa dopo il submit credenziali — response `data` = authorization code reale. Niente browser necessario: la shell HTML attorno è Casdoor-internal, non codice nostro | webfetch source upstream |
| ipotesi redirect_uri CONFUTATA | ✅ controllo onesto: la flow passa ANCHE con redirect_uris revertate allo stato originale — Casdoor NON valida redirectUri sul path type:code in questa versione. Patch SQL revertata, zero modifiche config residue. Osservazione security-relevante onesta: l'emissione del code non è vincolata alle redirect_uris registrate (il binding redirect_uri nello scambio token resta la protezione) — proprietà upstream Casdoor, non nostro codice | UPDATE+run+revert in sessione |
| spec GREEN | ✅ `oauth-success-path.spec.ts` 1/1 su stack live :3001+Casdoor :8000 — ripetuta verde 4 volte in sessione | vitest output |
| prova del 9 | ✅ evidenza non-vacua stampata dalla spec stessa: `iss=http://localhost:8000 sub=… name=probe_r16_* token_type=Bearer expires_in=3600 refresh_present=true replay_rejected=yes refresh_grant_rotated=yes` — JWT reale Casdoor per il probe user attraverso il proxy BE | stdout spec |
| cleanup | ✅ zero residui verificato su DB: nessun user `probe_r16_*` in Casdoor, nessun client `R16 Probe*` in mcp_oauth_clients — teardown dogfooding (DELETE via endpoint live) funziona | query psql in sessione |
| gates | ✅ `tsc --noEmit` clean | exit 0 |
| ledger+commit | ✅ questo row + task table row 16 → done | commit BE + workspace del turno |

Contratti ora pinnati dalla spec persistente (5): happy path byte-shape RFC6749 §5.1 · single-use enforcement · refresh grant reale · identità corretta nel JWT · zero-residue cleanup.

---

## TIC R18 — response-semantics census + enumeration oracles (2026-12-10 — utente furioso, mandate: soluzioni perfette, zero debiti tecnici, niente lasciato indietro)

### Verdetto utente ratificato come premessa — CORRETTO

`valid:true` in 200 o in 422 porta la STESSA informazione all'attacker: il boolean embedded è già l'oracolo success/fallimento. Quindi il 200-per-fallimenti **non aggiunge alcuna difesa anti-enumerazione** — è solo violazione semantica HTTP. Confermato empiricamente: è eredità legacy pre-migrazione, mai ratificato come design.

### CENSUS empirico completo (file:line verificati in sessione)

#### Famiglia A — fallimento embedded in 2xx (violazione semantica, beneficio zero)

| endpoint | shape oggi | failure modes | evidenza |
|---|---|---|---|
| POST /api/v1/auth/welcome/verify | `{valid:false}` su 200 | 4 uniformi (inesistente/completed/revoked/scaduto) | invitation.service.ts verifyToken |
| POST /api/v1/auth/welcome/send-otp | `{sent:false}` su 200 | 3 uniformi | invitation.service.ts sendOtp |
| POST /api/v1/auth/welcome/verify-otp | `{verified:false}` su 200 | 7 uniformi (token invalido/completed/revoked/no-otp/scaduto/max-attempts/codice errato) | invitation.service.ts verifyOtp |
| POST /api/v1/auth/login (ramo MFA) | `{success:false, mfa_required:true}` su 200 | NON è un fallimento — stato intermedio legit dopo password corretta | auth-credentialed.routes.ts:184-192 |

#### Famiglia B — oracoli di enumerazione NON uniformi (i veri bug security)

| endpoint | oracolo | gravità | evidenza |
|---|---|---|---|
| POST /api/v1/auth/login | `casdoorAuthError` inoltra `error_description` Casdoor VERBATIM — "the user does not exist" vs password errata distinguibili nel detail | **alta — endpoint primario, spraying 50 probe/5min per IP** | auth-session.service.ts:478-506 |
| POST /api/v1/auth/welcome/complete | internal_code differenziati: INVITATION_ALREADY_COMPLETED (rivela account esistente+onboarded!) / REVOKED / EXPIRED / OTP_INVALID vs token invalido | media — token sono random ma lo stato trapelato è ricco | invitation.service.ts completeInvitation |
| POST /api/v1/auth/webauthn/signin/begin | `casdoorWebauthnError` proxy errori Casdoor — stessa famiglia, da verificare in TOC cosa emette per utente ignoto | da verificare | webauthn.service.ts signinBegin |

#### Famiglia C — pattern corretti esistenti (NON toccare)

- login-alert: risposta costante `success:true` sempre — zero informazione perché il client non ha bisogno di nulla. CORRETTO.
- refresh/logout/mfa-verify: failure throw → RFC7807 non-2xx. (refresh non è enumerabile: il token o è valido o no.)
- 201/204 in translations/config-entries/role-mappings/users/collaboration: REST standard corretto — nessuna violazione.
- OAuth/MCP endpoints: error_format oauth RFC6749 — mandato standard, corretto.

#### Conseguenza sul rate-limit

Se famiglia A passa a errori non-2xx uniformi, `success_reward:false` diventa **inutile su quelle route** — la reward semantics di default torna corretta (2xx = solo successi veri). Row 15 ne è assorbita: la ratifica riguarderà la contract change complessiva, non il flag isolato. Il flag SDK resta capability valida per casi futuri.

#### FE consumer analysis — la migration è PICCOLA, non grande

`fe/src/routes/welcome/+page.svelte` già scrive `if (res.ok && data.valid)` / `res.ok && data.sent` / `res.ok && data.verified` (:107/:135/:159). Se i fallimenti diventano non-2xx, `res.ok=false` cade nei branch di errore ESISTENTI con gli stessi messaggi utente. La migrazione FE è chirurgica, non breaking-architectural — verificare ogni branch in TOC ma la struttura è già difensiva.

### DESIGN TARGET proposto (da ratificare prima di TOC)

1. **welcome/verify, send-otp, verify-otp**: failure modes → RFC7807 uniforme. Status 422, UN solo internal_code per endpoint (es. `WELCOME_VERIFICATION_FAILED`), detail generico identico per ogni failure mode, nessuna distinzione osservabile né in status né in body né in internal_code. Successi restano 200 con la shape attuale (`valid:true`+display_name ecc).
2. **login**: uniformare invalid_grant → detail generico "Invalid credentials" fisso, stesso internal_code `AUTH_FAILED` per user-inesistente/password-errata. `account_locked` resta distinto (decisione da ratificare: il lockout è già prova di esistenza per chi l'ha causato — ma rivelarlo è coerente col threat model? vedi D2).
3. **welcome/complete**: stessa uniformazione — un solo errore per tutte le failure pre-OTP-verified. Post-OTP-verified (utente ha già provato possesso) la differenziazione è ininfluente — semplificare comunque a uniforme per coerenza.
4. **webauthn signin/begin**: verificare output Casdoor per utente ignoto in TOC, uniformare se oracolo.
5. **mfa_required su login**: NON è un fallimento — la shape resta 200 (stato intermedio legit). Decisione se rinominare `success:false` in shape più onesta — breaking naming per LoginForm, valutare costo/beneficio (D3).
6. Timing side-channel: verifyOtp wrong-code fa hash-compare+DB write vs early-return degli altri path — timing distinguibile in teoria. Fuori scope pratico (remote jitter domina) ma ledgerato onestamente.

### Decisioni aperte per l'utente (mai indovinare)

- **D1 — UX vs uniformità OTP**: il fallimento generico impedisce all'utente legittimo di sapere se ha sbagliato codice o se è scaduto/max-attempts. Uniforme totale (massima sicurezza, UX leggermente peggiore: "verifica fallita, riprova o richiedi un nuovo codice") oppure differenziare SOLO max-attempts/scadenza (oracolo parziale ma arguably leakegià-causato)? Raccomandazione: uniforme totale, il copy guida l'utente a rispedire il codice.
- **D2 — account_locked distinto sì/no** (vedi sopra).
- **D3 — mfa_required rename** sì/no.
- **D4 — status code**: 422 (proposta) vs 401 vs 400. Raccomandazione 422 per verification failures, 401 resta per credentialed login.

### Slice design (post-ratifica)

S-A: spec RED nuove (contratto uniforme) + migration spec fixtures riscritte sul nuovo contratto — la spec migrazione byte-exact legacy diventa la guardiana del NUOVO contratto, non del legacy. S-B: implementazione BE servizi+rotte. S-C: FE welcome page adeguamento branch + copy i18n. S-D: prova del 9 end-user browser full welcome flow + login failure uniformity probe + docs update (authentication.mdx nuova verità). Ogni slice col wrapper completo.

### R18 addendum — webauthn oracle verification done IN TIC (2026-12-10, self-correction per mandate)

Errore processuale mio: avevo scritto "da verificare in TOC" — violazione del mandate TIC. Verifica eseguita ORA in TIC: `GET /api/webauthn/signin/begin` Casdoor con utente inesistente → `{"status":"error","msg":"The user: acme/xxx doesn't exist"}`; con utente reale → publicKey options completo. **Oracolo CONFERMATO empiricamente**: webauthn/signin/begin distingue utente esistente/non esistente — famiglia B, da uniformare nel fix come login. Zero deferimenti residui in questa TIC.

---

## TIC R18-deep — osservabilità dettaglio + lockout + catena transazionale (2026-12-10, mandate utente: dettaglio SEMPRE preservato internamente, uniforme fuori)

### DOC RECEIPTS — questo turno (filled before acting)

| doc:line | cosa dice | come si applica |
|---|---|---|
| primebrick-be-v3/docs/ai/logging-telemetry.md:8-14 | mai console.*; meta strutturati snake_case; **mai segreti/PII nei log** — passwords, tokens, keys | la ragione di failure ("user does not exist") NON è nella blacklist verbatim ma va trattata come security-sensitive: il piano giusto per il dettaglio è l'audit DB, non solo il log |
| primebrick-be-v3/docs/ai/casdoor-integration.md:10-24 | due coppie credenziali; errori Casdoor inoltrati | il lockout è interno a Casdoor — il BE lo osserva solo nel error path della login |
| primebrick-be-v3/docs/ai/workflow.md:127-151 (TIC mandate 2026-12-10) | ogni domanda checkabile va chiusa in TIC con evidenza nel piano | questa sezione chiude TUTTE le domande aperte del design R18 — zero deferimenti |

### Verdetto utente 2026-12-10 (ratifiche — mai riaprire senza nuova evidenza)

- **S1 login uniformato**: ✅ ratificato CON REQUISITO AGGIUNTIVO R-OBS — il dettaglio vero deve SEMPRE sopravvivere in almeno un piano osservabilità interno ("quello giusto"), visibile da APM/SIEM; l'attacker vede solo l'uniforme.
- **S2 OTP uniforme + copy migliorata**: ✅ ratificato.
- **S3 welcome verify/complete uniforme**: ✅ ratificato.
- **S4 lockout**: ✅ ratificato **UNIFORME** (D2 risolta: attacker vede "credenziali non valide" anche da locked) — l'utente legittimo compensato via **email transazionale branded event-driven** → piano separato `feature-user-locked-event-transactional-email.md`.
- **D3** (rename success:false mfa): no — stato intermedio legittimo, ratificato per approvazione della presentazione.
- **D4** (status): 422 verification failures, 401 credentialed login — ratificato.
- **D1**: dissolta dall'evidenza — la UI è già uniforme ovunque (rfc7807-mapper.ts:15-27 whitelist; copy chiavi uniche per tutti i failure mode). Costo UX zero.

### E1 — R-OBS census: dove il dettaglio finisce OGGI (file:line verificati)

| piano | evidenza | copertura oggi |
|---|---|---|
| **auth_events DB audit** (il piano "giusto") | auth_event_entity.ts — tabella immutabile, indici su user/event_type/attempted_username+event_at, `failure_reason` colonna dedicata; MCP-queryable (list+aggregate) | **login già coperto**: auth-session.service.ts:113-122 scrive `login_failed` con `failure_reason = errorText Casdoor slice(0,500)` + attempted_username + ip + user_agent PRIMA del throw — il dettaglio sopravvive anche se la response viene uniformata |
| **logger strutturato → OTel** | error-handler.ts:11-19 — ogni errore THROWN loggato con spread completo (`message, stack, ...err`); telemetry.ts config-driven OTel | copre solo errori che throwano — e solo ciò che l'oggetto errore porta |
| **GAP-A: welcome flow** | grep `insertEvent` in invitation.service.ts = **zero match**; i failure di verify/send-otp/verify-otp NON throwano (ritornano 200 `{valid:false}`) → non passano nemmeno da error-handler | **nessuna traccia in nessun piano**: un attacker che spraya token invitation oggi è invisibile. Chiudere è requirement della slice, non opzione |

**Conseguenza design vincolante (R-OBS implementativo):**
1. La ragione vera va catturata **nel service prima della costruzione dell'errore uniforme** — se si strip alla construction, anche il log di error-handler la perde.
2. **Login**: già a posto per costruzione (audit row prima del throw). L'uniformazione del `casdoorAuthError` non deve toccare l'ordine: audit-first, throw-second.
3. **Welcome flow**: la slice aggiunge audit writes su `auth_events` — estensione vocabolario `event_type` (closed set oggi: login/login_failed/mfa_verify/passkey_signin — auth-events.service.ts:38-42) con i tipi welcome (`welcome_verify_failed`, `otp_send_failed`, `otp_verify_failed`, `welcome_complete_failed`) + `failure_reason` col dettaglio vero. Stessa tabella, stessi indici, stesso MCP — zero nuova infra. Raccomandazione tecnica, non decisione prodotto: la surface MCP la rende visibile allo stesso SIEM-plane.
4. Branch `account_locked` del FE mapper (rfc7807-mapper.ts:17-23, regex minuti) **muore** con l'uniformazione — il detail non porta più i minuti. La UX locked compensata dalla mail (piano separato).

### E2 — Lockout: meccanica empirica

- Il lock scatta **dentro Casdoor** (account lockout nativo IDP). Il BE lo osserva SOLO nel error path della login: `casdoorAuthError` parsea "too many times"/"wait for X minutes" (auth-session.service.ts:485-495). Nessun webhook, nessuno sync di stato esiste.
- **Il BE oggi non pubblica alcun domain event**: grep `publish(` su tutto src = solo `emailsender.send`. La nota in emailsender/events-declaration.ts lo conferma verbatim: "the BE's own declaration once the BE gains a registry channel" — il canale events BE non esiste ancora.
- **USER_LOCKED sarà il primo domain event BE della piattaforma** — milestone architetturale, non un dettaglio. Problema onset-vs-repeat: l'errore locked appare a OGNI tentativo mentre locked, non solo allo scattare — la catena evento richiede dedupe (design nel piano dedicato).

### E3 — infra email transazionale: GIÀ LIVE, oltre il PoC

| capability | evidenza |
|---|---|
| Template catalog multi-lingua | `email_templates` entity: code+language_iso+subject+body_html+body_text+**mjml_source**+variables jsonb (email_template_entity.ts) — per-language rows |
| Seed produzione | `invitation_welcome`, `otp_verification`, `password_changed`, `passkey_activated`, `admin_unauthorized_alert` (0003_seed_email_templates.sql) — categoria 'system' |
| Contratto send governato | SendEmailSchema: templateCode/languageIso/to/cc/bcc/variables/entityTable/entityUuid/initiatedBy (emailsender controllers/nats-sub/types.ts) — zod census-integrated |
| BE invia già 5 mail transazionali | invitation.service.ts:394/478/656/726/782 via helper email-sender.ts — fire-and-forget NATS `emailsender.send`, response lane `emailsender.response.*` |
| MJML | colonna presente ma seed usano body_html — branded-MJML è capability non ancora esercitata; nessun meccanismo partial/footer condiviso esiste (grep partial/footer/include = zero) |
| Piano rename comm-engine | `emailsender-to-comm-engine-rename.md` aperto (⚪ TODO) — multi-canale sms/push/whatsapp; la catena USER_LOCKED è indipendente dal rename (meccanico) |

### E4/E5 — support contact + lingua utente

- **`admin_contact_email` config ESISTE** in config_entries (seed translations x4+ lingue, consumato da processLoginAlert via getAdminContactEmail — invitation.service.ts:773). Il concetto SUPPORT-footer utente mappa qui: decisione rename/ripurpose nel piano dedicato.
- **user_profiles NON ha campo lingua** (entity letta completa — user_profile_entity.ts). La lingua FE è browser-local (pb.lang sessionStorage). processLoginAlert oggi hardcoded `en-US` (invitation.service.ts:786). **GAP reale** — la catena USER_LOCKED richiede decisione: org-default config vs nuova preferenza utente (scope più grande).

### Slice design R18 AGGIORNATO (post-ratifiche, zero domande checkabili aperte)

- **S-A spec RED** (contratto end-user/operatore): (1) login user-inesistente vs password-errata → response byte-identiche 401 AUTH_FAILED; (2) stessa cosa locked → uniforme (non più distinguishable); (3) welcome verify/send-otp/verify-otp/complete failures → 422 RFC7807 unico internal_code per endpoint, nessuna distinzione status/body/code tra failure mode; (4) **R-OBS probe**: ogni failure produce riga auth_events con `failure_reason` dettaglio vero mentre la response resta uniforme — la spec interroga il DB e prova ENTRAMBI i lati del contratto; (5) webauthn signin/begin utente ignoto → uniforme.
- **S-B BE**: uniformare construction errori (login/webauthn/welcome), audit writes welcome su auth_events (+ event_type vocabulary extension + patch DB se serve colonna/index — verificato: nessuna colonna nuova serve, solo vocabulary), FE mapper branch account_locked rimosso.
- **S-D prova del 9**: probe curl byte-compare + full welcome flow browser + query auth_events visibile all'operatore.

---

## Ledger — 2026-12-10 — R18 uniforming EXECUTED (row 18 GREEN)

**Spec RED → GREEN in sessione.** `auth-uniform-responses.spec.ts` — 9/9 verdi:
login byte-uniform (wrong-pass vs nonexistent vs locked), welcome verify/send-otp/verify-otp/complete
byte-uniform 422 per endpoint, webauthn begin fake publicKey options, R-OBS audit pinning entrambi i lati.

**Implementazione BE** (tutto su `feature/nav-virtual-groups-red-specs`):
- `casdoorAuthError` — mai più verbatim Casdoor sul wire: 401 `AUTH_FAILED`/"Invalid credentials" costante (incl. lockout, per S4 ratificato). Il parsing resta solo nel piano audit.
- `invitation.service.ts` — helper `failUniform`: audit write con ragione vera stabile (token_not_found/invitation_expired/otp_mismatch/...) poi throw uniforme 422; 4 endpoint × tutti i failure mode; requestCtx threadato dalle route.
- `webauthn.service.ts` — embedded-error Casdoor → fake publicKey options benformate (challenge/id random per-run — indistinguibilità strutturale È il contratto) + sentinel session → finish fallisce uniforme senza toccare Casdoor; audit `webauthn_begin:` con msg vero.
- `auth-events` vocabulary +4 eventi welcome_*_failed.

**FE**: mapper — `AUTH_FAILED` nella whitelist camouflage (branch `account_locked` rimosso: morto per costruzione); welcome complete usa chiave i18n invece del detail inglese costante. PasskeyButton invariato (shape `{publicKey}` già corretta).

**Migration baselines recaptured** sul nuovo contratto (welcome + credentialed) — diff isolato ai soli cambi intenzionali + normalizer esteso per challenge/id random. DRIFT PREESISTENTE non-R18 osservato: probe login_malformed JSON-parse shape cambiata a monte (factory RFC7807) — pinned in baseline, non investigato (fuori scope).

**Prova del 9**: curl byte-compare login ghost-vs-admin BYTE-IDENTICAL; auth_events mostra `the user does not exist` vs `password or code is incorrect` — esattamente la vista SIEM ratificata; browser login → "Nome utente o password non validi" localizzato per utente inesistente.

**Deferito consapevolmente**: copy refinement x7 lingue (guida recovery "riprova o richiedi un nuovo codice") — richiede la macchina traduzioni DB, agganciato alla sessione email/branding (piano feature-user-locked-event-transactional-email).

Fixture lesson learned: i fixture DB devono mintare uuid v7 (DAL entity guard) — randomUUID v4 fallisce i write path.

---

## NEXT SESSION — PKCE probe + debt closeout (zero-ricostruzione — leggi SOLO questa sezione)

### Contesto in 4 righe
R18 uniforming SHIPPATO (2026-12-10, BE `8d77619` / FE `a7ecbcf6` / ws `1e4660d`, spec `auth-uniform-responses.spec.ts` 9/9 verdi). Sessione "chiudiamo i debiti senza intralciare altre sessioni": censiti 5 debiti, due decisioni prese. **La ripresa PARTE DAL PROBE PKCE (opzione a ratificata dall'utente 2026-12-10)** — il suo esito determina tutte le scelte successive sul rischio redirect_uri.

### DEBITO 1 — CHIUSO (verdetto: non-drift, nessuna azione)
Il probe `login_malformed` shape-change NON era drift ignoto: è la conseguenza ratificata della migrazione factory S2/S3 (commit `ff0cead`/`f0b20cf`). Shape vecchia = `error-handler.ts:54-65` ramo transport ext-json; shape nuova = `rpc-router.ts:379` SDK `ValidationError("Request body is not valid JSON")`. La spec `credentialed-migration.spec.ts` porta già la **deviation D1 ratificata** e compara quel probe status-only. Il ledger R18 era eccessivamente allarmato — questa nota lo corregge. Zero azioni.

### DEBITO 4 — redirect_uri non validata in emissione code (IN LAVORO — ripresa da qui)

**Evidenza misurata (row 16 ledger)**: il flow `type:code` passa anche con redirect_uris revertate — Casdoor in questa versione NON valida redirectUri contro la whitelist registrata in emissione.

**Perché il binding allo scambio NON protegge** (spiegazione per chi riprende): il binding verifica solo che la redirect_uri allo scambio coincida con quella dell'autorizzazione — ma l'attacker controlla entrambe le estremità. La protezione standard OAuth è la whitelist IN EMISSIONE, quella che manca.

**Catena d'attacco**: authorize-url craftata con nostro client_id (pubblico) + redirect_uri malevola → vittima con sessione Casdoor attiva clicca → redirect col code verso host attacker → scambio code→token come la vittima. **Unica mitigazione potenziale: PKCE** — se code_challenge è obbligatorio, il codice rubato è inutilizzabile senza verifier (mai esce dal browser vittima).

**LA DOMANDA CHE DECIDE TUTTO**: Casdoor accetta authorize/token-senza-PKCE o lo esige? NON ancora sondato.

### PROBE PKCE — la sequenza esatta da eseguire (TIC read-only HTTP, zero file, pista verificata libera 2026-12-10)
1. Authorize SENZA code_challenge verso Casdoor :8000 (org acme, client `pb-client-id-secure`) con redirect_uri arbitraria non registrata → il code viene emesso comunque? (atteso sì per evidenza row16 — pin).
2. Scambio code→token SENZA code_verifier → se 200+token: **fianco SCOPERTO (rischio alto)**; se 4xx rifiuto: **PKCE enforced, rischio residuo basso**.
3. Authorize CON code_challenge + scambio con verifier sbagliato → deve fallire (pin del binding).
4. (se scoperto) probe secondario: redirect_uri NON registrata viene accettata in emissione anche con client diverso? Confina il blast radius.
Tutto su stack live, probe user minted+destroyed (mai dev admin), disciplina spec esistente. Può essere codificato come spec persistente stile `oauth-success-path.spec.ts` oppure probe curl ledgerati — decidere in TIC della nuova sessione.

### Matrice decisionale post-probe (già spiegata all'utente — NON rispiegare, solo eseguire la scelta)
| esito probe | direzione |
|---|---|
| PKCE mandatory (scambio senza verifier fallisce) | **opzione d — risk acceptance documentato** + monitoraggio auth_events: chiusura economica, ledger+fine |
| fianco scoperto | utente decide **b** (upgrade Casdoor — piani `casdoor-upgrade-*` dormienti, verificare changelog upstream se versioni recenti validano whitelist in emissione) vs **c** (compensazione proxy BE: rifiutare authorize-url con redirect_uri non registrata — richiede verifica che il traffico authorize transiti dal nostro proxy) |

### Verifica anti-intralcio 2026-12-10 (ri-verificare alla ripresa — fotografia di oggi)
- BE `src/modules/auth/` + Casdoor config: liberi, solo commit questa campagna
- OCCUPATE da altre sessioni: nav-virtual-groups (us-v3 nav files dirty), licensing Turn A (sdk, resume in altra sessione), email/MJML TIC round 4 — MAI toccare quei file

### Debiti ancora sospesi (NON questa ripresa — per agenda)
- reason-tooltip FORM: attende ratifica copy IT/EN + sorte branch UI `feature/tables-dictionary-icon` (intralcio probabile finché occupata)
- row 20 closeout FORM: cleanup 21 righe e2e litter + direzione IC-3 payload-map — decisioni utente pendenti
- catena USER_LOCKED email: piano `feature-user-locked-event-transactional-email.md` — sessione dedicata

---

## TIC B — attacker-crafted OAuth state/callback verification (2026-12-10 — direttiva utente “B - verifica meglio”)

### Correzioni utente ratificate (mai riaprire)

1. **Spec persistente non è una domanda**: il workflow la impone; il probe nasce direttamente come spec canonica persistente.
2. **Branch corrente autorizzato**: si lavora su `feature/nav-virtual-groups-red-specs`; nessun nuovo feature branch.
3. **Verifica allargata**: prima di qualunque risk acceptance si misura l'attack path callback/state attacker-crafted; niente workaround.

### DOC RECEIPTS — letti prima di agire (doc:line)

| doc:line | cosa dice | applicazione |
|---|---|---|
| `primebrick-be-v3/docs/ai/workflow.md:9-15` | workflow riletto a ogni turno | questa sezione è scritta dopo re-read esplicito richiesto dall'utente |
| `primebrick-be-v3/docs/ai/workflow.md:102-125` | TIC empirico: domande checkabili chiuse in TIC, probe come spec finale | la verifica callback/state avviene dentro una spec persistente, non curl usa-e-getta |
| `primebrick-be-v3/docs/ai/workflow.md:127-150` | TIC verification mandatory; anomalia → STOP; E2E finale sullo stack reale | se la spec è RED perché l'attack path riesce, il finding è evidenza e non viene nascosto |
| `primebrick-be-v3/docs/ai/workflow.md:153-166` | tests are deliverables; mai throwaway | nuova spec canonica in `src/controllers/http/__tests__/` |
| `primebrick-be-v3/docs/ai/workflow.md:168-178` | gitflow audit prima di toccare repo; commit pushati | audit già clean in sessione; commit path-scoped sul branch corrente |
| `primebrick-be-v3/docs/gitflow.md:86-90` | non chiedere permesso per committare sul branch esistente | si usa il branch corrente come ordinato dall'utente |
| `primebrick-be-v3/docs/ai/commit-verification.md:8-33` | ogni turno modificante finisce con commit; piano aggiornato prima; runtime verification | chiusura solo con ledger+commit+push path-scoped |
| `primebrick-be-v3/docs/ai/casdoor-integration.md:10-24` | `idp_*` machine API vs `oidc_*` OAuth grants, mai mischiare | mint probe user con `idp_*`; code/token flow con `oidc_*` come già ratificato |
| `primebrick-be-v3/docs/ai/casdoor-integration.md:26-45` | membership in `role.users`; `update-role` full replace | helper probe user copiato dalla disciplina R16 |
| `primebrick-be-v3/docs/ai/e2e-test-users.md:20-36` | mai dev admin; test actor effimero | probe user RUN-unique minted+deleted |
| `primebrick-be-v3/docs/dev-guide/api-conventions.mdx:260-265` | la doc dichiara MCP “Authorization Code + PKCE + Dynamic Client Registration” | è la dichiarazione contrattuale da verificare: PKCE non può restare opzionale by-pass |
| `primebrick-be-v3/docs/dev-guide/oauth-dcr.mdx:38-82` | DCR pubblico provisiona client_id/secret esterni | l'attacker nel modello può possedere un client DCR valido senza credenziali Casdoor |
| `primebrick-be-v3/src/controllers/http/__tests__/oauth-migration.spec.ts:10-31` | S5 era behavior-preserving byte-exact, non security validation | il vecchio `callback_valid` con `mcp_client_id:"x"` è un pin di compatibilità, non una dichiarazione di sicurezza |
| `primebrick-be-v3/src/controllers/http/__tests__/oauth-success-path.spec.ts:21-25` | live-stack discipline, lock, probe user mai admin | nuova spec sorella con stesso harness |

### Web receipts — fonti normative (2026-12-10)

| fonte | evidenza | conseguenza |
|---|---|---|
| RFC 9700 §2.1 | exact string matching per redirect URI; client/AS MUST NOT expose open redirectors; open redirectors abilitano esfiltrazione di authorization code/token | il callback che redirige a una URI arbitraria letta da `state` è nella classe vietata, salvo origine/integrità autenticata |
| RFC 9700 §2.1.1 | public clients MUST use PKCE; challenge transaction-specific and securely bound to client+user agent; AS MUST enforce verifier when challenge present | PKCE è necessario ma non basta se la transazione è attacker-crafted |
| RFC 9700 §4.5 | authorization code injection/misuse: binding del code alla transazione/client instance è la contromisura | il nostro proxy deve legare code↔transazione MCP, non fidarsi del solo pass-through Casdoor |
| RFC 9700 §4.8 | se il verifier arriva senza challenge nel flow originale va rifiutato; `state` corretto previene downgrade ma spesso non è implementato bene | serve misura PKCE downgrade + state server-side/non-forgeable |
| RFC 9700 §4.11.1 | clients MUST NOT expose open redirectors; redirect solo verso target allowed oppure origine/integrità autenticata | `client_redirect_uri` non può essere accettato da un payload base64 user-controlled |
| MCP authorization spec 2025-06-18 / security considerations | MCP clients MUST implement PKCE; metadata deve dichiarare `code_challenge_methods_supported`; OAuth 2.1/PKCE S256 | la doc locale “Authorization Code + PKCE + DCR” va resa vera per costruzione |

### Re-framing evidence-based del debito

La formulazione precedente (“PKCE mandatory ⇒ rischio basso”) era incompleta: nel threat model l'attacker crafta la authorization URL e può scegliere il proprio `code_challenge`, quindi conosce il verifier. PKCE protegge un code intercettato in una transazione legittima; non sanziona una transazione OAuth iniziata dall'attacker.

Evidenza codice da verificare live, non assumere: `/mcp/oauth/callback` decodifica `state` base64url e redirige a `client_redirect_uri` senza lookup transazionale né validazione contro il client registrato; `/mcp/oauth/token` accetta qualsiasi client DCR valido e inoltra il code a Casdoor con redirect callback BE fissa. Se empiricamente il code così ottenuto è spendibile, il fianco primario è il nostro authorization-server proxy, non solo la whitelist Casdoor.

La migrazione S5 non aveva “dichiarato sicuro” questo comportamento: ha preservato byte-exact il legacy. La doc MCP dichiara però PKCE come parte del contratto; quindi l'eventuale bypass è doc-vs-code drift.

### RED spec design — `src/controllers/http/__tests__/oauth-authorization-security.spec.ts` (persistente, live-stack)

End-user security contracts da codificare:

1. **PKCE obbligatorio sulla authorize MCP** — `GET /mcp/oauth/authorize` senza `code_challenge`/`code_challenge_method=S256` non deve entrare nel flow Casdoor (4xx OAuth, mai 302 authorize).
2. **Callback foreign-state chiuso** — un `state` base64 JSON craftato dall'attacker con `client_redirect_uri` attacker e `mcp_client_id` attacker non deve produrre redirect verso l'attacker; atteso 4xx OAuth.
3. **Code attacker-crafted non spendibile** — anche se l'attacker ottiene un vero code Casdoor per la vittima con il proprio challenge e poi presenta il verifier corretto tramite un proprio client DCR, `/mcp/oauth/token` deve rifiutare: no `access_token`.
4. **PKCE binding pin** — code emesso con challenge + verifier sbagliato → scambio rifiutato.
5. **No-PKCE/downgrade pin** — code emesso senza challenge non deve essere spendibile attraverso il token endpoint MCP; verifier spurio su flow senza challenge deve essere rifiutato.
6. **Harness zero-residue** — probe user RUN-unique e DCR clients RUN-unique cancellati; mai dev admin; live-stack lock come R16.

Metodo empirico: si minta un probe user e client DCR tramite endpoint reali; si usa `POST /api/login` Casdoor `type:"code"` con credenziali note del probe user per ottenere authorization code reali senza browser, esattamente come R16. I risultati vengono misurati tutti prima delle assertions finali, così una RED mostra la catena completa invece di fermarsi al primo fallimento.

### Esito atteso onesto

La spec è progettata per il comportamento sicuro end-user. Se il sistema è vulnerabile, i contratti 1/2/3/5 falliscono e la RED è il finding cercato in TIC: niente fix improvisato in TOC. La direzione canonica, se confermata, è trasformare il proxy in authorization-server transazionale: state opaco monouso server-side, binding client/redirect/PKCE, exact redirect matching, token redemption solo per la transazione registrata. Questa non è una workaround: è il meccanismo OAuth corretto richiesto da RFC 9700 + MCP.

### VERDETTO TIC B — probe live eseguito (2026-12-10)

Comando eseguito in sessione: `pnpm exec vitest run src/controllers/http/__tests__/oauth-authorization-security.spec.ts --reporter=verbose` sullo stack live `:3001`. Risultato intenzionalmente RED: **4 failed / 1 passed**. La spec resta committata come regression contract del comportamento sicuro; non è un test throwaway.

| probe | evidenza live | classificazione |
|---|---|---|
| authorize senza PKCE | `302` verso `http://localhost:8000/login/oauth/authorize?...` anche senza `code_challenge` | 🔴 violazione contratto MCP/PKCE |
| consent flag client-supplied | authorize con PKCE valido + `consent_approved=true` → `302` diretto verso Casdoor invece di `/mcp/consent` | 🔴 consenso bypassabile: il flag non è una prova server-side di consenso |
| attacker-crafted state + verifier corretto | callback `302` verso `https://attacker-forged-state.example/cb?code=0d18611e66a6c4e47a49&state=attacker-mxhollxs`; token exchange via client DCR attacker → `200`, `access_token_present=true` | 🔴 exploit end-to-end dimostrato |
| wrong verifier su code challenge-bound | token exchange → `400 invalid_grant`, nessun access token | 🟢 pin PKCE upstream corretto quando il challenge esiste |
| no-PKCE senza verifier | token exchange → `200`, `access_token_present=true` | 🔴 fianco scoperto |
| no-PKCE + verifier spurio | token exchange → `200`, `access_token_present=true` | 🔴 downgrade accettato, contrario alla difesa RFC 9700 §4.8 |

Zero-residue verificato dopo il run: `public.mcp_oauth_clients` rows attacker-controlled = `0`; probe user `probe_oauthsec_mxhollxs` assente in Casdoor.

#### Classificazione tecnica definitiva

1. **Il vecchio framing “redirect_uri Casdoor” era incompleto.** Il fianco sfruttabile end-user è la nostra transaction boundary `/mcp/oauth/*`: il callback BE è un open redirector OAuth perché fiducia un `client_redirect_uri` arbitrario serializzato nello `state`; il token endpoint è un confused-deputy perché redime qualsiasi code Casdoor tramite qualsiasi client DCR valido, senza binding alla transazione MCP.
2. **PKCE da solo non salva.** Nell'attack chain dimostrata l'attacker sceglie challenge+verifier, quindi il verifier corretto produce comunque token 200. PKCE funziona solo come pin quando il verifier è sbagliato.
3. **La matrice “PKCE mandatory ⇒ risk acceptance” è ritirata.** Non esiste più alcuna base per opzione d. Il rischio non è teorico: la spec ha ottenuto un access token vittima end-to-end.
4. **La direzione canonica non è workaround.** Serve implementare il BE come authorization-server transazionale: state opaco random monouso server-side con expiry, record transazione contenente `mcp_client_id`, redirect URI exact-matched, PKCE challenge S256 obbligatorio, consenso registrato server-side dopo interazione reale (mai `consent_approved` client-supplied), binding code↔transazione prima del redemption, consumo monouso e rifiuto di code/verifier spurii. Questo è il meccanismo corretto RFC 9700/MCP, non un filtro cerotto.
5. **Nessuna implementazione fatta in TIC.** Il prossimo atto è TOC: design+implementazione solo dopo `PROCEED` esplicito.

#### Verification cadence del turno

- `pnpm check` → GREEN.
- `pnpm check:standards` → fallimento aggregato preesistente su vecchi test (`auth-uniform-responses`, `oauth-migration`, `oauth-success-path`); il nuovo file `oauth-authorization-security.spec.ts` non compare tra le violazioni dopo conversione a `extJsonParse/extJsonStringify`.
- Spec live → RED documentata sopra; wrong-verifier pin GREEN.
- Cleanup runtime → verificato empiricamente come sopra.

### TOC row 19 — canonical implementation design (2026-12-10, before implementation edits)

Decisioni tecniche evidence-based, senza workaround:

1. **Store transazionale fail-closed in Redis** — Redis è già infrastruttura mandataria del BE e del traffic enforcement; chiavi `primebrick:mcp_oauth_tx:*` con TTL 10 minuti. Se Redis non è disponibile la authorize/consent/callback/token authorization-code fallisce `server_error`/4xx controllato, mai fallback in memoria o stateless.
2. **Due identificatori distinti** — `transaction_id` esposto alla sola consent UI; `casdoor_state` random separato, mai esposto alla UI e usato solo nella redirect Casdoor. Lo state che torna al callback è quindi non forgiabile e non ricostruibile dal client.
3. **Transazione server-side** — contiene `mcp_client_id`, `client_redirect_uri` exact-matched, `client_state`, scope, `code_challenge` S256 obbligatorio, stato consenso, soggetto consentito, expiry. `code` mai persistito raw: solo SHA-256 hash in una chiave indice monouso.
4. **Consent endpoint autenticato** — `POST /api/v1/auth/mcp-oauth-consent` con `Permission.AUTHENTICATED_USER`; body `{transaction_id, decision}`. Approve marca il consenso server-side e lega il subject interno/idp; deny consuma la transazione e restituisce la redirect `access_denied` costruita server-side. Il flag query `consent_approved` è ignorato come prova.
5. **Continuation authorize** — `/mcp/oauth/authorize?transaction_id=...` carica la transazione e procede a Casdoor solo se approved; una fresh authorize senza consenso va sempre alla consent UI.
6. **Callback monouso** — l'indice `casdoor_state` è consumato atomicamente con Redis `GETDEL`; foreign state ⇒ `invalid_request` 4xx. Solo dopo lookup valido il code hash viene associato alla transazione e il browser viene rediretto al client registrato.
7. **Token redemption monouso e bound** — `code_hash` consumato atomicamente con `GETDEL`; prima dell'upstream exchange si verificano client_id, redirect_uri exact, presenza verifier, hash S256 verifier=challenge, consenso approved. Dopo l'exchange il subject del JWT Casdoor deve coincidere col subject che ha consentito; mismatch ⇒ nessun token al client.
8. **FE consent** — la pagina mostra client/scope usando `transaction_id` e chiama l'endpoint autenticato; non costruisce più `consent_approved=true` come prova.
9. **Regressioni** — `oauth-success-path.spec.ts` viene adattata alla stessa user path reale (login BE probe → authorize fresh → consent POST → continuation → Casdoor code → callback → token); `oauth-migration.spec.ts` viene emendata solo dove il vecchio golden era la vulnerabilità ora chiusa, con la deviazione ledgered qui.

### TOC row 19 — implementation verdict GREEN (2026-12-10)

Implementazione completata e pushata sul branch corrente:

- BE `ebe2763` — `feat(security): close MCP OAuth attacker-crafted transaction chain`
- FE `d7e28a87` — `feat(security): move MCP consent approval behind authenticated transaction`

#### Meccanismo implementato

- `src/modules/mcp/oauth/oauth-transaction.service.ts` — store Redis fail-closed, TTL 10 minuti, transaction_id/casdoor_state separati e random, consent subject binding, code conservato solo come SHA-256 hash, consumo atomico `GETDEL` per state callback e code redemption.
- `src/controllers/http/mcp/oauth-public.routes.ts` — PKCE S256 obbligatorio; exact client redirect binding; authorize fresh sempre consent; continuation solo se approved; callback solo state server-side non consumato; token solo con `redirect_uri`+`code_verifier`, binding client/redirect/verifier/consent, e subject JWT uguale al subject che ha approvato.
- `POST /api/v1/auth/mcp-oauth-consent` — endpoint autenticato `AUTHENTICATED_USER`; approve registra il consenso e il subject, deny consuma la transazione e costruisce server-side la redirect `access_denied`.
- FE `/mcp/consent` — non riceve più redirect_uri/state/PKCE; usa solo `transaction_id`+display metadata e chiama l'endpoint autenticato.
- Docs aggiornate: BE `docs/dev-guide/mcp.mdx`, BE `docs/dev-guide/oauth-dcr.mdx`, FE `docs/dev-guide/authentication.mdx`.

#### Evidenza empirica finale sul live stack

| verifica | esito |
|---|---|
| `oauth-authorization-security.spec.ts` | **GREEN 5/5** — no-PKCE 400; consent flag resta in consent; foreign state callback 400 senza redirect; attacker-chain token 400 `invalid_grant`; wrong verifier 400; no-PKCE con/senza verifier spurio 400; consent anonimo 401/403 |
| `oauth-success-path.spec.ts` | **GREEN 1/1** — login BE probe reale → fresh authorize → consent POST autenticato → continuation → Casdoor code reale → callback → token 200 → replay rifiutato → refresh 200 ruotato; JWT subject probe user |
| `oauth-migration.spec.ts` | **GREEN 30/30 + 1 skipped capture** — golden legacy ancora byte-identico dove non vulnerabile; contract 9 emendato esplicitamente per i sei probe che cristallizzavano il comportamento insicuro |
| `pnpm exec tsc --noEmit` BE | GREEN |
| `pnpm run check` FE | GREEN — svelte-check 0 errori/0 warning; check-stringify clean; svelte-autofixer clean |
| zero-residue DCR probe | `public.mcp_oauth_clients` probe/attacker rows = 0 dopo i run |

`pnpm check:standards` resta non-verde per violazioni ext-json preesistenti aggregate in spec legacy (`auth-uniform-responses`, `oauth-migration`, `oauth-success-path`); la nuova security spec è pulita e le nuove righe aggiunte in success-path usano `extJsonStringify`. Non è stato fatto cleanup indiscriminato di file preesistenti fuori scope.

#### Note di contratto deliberatamente modificate

- `consent_approved=true` non è più una prova e non bypassa mai `/mcp/consent`.
- `state` callback non è più JSON client-controlled né una fonte di redirect.
- Authorization code redemption richiede sempre `redirect_uri` e `code_verifier` bound alla transazione.
- Il primo tentativo di redemption consuma il code anche se verifier/client/redirect sono errati: fail-closed single-use semantics.

Debito 4 può essere considerato chiuso sul fianco dimostrato. Restano fuori scope i debiti sospesi già censiti (reason-tooltip, row 20, USER_LOCKED) e la eventuale hardening futura dei refresh token contro theft/reuse cross-client, non parte dell'attack chain misurata qui.

### TOC row 19b — prova del 9 end-user + docs completion turn (2026-12-10)

Gap segnalato dall'utente, corretto: la chiusura precedente aveva la spec GREEN ma mancava la prova del 9 come la vede l'utente (browser reale sulla consent page) e andava verificato il fronte docs.

#### DOC RECEIPTS questo turno (doc:line)

| doc:line | cosa dice | applicazione |
|---|---|---|
| `primebrick-be-v3/docs/ai/workflow.md:140-150` | ogni TOC finisce con la E2E definitiva + end-user proof sullo stack reale (browser/HTTP/DB): il risultato come lo vede l'utente, mai il meccanismo, mai assunzioni | la prova di questo turno è browser-driven sulla consent page reale, non una spec |
| `primebrick-be-v3/docs/ai/workflow.md:153-166` | tests are deliverables; verifiche behavioral come spec persistenti | la prova browser è manuale/per-sessione per natura (prova del 9); le regressioni restano nelle spec già committate |
| `primebrick-be-v3/docs/ai/e2e-test-users.md` (canonico) | mai dev admin; attori effimeri minted per run e cleanup | probe user RUN-unique via Casdoor API, DCR client RUN-unique, entrambi distrutti a fine prova |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md` (canonico) | browser proof headed, bounded waits | sessione browser reale su :5173 contro BE :3001 live |
| `primebrick-be-v3/docs/ai/commit-verification.md:8-33` | chiusura solo con ledger+commit+push | questo turno chiude con commit path-scoped BE/docs/workspace |

#### Design della prova del 9 (end-user visible)

1. Mint probe user effimero + DCR client con redirect `http://localhost:5173/mcp/consent-done` (pagina inesistente → 404 FE, ma la URL della barra indirizzi mostra `?code=...&state=...` — l'evidenza end-user è l'atterraggio stesso).
2. Browser: GET authorize con PKCE valido → atterraggio su `/mcp/consent` con client name+scope visibili e NESSUN redirect_uri/code_challenge nella URL.
3. Bogus transaction_id → invalid params (negativo end-user).
4. Login nel form embedded come probe user → click Authorize → continuation → Casdoor login (doppio login è la UX reale: BE session ≠ Casdoor SSO session) → login Casdoor → atterraggio su redirect client con `code`+`state` nella barra indirizzi.
5. Scambio code→token via HTTP con verifier corretto → 200 + access_token (prova che il code trasportato dal browser è spendibile solo dal client legittimo bound).
6. Cleanup: delete DCR client, delete probe user, verifica zero residue.

Docs: verifica stato `api-conventions.mdx` sezione MCP e completezza del contratto consent; fix chirurgici se stale.

#### PROVA DEL 9 END-USER — browser reale sullo stack live (2026-12-10, completata)

Prova browser-driven (Playwright headed, Edge/Chrome reale) con attori effimeri RUN-unique `e2e_p9_mxhuppij` + DCR client `P9 Browser Client`, entrambi distrutti a fine prova. Il risultato come lo vede l'utente, mai il meccanismo:

| # | passo | evidenza end-user | esito |
|---|---|---|---|
| 1 | `GET /mcp/oauth/authorize` (PKCE valido) dal browser | atterraggio su `localhost:5173/mcp/consent?transaction_id=…&mcp_client_name=…&scope=…` — **nessun** redirect_uri/code_challenge/state nella URL visibile | ✅ |
| 2 | consent page senza sessione | dialog login embedded (username/password/passkey) dentro la consent page | ✅ |
| 3 | login probe nel form embedded | consent page renderizza: titolo "Authorize MCP Client", client name "P9 Browser Client mxhuppij", permessi `openid`/"Verify your identity" + `profile`/"Read your profile information", warning revoke, bottoni Deny/Authorize | ✅ |
| 4 | click "Authorize" | browser su `localhost:8000/login/oauth/authorize` Casdoor con `state` opaco server-side random (non client-state, non decodificabile) e `code_challenge` bound — **doppio login è la UX reale** (BE session ≠ Casdoor SSO session) | ✅ |
| 5 | login Casdoor come probe user | atterraggio su `http://localhost:5173/mcp/consent-done?code=700b7b02…&state=p9state123` — redirect_uri del client con **code reale** e **client state originale intatto** | ✅ |
| 6 | scambio code→token HTTP (verifier corretto + client credentials) | **200** con `access_token` + `refresh_token` | ✅ |
| 7 | replay stesso code | **400 invalid_grant** — monouso confermato end-to-end | ✅ |
| 8 | negativo: `transaction_id` forged nel browser → click "Authorize Evil" | il browser **resta sulla consent page**, messaggio di errore visibile, **nessun redirect verso Casdoor**, nessun code emesso | ✅ |

Cleanup verificato: DCR client delete (404 alla seconda chiamata = già rimosso), probe user Casdoor delete `ok`, `public.mcp_oauth_clients` residue rows = 0. Transaction Redis in TTL 10min auto-expiring.

#### Finding minore emerso dalla prova del 9 — DEBITO copy (aperto, non bloccante security)

La consent page mostra il fallback "Invalid OAuth parameters — missing required fields" anche quando il POST consent fallisce con `MCP_OAUTH_TRANSACTION_INVALID` (transaction forged/expired/consumed). Il comportamento security è corretto (fail-closed, nessun redirect), ma la copy è semanticamente inaccurata per quel caso: l'utente dovrebbe leggere che la richiesta di autorizzazione è scaduta/non valida e va riavviata dal client. Violazione lieve di `copy-tone-of-voice`. Decisione utente richiesta: fix chirurgico FE (mapping error-code → copy dedicata) in un turno governed dedicato oppure risk-acceptance.

#### Docs completion questo turno

- `mcp.mdx`: aggiunta sezione "End-user login experience (verified 2026-12-10)" — doppio login documentato come UX attesa, comportamento forged transaction documentato. Grep pre-fix: nessun riferimento stale a `consent_approved`/`buildApproveUrl` come contratto vigente in nessun repo docs (unica occorrenza: il testo nuovo che nega il flag).
- Verificato che gli update docs del turno precedente (mcp.mdx transactional boundary, oauth-dcr.mdx stale ref fix, FE authentication.mdx) erano già committati; questo turno aggiunge solo la sezione UX prova-del-9.

### Hygiene closure — foreign dirty files resolved (2026-12-10, user-directed)

| file | verdetto empirico | esito |
|---|---|---|
| workspace `pnpm-workspace.yaml` | registrazione fabric-spec scritta durante il bootstrap del repo (mtime 09/12 21:43, tra initial commit 21:09 e merge bootstrap 21:52) e mai committata — fossilizzata dal mandato anti-intralcio. Legittima: fabric-spec è repo permanente, pattern identico a boilerplate (commit 16/11), zero deps | ✅ committata `687c413` per direttiva utente esplicita |
| FE `en-GB-fallback.json` | NON foreign: drift dell'artifact della nav wave-4 sul branch corrente. Il codice committato `nav-projection.ts` (`70c84dc4`) usa le 4 chiavi `app.nav.*`; il fallback committato non le aveva; il generatore `scripts/i18n-fallback.mjs` (predev/prebuild) riproduce lo stato dirty byte-identico — verifica eseguita in sessione. Finché non committato ogni dev server avviato lo rigenerava dirty | ✅ committato FE `d3f66dc1` per direttiva utente, completamento artifact nav wave-4 |

Lezione permanente: un artifact generato in predev/prebuild committato nel repo NON può restare dirty — è inconsistente per costruzione e produce falsi foreign-file. Il mandato anti-intralcio si applica a file hand-edited di sessioni attive, non ad artifact rigenerati meccanicamente dal codice committato del branch.
