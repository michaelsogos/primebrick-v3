# py-oidc-contract-realignment — D1+D2: port python sulla verita' contrattuale auth post-iam

## GENESI

Censimento OIDC-impact commissionato dall'utente (2026-12-31): verificare impatti
della migrazione casdoor->Ory su libs python + coerenza fabric-spec/polyglot.
Esito censimento: architettura brick zero-impact CONFERMATA (R-IAM-5), ma tre
derive trovate. Utente ha ratificato D1+D2 (2026-12-31):
- D1: port sdk-py sulla grammatica machine:<uuid> + re-misura + ripubblicazione cella
- D2: chiusura buco team_uuids — vettori golden + port py + boilerplate

## DOC RECEIPTS (file:linea — censimento chiuso)

### Verita' reference TS (develop tip)
- `primebrick-v3-sdk/src/auth/verify-api-key.ts:75-76` — id+idp_code risolti
  come `machine:${record.uuid}`; commento :8-9 "never the legacy apikey: shape"
- `primebrick-v3-sdk/src/auth/auth-user-serializer.ts:27` — DEFAULT_HEADER_NAMES
  include `team_uuids: "x-user-team-uuids"`; :70 emissione condizionata
  `if (user.team_uuids && user.team_uuids.length > 0)` join ","; :118-119,139
  parse lato deserialize
- `primebrick-v3-sdk/src/auth/types.ts:65` — `team_uuids?: string[]` nel tipo AuthUser

### Stato python (develop tip, verificato in sessione)
- `primebrick-v3-sdk-py/src/primebrick_sdk/api_key.py:74,87` — emette
  `idp_code: f"apikey:{record['uuid']}"` — grammatica LEGACY morta nel reference
- `primebrick-v3-sdk-py/src/primebrick_sdk/auth_user_serializer.py` — 11 campi in
  DEFAULT_HEADER_NAMES/_FIELDS, team_uuids ASSENTE in serialize e deserialize
- `py-boilerplate/src/py_boilerplate/adapters.py:50-70` — config gateway headers
  senza team_uuids (fallback ai default: non rompe, ma va dichiarato)

### Stato contratto fabric-spec (origin/develop tip 16f8873)
- `golden/route-apikey-auth/vectors.json` — GIA' evoluto machine: (RS-W64 merged,
  commit 0ae2997): oracle ts PASS 10/10, rs PASS 10/10
- `compliance/matrix.json` — celle py route-apikey-auth mostrano True ma sono
  evidenza RESUSCITATA STALE dal merge 16f8873 (misura 2026-12-26 pre-evoluzione);
  la surgery RS-W64 (5b0dd4d) le aveva blanked onestamente. Da ripubblicare su
  misura reale post-port
- `golden/auth-gateway-identity/vectors.json` — 9 casi, ZERO occorrenze team_uuids
  (grep -c = 0 su origin/develop): il campo non e' coperto dal contratto
- `tools/extract-auth-gateway-identity.ts` — catalogo CATALOG additivo, fixture
  FULL_USER/FULL_HEADERS senza team; pattern evoluzione additiva = nuovi casi,
  byte esistenti invariati (precedente entity-meta-merge 10->16->17)
- `tools/auth-gateway-identity-fixture.ts` — userFromInput/projectUser NON
  trasportano team_uuids: estensione necessaria nella stessa wave dell'estrattore
  (condiviso extractor+testee ts: divergence condemned by construction)
- `docs/ai/conformance-environment.md` — py testee SEMPRE in container
  primebrick-py-boilerplate:dev via docker, mai host python; harness/run.ts
  spawns docker by default; immagine verificata presente (sha256:5aaf5a52)

### Precedenti governati
- DECISIONS [2026-12-30] cross-lane RS-W64: "dopo il fix del port (specchio:
  stessa edit di 4 righe) serve re-misura + ripubblicazione cella + patch release
  secondo il vostro governo" — rs commit 2aa7d00 feature/rs-w64-apikey-machine-actor
- Matrix surgery = pratica governata per update mirati: edit chirurgico celle
  con evidenza harness reale in harness/out/compliance/ committata (RS-W64)
- DECISIONS [2026-12-30] "l'estrazione va rieseguita nella stessa wave del merge"

## SCOPE

### D1 — route-apikey-auth py reale
1. RED: harness py pre-port atteso FAIL 3/10 (prova non-vacua drift)
2. Port api_key.py machine: grammar (mirror rs)
3. GREEN: harness py 10/10
4. Matrix surgery cella py + report committati

### D2 — team_uuids contract hole
1. Branch fabric-spec: estensione fixture+estrattore, casi ADDITIVI team
   (serialize join header, deserialize parse list, empty-teams no-header)
2. Re-estrazione golden auth-gateway-identity (sdk dist sibling deve essere
   build corrente — verifica preventiva)
3. Oracle ts 12/12 atteso; py RED sui casi nuovi (prova non-vacua buco)
4. Port serializer py + boilerplate config
5. GREEN py 12/12
6. Matrix surgery + report + spec suite fabric-spec verde

### Fuori scope (mai sconfinare)
- D3 estensione gate freschezza: NON ratificato
- D4 cleanup fixture casdoor-shaped: NON ratificato
- Patch release PyPI: governance utente, si segnala non si esegue
- Nessuna modifica al reference TS: la verita' e' develop, ci si allinea noi

## LEDGER

(censimento chiuso 2026-12-31 — ricevute sopra; esecuzione completata 2026-12-31)

### Esecuzione D1+D2 — completata, tutte le misure verdi

**D1 — route-apikey-auth py**: RED non-vacuo misurato 3/10 pre-port con drift
esatto `apikey:uuid-fixture` vs `machine:uuid-fixture` (incluso caso system-key);
port `api_key.py` alla grammatica machine:<uuid> per id+idp_code in entrambi i
path; GREEN 10/10 post-port. Branch `feature/auth-contract-realignment` in
sdk-py, pushato.

**D2 — org_uuid/team_uuids**: buco DOPPIO (non solo team: anche org_uuid mancava
in py, TS wire x-user-org-uuid riga 28). Evoluzione contratto ADDITIVA 9→12 casi
(serialize/org-team-scoped-headers-emitted, serialize/empty-team-uuids-header-absent,
deserialize/org-team-headers-exact-parse) + outcome shape estesa presence-conditional
posizionale (deepEqual confronta chiavi POSIZIONALMENTE — l'ordine è contratto byte).
Accoppiamento scoperto e risolto: route-apikey-auth fixture condivide projectUser —
proiezione resa truthful per entrambe le superfici con una sola semantica.
RED py non-vacuo 5/12; port serializer py (ordine emissione speculare al reference,
parse failure tipizzata mai silenziosa); testee py esteso in sincronia (user_from_input
scartava i campi nuovi — stesso buco del fixture TS); GREEN py 12/12.
Tribunale: ts 12/12 + 10/10, py 12/12 + 10/10 — quattro su quattro.
Oracle byte-identico al fixed point (sha256 doppia estrazione).
Spec contrattuali 18/18. Suite sdk-py 165/165 in dev container.

**rs blanked onesto** su auth-gateway-identity: evidenza committata pre-evoluzione,
re-misura impossibile in py-lane (sibling rust assenti). De-registrato da
RS_MEASURED_SURFACES/RS_MEASURED_CASE_COUNTS — ratchet come da design.
Nota cross-lane in DECISIONS.md per la rs-lane.

**Matrix surgery**: manifest count 9→12 chirurgico (linea singola); celle ts/py
da report freschi; coerenza byte emission-vs-committed verificata per-superficie
(sonda python): True su entrambe. L'unico rosso residuo della suite è l'oracolo
emit-only — fallimento AMBIENTALE documentato per design nelle lane parziali
(report stale/mancanti sulle superfici non toccate), verificato non riconducibile
alla surgery.

**Incidente di editing risolto in-sessione**: primo tentativo di edit spec/manifest
riscrisse wholesale il file e la replace colpi' anche i loop ts/py (ripristinato
con git checkout, rifatto line-targeted — lezione: mai replace-all su file spec).

### Commit
- fabric-spec `feature/py-auth-contract-realignment` cc18132 — pushato
- sdk-py `feature/auth-contract-realignment` — pushato
- us-v3 `feature/py-auth-contract-realignment` a051458 — pushato
- galahad/docs/openapi.json ESCLUSO dai commit (rumore CRLF pre-esistente non mio)

### Restano aperti (decisioni utente pendenti)
- D3 estensione gate freschezza alle superfici auth — NON ratificato
- D4 cleanup fixture casdoor-shaped — NON ratificato (i casi nuovi usano forme neutre,
  i casi vecchi portano ancora casdoor-org/alice.rossi)
- Finish/merge dei tre branch in develop — SOLO su comando esplicito utente
- rs-lane re-misura auth-gateway-identity — nota cross-lane scritta

---

## WAVE D3+D4 — gate extension + fixture ory-truthfulness (ratificata 2026-12-31, "D3 procedi / D4 procedi")

### doc receipts (file:linea)
- tools/check-extraction-diff.ts:22-32 — SURFACES list hardcoded 9 superfici, gate nato
  pre-auth (commit cc8a108) mai esteso: incidente storico non design
- specs/extraction-diff-check.spec.ts:38-44 — test "clean state exit 0": vincolo fisico,
  solo superfici byte-fresche possono entrare nel gate senza rompere la spec su develop
- lancelot/src/modules/auth/auth.middleware.ts:242,259 — idp_code = sub nudo (uuid kratos),
  la forma composta casdoor org/username e' mondo morto
- lancelot/src/modules/auth/auth.middleware.ts:259+ — idp_org/idp_username da profile row
  legacy (campi opachi pass-through, spesso null era-ory)
- tools/extract-auth-gateway-identity.ts:13,20 — fixture casdoor-shaped FULL_USER
- censimento empirico 50 estrattori (2026-12-31, report /tmp/census-extractors-report.json):
  FRESH 41, DRIFT 8, FAIL 1 — runtime totale sequenziale 333s
- drift decomposition: rbac+mfa = propagazione della MIA evoluzione org/team (verificato
  nel diff: +org_uuid null +team_uuids [] nei deserialize outcomes) — territorio mio;
  config-resolution/entity-export-engine/boot-orchestration/fle-*/service-routes-composition
  = evoluzioni di altre lane (entity-export: export-channel-migrated, territorio compliance)
- FAIL events: estrattore DB-backed (makePool write-fixture.ts:102) timeout 150s — preesistente,
  non causato da questa wave; 10 estrattori totali richiedono postgres live
- rs sdk gia' team_uuids-capable: primebrick-v3-sdk-rs/src/auth_gateway.rs:92,109,192 —
  la re-misura rs sul contratto evoluto e' verosimilmente banale
- spec/manifest.json count gia' 12 (wave D2); compliance-matrix.spec.ts linea 63-64 edit line-targeted

### design
1. D4: fixture ory-truthful — idp_code bare-uuid (kratos shape), idp_org acme neutro,
   riuso machinery invariato, coverage integrata niente di mancante (machine in apikey,
   org/team gia' casi nuovi). Byte-change atteso su ~6 casi via FULL_USER/FULL_HEADERS spread.
2. Propagazione evoluzione mia: rbac+mfa ri-estratti (org/team keys) — rs blanked onesto
   + de-registration, nota cross-lane (rs port verosimilmente gia' conforme).
3. D3 core: gate + 5 superfici auth (tutte fresh post ri-estrazione).
   D3 spirit (tutte le 48): NON in questa wave — 6 drift cross-lane pendenti + events fail
   + runtime cost 127s sequenziale esigono decisione utente su tradeoff e risoluzione
   drift per owning-lane. Report con evidenza.
4. Harness ts+py re-measure 3 superfici, matrix surgery su byte develop, spec green.


## ledger — wave D3+D4 EXECUTION COMPLETE (2026-12-31, finita in develop)

- fixture neutralizzate ory-truthful: idp_code bare-uuid + idp_org acme; ri-estrazione
  3 superfici; byte-diff solo valori come da design (masking uuid auto-adattato)
- tribunale misurato in sessione: ts 12/12 + 9/9 + 8/8, py identico dopo estensione
  proiezione testee rbac/mfa (RED 3/9+7/8 non-vacuo pre-fix, GREEN post)
- spec contrattuali 27/27 verdi; oracle extraction fixed-point byte-identico
- gate esteso 9→14 superfici (5 auth file-pure offline); exit 0 manuale verificato;
  spec extraction-diff-check 6/6 verde dopo timeout budget 60s sui 4 test gate-running
  (causa radice dei 4 fail: bun default 5s timeout vs gate esteso ~7-10s — non un bug del gate;
  prova manuale: exit 1 + naming file + self-heal byte-exact + alarm scritto, tutto corretto)
- matrix surgery byte-coerente (probe emission-shape PASS); rs blanked su 3 superfici auth
  + de-registrate da RS_MEASURED_*; golden-format census riparato (signature-ed25519, debito
  wave-1 py-lane) — spec 11/11
- EVENTO CROSS-LANE mid-finish: rs-lane RS-W65 ha ri-misurato/re-registrato gateway-identity
  sui byte PRE-D4 (develop b896096) mentre questa wave evolveva i byte — merge conflict
  spec risolto per verita'-finale: tutte e tre le superfici de-registrate, rs blanked.
  Nessuna colpa: corsa parallela legittima, i byte sono contratto. DECISIONS canon: entry
  correttiva per rs-lane — re-misura banale (testee rs gia' org/team-capable) + re-registration
- finish governato eseguito: integrazione develop in feature (conflitto solo spec), push,
  finish — develop verificato: 3 superfici ts/py verdi rs null, zero occorrenze casdoor
  nei golden, gate con 5 superfici auth
- DECISIONS canon aggiornato (develop 14361f5): record D3+D4 + nota cross-lane correttiva rs
- RESTA da riferire a utente: D3-spirit (tutte le 48 superfici nel gate) NON eseguito —
  6 drift cross-lane pendenti + events fail preesistente + costo runtime esigono decisione

## wave D3-SPIRIT — gate esteso a TUTTE le superfici offline-pure (2026-12-31, ratifica utente "si")

### doc receipts
- tools/check-extraction-diff.ts:22-54 — SURFACES 14 entries; il nome e' solo identita'
  di log, il drift-detection e' snapshot GLOBALE di golden/ (before/after sha256 ricorsivo)
- tools/check-extraction-diff.ts:60-70 — ogni estrattore spawnSync timeout 120s sequenziale;
  fallimento estrattore = exit 1 "cannot produce a verdict"
- tools/check-extraction-diff.ts:84-98 — semantic-invariants check sempre in coda
- spec/manifest.json — 48 superfici contrattuali == matrix surfaces esatto (verificato)
- tools/extract-events.ts:11,77 — makePool da write-fixture: DB-backed, offline-impuro
  per costruzione (timeout 180s nel censimento — mai candidato al gate offline)
- golden/fle-crypto + golden/fle-mesh-crypto + golden/types-composition — ANOMALIA:
  golden+testee ts/py completi ma MAI registrati in manifest/matrix (R4 perimetro:
  manifest+matrix+spec chapters). NON territorio di questa wave — segnalazione cross-lane.
- mappa rename estrattore↔superficie: authoring-parity↔entity-authoring-parity,
  crypto↔fabric-crypto, http↔http-crud, meta↔entity-meta, migrations↔migration-outcomes,
  route-traffic↔route-traffic-enforcement, sql↔sql-generation
- specs/extraction-diff-check.spec.ts:40-99 — 6 test; i 4 gate-running hanno budget 60s
  (wave precedente); il gate esteso esige budget maggiori o parallelizzazione

### design (post-censimento empirico — vedi ledger sotto)
1. censimento empirico 50 estrattori in lane pulita: tempi, exit, drift — census-gate-wave.json
2. drift = ri-estrazione legittima in-wave (capture della verita' reference develop-tip);
   ogni diff revisionato nel ledger — se una deriva sa di meta'-evoluzione: STOP R9
3. SURFACES esteso a tutte le superfici offline-pure (48 - DB-backed falliti misurati);
   EXEMPT esplicito con ragione per superficie DB-backed — machine-visible, mai implicito
4. parallelizzazione estrattori se il costo sequenziale supera ~60s — il gate e' nel build,
   minuti interi uccidono la adozione; estrattori sono indipendenti per costruzione
5. RED spec: coverage assertion — il gate DEVE coprire ogni superficie manifest offline-pure
   (spec legge manifest + SURFACES + EXEMPT e verifica la partizione completa)
6. spec GREEN in sessione + gate exit 0 manuale + finish governato

### ledger D3-spirit esecuzione (2026-12-31 sera)
- censimento empirico 50 estrattori (census-gate-wave.json): runtime sequenziale 362s,
  36 estrattori <2s, heavy: boot-orchestration 43.6s (NATS live), write-chain pg ~52s,
  events TIMEOUT 180s — ma test manuale 300s: COMPLETA byte-identico (~4min per costruzione,
  non rotto: esente documentato, non fixabile in wave perche' sharea fabric_spec_write)
- DRIFT revisionati uno a uno (tutti case-set invariati, zero impatto matrix/registry):
  1. boot-orchestration 13+/13-: boot non ritenta piu' migration fallite — evoluzione
     deliberata security-lane (commit 3e016fa tri-state config-plane + 92b6311 config
     propagation, merge 5461812) — legittima
  2. config-resolution 2+/2-: fetched {} -> null — stessa evoluzione tri-state — legittima
  3. entity-export-engine 282+/1785-: endpoint export migra a 405 export-channel-migrated —
     la morte ELT ratificata 2026-12-28 in DECISIONS (compliance-lane) — legittima
  4. service-routes-composition: +entity_custom_actions:[] additivo — legittima
- ANOMALIE cross-lane trovate (R9 — report, mai assorbite silenti):
  a. fle-crypto/fle-mesh-crypto: golden+testee ts/py completi ma MAI in manifest/matrix;
     fle-crypto NON-DETERMINISTICO provato (3 hash diversi su 3 run consecutive —
     extraction non riproducibile = difetto fatale di design golden) — owning lane fle
  b. types-composition golden stray senza estrattore
  c. events ~4min per costruzione (scenario boot weights) — esente documentato
- implementazione: tools/extraction-coverage.ts (partizione 47 gated + 1 exempt verificata
  esatta vs manifest), gate riscritto lane-orchestrato (W pg-write seriale, N nats seriale,
  S0 pair ext-json/meta per write-overlap, P parallelo) — gate exit 0 misurato 72s wall
  vs ~182s sequenziale (47/47 estrattori clean, zero collisioni)
- INCIDENTE di percorso: spec lanciata con shell-backgrounding senza redirect — output
  perso, attesa morte processi prima del rilancio (mai due gate concorrenti: schema pg)

### ledger D3-spirit — cascata dottrinale misure (2026-12-31 tarda sera)
- spec extraction-diff 7/7 verde in sessione: coverage RED→GREEN, clean state 79s,
  negative proof+alarm end-to-end 79s, zero residue, fixed point 85s, extractor-failure 89s
- misure harness fresche sulle 4 superfici ri-estrate (catena seriale, mai concorrente — collisioni NATS/pg):
  ts 9/9 + 9/9 + 6/6 + 35/35 oracle verde sui byte evoluti
  py VERITA' ONESTA: boot 7/9 (migration retry rimosso dal reference, py ritenta ancora),
  config 7/9 (tri-state fetched:null, py emette {}), service-routes 4/6 (entity_custom_actions
  mancante), export 1/35 (morte sync-export P8 — py genera ancora)
- DECISIONE pubblicazione: py designed-red su 4 superfici (expectations v2 verdict flip + nota
  con provenance — meccanica W-ALARM.3 mai esercitata prima, il primo uso reale; la wave di port
  py conformance catch-up e' PROPOSTA, pendente ratifica utente). NO blanking py: il rosso misurato
  e' informazione piu' vera del blank.
- rs blanked + de-registrato sulle 4 (evidenza pre-evoluzione invalida — stessa dottrina auth waves);
  report rs stanti cancellati dal disco lane. cs non misura queste superfici (0 testee) — non in matrice.
- matrix surgery mirata (mai emission wholesale — la corrosione 2026-12-29 insegna: emit-only e'
  oracolo read-only perche' i report stranieri in lane parziale sono stanti; nel mio clone i report
  rs auth post-W67 non esistono nemmeno). Diff verificato chirurgico: solo le 4 superfici.
- ALERTS: nessuna entry nata — coerente con la pratica governata delle auth waves (evoluzione
  deliberata + misure atomiche nello stesso commit; il canale alarm e' per drift non-owned
  scoperto in operazione di routine, non per wave governate). Registry resta vuoto.
- spec compliance-matrix: 12/13 verde — unico rosso l'oracolo emit-only, AMBIENTALE documentato
  (lane parziale, report stranieri stanti/mancanti per costruzione); le 4 superfici emission-coerenti
  per derivazione identica.

### ledger — INCIDENTE DOTTRINALE e riallineamento (2026-12-31 notte)
- FALLIMENTO (R8 — registrato con la stessa prominenza dei successi): l'intera wave
  misure/estrazione/gate e' stata eseguita senza mai passare per dev-stack — mai un
  status prima di misurare, mai verificato il ciclo di vita spec-env. Ha funzionato
  per fortuna ambientale (spec-nats-lifecycle attivo per avvio altrui 16h prima,
  flotta pg/nats su per conto suo). conformance-environment.md:31-58 lo vieta
  esplicitamente: fixture dev-stack governed, mai manuali, morti per comando.
- censimento orfani: zero container attribuibili alla sessione (py testee ephemeral
  --rm self-cleaning by design; estrattori mai docker-spawning — grep verificato).
  unico non-compose presente: hungry_swirles (curl, label podman) NON della sessione
  — segnalato all'utente, mai toccato (lavoro altrui).
- RIALLINEAMENTO vincolante da qui in poi: ogni esecuzione misura/estrazione/spec
  parte solo dopo `dev-stack status` — verifica spec-env attivo e flotta sana;
  mai spec runs che disturbino fixture mentre altre lane misurano (la spec
  devstack-spec-env.spec.mjs esegue start/stop reali — vietata durante misure altrui).

## 2026-12-31 — wave full-gate-coverage: FORENSIC boot-orchestration + ratifica utente opzione 1 (fix reference)

### Doc receipts (file:linea controllate questa sessione)
- `primebrick-v3-sdk/src/microservice/create-microservice.ts:1299` — `registrar.startHeartbeat()` spara la prima heartbeat immediata PRIMA dell'assegnazione deferredOnReady
- `primebrick-v3-sdk/src/microservice/create-microservice.ts:1347` — `deferredOnReady = makeRunOnceInit(...)` assegnato 48 righe dopo lo sparo
- `primebrick-v3-sdk/src/microservice/create-microservice.ts:555` — guardia `if (recoveryInFlight || !dbPatches || !deferredOnReady) return;` — la recovery muore silenziosa se la heartbeat vince la corsa
- `primebrick-v3-sdk/src/microservice/create-microservice.ts:1146` — `if (dbOk) await attemptMigrationRecovery()` nella healthcheck heartbeat
- `primebrick-v3-sdk/src/service/service-registrar.ts:336-352` — design immediate-first documentato: "The first heartbeat is sent immediately"
- `primebrick-v3-sdk/src/microservice/db-migration-step.ts:205-215` — path boot degradato NON scrive mai state.lastError (presente dal commit originale feature 5b4b2da del 2026-11-11 — verificato git show)
- `primebrick-v3-sdk/src/microservice/db-migration-step.ts:145` — rerunMigrations scrive `state.lastError = result.failed[0]?.error ?? null` (la riprova si', il boot no)
- `primebrick-v3-sdk/src/microservice/create-microservice.ts:1159` — heartbeat payload `migrationState.lastError ?? "critical patch failure"` — il fallback che il golden drifted mostra
- `primebrick-v3-sdk/src/http/migration-routes.ts:69-82` — rotta admin POST /retry immediata (non percorribile dal fixture black-box: auth user+admin)
- `fabric-spec/tools/fixtures/boot-orchestration/boot-entry.ts` — fixture comment "first heartbeat is immediate-first — the auto-recovery tick flips the gate without any 30s wait", finestra poll 8s
- git show 5b4b2da — l'ordine startHeartbeat-prima-di-deferredOnReady esiste dal commit originale feature: la corsa e' sempre esistita, il flip e' timing evolution legittima (mesh-census 1308, config propagation)

### Verdetto forense (R9 chiusa)
Il drift boot-orchestration NON e' evoluzione contrattuale: e' regressione di misura (corsa heartbeat/deferredOnReady flippata) + difetto latente osservabilita' (lastError mai scritto nel boot path, mascherato per anni dal side-effect della recovery). La feature contrattuale "reboot without shutdown" in produzione regge via heartbeat +30s e rotta admin immediata.

### Ratifica utente 2026-12-31: OPZIONE 1 — fix reference nella wave
Utente: "opzione 1 - ma riguarda solo PY o tutti? in riferimento a OTel, altra lane, questo deve uscire poi". Risposta data: fix solo nel reference TS condiviso (py/rs/cs hanno macchine boot proprie misurate separatamente); contratto language-neutral invariato semanticamente; coordinamento OTel-lane via nota DECISIONS (file ortogonali: internal-client.ts loro vs create-microservice/db-migration-step nostri).
Fix: (1) db-migration-step.ts scrivere lastError nel path degradato (specchio riga 145); (2) create-microservice.ts spostare startHeartbeat() prima di return ctx (dopo assegnazione+invocazione healthy) — ripristina immediacy recovery documentata.

### Verifica empirica fix 2026-12-31 — ri-estrazione boot post-fix (governed: spec-suite-cs terminato, dev-stack status verde, spec-nats-lifecycle attivo)
Golden ri-estratto (9 casi): happy/migration-remediation-unlatches-onready ora trace=[dal:init, migration:run#1, config:findAll, auth:load, migration:retry-failed, migration:run#2, onready#1], onready_count=1, ping_after_recovery=200. boot-degraded-migration heartbeat error string tornata "fixture-critical-failure" (errore reale patch) — mai piu' il fallback generico. Fix reference PROVATO runtime, non solo typecheck.

## 2026-12-31 — wave py-full-gate-coverage CHIUSA in develop (finish governati completati)

### Landing receipts
- fabric-spec develop tip: merge 5579ed8 (feature/py-full-gate-coverage) — gate 47 superfici + assorbimento 4 superfici + riparazioni ambientali
- sdk develop tip: merge a04c8a6 (feature/boot-heartbeat-remediation-fix) — fix corsa heartbeat/deferredOnReady + lastError onesto, visibile per la security/OTel lane come da vincolo utente
- workspace develop: merge 82a149a — 3 entry DECISIONS canoniche (wave + nota OTel + nota rs-lane)

### Verdetto finale misure (la verita' era migliore del previsto)
- boot-orchestration: golden post-fix BYTE-IDENTICO al committato — il fix ha ripristinato il contratto, zero evoluzione. py 9/9 GREEN: il port implementava reboot-without-shutdown correttamente da sempre — il golden drifted lo condannava falsamente. Expectation flippata green con evidenza, mai designed-red. rs-lane: evidenza 26/12 VALIDA preservata (blanking iniziale revocato nel merge — correzione della stima prudenziale iniziale)
- config-resolution py 7/9 designed-red onesto (tri-state null mancante nel port)
- service-routes-composition py 4/6 designed-red onesto (cta merge)
- entity-export-engine py 1/35 designed-red onesto (sync stream morto — catch-up wave = rimozione/adattamento endpoint)
- rs blanked + de-registrato sulle 3 superfici byte-evolute (doppia registrazione compliance-matrix.spec + m3-exit-gate documentata nella nota)

### Incidente di sessione chiuso: spec extraction-diff morta mid-test
Il test negative-proof missing-extractor ha lasciato tools/extract-crypto.ts rinominato (.moved) dopo il SIGTERM transiente del terzo run consecutivo in-processo (pressione risorse Windows — tre gate full-fleet back-to-back). Il gate solo ha correttamente RIFIUTATO il verde per estrattore mancante — comportamento contrattuale verificato in produzione, non difetto. Ripristino manuale + fixed-point provato (doppio run consecutivo exit 0). Residuo zero.

## 2026-12-31 — WAVE CATCH-UP py designed-red: ratifica utente "procedi" (tre superfici: config-resolution, service-routes, entity-export-engine)

### TIC wave-1 config-resolution tri-state — census-closure: SI'

Doc receipts (file:linea controllate questa sessione, mai memoria):
- `primebrick-v3-sdk/src/config/shared-config.ts:204-242` — TRI-STATE contract canonico: oggetto risolto (anche vuoto) = DOWNLOADED TRUTH; null = FAILURE (timeout, no responder, transport error, error envelope, payload assente); il caller NON DEVE trattarlo come configurazione — keep last known-good e' la reazione corretta
- `primebrick-v3-sdk/src/config/shared-config.ts:236` — `if (response === null || response === undefined || typeof response !== "object") return null;` — payload assente/non-oggetto = failure
- `primebrick-v3-sdk/src/config/shared-config.ts:239` — `catch { return null; }` — qualunque errore trasporto = failure null
- `primebrick-v3-sdk-py/src/primebrick_sdk/shared_config.py:26-45` — py port pre-evoluzione: ritorna {} su non-dict response e {} su exception — la forma morta
- `primebrick-v3-sdk-py/src/primebrick_sdk/create_microservice.py:219-238` — UNICO consumer boot: gia' difensivo `isinstance(shared, dict)` — None passa sicuro per costruzione
- `primebrick-v3-sdk-py/src/primebrick_sdk/shared_config.py:47` — subscribe_config_changed esiste ma ZERO consumer in sdk-py: il wipe-debt scenario non esiste nel boot py — scope wave = solo tri-state return
- `harness/testees/py/config-resolution-testee.py:217` — il testee proietta fetched verbatim: None diventa null sul wire automaticamente
- misura harness della sessione (evidenza RED pre-esistente, non-vacua): config-resolution.py.json — 7/9, i 2 fail sono esattamente fetched:{} vs atteso null su no-responder-degrades-to-empty e timeout-degrades-to-empty

Scope wave-1: tri-state return in fetch_shared_config + docstring/dottrina. Consumer config.changed nel boot py non esiste — mai scope creep.

### WAVE-1 config-resolution tri-state — CHIUSA GREEN (2026-12-31)
- spec RED non-vacuo in-sessione: test_config_resolution_dx 7 test, esattamente 1 fail (tri-state) — docker dev image, geometria harness /ws readonly replicata
- implementazione: sdk-py shared_config.py — fetch_shared_config tri-state (None su failure/non-dict, dict = downloaded truth) + docstring dottrina portata al contratto reference
- spec GREEN in sessione: 7/7 OK in-container
- prova del 9 end-user: harness contro fixture broker REALE (spec-nats-lifecycle dev-stack attivo) — PASS 9 FAIL 0, le due degradazioni ora fetched:null = silenzio tri-state, happy path invariato
- blast radius consumer chiuso: unico consumer boot isinstance-safe, zero consumer in py-boilerplate (grep perimetro src/)
- matrix surgery: py cells verdi 9/9 freschi; expectations flip green; matrix.md riga +/+
- spec contrattuali: config-resolution-contract 9/9, m3 8/8, compliance-matrix 13/13-1 (l'unico rosso e' l'oracolo emit-only strutturale lane-parziale documentato)

### TIC wave-2 service-routes cta merge — census-closure: SI'

ANOMALIA R9 chiusa in apertura: il frame "py indietro su entrambe le chiavi" era SBAGLIATO — il golden porta expose_editing_value:true E entity_custom_actions:[] — py ha GIA' expose_editing_value, gli manca solo entity_custom_actions. La direzione del drift andava letta nel golden, mai nella summary.

Doc receipts (file:linea controllate questa sessione):
- `primebrick-v3-sdk/src/http/service-routes.ts:267-277` — branch placement=="entity": shape item ESATTA = action_name, translation_key, icon, color, variant, required_permission, require_step_up, confirm_key — MAI row_key/visible_on/requires_selection/disabled_when_deleted (quelli sono row/bulk)
- `primebrick-v3-sdk/src/http/service-routes.ts:310` — merge finale a TRE array: `entity_custom_actions: mergeCtas(entityLevel, meta.table?.entity_custom_actions)`
- `primebrick-v3-sdk/src/http/service-routes.ts:206-209` — validazione backing chrome legge TUTTE E TRE le array incluse entity_custom_actions authored
- `primebrick-v3-sdk/src/http/rpc-router.ts:266` — semantica entity-level: azioni sull'entita' intera (es. file explorer), synthesize in meta.table.entity_custom_actions
- `primebrick-v3-sdk-py/src/primebrick_sdk/service_routes.py:267-310` — py _with_synthesized_ctas: solo accumulatori row/bulk, NESSUN branch entity — placement entity cadrebbe nel catch-all bulk (sbagliato); merge finale senza entity_custom_actions
- `primebrick-v3-sdk-py/src/primebrick_sdk/service_routes.py:366` — validazione backing py legge solo row+bulk authored
- golden service-routes-composition: entity_custom_actions presente ma VUOTA in entrambi i casi cta — la chiave merged e' il contratto misurato; il port completo e' la conformita' semantica (specchio integrale, mai patch minima: le patch minime sono come nasce il drift)
- misura RED sessione: service-routes-composition.py.json 4/6 — i 2 fail sono drift di presenza chiave entity_custom_actions su happy/composed-service-end-user-surface e happy/cta-authored-override-merge

### WAVE-2 service-routes-composition catch-up — TRIBUNALE VERDE 6/6 (2026-12-31)

- implementazione sdk-py: specchio integrale reference — accumulatore entity_level, branch placement=="entity" (shape esatta: mai row_key/visible_on/requires_selection/disabled_when_deleted), merge a tre array, validazione backing estesa a entity_custom_actions authored — `service_routes.py` 4 edit chirurgici
- spec DX: 3 nuovi pin (sintesi entity shape esatta, chiave sempre presente anche vuota, merge authored per action_name con prova translation_key) — RED non-vacuo confermato (1 failure + 1 error prima dell'implementazione; il pin authored rafforzato perche' il primo verde era pass-through accidentale, non prova di merge)
- fixture correction: vocabolari chrome enforcement — color in neutral|primary|info|success|warning|destructive|violet, variant in default|outline — la validazione py funzionava gia' correttamente
- suite container 168/168 verde
- tribunale harness: PASS 6 FAIL 0 — evidence harness/out/compliance/service-routes-composition.py.json ts 2026-12-31T11:09:21Z
- surgery fabric-spec: totals_py 6/0, 2 case flip, expectations verdict green (nota rimossa), matrix.md riga +
- verifiche: service-routes-contract 7/7, m3 8/8, compliance-matrix 13/1 (oracolo strutturale documentato)
- resta wave-3: entity-export-engine (1/34) — la grande: morte sync export, rewrite async

### TIC wave-3 entity-export-engine — census-closure: SI'

Doc receipts (file:linea controllate questa sessione):
- `primebrick-v3-sdk/src/http/entity-router.ts:836-873` — P8 document-generation: GET /export e' TOMBSTONE contrattuale — 405 problem+json export-channel-migrated, body esatto 5 chiavi (type,title,status,detail,internal_code); senza il tombstone esplicito il path cadrebbe in :uuid come misleading malformed-uuid 400 — "the death of a contract must be stated, never leaked through routing internals"
- `primebrick-v3-sdk/src/http/entity-router.ts:875+` — POST /export e' il canale async VIVO nel reference: RBAC guard, file_type validation, x-user-* headers verbatim, uuid v7 generation identity, JetStream trigger, 202 dopo publish ack
- golden entity-export-engine VERITA' MISURATA: probe surface = SOLO GET /api/v1/entities/fixture_entity/export — 34 casi 405 uniforme + 1 caso 404 (shape/route-absent-without-permission: permissions.export false, route mai registrata). Il POST async NON e' misurato dal contratto (richiederebbe JetStream+Blaise consumer — non estraibile black-box)
- decisione di scope R1: la wave implementa ESATTAMENTE la superficie misurata (tombstone GET) — il POST async resta debito designed per una wave futura CON la compliance-lane (loro posseggono le probe di estrazione: quando estenderanno le probe al POST, il contratto pinna il comportamento e py implementa contro misura, mai per traslitterazione non misurata). La macchina di encoding (export_engine/openpyxl) resta inerte nel tree — servira' la generazione async futura, esattamente come il reference conserva entity-export.ts
- `primebrick-v3-sdk-py/src/primebrick_sdk/entity_router.py:495-518` — py export_handler corrente: streaming sincrono csv/xlsx/html via stream_entity_export — la macchina morta da sostituire col tombstone
- `primebrick-v3-sdk-py/src/primebrick_sdk/rpc_router.py:516-518` — escape hatch _control:"response" esiste e serializza con ext_json_dumps Content-Type application/json — semantica identica al reference
- golden body byte-shape: chiavi in ordine type,title,status,detail,internal_code — py dict insertion order le preserva

### WAVE-3 entity-export-engine catch-up — TRIBUNALE VERDE 35/35 (2026-12-31) — LE TRE SUPERFICI DESIGNED-RED SONO CHIUSE

- implementazione sdk-py: GET /export tombstone P8 — costante di modulo EXPORT_CHANNEL_MIGRATED_BODY (5 chiavi esatte in ordine, mai letterale copiato nella closure che puo' driftare) + handler control-response; macchina streaming sincrona rimossa dal path morto; moduli encoding (export_engine/openpyxl) restano inerti per la generazione async futura, come il reference conserva entity-export.ts
- DX spec onesta: i pin unitari stanno sul seam pinnabile (costante esatta, niente reimport dello streaming nel path morto) — il comportamento wire (405 uniforme, 404 senza permesso, validazione mai eseguita) e' superficie da tribunale harness, mai mock che testano se stessi
- testee harness ZERO modifiche — capture_response gia' onesto (json parse per non-xlsx)
- suite container 171/171 verde
- tribunale harness: PASS 35 FAIL 0 — evidence harness/out/compliance/entity-export-engine.py.json started_at 2026-12-31T11:21:39Z
- surgery fabric-spec: totals_py 35/0, 34 case flip, expectations green, matrix.md +
- POST async channel: debito designed esplicito — NON misurato dal contratto (probe surface solo GET), richiede Jetstream+Blaise — wave futura CON la compliance-lane che possiede le probe di estrazione
- verifiche: entity-export-contract verde, m3 8/8, compliance-matrix 13/1 (oracolo strutturale documentato)

### STATO FINALE py lane (2026-12-31): tutte le superfici misurate py sono GREEN — zero designed-red residui nel port python. Debiti aperti: POST export async (cross-lane), le evoluzioni future del reference.
