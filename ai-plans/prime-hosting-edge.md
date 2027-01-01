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
