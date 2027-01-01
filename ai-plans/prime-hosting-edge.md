# prime-hosting — FE hosting unificato attraverso l'edge (user-ratified 2026-12-31)

## Ratifica utente (verbatim, 2026-12-31 sera)

"devi fare quello che ti dico io prime-hosting per FE UAT solo 1! e
prime-hosting-dev per FE DEV!!! tutto deve passare per traefik, lo voglio nel
machinery!!!!!"

Interpretazione governata (registrata qui, l'utente non legge i piani — la
spiegazione e' andata in chat):

1. **UN solo container FE dev** sulla macchina — nome `prime-hosting-dev` —
   al posto dei vite per-lane (`fe-compliance`, `fe-drivex`, ...) oggi sempre
   accesi in parallelo (misurato: 2+ vite node da centinaia di MB residenti,
   CPU/RAM permanenti anche a lane inattiva).
2. **UN solo container FE UAT** — nome `prime-hosting` — la forma
   produzione-like che serve la flotta UAT.
3. **Tutto il traffico passa per traefik** — nessuna porta host pubblicata,
   nessun vite raggiungibile fuori dall'edge.
4. **Nel machinery** — i container nascono da comandi dev-stack governati,
   mai da compose improvvisati o container hand-rolled.

## Il problema di coerenza sotto il design (evidenza letta nel codice)

Oggi il vite per-lane esiste perche' fa DUE cose lane-specifiche oltre a
servire la shell:

- fa da proxy `/api`+`/svc` verso il gateway della lane (API_ORIGIN);
- il plugin `vite-plugin-lane-pin.ts` inietta `x-pb-instance-pin` sulle
  chiamate `/svc/<service>` risolvendo le istanze della lane dal registry —
  senza il pin, il gateway round-robbina tra istanze flotta+lane e il browser
  della lane riceve risposte dai brick UAT (di codice vecchio).

Il pin e' dinamico (instance-id cambiano a ogni boot) — traefik NON puo'
iniettarlo staticamente. Ma non serve: il pin esiste perche' il browser della
lane entra dal gateway CONDIVISO. Se l'edge instrada `<lane>.localhost/api|svc`
direttamente al gateway DELLA LANE (`lancelot-<lane>`), la coerenza diventa un
problema interno al gateway: preferenza lane nelle istanze.

## Design v1 (2026-12-31)

1. **Edge routing per-lane** — il container `lancelot-<slug>` nasce (cmdLane)
   con label traefik: `Host(<slug>.localhost) && (PathPrefix(/api) ||
   PathPrefix(/svc))` -> porta 3001, priorita' esplicita ALTA. Nasce/muore
   col container, zero stato in traefik.
2. **Shell routing statico** — `prime-hosting-dev` nasce con label
   HostRegexp `{subdomain:[a-z0-9-]+}.localhost` priorita' BASSA (catch-all
   shell): ogni lane presente e futura instradata senza lavoro per-lane.
   La regola piu' specifica (api) vince sempre per priorita' esplicita.
3. **Lane-preference nel gateway** (us-v3 `proxy-service.ts`, additivo):
   quando il gateway e' esso stesso un'istanza di lane — l'instance-id parla,
   `--hostname <brick>-<slug>` per costruzione cmdLane (instance-pin fabric
   2026-12-28) — e instrada `/svc/<service>` SENZA pin, preferisce le istanze
   online il cui instance-id porta lo stesso suffisso di lane; fallback
   flotta quando la lane non ha istanze di quel servizio (costellazioni
   parziali sono la norma). Gateway di flotta (hostname nudo, nessun
   suffisso): round-robin invariato — la forma produzione non cambia.
   Il plugin vite-pin muore (il suo stesso header lo dichiara workaround).
4. **`dev-stack hosting dev <slug>`** — crea/ricrea `prime-hosting-dev`:
   stessa geometria nativa del compose fe-lane (volumi lane-src + shadow nm
   per-lane, gia' esistenti), PB_LANE ASSENTE (vite lane-neutro: il plugin
   degrada a no-op per costruzione), nessun API_ORIGIN (l'edge instrada,
   vite non proxa). Sincronia Windows->volume governata al momento della
   creazione (la verita' git vive nel checkout Windows della lane).
   Mutex per costruzione: UN container, ricreato quando cambia la lane attiva.
5. **`dev-stack hosting uat`** — `prime-hosting`: FE production-build dietro
   traefik per la flotta UAT. MILESTONE SEPARATO — il census della forma
   produzione (builder target nel Dockerfile fe-v3) e' ancora da chiudere.
6. **Morte del compose fe-lane** — `docker-compose.fe-lane.yml` deprecato:
   il machinery e' l'unica porta. I container fe-<lane> esistenti vengono
   rimossi a forma nuova verde (fe-compliance subito — e' della mia lane;
   fe-drivex segnalato, la lane drivex migra al primo comando hosting).

## Task table

| # | task | stato |
|---|------|-------|
| 1 | spec-hosting.spec.mjs RED | in corso |
| 2 | cmdLane: label edge su lancelot-<slug> | pending |
| 3 | cmdHosting in dev-stack-uat.mjs + dispatch | pending |
| 4 | sync Windows->lane-src volume governata | pending |
| 5 | lane-preference in proxy-service.ts (us-v3 lane branch) | pending |
| 6 | spec GREEN live su lane compliance | pending |
| 7 | kill fe-compliance + prova end-user | pending |
| 8 | MACHINERY.md §4 rewrite + merge develop + integrate | pending |
| 9 | prime-hosting UAT (milestone separato) | pending |

## Debiti misurati emersi durante la wave (2026-12-31 sera)

- **D1 — store-dir velenoso dual-platform**: `.npmrc` del workspace porta
  `store-dir=D:/git/primebrick/.pnpm-store` — dentro i container linux il
  path windows-style e' letto come RELATIVO e nasce un albero junk
  `./D:/git/primebrick/.pnpm-store` dentro il cwd. Misurato in carne:
  86.792 file ricorsivi nel workspace compliance (nati alle 17:07 durante
  i tentativi in-container della wave lane-install), cancellati in sessione.
  Effetto vivo residuo: la boot-chain install dei container fe ignora lo
  store condiviso primebrick-pnpm-store e duplica il download per lane —
  lento ma non rotto (fe-compliance ha lavorato mesi cosi'). Cura candidata:
  env `npm_config_store_dir` nel container hosting (precedenza env>npmrc),
  da misurare. NON bloccante per la wave.
- **D2 — fd non attraversa le dir con colon**: la misura del junk richiede
  find, fd interpreta `D:` come drive Windows. Trappola di censimento.


## Ledger 2026-12-31 sera — crisi UAT/DEV + dottrina libs-once

### Violazioni misurate e riparate (rabbia utente, tre round)
1. **Gruppo compose sbagliato**: i container dev (mirror + prime-hosting-dev)
   portavano label com.docker.compose.project=prime-hosting — il nome UAT.
   In Docker Desktop il lavoro DEV appariva sotto il gruppo UAT = confusione
   visiva dei due mondi. Riparato: HOSTING_GROUP=prime-hosting-dev,
   HOSTING_GROUP_UAT riservato (dev-stack-uat.mjs:1204-1205).
2. **Effimeri senza nome** (violazione MACHINERY §7): i mirror run nascevano
   con nomi random docker (tender_lalande e fratelli). Riparato: --name
   hosting-mirror-<slug> + label gruppo, rm -f preventivo per retry dopo crash.
3. **Reinvenzione della forma gia' risolta**: il template ratificato
   infra/docker-compose.fe-lane.yml aveva GIA' la topologia — shadow volumes
   node_modules per membro closure + store pnpm condiviso primebrick-pnpm-store.
   Allineato integralmente + env cure store-dir + env contract lane-aware
   (API_ORIGIN/PB_BE_URL/DATABASE_URL — il predev i18n degrada senza).

### Misure della forma corretta (live, boot prime-hosting-dev)
- install pnpm nel boot: **20,7 secondi** — reuse integrale dai volumi
  shadow+store persistenti (vs 25 MINUTI cold-install era fe-compliance).
  La dottrina "libs tirate giu' una sola volta" e' fisica misurata.
- mirror sync incrementale no-op (copied=0 removed=0 unchanged=5720): 59s —
  il costo residuo e' la scan virtiofs seriale; parallelizzazione walk =
  debito minore registrato.
- mirror parallelo primo full-sync: 70s per 792 file copiati + 11929 rimossi
  (pool 24 worker — la latenza virtiofs si sovrappone).
- i18n-fallback: 1270 chiavi — fetch al gateway lane riuscito (PB_BE_URL).
- traefik v3.8.3: HostRegexp v3 syntax accettata, hosting-dev@docker enabled;
  lane-api-compliance@docker enabled priority 100. /api via edge: 200.
- /svc via edge: voce RFC7807 gateway (401 AUTH_TOKEN_INVALID), mai plain-text.

### Debiti aperti da questa wave
- [ ] spec-hosting GREEN end-to-end (H1-H6) — vite in boot chain predev
- [ ] parallelizzare il walk del mirror (59s no-op scan seriale)
- [ ] fe-compliance/fe-drivex legacy entrambi Exited: la forma per-lane muore
      quando prime-hosting-dev e' verde — la lane drivex migra al comando
      hosting, mai compose a mano (cross-lane da comunicare)
- [ ] UAT half: prime-hosting production-form non implementato
- [ ] node_modules residui dentro lane-src volume (masked dagli shadow mount,
      peso morto — pulizia una tantum)

## Ledger — chiusura resolution hosting (2026-12-31 sera, in-session)

**Prova del 9 SUPERATA — verdetto utente verbatim**: "sono entrato e navigo
post login, tutto ok mi pare!" — login + navigazione post-login sulla forma
nuova, browser reale, `compliance.localhost:7000`.

**Root cause del "non si vede niente"** (mai l'hosting): Windows non risolve
`<lane>.localhost` — errore DNS nel browser, misurato con getaddrinfo.
Chromium fa eccezione interna per *.localhost (per questo la prova playwright
renderizzava), gli altri browser chiedono al sistema e falliscono. Secondo
vicolo cieco: `localhost` risolve prima verso ::1, l'edge ascolta solo ipv4.

**Cura applicata e assorbita nel machinery** (spec-first, spec-hosting 8/8
GREEN eseguita in questa sessione — H7+H8 aggiunte):
- H7 — il nome della lane RISOLVE sulla macchina (getaddrinfo, la verita'
  end-user, mai il trasporto con trucco Host-header). Regressione permanente.
- H8 — `dev-stack hosting hosts` esiste ed e' idempotente-verde: scrive il
  blocco managed `# primebrick-lane-edge` nel file hosts di Windows (una riga
  per lane verso 127.0.0.1), si auto-eleva via UAC solo quando manca qualcosa,
  esce 0 in silenzio amministrativo quando e' tutto a posto.
- MACHINERY.md §4 documenta il lifecycle completo: una lane nuova si registra
  con `hosting hosts`, mai a mano.

**Debito processuale onesto**: la spec originale misurava l'edge via trasporto
Host-header (la verita' del router) mai la risoluzione (la verita' del
browser) — la prova del 9 ha smascherato il gap esattamente come da dottrina.
Lezione compressa: il contratto di una superficie raggiunta per nome misura
SEMPRE la risoluzione del nome, non solo il comportamento del server.

**Trappola di misura rieseguita (da MACHINERY §7, ora confermata due volte)**:
i pipe heredoc/python annidati in git-bash mangiano UN livello di backslash
anche con delimitatore quotato (misurato: `\t` sorgente → tab reale nel
file) e i backtick dentro `python -c` con doppi apici vengono eseguiti come
command substitution. Forma sicura misurata: scrivere il blocco col tool
write su file e fondere con splice, oppure heredoc quotato + contenuto
ASCII-puro con chr()/unicode-escape per ogni speciale.

**Milestone restante del piano**: prime-hosting UAT (production-build dietro
traefik per la flotta) — wave separata, mai iniziata.

## Design v2 — naming webapp (direttiva utente verbatim 2026-12-31 notte)

"la FE UAT deve essere una, decidi tu la porta, per me dovrebbe essere
dinamica o dns based! il suo container deve essere \"webapp\" o \"fe\" e deve
stare sotto prime-hosting! le FE DEV hanno un errore, devono avere un prefix
\"fe\" o \"webapp\" e lo SLUG! come i cazzo di BRICK! e questi hanno poi il
loro DNS hostname! la porta non dovrebbe contare ma nel caso è dinamica!!!
LEGGI DIO CANE! LEGGI!"

### Lettura governata (censimento chiuso — ricevute)

- `arch-dynamic-port-fabric.md:148` — D1: il brick binda dinamico per default,
  la porta e' un dettaglio interno mai un contratto.
- `arch-dynamic-port-fabric.md:396` — nessun DNS server nella piattaforma:
  la discovery interna e' registry; i nomi `.localhost` sono convenienza
  dev-machine dell'edge, layer diverso, mai piattaforma.
- `arch-dynamic-port-fabric.md:3611` — la UAT frontend NON ESISTE oggi:
  greenfield, forma target da definire.
- MACHINERY §3 — i brick di lane sono `<brick>-<slug>`: il naming che
  l'utente invoca per la FE dev. L'errore che l'utente corregge: avevo
  chiamato il CONTAINER `prime-hosting-dev` — quello e' il nome del GRUPPO
  (compose project), mai del cittadino. Come i brick: lancelot-compliance
  nel gruppo prime-bricks-dev → webapp-compliance nel gruppo prime-hosting-dev.
- inspect lancelot flotta: PortBindings 0.0.0.0:3001 — la flotta esce ancora
  con la forma pre-edge, zero label traefik (fatto misurato, da evolvere).
- traefik routers live: dashboard Host(`localhost`) prio 17 naturale;
  hosting-dev catch-all HostRegexp prio 10 esplicita; lane-api prio 100.

### Design v2 ratificato dal verdetto

1. **DEV** — container `webapp-<slug>` gruppo `prime-hosting-dev`. UNO solo:
   i nomi per-lane rendono il mutex enforcement di machinery (la nascita
   uccide i fratelli webapp-* del gruppo) mai disciplina. Attribuzione
   onesta in Docker Desktop: si vede DI CHI e' il frontend acceso.
2. **UAT** — container `webapp` gruppo `prime-hosting`. UNO. Production
   build dalla fotocopia develop (machine checkout fe-v3 — la dottrina UAT:
   i checkout macchina servono solo alla UAT). Immagine multi-stage: build
   in-container (node24+pnpm workspace-root filtered install, vendor:build +
   vite build) + serve dei byte dist. La forma di serving: vite preview nel
   container — la forma ratificata produzione-identica gia' in dottrina
   (e2e-environments 2025-12-03: "vite preview serving the same build that
   ships to production"); nginx resta hardening futuro, mai contratto oggi.
3. **DNS** — `<lane>.localhost` lane, `uat.localhost` mondo UAT (decisione
   mia delegata dall'utente: zero distruzione della dashboard tecnica su
   localhost nudo, mondi paralleli simmetrici). `uat` entra nel blocco hosts
   managed — cmdHosts esteso: entries = lane + uat.
4. **Edge** — webapp UAT: router shell Host(`uat.localhost`) priorita' 50
   esplicita (batte il catch-all dev 10). API UAT: Host(`uat.localhost`) &&
   (/api|/svc) priorita' 100 sul lancelot di flotta — label additive nella
   nascita brick del machinery UAT.
5. **Ombra accettata e documentata**: il catch-all dev matcha anche
   uat.localhost; con webapp UAT presente vince la priorita' 50; assente,
   uat.localhost servirebbe la shell dev (frankenstein). H10 smaschera
   l'ombra per costruzione: i byte dev non passano mai la prova produzione.
6. **Porte**: nessuna pubblicata mai, ne' dev ne' uat — la porta interna
   e' irrilevante per costruzione, esattamente il "la porta non dovrebbe
   contare" dell'utente.

### Task table v2

| # | task | stato |
|---|------|-------|
| 1 | spec riscritta RED (H1-H12) | done |
| 2 | cmdHosting dev → webapp-<slug> + kill fratelli + migrazione | pending |
| 3 | fe-v3 Dockerfile target uat (lane fe-v3: integrate + additive) | pending |
| 4 | cmdHostingUat: build+run webapp gruppo prime-hosting + label | pending |
| 5 | label uat-api su lancelot flotta (nascita brick machinery) | pending |
| 6 | cmdHosts: entries + uat | pending |
| 7 | spec GREEN 12/12 in sessione | pending |
| 8 | prova del 9 utente su uat.localhost | pending |
| 9 | ledger+commit+push+merge+MACHINERY §4 | pending |


## Ledger 2027-01-01 notte — forense memory starvation + cure di design

- EMFILE host Windows: la copia asset di adapter-node muore deterministicamente
  su `sun-snow.js` per il limite CRT 2048 handle (migliaia di icone lucide) —
  artefatto host-only, in container linux il limite non esiste. Il build di
  verifica della forma e' il docker build, mai l'host.
- Il primo build docker e' morto a meta' per STARVATION DI MEMORIA, non per
  difetto di design: chain sana fino a 382s (vite emission), poi il picco
  install+lint(8GB heap)+vite contro 2GB RAM liberi host ha piantato il
  daemon (backend 154 CPU-minuti di spin, host 2/31GB). Resurrezione:
  kill backend, watchdog di Docker Desktop lo respawna, i container
  tornano per restart policy — misurato autoguarigione completa.
- CURA di design ratificata in Dockerfile: la gate chain NON gira nel build
  immagine. I gate sullo stesso contenuto sono verdi nella lane prima del
  merge — l'immagine compila la fotocopia onesta, come i brick compilano il
  servizio senza ri-litigare i check. Layer install/build separati per cache.
- lancelot flotta ricreato con label uat-api: router edge LIVE, misurato
  GET uat.localhost/api/v1/health → 200 via traefik. shapeConforming ora
  esige le label — la migrazione e' per costruzione a ogni uat start.
- Migrazione dev zero-downtime eseguita: docker rename prime-hosting-dev →
  webapp-compliance, edge verde misurato subito dopo (200).
- INCIDENTE 2027-01-01: blocco managed del file hosts riscritto VUOTO —
  due cmdHosts in corsa concorrente (manuale + spec H8 in parallelo)
  condividevano i path temp fissi; il finally di una invocazione cancellava
  il file entries mentre il processo elevato dell'altra lo leggeva dopo il
  click UAC. Sintomo: compliance.localhost smette di risolvere a pochi
  minuti da un H7 verde. CURE applicate a cmdHosts: path temp unici per
  invocazione (pid+timestamp), write atomica (il nuovo hosts completo in
  memoria, UN Set-Content — mai rimuovi-e-appendi che lascia mezzi stati),
  timeout elevazione 120s -> 300s. Verifica pre-elevazione su copia del
  file hosts: blocco completo con 11 entry in una write — la logica e'
  stata provata prima di ri-elevare, zero fiducia cieca dopo il danno.
- LEZIONE di processo: le spec che invocano comandi con effetti elevati
  (H8 chiama cmdHosts) NON devono correre in parallelo con l'uso manuale
  dello stesso comando — il check H8 e' leggere-e-verificare, l'elevazione
  resta atto umano singolo.

## Wave TWO-SLOT — emendamento ratificato utente 2027-01-01 (drivex-lane esegue)

### Ratifica verbatim (2027-01-01, chat)

"sistema la doc machinery e dev staack e portali in develop per come si
lavora con le lane FE, aggingendo che solo 2 FE possono rimanere attive
assieme, le altri aspettano !!!!"

Lettura governata: il mutex-1 (UN solo FE dev sulla macchina, design v2) e'
EMENDATO a **2 slot FE dev concorrenti** — la lane in eccesso ASPETTA
(rifiuto esplicito, mai omicidio, mai prelazione). La UAT resta UN container
unico fuori conteggio (ratifica 2026-12-31 immutata). Perche' ora e' possibile:
la coerenza lane e' del gateway (preferLaneInstances mergiato in develop
2027-01-01 mattina, drivex-lane) — due lane attive non si contaminano piu'.

### TIC — censimento chiuso con ricevute (2027-01-01)

censimento completo: si — fonti lette integralmente:

- dev-stack-uat.mjs:1614-1667 — il corpo cmdHosting dev. **OMICIDIO misurato
  :1620** — `for (const n of hostingDevContainers()) docker rm -f`: la
  nascita uccide OGNI fratello webapp-* del gruppo (mutex-1 per costruzione).
- dev-stack-uat.mjs:1659-1664 — **catchall condiviso**: router/service
  `hosting-dev` (nome UNICO per tutti) rule HostRegexp `^[a-z0-9-]+.localhost$`
  prio 10. Sotto coesistenza due container dichiarerebbero lo STESSO router
  traefik: il provider docker fonde i servizi omonimi = round-robin
  frankenstein tra le due shell. Il routing per-lane e' PREREQUISITO della
  coesistenza, non optional.
- dev-stack-uat.mjs:1336-1340 — hostingDevContainers() conta ps -a nel
  gruppo prime-hosting-dev filtrando webapp*.
- dev-stack-uat.mjs:1550-1552 — `hosting stop` rimuove TUTTI i webapp-* dev:
  sotto coesistenza un lane-stop ucciderebbe il frontend dell'ALTRA lane —
  ri-scoping obbligatorio `stop <slug>` + `--all` per pulizia macchina.
- dev-stack-uat.mjs:1555-1563 — status lista container senza nozione slot.
- spec-hosting.spec.mjs:34,135-137 — H5 asserisce esattamente UN dev
  container: il contratto stesso e' da emendare.
- MACHINERY.md:58-120 — §4 documenta mutex-1 e catchall prio 10 (:80-82,
  :92-99) + stop non scopato (:74). Drift doc-vs-code misurato: :105 dice
  "niente API_ORIGIN" ma il codice :1652-1654 passa API_ORIGIN/PB_BE_URL
  lane-aware per il predev i18n (commento :1646-1651) — la doc va corretta.
- misura live 2027-01-01: webapp-compliance Up 14h (1 slot), webapp UAT Up
  13h; lane con checkout fe presente: iam, security, py, rs (+compliance,
  drivex); volume primebrick-lane-src-drivex gia' esistente (sync incrementale).
- prime-hosting-edge.md design v2 :169-172 — "UNO solo: i nomi per-lane
  rendono il mutex enforcement di machinery" — e' la clausola emendata.

### Design TWO-SLOT (derivato dalla ratifica — decisioni esecutive)

1. **Slot law**: `hosting dev <slug>` conta i webapp-* dev esistenti (ps -a,
   il costruttore gia' in uso :1336) ESCLUSO il proprio. >= 2 → RIFIUTO
   esplicito rc!=0 che nomina gli occupanti, uccide niente, suggerisce
   `hosting status`. Il check viene PRIMA del sync (il rifiuto costa zero).
   "Le altre aspettano" = il rifiuto e' il meccanismo onesto di attesa:
   la lane non perde nulla e riprova quando uno slot si libera.
2. **Mai omicidio**: la nascita non rimuove piu' alcun fratello — solo la
   ricreazione del PROPRIO omonimo (rm webapp-<slug> prima di run, stesso
   lifecycle di oggi). Il fossile prime-hosting-dev continua a morire.
3. **Routing per-lane**: ogni webapp-<slug> registra router
   `hosting-dev-<slug>` rule Host(`<slug>.localhost`) prio 15, service
   omonimo. Il 15 batte il catchall legacy (10) dei container pre-wave per
   transizione pulita, resta sotto uat-shell (20) e lane-api (100).
   Il catchall MUORE nella forma nuova: una lane non hostata non serve
   frankenstein — niente risponde, corretto perche' sta aspettando.
4. **Stop scopato**: `stop <slug>` rimuove solo quel container; `stop --all`
   = pulizia macchina esplicita (livello utente); `stop` nudo insegna e
   esce rc!=0 — sotto coesistenza il bare-stop sarebbe omicidio cross-lane.
5. **Status legge gli slot**: occupanti, liberi, eventuali legacy-catchall.
6. **Conteggio = esistenza (ps -a)**, non running-state: un container crash
   -looping brucia risorse peggio di uno sano; l'edge case exited-e-fermo
   si risolve con `hosting stop <slug>`. Conservativo = la legge dell'utente.

### Contratto spec (estensione spec-hosting.spec.mjs)

- H5 evoluto: AL PIU' 2 webapp-* dev, zero fossili.
- H13: ogni webapp-<slug> running porta router per-lane Host(`<slug>.localhost`)
  prio >10 (transizione legacy-catchall) — label inspect = la registrazione.
- H14 SLOT LAW end-to-end: fill a 2 (probe additive adattive, MAI toccare
  container pre-esistenti) → terzo rifiutato rc!=0 + messaggio nomina
  occupanti + zero disturbo post-rifiuto → stop scopato di UNA probe
  (l'altra intatta) → re-entry consentita. Cleanup integrale probe+volumi
  creati dalla spec. INTERLOCK pre-fix: se un container dev esterno esiste
  la fase di creazione NON parte in sicurezza sotto il vecchio machinery
  omicida — RED misurato sulle asserzioni statiche, ledgered onesto.
- H15: `hosting stop` nudo rifiuta e insegna; `stop <slug>` scopato misurato
  nel flusso H14.

### RED — misura pre-implementazione (eseguita in sessione, non distruttiva)

spec-hosting 12/15 RED onesto: H13 rosso (la shell della lane misurata e'
legacy-catchall — rilevato e corretto un pass vacuo nella prima stesura:
il container della lane misurata non ha tolleranza transizione), H14/H15
rossi non-misurabili per interlock (il machinery pre-fix uccide i fratelli
a ogni nascita: qualsiasi creazione probe sarebbe omicidio certo dei
container esistenti — la fase distruttiva non si esegue, la rinuncia e'
il RED onesto). H1-H12 tutti verdi sulla macchina viva = imbragatura
non-vacua provata.

### Implementazione (2027-01-01, in corso — spec RUN-A in esecuzione)

Implementato in dev-stack-uat.mjs (+dispatch dev-stack.mjs):
- HOSTING_DEV_SLOTS=2 + slot-check in cmdHosting dev PRIMA del sync —
  rifiuto rc=2 che nomina gli occupanti, zero disturbo, esclude il proprio
  omonimo dal conteggio (ricrearsi conserva lo slot).
- morte dell'omicidio fratelli: la nascita rimuove solo il proprio omonimo
  + il fossile v1.
- routing per-lane: router/service hosting-dev-<slug> Host exact prio 15.
- stop scopato: bare-stop rifiuta e insegna (rc=1), stop <slug> grazioso su
  assente, stop --all pulizia macchina — con fix del dispatch: `--all` vive
  nei flags del parser, mai in args — rebind in cmdHosting (bug misurato in
  review pre-commit: stop --all sarebbe morto come bare-stop).
- status legge gli slot e bandiera i legacy-catchall.
- vite lane-neutro: doc drift corretto in MACHINERY §4 (API_ORIGIN resta
  per predev i18n, mai proxy).
- banner di morte in testa a infra/docker-compose.fe-lane.yml — la forma
  fossile non portava alcun avviso, drift che inganna le lane.
Doc: MACHINERY §4 riscritta sulla forma nuova, DECISIONS entry 2027-01-01
legge-2-slot registrata (incidente auto-causato e riparato in sessione:
header di sezione Campagna compliance mangiato dal primo edit — ripristinato,
verificato con grep della struttura).

### RUN-A — esito misurato (2027-01-01, 13/15) + contesa multi-attore live

La corsa RUN-A e' stata la prima misura della legge in contesa REALE con
un secondo attore: la security-lane ha creato webapp-security in
concorrenza (pid estraneo, parent non-spec — misurato via Win32_Process)
MENTRE la spec misurava. Anatomia:

- legge dimostrata nei punti che contano: vittima py RIFIUTATA rc=2
  nominando [webapp-iam, webapp-compliance], zero disturbo; stop scopato
  iam chirurgico (fratello compliance intatto); bare-stop rifiutato rc=1
  con zero rimozioni (H15 verde).
- H14 re-entry ROSSA per timeout imbragatura, NON per violazione: il sync
  freddo della vittima py eccede i 600s dell'invocazione (walk seriale
  virtiofs — il debito noto) — il mirror e' sopravvissuto orfano al kill
  del client e ha completato server-side riscaldando il volume lane-src-py.
- razza TOCTOU misurata in carne: due invocazioni concorrenti (spec py +
  security-lane esterna) hanno entrambe visto 1 slot libero e sono
  procedute entrambe — finestra tra slot-check e docker run. Non chiusa
  in questa wave: la legge mediana regge (rifiuto onesto), la razza
  richiederebbe lock distribuito — debito ledgered, candidato design wave
  dedicata. Nel frattempo il coordinamento scritto tra lane e' la rete.
- webapp-security e' nata col VECCHIO machinery (label catchall legacy —
  la security-lane non ha il fix, non ancora committato): classe
  legacy-catchall transitoria come previsto dal design, morira' alla sua
  prima ricreazione post-merge.
- webapp-compliance e' stata fermata dalla compliance-lane stessa durante
  la wave (non dalla spec — la spec tocca solo i propri probe).

RUN-B rilanciata a volumi caldi (sync incrementale = secondi): probe
compliance (primo libero in readdir, non-hosted, volume caldo dal hosting
14h), occupazione mista reale con webapp-security legacy che occupa 1/2 —
la legge misurata nel mondo come e', non in laboratorio.

### RUN-B — GREEN misurato in sessione (2027-01-01, 14/15 — il rosso e' by-design)

Esito integrale: H2-H15 TUTTI VERDI, unico rosso H1 (webapp-drivex assente
— red-by-design: la spec non crea mai la lane misurata, e' territorio
dell'operatore). La danza H14 in occupazione mista reale:

- probe compliance creato -> slot 2/2 (security legacy occupava 1)
- vittima iam RIFIUTATA rc=2 nominando [webapp-compliance, webapp-security]
  — zero disturbo sugli occupanti
- stop compliance scopato -> fratello security intatto (misurato)
- iam ammessa dopo la liberazione — CHI ASPETTAVA E' SERVITO: il meccanismo
  onesto dell'attesa funziona, la terza lane riprova e entra quando muore
  uno dei due
- H15: bare-stop rifiutato rc=1, zero rimozioni

Fisica della spec sotto la legge (ledgered onesta'): H1 e H14 non possono
essere verdi simultaneamente in una casa piena — H1 vuole la lane misurata
presente (1 slot), H14 vuole almeno 1 slot libero per la danza. 15/15 e'
raggiungibile solo con esattamente una lane esterna assente. La prova
finale della wave e' quindi doppia: RUN-B 14/15 + verifica post-nascita
drivex (statica verde incluso H1 + rifiuto a capacita' piena come prova
del 9 della legge vista dall'operatore).

### Prova del 9 end-user (2027-01-01, stack reale — eseguita in sessione)

- webapp-drivex nato col machinery nuovo (sync incrementale 138s su volume
  caldo — il costo freddo resta il debito walk seriale ledgered).
- traefik API live: router hosting-dev-drivex Host(`drivex.localhost`)
  prio 15 enabled — vince sul catchall legacy prio 10 (ancora presente per
  webapp-security, muore alla sua ricreazione post-merge).
- byte per lane DISTINTI misurati attraverso l edge: drivex.localhost sha256
  9d6908b1dd9b62a2 vs security.localhost 25e088acd270fb4a — ogni lane serve
  la propria shell, il frankenstein e morto per la lane col machinery nuovo.
- rifiuto a capacita piena visto dall operatore: hosting dev py -> RIFIUTO
  nominando [webapp-drivex, webapp-security], zero container toccati.
- hosting status: slot dev 1/2 -> occupati con marca legacy-catchall su
  security, UAT fuori conteggio.
La wave e' verde: spec RUN-B 14/15 (rosso solo H1 red-by-design pre-nascita)
+ prova del 9 completa post-nascita.
