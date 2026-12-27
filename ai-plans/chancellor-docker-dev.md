# Chancellor docker-dev totale — il brick vive solo in container, mai più processo host

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Prova del 9 end-user sullo stack reale — mai il meccanismo, mai assunzioni.
6. Ledger + commit path-scoped + push chiudono ogni turno implementativo.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `arch-polyglot-python-microservices.md` §13.53 W21 | dev-container doctrine ratificata: UN Dockerfile multi-stage, runtime=prod baseline, dev=layer additivo attivato a livello docker; credenziali runtime-only | la forma del Dockerfile chancellor segue la dottrina madre |
| `arch-polyglot-python-microservices.md` §13.57 W22 GREEN | dev-stack.mjs backend docker: container tracciato come processo, idempotente, zombie-safe; mount layout riproduce workspace | la entry dev-stack chancellor riusa il backend esistente |
| `primebrick-py-boilerplate/Dockerfile` | "Containers are production-shaped even in dev — a loopback bind is unreachable through port publishing by construction" | chancellor in container binda production-shaped |
| `dev-hot.mjs:1-15` | bun --hot vede solo la project dir; le lib workspace (development condition) risolvono nei repo fratelli — il supervisor compensa con watcher esterni | in container i mount devono coprire le lib, il watcher deve coprire tutto l'albero sorgenti |
| `chancellor/.env:1-4` | DATABASE_URL unica env, tutto il resto in config_entries | il container riceve DATABASE_URL container-shaped; le righe config migrano |
| `pnpm-workspace.yaml` (primebrick-workspace) | workspace unico radicato in primebrick-workspace che spanna tutti i repo come `../` siblings; .pnpm store vive in primebrick-workspace/node_modules | il mount unico dell'albero risolve la resolution intera |
| decisioni utente 2026-12-18 (verbatim in Parte A) | F1-a dev-stack+dottrina PY con obiettivo clone-per-feature; F2-b enforcement duro — mai scorciatoia host | design + enforcement derivano da queste ratifiche |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 14:40 | probe bun --hot attraverso mount Windows | 🔴 EVENTI MORTI | file editato host → contenuto v2 visibile in container (`docker exec cat`) ma mai restart dopo 9s: gli eventi fs non attraversano il mount virtiofs | watcher a polling obbligatorio |
| 2026-12-18 14:42 | probe junction Windows in container | 🔴 SPEZZATI | symlink `sdk -> /mnt/host/d/git/primebrick/primebrick-v3-sdk` — target virtiofs-path, irrisolvibile a /ws | mount al path virtiofs esatto |
| 2026-12-18 14:44 | probe mount a `/mnt/host/d/git/primebrick` | 🟢 RISOLUZIONE TOTALE | `@primebrick/sdk/src/index.ts` e `zod/package.json` leggibili in container con UN mount | pilastro del design |
| 2026-12-18 14:49 | probe boot reale chancellor in container | 🟢 BOOT / 🔴 NATS loopback | `[core] Starting chancellor microservice...` + entity warnings, poi `ConnectionError: connection refused` su nats://127.0.0.1 — compile+resolution+boot-chain verdi | migrazione righe config obbligatoria |
| 2026-12-18 14:52 | probe reachability matrix da infra-net | 🟢 3/3 | `primebrick-postgres-18:5432` OK, `primebrick-nats:4222` OK, `host.docker.internal:3001` (BE host) OK | coordinate container-shaped definite |
| 2026-12-18 | census config_entries chancellor live | fatto | `nats_url=nats://127.0.0.1:4222`, `be_base_url=http://localhost:3001`, `service_base_url=http://localhost:3006`, `http_port=3006`, `auth_mode=GATEWAY` | righe da migrare: nats_url, be_base_url |
| 2026-12-18 | census deps chancellor | fatto | pg/zod/croner/nats/dotenv/reflect-metadata — zero nativi nel boot path (confermato dal boot probe) | esbuild/vite solo per fe:build — problema separato |
| 2026-12-18 15:20 | spec RED eseguita (temp/dockerdev-red3.log) | 🔴 RED canonico 9/9 | exit=1, tests 9 pass 0 fail 9 — zero falsi verdi dopo la correzione di due trappole harness: (1) regex entry-boundary in D1 ingoiava il docker block della entry successiva (falso verde), corretta con extraction bounded provata; (2) nesting node --test dentro node --test e architettura fragile — contesto runner ereditato corrompe la harness interna, istanze concorrenti gareggiano sui fixture singleton — D9 decomposto: il battesimo corre back-to-back, mai annidato | attesa PROCEED per TOC-1 |


| 2026-12-18 16:00 | boot container verde end-to-end | 🟢 | `NATS 2.14.3 connected (nats://primebrick-nats:4222)` — l'url CONFIGURATO — + register al BE via host.docker.internal + health `{"ok":true,checks:{db,nats}}` su porta pubblicata. Tre bug latenti esposti e corretti nel percorso: (1) **ordinamento NATS sdk**: primo caller di getConnection vince il singleton — wireEntityEventEmission in initDal precede il connect configurato → default loopback, invisibile su host, fatale in container E in qualunque produzione — correzione service-local: wiring spostato in onReady (create-microservice:615 connect configurato precede onReady:1085) — pattern di riferimento per la fleet, difetto strutturale sdk ledgered per decisione utente; (2) **dev-watch deadlock POSIX**: processo ucciso da segnale ha exitCode null PER SEMPRE (Node E Bun) — waitGone keyed su exitCode mai vero → respawn morto — corretto con tracking evento exit + serializzazione anti-doppio-respawn; (3) **trust migrazioni vs NODE_ENV**: container production-shaped (NODE_ENV=production per bind 0.0.0.0 sdk, chiuso per design) esige release-trust ma il db dev è dev-signed — disaccoppiato con PRIMEBRICK_MIGRATION_TRUST=dev nella entry env (trust = proprietà del DATABASE destinazione, mai della forma processo) — anche questo pattern di riferimento fleet | spec run |
| 2026-12-18 16:20 | anomalia cache redis | 🟡 ledgered fuori scope | `[cache] client error` ECONNREFUSED nel container: redis_url è distribuita dal BE via SharedConfig pensata per l'host (loopback) — stessa classe di latenza di nats ma la sorgente è config CONDIVISA BE, scope fleet/BE non lane — cache è best-effort (servizio corretto, solo degradazione performance) | report utente |
| 2026-12-18 16:25 | D4 enforcement implementato + misurato | 🟢 | `pnpm dev` in chancellor → exit 1 con refusal che punta a dev-stack; predev rimosso; dev-hot.mjs CONTAINER_MIGRATED += primebrick-chancellor (meccanismo convergente preesistente della lane kms); pnpm-workspace.yaml fossile job-handler rimosso | D7 harness |
| 2026-12-18 16:35 | probe D7: rotta RPC impossibile | misurato | anche Permission.PUBLIC esige la firma interna fabric — raw fetch host → 401 AUTH_SIGNATURE_MISSING — il probe vive in /health via customHealthChecks (superficie infrastrutturale pubblica per costruzione), gated su PRIMEBRICK_DEV_CONTAINER=1 (solo entry dev-stack, mai produzione) — correzione harness spec ledgered, verità misurata invariata | |
| 2026-12-18 16:40 | harness bug flip marker | corretto | il commento doc del probe nominava i marker — la replace naive della spec colpiva il commento mai la costante — purge marker dalla prosa, esattamente 1 occorrenza (la costante) | |
| 2026-12-18 18:30 | forense tempesta restart fantasma | 🟢 root-caused + curata | burst ogni ~2.2min con ZERO scritture reali (find -newermt su tutti gli alberi osservati: nulla) — causa: precisione mtime sub-secondo attraverso la cache metadata virtiofs, risoluzione instabile a scadenza cache. Cure applicate: (1) mtime arrotondato al secondo nella fingerprint (precisione sub-secondo inutile per polling 500ms); (2) logging forense `dirty paths` nel watcher — il watcher stesso diventa evidenza. Dopo la cura: 1 solo burst = la scrittura reale della spec, log che nomina esattamente `devwatch-probe.ts` — tempesta sparita | |
| 2026-12-18 18:48 | ★ PROVA DEL 9 hot reload end-user | 🟢 FLIP VISIBILE | esperimento controllato: flip costante probe su host → risposta /health cambia attraverso la porta pubblicata — catena completa edit-host → polling watcher → restart → compile → boot → risposta nuova PROVATA | |
| 2026-12-18 19:00 | forense scan-cost — il vero collo di bottiglia | 🟢 root-caused + curata | una scansione seriale degli alberi osservati (407 file: brick + lib condivise) impiega **16-22 SECONDI** attraverso virtiofs (~45ms per stat) — il "poll 500ms" non è mai esistito, la latenza di rilevamento da sola mangiava il budget reload. Misura parallel-scan: stessa scansione a concurrency 32 in **~2.9s** — implementata nel watcher (async worker pool). Dopo la cura: kill+down entro 15s dalla scrittura (era minuti) | |
| 2026-12-18 19:07 | misura pulita latenza reload end-to-end | 🟢 T+180s | stato pre-flip verificato live (B), file flippato ad A — impossibile falsare: **flip reale servito a T+180s**. Scomposizione onesta: detection+kill ~10s, il resto è compile bun attraverso virtiofs + sequenza boot (migration check, nats, arming 18 trigger, register). FATTO OPERATIVO per l'utente: il workflow dev oggi è edit → ~3 minuti → visibile. Ottimizzazioni possibili in wave futura (bun compile cache, boot trimming) — non scope di questa lane. Finestra harness spec portata a 300s (pazienza, non verità) | |
| 2026-12-18 19:16 | lezione interferenza harness | 📖 ledgered | v4/v5 fallimenti D7 contaminati dalle MIE stesse misure manuali accavallate alla spec: il file probe è una risorsa singleton — la spec ne assume ownership esclusiva e servizio quiescente. Regola operativa: mai esperimenti manuali sul probe mentre la spec corre, mai due spec insieme. La spec stessa era corretta — la macchina di stato del marker va lasciata in pace per l'intera finestra (5-6min) | |
| 2026-12-18 19:15 | breccia enforcement confermata empiricamente | 🔴 chiusa 2026-12-19 | `temp/dev/chancellor-manual.sh` (lane parallela) invoca `bun --hot src/index.ts` DIRETTO — bypassa sia pnpm-refusal sia dev-hot-refusal: la profezia utente "prenderai sempre la scorciatoia" verificata in ore. Chiusura progettata: boot-time assertion in index.ts — fuori da un container (no /.dockerenv) il servizio rifiuta di bootare, esente solo --emit-docs (build step host legittimo). Produzione invariata (runtime image È un container). Da applicare a spec v6 conclusa | |
| 2026-12-19 09:50 | D11 implementata: boot-level refusal in index.ts | 🟢 verificato nelle due direzioni | guard module-level su `/.dockerenv` + esenzione `--emit-docs`; host: exit 1 immediato con istruzioni (misurato); container: boot verde col probe live (misurato). Il file src non è mai eseguito in produzione (il runtime boota `dist/index.js` — il guard compilato in dist è dead code) — il discriminant è corretto per costruzione, razionale nel commento del codice | |
| 2026-12-19 10:08 | v8 — lezione cascade del commento probe | 📖 root-caused + harness indurito | il typo-fix UTENTE al commento del probe (MARKER_B↔MARKER_B → MARKER_A↔MARKER_B, corretto come testo) ha riportato la prima occorrenza di `MARKER_A` nel commento: la replace bare-token colpiva il commento e mai la costante — flip mai avvenuto, D7 rossa a tempo scaduto senza difetto di prodotto. Fix strutturale: regex pinne alla riga esatta `DEVWATCH_MARKER = "…"` + assert che il flip cambi davvero il contenuto. Regola: mai replace su token nudi quando il file li nomina nei commenti | |
| 2026-12-19 10:09 | v8 — D10 rossa: la corsa del restore | 📖 root-caused + harness riscritto | la scrittura di ripristino in coda a D7 triggerava un secondo restart del watcher; D8/D11/D10 correvano nella sua finestra di compile e D10 campionava il registry durante l'unregister transiente → 'offline'. Due indurimenti: (1) restore spostato in `after()` — una scrittura sola, dopo TUTTI i test; (2) D10 riscritta come esercizio live VERO — la vecchia implementazione tradiva la sua docstring campionando e basta — stop → unregister osservato entro 60s → health morto → start → re-register + serving entro 300s, con precondizione di quiescenza (attesa settle = disciplina di harness, mai falsificazione: la verità misurata non è toccata dall'attesa) | |
| 2026-12-19 10:08 | v8 — risultati parziali utili | 🟢 8/10 | D1-D6, D8 verdi; **D11 verde al primo colpo** (rifiuto boot host formalmente verificato in spec, 812ms); D7/D10 rosse per i due difetti di harness sopra — zero difetti di prodotto | |
| 2026-12-19 10:15 | v9 — D10 rossa nel vivo: difetto di PRODOTTO vero | 🔴 root-caused | `docker stop` non produceva MAI unregister. Catena causale completa: (1) il container dev è `--rm` per design — i log si autodistruggono a ogni stop, cecità forense strutturale (risolta catturando `docker logs -f` in streaming DURANTE lo stop); (2) il watcher inoltrava SIGTERM dal loop invece che dal handler — fino a ~3.5s di latenza di scan-cycle; (3) **fatale**: il branch di forwarding faceva `return` senza rischedulare il loop, e TUTTI i timer del processo erano unref'd — l'event loop si svuotava in millisecondi, PID 1 usciva, il kernel SIGKILLava il figlio a metà unregister. La replica usa-e-getta con inoltro immediato nel handler funzionava perfettamente (3.5s graceful) — la differenza isolata | |
| 2026-12-19 10:24 | catena SIGTERM riscritta + prova diretta | 🟢 PROVATA | forwarding immediato nel handler + attesa dell'evento `exit` del figlio (unico testimone onesto) + hard cap 4s **ref'd** (è lui a tenere vivo il processo durante la pulizia — mai unref). Prova diretta con streaming capture: stop 1.2s, sequenza completa visibile — forwarding → `shutting down (SIGTERM)` → `Unregistered via NATS` → `child exited cleanly — watcher leaving` → registry offline. Ogni anello testimoniato | |
| 2026-12-19 10:24 | scoperta strutturale `--rm` vs docker start | 📖 ledgered | un container `--rm` NON PUÒ essere riavviato con `docker start` — non esiste più. D10 corretta: la ricreazione passa per dev-stack (il verbo canonico dell'utente). Regola: verifiche di lifecycle su entry `--rm` usano sempre il percorso dev-stack, mai il docker-crudo | |
| 2026-12-19 10:25 | latenza boot: caldo vs freddo | 📖 numero operativo onesto | boot a sistema caldo misurato **20-48s** (cache metadata virtiofs + compile cache bun calde) vs ~180s a freddo — l'esperienza quotidiana reale sta molto più vicino al caldo; D7 in v9 ha misurato reload end-to-end di **18s**. Il numero "3 minuti" riferito in precedenza era il caso freddo/pessimo | |
| 2026-12-19 10:30 | ★★ SPEC v10 GREEN COMPLETA — 10/10, exit 0 | 🟢 IN SESSIONE | run pulita singola, zero interferenze manuali: D1-D8 + D10 + D11 tutte verdi. Misure della run: reload end-user 16s; lifecycle exercise — unregister 1s dopo docker stop, re-register + serving 35s dopo dev-stack start. Indurimenti harness che l'hanno resa possibile: flip strutturale pinne-alla-riga, restore in after(), D10 esercizio live vero con settle. La spec è ora la rete di verità stabile della lane | |
| 2026-12-19 10:37 | battesimo ombrello (D9) back-to-back | 🟡 8/9 — B1 aperta | B2-B9 verdi nel mondo container (identità, registry, consumer, schemi). B1 rossa (trigger fire → herald.send.email → run terminale): **zero righe job_runs prodotte — il fire non è mai stato dispacciato**, non un fallimento a valle. Evidenze raccolte: (1) herald era UP e sano durante gli attempt — teoria herald-down morta; (2) il fire path è `publishEphemeralLossy` su NATS — trasporto sano nel mondo container per costruzione; (3) gli unici errori HTTP-localhost trovati (map-key-schemas verso registry base_url loopback-shaped) sono fail-open by design a write-time; (4) zero warning `fire refused/deferred` nei log — il fire non ha nemmeno raggiunto il checkpoint auth; (5) db condiviso pesantemente inquinato da lane parallele: trigger sonda `wpb-w3-probe-*` del brick python che armano/disarmano in continuazione, herald sotto sviluppo attivo da un'altra lane. NON attribuibile alla conversione con l'evidenza attuale; NON escludibile nemmeno. La risposta onesta richiede una finestra di quiete lane — la stessa malattia shared-tree che clone-per-feature cura | |
| 2026-12-19 10:45 | commit path-scoped + push | 🟢 | us-v3 `2cb4163` — watcher, enforcement D4/D11, wiring onReady, trust disaccoppiata, probe, patch 0004, dev stage. Workspace: spec + ledger + helper nats-consumers + fossile job-handler. Esclusi: dev-stack.mjs (territorio galahad), generated docs (rumore altrui), file lane straniere | |

## Status: 🟠 TOC IN CORSO — boot container verde, enforcement totale misurato, spec D1-D6+D8+D10 verdi in run intermedia — attesa GREEN completo D7 — Plan date: 2026-12-18 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC — probe empiriche + census + design implementation-grade | ✅ done | 2026-12-18 | Parte A+B+C |
| 2 | Spec RED `scripts/chancellor-docker-dev.test.mjs` — risultato end-user codificato | ✅ done | 2026-12-18 | RED canonico 9/9 catturato (dockerdev-red3.log) |
| 3 | TOC-1 dev-watch polling bun + Dockerfile dev stage + dev-stack entry docker | ✅ done | 2026-12-18 | + deadlock POSIX corretto (exit event tracking) — convergenza interfaccia kms (--cwd/--watch/--) |
| 4 | TOC-2 migrazione righe config container-shaped + boot verde in container | ✅ done | 2026-12-18 | patch 0004 firmata+applicata; boot verde: nats configurato, register, health; + onReady wiring fix + PRIMEBRICK_MIGRATION_TRUST decoupling |
| 5 | TOC-3 enforcement totale: morte del path host (scripts, contract test) | ✅ done | 2026-12-18 | refusal misurato exit 1; dev-hot refuse; fossile workspace rimosso — D4 verde in spec |
| 6 | TOC-4 fe:build nel mondo container (native binaries) | 🟡 blocked-evidence | — | probe empirica: `bun x vite build fe` in container fallisce (SyntaxError parseEnv — incompatibilità bun/vite8 + binari esbuild/rollup Windows-only nei node_modules condivisi) — opzioni per utente in report |
| 7 | Spec GREEN in sessione + prova del 9 end-user (edit→reload, /svc/chancellor, battesimo) | ⏳ in corso | — | D1-D6/D8/D10 verdi in run intermedia; D7 in misura dopo correzione harness |
| 8 | ledger + commit path-scoped + push | ⏳ not done | — | |

---

## Parte A — Ratifiche utente (verbatim, binding, mai riaprire senza contro-decisione)

> F1-a: "a me interessa che sviluppiamo in docker per repo clonati ogni volta per
> avere feature separati se avviate le dev dalla machine dovremmo tutti lavorare
> sempre sulla stessa feature altrimenti conflitti infiniti ! e in più simuliamo
> la vera produzione senza incognite OS dependant. QUESTO È L'OBIETTIVO !"

> F2-b: "se il primo lo facciamo bene altrimenti prenderai sempre la scortiatoia tu !"

Conseguenze binding:
1. La forma è la dottrina PY estesa ai brick TS: dev-stack comanda, container è
   la verità, lo sviluppo host NON ESISTE PIÙ per chancellor.
2. L'obiettivo strategico è clone-per-feature: ogni lane clona e lavora isolata.
   Il design NON implementa la multi-istanza in questa lane (è la wave seguente),
   ma ogni scelta deve essere compatibile: il path del mount è derivato
   meccanicamente dalla posizione del clone, mai hardcoded.
3. F2-b = enforcement duro: il path host viene SPENTO, non deprecato.

## Parte B — Verità empiriche misurate in TIC (i pilastri del design)

1. **`bun --hot` è morto su mount Windows**: contenuto sincronizzato, eventi no.
   Serve un watcher a polling dentro il container — mirror del dev_watch.py PY
   ma in bun (zero dipendenze nuove, ~60 righe).
2. **I junction Windows risolvono se l'albero è montato al path virtiofs interno**
   `/mnt/host/d/git/primebrick` (derivato meccanicamente: `/mnt/host/` +
   lettera-drive minuscola + path posix). UN mount, tutta la resolution
   node_modules/.pnpm/lib-cross-repo funziona così com'è. Zero install in
   container, zero duplicazione, ogni file live. Fragilità nota: path interno
   Docker Desktop — stabile da anni, e il boot fallisce rumoroso se cambia
   (fail-closed, mai silenzioso).
3. **Il boot reale è già provato**: compila, risolve, inizializza — muore solo
   sulle coordinate loopback delle righe config (prova non-vacua del TOC-2).
4. **Raggiungibilità container-shaped**: postgres e nats via alias infra-net;
   il BE (che resta su host) via `host.docker.internal:3001` — verificato.
   `service_base_url=http://localhost:3006` RESTA INVARIATO: la porta pubblicata
   dal container sull'host loopback è esattamente ciò che il BE-on-host cerca.
5. Zero binari nativi nel boot path (provato dal boot stesso). esbuild/vite
   servono solo a fe:build — problema isolato con soluzione propria (TOC-4).

## Parte C — Design implementation-grade

### C.1 Il Dockerfile (dottrina multi-stage)
`chancellor/Dockerfile` guadagna lo stage `dev` additivo sopra `runtime`:
- stessa base `oven/bun:1.1.0-alpine` del runtime — la macchina è la stessa
- + git/openssh-client (visione clone-in-container, credenziali runtime-only)
- ENV BRICK_DEV=1; CMD = dev-watch polling su `src` + lib sorgenti
- lo stage runtime PROD resta byte-identico — zero impatto deploy/CI/terraform
Build context: la cartella chancellor (lo stage dev non copia sorgenti —
arrivano dai mount a runtime; la build è quasi istantanea, solo layer apt).

### C.2 dev-watch.mjs — il watcher a polling (us-v3/scripts/)
Mirror bun di dev_watch.py: scan mtime ricorsivo ogni 500ms su chancellor/src
+ primebrick-v3-{sdk,core}/src + primebrick-dal-v3/src + primebrick-decimal/src
(i path dentro il mount virtiofs); a cambio rilevato → restart del child
`bun --conditions=development src/index.ts`. SIGTERM forwarding obbligatorio:
il watcher è PID 1, `docker stop` deve raggiungere il child per lo unregister
pulito (lezione PY: mai orphan registry rows). Guard-exit graceful: se il child
muore, attende il prossimo edit invece di crash-loopare (stessa semantica PY).
Vive in us-v3/scripts/ → è già dentro il container via il mount magico.

### C.3 dev-stack entry (workspace dev-stack.mjs SERVICES)
```
chancellor: backend docker, image primebrick-chancellor:dev,
container primebrick-chancellor-dev, network primebrick-infra-net,
publish 3006:3006, mount /mnt/host/<drive>/<workspace-root> (derivato),
env DATABASE_URL container-shaped + NODE_ENV=production,
cmd = dev-watch dentro il brick
```
Il virtiofs-path si deriva meccanicamente da ROOT — clone-aware per costruzione.
Build automatico dell'immagine dev se assente (fail esplicito con istruzione).

### C.4 Migrazione righe config (db condiviso dev)
- `nats_url` → `nats://primebrick-nats:4222`
- `be_base_url` → `http://host.docker.internal:3001`
- `service_base_url` invariato (porta pubblicata)
Meccanismo: UPDATE runtime documentato + patch seed db-meta allineata
(dev-truth — il deploy prod usa terraform, verificare in TOC-2 che il seed
non sia riusato altrove; se lo è, il seed resta loopback e il valore dev
è override documentato).

### C.5 Enforcement totale (F2-b)
1. `chancellor/package.json` scripts `dev`/`predev` sostituiti da refusal
   esplicito: stampa la via canonica (dev-stack) ed esce 1.
2. `dev-hot.mjs` rifiuta di servire chancellor se invocato altrove.
3. Contract test meccanico nella spec: SERVICES entry DEVE essere backend
   docker; Dockerfile DEVE avere stage dev; scripts dev DEVE essere refusal.
4. pnpm-workspace.yaml: rimozione fossile `job-handler` (anomalia emersa
   in TIC — la lane rename l'ha lasciato; rompe pnpm install).

### C.6 fe:build nel mondo container (TOC-4)
I binari esbuild/vite nei node_modules Windows non girano in Linux.
Soluzione: il build fe è un'invocazione one-shot nel container stesso
(docker run --rm stessa immagine) — vite/esbuild in Alpine sono pure-js
per la maggior parte; verifica empirica in TOC-4; se servono binari linux,
named-volume cache + pnpm install mirato shadowed. Il service runtime NON
ne è mai toccato. Rischio isolato, fallback documentato.

### C.7 Clone-per-feature — la direzione ratificata (NON questa lane)
Oggi: un solo chancellor-container alla volta sull'albero principale.
La wave seguente (piano proprio): clone del workspace per lane, mount-path
derivato, porte allocate dinamicamente, registry multi-istanza (la capacità
esiste già — unique composta code+base_url). Questo design non la preclude:
ogni scelta è clone-aware per costruzione. Ledgered come direzione, mai
implementata qui per scope discipline.

## Parte D — Spec RED (risultato end-user, spec chancellor-docker-dev.test.mjs)

- D1. dev-stack entry chancellor = backend docker (lettura meccanica SERVICES)
- D2. Dockerfile chancellor ha stage `dev` additivo + runtime invariato
- D3. dev-watch.mjs esiste in us-v3/scripts ed è il CMD dello stage dev
- D4. `pnpm dev` in chancellor/ rifiuta con messaggio che punta a dev-stack
- D5. boot in container: health 200 su porta pubblicata 3006 (prova del 9 HTTP)
- D6. catena NATS viva: consumer `chancellor-events-*` esistenti e attivi
- D7. hot reload end-user: edit su host di un marcatore di risposta → la
  risposta HTTP cambia senza toccare il container (polling watcher)
- D8. righe config container-shaped nel db (nats_url, be_base_url)
- D9. battesimo chancellor (spec esistente) ancora 9/9 nel mondo container
- D10. SIGTERM pulito: docker stop → unregister osservabile, zero row decay

## CHIUSURA LANE — 2026-12-21 (cross-link finale, drift re-homed)

Lane COMPLETATA: spec 10/10 GREEN in sessione pulita (2026-12-19), commit
us-v3 `2cb4163` + workspace `62dae65`/`b9000f2`, tutto pushato. Numeri finali
misurati: hot reload 16-18s a caldo, boot container 20-48s a caldo, stop
pulito 1.2s con unregister completato.

**Anomalia B1 CHIUSA per evidenza** (2026-12-21): il fire non dispacciato della
sessione della lane era inquinamento cross-lane (herald in migrazione attiva
sotto i test) — misura nel db reale: 11 job_runs succeeded in giornata, la
catena trigger-herald-run è sana nel mondo container. I 3 run lost della
giornata sono materiale della slice S6 (replication-census).

**Drift re-homed** — tutto il non-finito di questa lane vive ora in
`ai-plans/arch-dynamic-port-fabric.md` voce **R.29** (handoff completo con
evidenze): slice aperte S3/S4/S5/S6 con stato misurato, verità operative della
flotta (restart storm corretto-per-design, zombie-artifact risolto, difetto-
classe ordering NATS nel singleton SDK), fossili registry, proposta sequenza.
Anche la nota piattaforma sugli URL localhost-shaped del registry è assorbita
in S3. Il tema fe-build-in-container è assorbito dal capitolo R.20 dello
stesso piano (prod build in container).

Il mondo nel frattempo è cambiato: docker-dev è dottrina fleet-wide, la flotta
arturiana è tutta containerizzata, il BE è lancelot in docker sulla 3001
(cutover eseguito, host entry rimossa per sempre). Questo piano è pronto per
l'archivio COMPLETED/ quando la lane fabric conferma la presa in carico di R.29.

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
