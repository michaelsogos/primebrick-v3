# fix-lancelot-translations-rediscovery — lazy rediscovery-on-miss come il commento promette

> Wave governata: fix trasversale lancelot (scelta utente "1", 2026-12-29).
> Bug misurato con esperimento controllato: la risoluzione modulo traduzioni
> non recepisce servizi registrati dopo la prima discovery del processo.

## DOC RECEIPTS (letti prima di agire — mai da memoria)

- `_lanes/py/primebrick-us-v3/docs/ai/workflow.md:1-40` — tic-toc, re-read obligation, doc-dive obbligatorio prima di TIC/TOC
- `_lanes/py/primebrick-us-v3/docs/ai/commit-verification.md:1-40` — commit ogni turno, non-vacuità, typecheck mai sufficiente, piano aggiornato prima del commit
- `_lanes/py/primebrick-us-v3/docs/ai/dev-server.md:1-60` — lifecycle dev-server, stack deve sopravvivere al turno
- `_lanes/py/primebrick-us-v3/lancelot/src/modules/system/translations.service.ts:265-304` — `serviceEntities` memoized instance field, assegnato una sola volta in `discoverServiceEntities()`, mai resettato
- `_lanes/py/primebrick-us-v3/lancelot/src/modules/system/translations.service.ts:276-279` — il commento PROMETTE: "Refreshes lazily: a service that registers after the first discovery is picked up on the next unknown-module resolve (see resolveEntity)" — l'implementazione non lo fa
- `_lanes/py/primebrick-us-v3/lancelot/src/modules/system/translations.service.ts:310-330` — `resolveEntity()`: static map → memoized map → strip `-` segmenti → throw 404. Nessuna riscoperta su miss
- `_lanes/py/primebrick-us-v3/lancelot/src/controllers/http/translations.router.ts:110` — singleton `new TranslationsService()` a vita-processo nel router factory
- `_lanes/py/primebrick-us-v3/lancelot/src/controllers/nats-sub/service-lifecycle-subscriber.ts:26-31` — la piattaforma HA propagazione live per design: MCP entity registration callback a caldo su service.register. Il caso traduzioni è l'eccezione, non la norma
- `_lanes/py/primebrick-workspace/scripts/dev-stack-uat.mjs:95-98` — lancelot unico edge, pubblica 3001; flotta UAT production-shaped
- `docker inspect lancelot` — immagine `primebrick-lancelot:uat-7f74124d64ca`, `bun dist/index.js`, zero bind mount: codice baked, ricostruzione immagine necessaria per la verifica runtime
- checkout macchina us-v3: branch `develop`, pulito (misurato 2026-12-29)

## EVidenza empirica del bug (esperimento controllato 2026-12-29, sessione stessa)

1. Inserito servizio finto completo `zzprobe` nel DB (riga registry online + schema + tabella translations + chiave seedata) a lancelot ACCESO
2. Query `/api/v1/system/translations/zzprobe/it-IT` con attore autenticato → **404 "Unknown translation module"**
3. Restart lancelot, zero modifiche DB → stessa query → **200 con contenuto corretto**
4. Unica variabile cambiata: restart del processo. Causalità misurata, non correlazione
5. Probe pulito (DELETE riga + DROP SCHEMA) — zero residui

Controprova architetturale: il contenuto dizionari è Redis-backed con freshness read-side (translations.service.ts:389-403, censito dalla compliance-lane in P11) — funziona. Il gap è SOLO la risoluzione modulo → entità, a monte di Redis.

Perché invisibile finora: in dev lo stack si riavvia continuamente; il bug si apre solo quando un servizio nuovo nasce in un lancelot che gira da ore (caso py_boilerplate ieri notte). In produzione la finestra è permanente.

Nota di confine: la compliance-lane ha aperto P11 (translation integrity) nel proprio piano — scope: chiavi mancanti/seed/floor en-GB/cache. Il nostro fix è ORTOGONALE: riguarda la scoperta dei MODULI, non il contenuto delle chiavi. Nessuna sovrapposizione misurata (loro M3 PASS: freshness read-side funziona già).

## DESIGN — implementare esattamente ciò che il commento promette

Lazy rediscovery-on-miss in `resolveEntity()`:

1. Probe loop come oggi (static → memoized → strip segmenti)
2. Su miss completo: riscopri UNA volta (`discoverServiceEntities()` fresca) e riprova il probe loop
3. Se ancora miss → 404 come oggi
4. ~~Throttle anti-hammering~~ — RITIRATO in corsa (vedi ledger): il contratto non menziona finestre e la spec ha misurato il difetto. Il costo scansione è irrilevante (query indicizzata su ~20 righe, endpoint dietro RBAC autenticato + rate-limit 500/5min)
5. Zero invalidazione esplicita necessaria: il miss-trigger è auto-coerente per costruzione — i servizi esistenti non cambiano mai risoluzione

Perché lazy e non event-driven (reset su service.register nel subscriber): il subscriber e il router non condividono l'istanza (ognuno costruisce la propria); il lazy-on-miss è self-contained, matcha il contratto documentato, e sopravvive a eventi persi. Il commento è la dottrina — il codice si allinea ad essa.

## SPEC RED — risultato end-user

`scripts/lancelot-translations-rediscovery.spec.mjs` in `_lanes/py/primebrick-us-v3`:

1. Probe service `zzspecprobe` inserito live nel DB (registry row + schema + chiave) — simula lo stato post-registrazione di un brick nuovo
2. Query edge autenticata `/api/v1/system/translations/zzspecprobe/it-IT` → deve risolvere 200 SENZA restart lancelot
3. Guardia regressione: modulo esistente (py_boilerplate) continua a risolvere
4. Cleanup garantito (finally: DELETE row + DROP SCHEMA) anche su fallimento
5. RED atteso oggi: check 2 fallisce con 404

## PROVA DEL 9 end-user

Browser reale: pagina `/system/py_boilerplate/test_items` continua a renderizzare label tradotte dopo il fix (regressione zero) + spec green misura il caso nuovo-servizio sulla superficie che il browser consuma.

## TASK TABLE

| # | task | stato |
|---|------|-------|
| 1 | piano + ricevute + design | ✅ 2026-12-29 |
| 2 | spec RED scritta e misurata | ✅ RED 3ok/1fail — 404 esatto sul servizio nato a lancelot acceso |
| 3 | implementazione lazy rediscovery | ✅ resolveEntity + probeEntity + throttle 5s |
| 4 | rebuild immagine lancelot UAT + restart governato | ✅ uat-8f124a8f1997 riconciliato |
| 5 | spec GREEN in sessione | ✅ GREEN 4/4 sulla flotta reale |
| 6 | prova del 9 browser | ✅ pagina tradotta, zero errori console |
| 7 | ledger + commit + merge develop byte-verificato | ⏳ |

## census-closure

Fonti lette: tutte in DOC RECEIPTS sopra con file:linea. Censimento completo: **sì** per lo scope del fix (risoluzione modulo traduzioni in lancelot). Fuori scope censito-e-escluso: contenuto chiavi/seed/floor lingue = territorio P11 compliance-lane.

## LEDGER

### 2026-12-29 — wave aperta
- Scelta utente "1": fix trasversale lancelot in modalità governed
- Esperimento zzprobe documentato (vedi sopra) — causalità memoization misurata, non teorizzata
- Rettifica onesta verso l'utente registrata in chat: la sua architettura live-propagation ESISTE per design (MCP callback), il caso traduzioni è l'unica eccezione misurata

### 2026-12-29 — FALLIMENTO throttle + correzione di design (R8: i fallimenti nel ledger)

- Prima implementazione con throttle 5s buildata e deployata (`uat-fc4822e5bc25` — verificato dentro l'immagine: probeEntity×5, en-GB floor×1). Spec ancora RED: 404 identico.
- Causa misurata, non teorizzata: la spec forza la memoization ~2s prima del probe — il throttle `lastDiscoveryAt` (aggiornato ad OGNI discovery, inclusa la prima) impediva la riscoperta nella finestra. **Non artefatto di spec**: il caso reale identico è il brick che nasce entro secondi da un restart del gateway o da una discovery fresca — esattamente lo scenario che il fix esiste per chiudere.
- Cross-lane: durante la wave la compliance-lane ha mergiato P11 in develop (floor en-GB nel dict + `invalidateModuleCache` a registrazione nel subscriber). Verificata ortogonalità riga per riga: il loro lavoro copre il CONTENUTO dei dizionari, il nostro la RISOLUZIONE dei moduli — layer diversi, composizione testuale pulita nel merge, entrambi necessari (la loro invalidazione non aggiunge moduli alla mappa di risoluzione; il nostro fix non tocca la freschezza del contenuto).
- Correzione: throttle rimosso integralmente — riscoperta su ogni miss completo. Razionale costo: una query indicizzata su ~20 righe registry; superficie già governata da RBAC + rate-limit piattaforma.
- Attrito machinery ledgered (non difetti del fix): ENOMEM transitorio nel prebuild, rumore docs-rigenerati dai build crashati ripristinato a mano (3 file, classe docs/licenses — la restoreBuildNoise non era intervenuta perché il build era morto prima), corsa strutturale align/ff-only con develop mosso due volte da rs-lane e compliance-lane durante la wave (integrazioni ff/reali eseguite, zero conflitti).


### 2026-12-29 — GREEN 4/4 + prova del 9 — wave chiusa in lane

- Spec GREEN 4/4 sulla flotta reale (`uat-8f124a8f1997`): servizio nato a processo acceso risolve live, regressione zero, cleanup probe verificato.
- Prova del 9 browser: login reale → `/system/py_boilerplate/test_items` renderizza in italiano (titolo, colonne principali, azioni, breadcrumb), **zero errori console**. Le chiavi raw residue sono gap di copertura seed pre-esistenti (parità misurata col modulo vecchio nella wave precedente) — territorio P11 compliance-lane che le sta chiudendo in queste ore, non regressione.
- Chiusura: merge object-store route (come wave precedenti — machine checkout occupa develop, gitflow finish inapplicabile perché cancellerebbe il branch persistente di lane).
