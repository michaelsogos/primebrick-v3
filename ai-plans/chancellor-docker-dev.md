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


## Status: 🟠 TIC CHIUSA — design implementation-grade scritto, spec RED canonica 9/9 catturata — in attesa di PROCEED per TOC — Plan date: 2026-12-18 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC — probe empiriche + census + design implementation-grade | ✅ done | 2026-12-18 | Parte A+B+C |
| 2 | Spec RED `scripts/chancellor-docker-dev.test.mjs` — risultato end-user codificato | ✅ done | 2026-12-18 | RED canonico 9/9 catturato (dockerdev-red3.log) |
| 3 | TOC-1 dev-watch polling bun + Dockerfile dev stage + dev-stack entry docker | ⏳ not done | — | attende PROCEED |
| 4 | TOC-2 migrazione righe config container-shaped + boot verde in container | ⏳ not done | — | |
| 5 | TOC-3 enforcement totale: morte del path host (scripts, contract test) | ⏳ not done | — | |
| 6 | TOC-4 fe:build nel mondo container (native binaries) | ⏳ not done | — | |
| 7 | Spec GREEN in sessione + prova del 9 end-user (edit→reload, /svc/chancellor, battesimo) | ⏳ not done | — | |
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

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
