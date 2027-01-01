# MACHINERY — la mappa operativa delle macchine governate

> Iniettata ad ogni turno. Ogni operazione su container, dev server, test,
> install o fixture esegue i comandi scritti QUI — verbatim. **Se il caso non
> è coperto è un gap del machinery: STOP e escalation all'utente, mai
> improvvisare.** L'override esplicito `PRIMEBRICK_DOCKER_GUARD_ALLOW=1`
> esiste ed è ledgered in escalations — usarlo è una decisione visibile,
> non una scorciatoia.
> Ratificata dall'utente 2026-12-31 dopo la root-cause analysis: la dottrina
> esisteva negli header degli script e nei doc dei repo — nessun agente la
> leggeva perché nulla la iniettava. Questo file è la cura.

## 0. La regola una riga

**Container persistenti, server, fixture e ambienti di misura nascono SOLO
dal machinery governato — mai da `docker run`/`docker compose` scritti a
mano, mai da processi avviati ad hoc.** Il docker-guard blocca la classe di
violazione a monte; questo file insegna la via corretta.

## 1. Dev fleet — tutto passa per dev-stack

```
node primebrick-workspace/scripts/dev-stack.mjs status     la flotta come sta
node primebrick-workspace/scripts/dev-stack.mjs            guidance completa
node primebrick-workspace/scripts/dev-stack.mjs doctor     conformità, sola lettura
node primebrick-workspace/scripts/dev-stack.mjs logs <nome> [--follow]
```

- L'agente possiede il lifecycle: avvio autonomo senza chiedere permesso,
  detached, idempotente. Il dev stack serve alla verifica: **se non è in
  piedi si avvia — mai degradare "verificato" a "type-checked"**.
- I checkout macchina sono la fotocopia di develop: servono solo alla UAT.
  Lo sviluppo vive nelle lane. `start <brick>` dai checkout macchina è
  rifiutato per costruzione.

## 2. UAT (production-shape)

```
node primebrick-workspace/scripts/dev-stack.mjs start --uat [brick...]
```

Pipeline completa: allinea i checkout a develop, rebuilda le immagini
cambiate, applica le patch al boot. Riavviabile a piacere, idempotente.

## 3. Brick di lane (sviluppo hot-reload)

```
node primebrick-workspace/scripts/dev-stack.mjs lane <brick> <slug>
```

(il comando canonico "dev-stack lane <brick> <slug>"). Crea `<brick>-<slug>` nel gruppo `prime-bricks-dev`: monta la root della
lane, sorgente vivo, mesh-only, multi-istanza collegato al gateway di lane.
Rilanciare lo stesso comando ricrea il container (rm + run — la migrazione
si applica al boot: **mai `docker restart`**, che salta ricreazione e
invalidazioni). Richiede la costellazione lane completa e l'immagine dev:
`docker build --target dev -t primebrick-<brick>:dev <brickDir>`.

## 4. Frontend — UN hosting dev, UN hosting UAT, tutto attraverso l'edge

Ratifica utente 2026-12-31 sera (ordine verbatim): **prime-hosting per FE UAT
solo 1, prime-hosting-dev per FE DEV solo 1 — tutto deve passare per traefik,
nel machinery**. Il vite per-lane (`fe-<slug>`) e' morto: misurato in carico
permanente di CPU/RAM per ogni lane anche inattiva, e la sua ragione
tecnica (proxy /api + iniezione pin) e' migrata nelle sedi oneste — l'edge
instrada, il gateway preferisce le istanze della propria lane.

```
dev-stack hosting dev <slug>   # crea/ricrea prime-hosting-dev sulla lane attiva
dev-stack hosting sync <slug>  # rinfresca il volume dal checkout Windows (edit mid-session)
dev-stack hosting status       # stato
dev-stack hosting stop         # morte
dev-stack hosting hosts        # registra <lane>.localhost nel file hosts Windows — UAC solo se manca qualcosa,
```

La forma, in breve (design completo: ai-plans/prime-hosting-edge.md):

- **UN solo container** `prime-hosting-dev`, ricreato sui volumi della lane
  attiva — il mutex e' per costruzione, mai disciplina.
- **Il browser parla solo con traefik** (`<slug>.localhost:7000`): la shell
  arriva da vite (HostRegexp catch-all, priorita' 10), `/api` e `/svc`
  arrivano dal gateway della lane (label nate con `lancelot-<slug>` in
  cmdLane, priorita' 100). Nessuna porta host pubblicata, mai.
- **La risoluzione del nome e' parte del lifecycle**: Windows non risolve
  `<lane>.localhost` (misurato 2026-12-31 sera — edge verde, browser cieco,
  errore DNS). `hosting hosts` scrive il blocco managed nel file hosts di
  Windows, una riga per lane verso 127.0.0.1; idempotente, si auto-eleva
  via UAC solo quando qualcosa manca. Una lane nuova si registra cosi',
  mai a mano.
- **Vite lane-neutro**: niente PB_LANE, niente API_ORIGIN — il plugin pin
  degrada a no-op per costruzione e muore la sua ragione d'esistere.
- **La verita' git e' il checkout Windows della lane**: il volume nativo
  lane-src e' un artefatto di runtime rinfrescato dal mirror governato a
  ogni `hosting dev`/`sync` (sources only — node_modules resta negli shadow
  volumi linux, .git non serve a vite). Edit Windows mid-session -> sync.
- **La coerenza lane nella mesh** e' del gateway: `preferLaneInstances` in
  us-v3 `lancelot/src/modules/proxy/proxy-service.ts` — un lancelot nato di
  lane (hostname parlante `<brick>-<slug>`, instance-pin fabric) preferisce
  le istanze online della propria lane per le chiamate `/svc` non pinnate,
  con fallback flotta per costellazioni parziali. I gateway di flotta
  restano round-robin — la forma produzione non cambia.
- **prime-hosting (UAT)**: milestone separato dello stesso piano — la forma
  production-build dietro traefik per la flotta UAT.

Il compose `infra/docker-compose.fe-lane.yml` e' DEPRECATO — resta come
fossile di census fino alla sua rimozione; la nascita passa solo dal
machinery. I container `fe-<slug>` residui vanno rimossi
(`docker rm -f fe-<slug>`) dopo la migrazione della propria lane.

## 5. Esecuzione test e spec — la dottrina dei due lane

Ratificata 2025-12-03, testo integrale `primebrick-fe-v3/docs/ai/e2e-environments.md`:

- **Lane 1 — dev-HMR**: SOLO il loop RED→GREEN della spec singola in TOC
  (workers=1, mai più di 10 test, uno alla volta). Dev server = il vite di
  lane del §4.
- **Lane 2 — preview production-identical**: ogni run massiva/post-TOC gira
  contro `vite preview` della build che va in produzione, governato da:

```
node primebrick-workspace/scripts/test-stack.mjs start [--build]   # fe-preview porta 4173
node primebrick-workspace/scripts/test-stack.mjs stop              # tree-kill governato
```

- PLAYWRIGHT_BASE_URL punta al lane scelto (dev 5173 / preview 4173).
- Fixture di misura infrastrutturali (es. broker nats del contratto
  service-lifecycle): nascono nel gruppo `prime-bricks-specs` —

```
node primebrick-workspace/scripts/dev-stack.mjs start spec-env
node primebrick-workspace/scripts/dev-stack.mjs stop spec-env    # muore per comando
```

- **Spec in-container** (vitest dentro un brick): `localhost` dentro il
  container è il container stesso — gli endpoint della flotta vanno passati
  per nome in-network via env espliciti (SPEC_BASE_URL e famiglia), mai per
  default localhost. Senza, le spec muoiono di ECONNREFUSED intermittente e
  le regressioni mentono (misura iam-lane MERGE-CLOSE).

## 6. Install e dipendenze — la dottrina + il gap onesto

- Install SOLO in-container, mai sul host (decisione 2026-12-21: lib
  os-dependent, node_modules dev = shadow linux-native, host mai consumato).
- La forma canonica: **l'install vive nella boot chain del container**
  (website/chancellor/fe-compose: image CMD o compose command eseguono
  `pnpm install` prima del server). Nessun container install separato.
- **GAP MISURATO, ancora aperto**: per i brick lane (§3) non esiste comando
  machinery di refresh dipendenze — quando integrate-develop porta una dep
  nuova il brick crasha e la via governata non c'è. Regola: STOP, segnala,
  mai improvvisare container di install. La chiusura del gap è proposta al
  proprietario del machinery in enforcement-machinery-map.md.

## 7. Trappole misurate — non reimpararle sul proprio tempo

- **MSYS path conversion**: Git Bash riscrive gli argomenti `/path` in
  path Windows verso docker/git — prefisso `MSYS_NO_PATHCONV=1` obbligatorio
  su ogni `docker`/`git sparse` con path assoluti posix.
- **virtiofs physics**: write file piccoli ~90x, read-back ~447x attraverso
  il bind NTFS. Artifact di build MAI nel checkout bind-mounted (named
  volume); i sorgenti restano su host (git-truth) tranne il caso vite
  (§4) dove il nativo è obbligatorio per i milioni di micro-op.
- **Compile pesanti in container** (cargo/dotnet release): il link parallelo
  può wedgiare Docker Desktop per OOM — bound `*_BUILD_JOBS` prima di misurare
  il wedge (rs-lane, immagine throttled derivata).
- **Prove di workflow CI**: mai dentro la costellazione lane — la CI clona
  ogni repo da solo; i riferimenti ai sibling mentono in lane. Prova in
  isolamento replicato o la prova mentisce (rs-lane RS-W66).
- **Sonde/polling in container**: bound temporale hard nel comando stesso;
  ogni effimero merita `--name <lane>-<scopo>` per attribuzione.
- **tmpfs in docker**: `--mount type=tmpfs` default NOEXEC uccide i binari —
  forma legacy `--tmpfs /path:rw,exec,size=` per alberi con eseguibili.

## 8. Git transport host↔container e file temporanei

- I temp file vivono dentro i container di lane (stdin-pipe o /tmp), mai sul
  filesystem host (decisione 2026-12-23).
- I volume-clone dentro i container leggono i repo host via mount read-only:
  zero credenziali nel container, trasporto mediato host.

## 9. Cosa NON esiste qui dentro

Se stai per fare un'operazione non coperta da questo file — un nuovo tipo di
container, un nuovo ambiente, un tool mai registrato — la risposta non è
inventarla: è STOP + report all'utente o estensione del machinery stesso
(dev-stack-uat.mjs, test-stack.mjs — i loro header documentano come).
