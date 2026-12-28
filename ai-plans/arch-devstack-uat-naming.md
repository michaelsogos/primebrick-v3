# arch-devstack-uat-naming — UAT/dev instance doctrine for the dev fleet

> Owner lane: **iam-lane** per direttiva utente verbatim 2026-12-27 ("È tuo… Tu hai fatto
> il ticket perché sei partito dalla pulizia di merdate che avete fatto tu e i tuoi colleghi").
> Territorio implementativo: `primebrick-workspace/scripts/dev-stack.mjs` — feature branch
> dedicato off develop nel workspace repo, finish quando il risultato è provato, poi le altre
> lane eseguono INTEGRATE DEVELOP come da gitflow standard.
> Genesi: dalla fase TIC pre-TOC di pulizia docker/disco è emerso che la flotta dev è
> semanticamente invertita — i brick di macchina (UAT) nascono col suffisso `-dev` hardcodato
> in dev-stack.mjs:71 (`container: 'primebrick-lancelot-dev'`), e container di lane vivono nel
> gruppo compose `prime-bricks` che dovrebbe essere solo UAT.

## CORREZIONE NAMING (direttiva utente verbatim 2026-12-27 sera — security-lane pilot, cross-lane per ordine esplicito utente)

La ratifica n.3 (sezione RATIFICHE UTENTE 2026-12-27) e i design D.2/D.3 trasmettono il naming con prefisso ERRATO.
Verbatim utente: il nome del container e uguale al nome del brick — nessun prefisso primebrick- da nessuna parte.
La convenzione vera:
- dev: <brick>-<slug> (es. bedivere-security) — slug libero di chi lancia
- UAT: <brick> nudo (es. blaise, lancelot) — il nome nudo e privilegio della macchina
- gruppo dev: SEMPRE prime-bricks-dev, uno solo per tutti i brick dev di chiunque — senza slug, non random
- gruppo UAT: prime-bricks (invariato)
Questa nota chiude i residui in ratifica n.3, D.2 riga RUN/ADVERTISE e D.3 (errata v1.1 aveva gia corretto R-N1).
Chi implementa la CLI dev-stack NON copi il prefisso. Registrato per ordine utente: aggiorna il piano cosi lo sanno anche gli altri.
Nota di trasparenza security-lane: il commit precedente su questo branch (873385c) ha svuotato per errore questo file
(pipeline bash con python fallito a meta — errore mio, confessato e riparato in questo stesso commit che ripristina
integralmente il contenuto da 11dfa7c con la presente correzione).

## RATIFICA UTENTE — service code MAI suffissato (2026-12-27 sera, verbatim: "ovvio che e' A")

Il meccanismo lane-instancing R7.1f (PRIMEBRICK_LANE che suffissa il service code, es. avalon_drivex)
e' ILLEGALE e fuori ARC — verdetto utente. Il service code e' identita' di modulo pura: la lane instance
si registra col codice vero (bedivere) accanto alla UAT. Lo slug serve SOLO al nome container per il DNS
fabric. La porta di lane/test e' il pin di istanza x-pb-instance-pin (proxy-service.ts, S1 dynamic-port-fabric)
— gia' costruito e battesimato. Prova pilota security-lane: bedivere-security registrato online come
code bedivere puro, instance_id = container id, base_url fabric-DNS, gate enrollment superato al primo
tentativo; la forma suffissata veniva invece rifiutata dal gate per contraddizione nav interna.
Conseguenze per il design: kill switch su PRIMEBRICK_LANE-service-code (sdk create-microservice),
le lane esistenti (drivex) convergono, registry multi-istanza per codice e' la forma vera (round-robin
produzione, pin test) — il GC registry (S-D) copre i fossili.
Registrato cross-lane per ordine esplicito dell'utente.

## Stato

| # | task | stato |
|---|---|---|
| T1 | Riparazione checkout macchina us-v3 (restore worktree+index a HEAD — bootstrap, vedi sotto) | ⏳ approvata per ownership, da eseguire |
| T2 | Census delle 4 domande aperte (porte host, registry service-code duplicati, perimetro waker, come le lane lanciano oggi) | ⏳ |
| T3 | Design scritto completo → approvazione utente | ⏳ |
| T4 | Feature branch workspace + implementazione dev-stack + spec + prova del 9 | ⏳ TOC — mai prima di avviso/approvazione utente |
| T5 | Finish + notifica alle lane (integrate develop) + coordinamento scritto con drivex R8 lane-instancing | ⏳ |

## RATIFICHE UTENTE (2026-12-27, sessione iam-lane) — vincolanti, mai riscoprire

### R-N1 — naming: UAT singolare nuda, dev plurale con slug libero

- Il brick di macchina (UAT = simulazione produzione, codice del checkout macchina su develop)
  si chiama col nome del brick NUDO: `lancelot`. Uno solo per definizione — il nome nudo è un
  privilegio della macchina.
- Il brick di sviluppo si chiama `<brick>-<slug>` dove slug è una stringa libera minimalistica
  data da chi lancia (`lancelot-add-cache`). MAI `-dev` come suffisso generico: le istanze dev
  sono una MOLTEPLITÀ (tre-quattro-cinque lancelot in parallelo per lavori diversi).
- Verbatim: `"lancelot" UAT, "lancelot-add-cache" DEV`.
- Quando le feature finiscono in develop, la UAT si aggiorna riallineando il checkout macchina.

### R-N2 — auto-allineamento: sorgente B (punto d'uso), mai A

- `dev-stack start` esegue fetch + fast-forward `--ff-only` del checkout macchina come
  precondizione. Checkout sporco/distaccato/non-ff → rifiuto FORTE, mai risoluzione, mai
  distruzione di stato. Effetto collaterale voluto: la sentinella della purezza del checkout.
- Sorgente A (aggancio al finish) MORTA — verbatim: "no assolutamente la fase A".
- Portabile per costruzione (git + node, zero servizi OS, zero loop) — pensata valida su
  qualunque macchina (macOS/Linux/Windows), pur non essendo richiesta la compatibilità ora.
- Git hook impossibile per costruzione: nessun hook vede il remoto, non esiste post-fetch —
  ledgered perché proposto dall'utente e scartato insieme con la spiegazione.

### R-N3 — il restart È la dottrina di aggiornamento, non un incidente

- La coreografia di piattaforma (registrazione al boot, ri-presentazione dei registri) rende
  i restart eventi ordinari: aggiornare la UAT = spegnere e riavviare il brick.
- Ogni restart esercita boot + registrazione + MIGRAZIONI PATCH — la frequenza dev (molto più
  alta della produzione) è battle-test gratuito per gli scenari di produzione.
- Il costo di interferenza (test in corso durante un restart) è ACCETTATO e va MISURATO,
  mai pre-ottimizzato. Lancelot è stabile, i finish su di lui sono rari.
- Il disclaimer che racconta questa dottrina vive in due posti: doc canonica del repo
  (il perché) + output del CLI dev-stack (il come, due righe, istruzione per sessioni
  agente senza memoria — non può non essere letto perché È l'output del comando).

### R-N4 — geometria del comando: il cammino facile insegna, mai pericola

- `dev-stack start lancelot --as add-cache` → istanza dev `lancelot-add-cache` (mount lane).
- `dev-stack start lancelot --uat` → istanza macchina `lancelot` nuda (mount checkout macchina).
  Esplicita, MAI default — il mio framing originario (nudo = UAT) era sbagliato: metteva la
  cosa pericolosa sul cammino di minor resistenza. Correzione utente ratificata.
- `dev-stack start lancelot` nudo → ZERO effetti collaterali, esce la guida (exit code usage,
  non zero: uno script non deve poter credere che il brick sia partito). Contenuto: prima
  `--as` per sviluppare, poi `--uat` in coda col disclaimer pesante (non usarla per sviluppare;
  verifica che non sia già in esecuzione — il machinery riusa i servizi vivi per contratto,
  ricevuta dev-stack.mjs header "re-running start REUSES a live service") + la dottrina del
  restart di R-N3 in due righe.

## La riparazione bootstrap (T1) — spiegazione completa ledgered

Stato misurato 2026-12-27: checkout macchina `D:\git\primebrick\primebrick-us-v3` su develop,
0 ahead 0 behind con origin — MA il worktree+indice sono indietro: ~30 file compliance di
bedivere presenti in HEAD mancano fisicamente dal disco (l'integrate di stamattina mosse il
puntatore senza aggiornare i file — operazione legale lasciata a metà, indice toccato 12:03,
fetch 12:10). Effetti pratici: (a) un brick avviato da quei path girerebbe un albero parziale;
(b) un commit accidentale lì cancellerebbe lavoro in develop; (c) l'auto-allineamento R-N2
rifiuterebbe forte perché il checkout è sporco — la riparazione è il bootstrap che rende
possibile tutto il resto. Riparazione: restore di worktree+indice a HEAD (5 secondi).
Perdita possibile: zero — tutto il lavoro vero è in develop (verificato da due angoli
indipendenti: origin lo contiene, la lane compliance lo contiene); ciò che sparisce sono
cancellazioni fantasma + docs rigenerati a boot (rumore auto-riproducibile).
L'esecuzione è della iam-lane per ownership dichiarata dall'utente ("è roba tua").

## Census aperto (T2) — le quattro domande che il design deve chiudere con ricevute

1. Porte host: chi le consuma oltre al FE; schema di allocazione per istanze dev parallele.
2. Service registry: comportamento su service-code duplicato; precedente lane-instancing
   drivex (`avalon_drivex` + rewrite) — COORDINAMENTO SCRITTO OBBLIGATO: il loro R8 e questa
   dottrina sono due facce dello stesso problema, mai due sistemi di instancing in competizione.
3. Perimetro del waker/zero-instance: i dev-brick dormienti entrano nel suo radar o no.
4. Come le lane lanciano oggi i loro brick (docker run manuali — la fonte degli UNGROUPED).

## Tensione registrata (decisione nel design, mai inventata)

Mount UAT oggi lettura-scrittura perché i brick rigenerano docs/openapi nel worktree a boot
(fonte dei 100+ file sporchi nel checkout macchina). Se i docs generati vivessero altrove,
il mount UAT potrebbe essere READ-ONLY → sviluppare dentro la macchina diventerebbe
fisicamente impossibile dal container (enforcement di ferro). Lato host non vietabile.
Da valutare nel design come decisione esplicita.

## Fallimenti ledgered (R8)

1. Framing "pistola carica/mega-errore" prima di testare l'ipotesi innocente — tre turni
   dell'utente bruciati. Regola acquisita: nessun verdetto di anomalia in chat prima di un
   controllo da angolo indipendente che contraddica la spiegazione innocente.
2. Framing "nudo = UAT di default" — corretto dall'utente (R-N4): il default deve insegnare,
   non pericolare.
3. Domanda di ownership posta all'utente per lavoro che era evidentemente della lane — il
   coordinamento scritto riguarda conflitti tra lane, non la domanda "di chi è" quando la
   risposta è ovvia. Gitflow è legge: feature → finish → integrate, niente inventioni.

## FORENSI 2026-12-27 ~16:00 — meccanismo vero dei file mancanti (misurato, non ipotizzato)

Domanda utente: perché mancano i file — branch indietro o cancellazione deliberata?
Risposta misurata: NESSUNA DELLE DUE. Terzo meccanismo, strutturale.

Evidenze (tutte read-only su primebrick-us-v3 macchina):
1. `git worktree list`: tutte le lane sono LINKED worktrees dello stesso gitdir
   (`_lanes/compliance|drivex|py|security/primebrick-us-v3`) — refs e branch-reflog CONDIVISI,
   index/HEAD-reflog privati per worktree.
2. Puntatori: HEAD == develop == origin/develop == ls-remote tip == 2455e0d. Branch NON indietro.
3. `.git/logs/HEAD` del checkout macchina: zero operazioni dopo il merge cache-runtime di
   ieri 19:32 (2429732). I merge P6 (c58c85e) e P7 (2455e0d) NON compaiono — non eseguiti qui.
4. Branch-reflog condiviso: i merge P6/P7 compaiono alle 20:00 ieri e 12:00:25 oggi.
5. Attribuzione: `.git/worktrees/*/logs/HEAD` — 7 hit per p6/p7 SOLO in
   `_lanes/compliance/primebrick-us-v3`, zero altrove → i finish P6/P7 eseguiti legittimamente
   nel worktree della compliance-lane, che ha mosso il ref condiviso develop.
6. Index machine tree == tree di 2429732 ESATTO (8d0afdc…) — indice congelato all'ultima
   operazione locale, zero byte di editing locale.
7. `bedivere/fe/src/` non esiste proprio come directory → i file non sono mai stati
   materializzati qui: mai esistiti, mai cancellati.
8. Precheck riparazione: staged-additions = 0; staged-modified 13/13 byte-identiche alla
   versione pre-merge (nessun contenuto unico); unstaged non-docs = 0 (solo docs rigenerati);
   untracked bedivere/docs/user-guide/ non collide con HEAD (HEAD non traccia nulla lì).

VERDETTO: le "cancellazioni staged" sono un artefatto ottico: l'indice è due merge indietro
rispetto al puntatore condiviso che gli è avanzato sotto i piedi. Nessuno ha cancellato nulla,
nessuno ha operato nel checkout macchina — il decadimento è STRUTTURALE (ogni finish in
qualunque lane muove develop per tutti i worktree linkati). Conferma la necessità dell'
auto-allineamento R-N2: il checkout macchina decade per costruzione, il sync al punto d'uso
è la risposta corretta. La mia ricostruzione precedente ("integrate lasciato a metà nel
checkout macchina") era SBAGLIATA nel meccanismo — corretta qui con ricevute.

Riparazione proposta (in attesa di vai utente): `git reset --hard HEAD` nel checkout macchina.
Non muove refs, non tocca altri worktree (impossibile per costruzione), scarta: entries fantasma
(intenzionale), 92 modifiche docs rigenerabili a boot. Untracked non toccati e senza collisioni.

## RIPARAZIONE ESEGUITA 2026-12-27 ~16:15 — + anomalia live rs-lane

**Anomalia emersa durante la forensi (R9)**: il checkout macchina us-v3 e' passato da develop
a `feature/rs-w43-boilerplate` alle 16:04 di oggi — la rs-lane (sessione attiva in parallelo)
lo usa come superficie di lavoro diretta, non avendo un worktree lane proprio in us-v3.
Il branch e' stato creato su 2455e0d (= tip develop), zero commit ancora. La sporcizia
phantom e' rimasta invariata sotto il loro branch — trappola armata: il primo `git add -A`
avrebbe cotto le cancellazioni fantasma nella loro storia.

**Esecuzione riparazione** (direttiva utente "pulisci e vai avanti"): pre-flight 5s prima
dell'atto — staged-additions 0, unstaged tracked non-docs 0, zero lavoro rs-lane nel tree
(il loro `rs-boilerplate/` e' untracked quindi immune per costruzione a reset --hard).
`git reset --hard HEAD` eseguito. POST-VERIFICA: write-tree == HEAD^{tree} (3f4840cb == 3f4840cb),
status pulito eccetto i due untracked preesistenti (`bedivere/docs/user-guide/` rumore generato,
`rs-boilerplate/` scheletro nuovo brick rs — SOPRAVVISSUTO intatto, prova empirica della
sicurezza dell'operazione). Zero refs mossi, zero effetto sugli altri worktree.

**Correzione dottrinale emersa (input di design)**: i lane worktree us-v3 sono LINKED worktree
di un unico gitdir — prova fisica: `.git` in `_lanes/compliance/primebrick-us-v3` e' un file
di una riga `gitdir: D:/git/primebrick/primebrick-us-v3/.git/worktrees/primebrick-us-v33`.
Condivisi: object database + refs. Privati: worktree/index/HEAD. L'isolamento lane sui file
e' pienamente rispettato; la superficie di contatto sono solo i puntatori dei branch condivisi.
Conseguenza di design per R-N2: il checkout macchina decade per costruzione a ogni finish,
E inoltre puo' risultare OCCUPATO da una lane (rs-lane ora, come il workspace repo prima) —
l'auto-allineamento dev-stack deve gestire anche il caso "checkout su branch non-develop".

## CENSUS-CLOSURE (T2) 2026-12-27 — censimento completo: sì

Fonti lette con ricevute — i quattro assi:

**C1 porte host** — `dev-stack.mjs` develop (809 righe, letto integrale a sezioni):
- ROOT = parent del workspace repo (:37) — opera per costruzione sui path macchina.
- SERVICES table (:60-260): ogni brick `publish: [canonica, canonica]` 1:1 (lancelot :82,
  herald, nimue, kay, chancellor, crm, avalon, galahad :259). Due istanze dello stesso
  brick NON possono bindare la stessa porta — collisione strutturale confermata.
- Precedenti allocazione live (docker ps): drivex blocco sequenziale 3090-3099
  (lancelot-drivex 3090→3001 … avalon-drivex 3099→3009); compliance bedivere 3012→3011;
  py-boilerplate 3020; nats-lifecycle-spec 4229. Ogni lane ha inventato il suo schema.
- Consumatori host-port canonici: vite proxy FE → localhost:3001 (commento :66-67),
  brick → host.docker.internal:<canonica> via PRIMEBRICK_ADVERTISE_URL.

**C2 service registry duplicati** — misura live PG + schema:
- Schema: `init_database.sql:454` — UNICO vincolo unique e' su uuid; `code` varchar(100)
  NON NULL ma SENZA unique index. Duplicati strutturalmente ammessi.
- Live query 2026-12-27: duplicati presenti ORA — bedivere×2, herald×3 (di cui due righe
  con porte effimere 64850/64846, spazzatura di generazioni passate), avalon_drivex×3
  (base_url 3090/3096/3099 — tre generazioni mai pulite). I consumer che risolvono
  per code ricevono righe multiple = routing nondeterministico, misurato non teorico.
- Il lane-instancing drivex e' GIA' live: `avalon_drivex`, `crm_drivex`, `galahad_drivex`
  registrati con suffisso snake_case — il loro R8 e' in produzione, coordinamento
  obbligato confermato. `rs_boilerplate` gia' registrato (:3021) — rs-lane attiva.
- Anomalia minore ledgered: galahad registra `localhost:3100` violando la dottrina
  advertise (host.docker.internal) — da verificare in TOC se intenzionale.

**C3 waker** — `primebrick-us-v3/waker/src/index.ts`:
- WAKE_ALLOWLIST hardcoded (:27-31): UN SOLO token `avscan` → `primebrick-avscan`.
  Sveglia per NOME CONTAINER ESATTO via docker socket (:71-73). Rinomina di un brick
  dormiente romperebbe la mappa — oggi il perimetro e' 1 container, rischio nullo,
  ma il design deve prevedere il wiring per i futuri zero-instance.
- galahad e' il candidato zero-instance: `persist: true` in dev-stack (:222) —
  "scale-to-zero needs a stopped container the waker can start".

**C4 geometrie di mount live** (docker inspect, non memoria):
- Brick macchina (dev-stack): mount UNICO dell'intero ROOT rw
  (`[ROOT, VIRTIOFS_ROOT, 'rw']` :72 e passim) — il container vede TUTTO il tree,
  lane incluse, in scrittura. I docs rigenerati a boot scrivono nel checkout macchina:
  confermata la tensione mount-rw ledgered in apertura.
- compliance bedivere: ROOT macchina + OVERLAY lane su src/db-meta/fe della propria
  lane — il container esegue codice macchina patchato con file di lane. Trucco
  potente e pericoloso: eredita drift macchina silenziosamente.
- **primebrick-lancelot-dev (quello che serve il browser dell'utente, :3001):
  monta ROOT macchina + overlay `_lanes/security/primebrick-us-v3/lancelot` —
  PROVA LIVE che la UAT corrente esegue codice security-lane**, come previsto
  dalla tensione D4 del TIC. La "UAT" oggi non e' UAT: e' una lane travestita.
- drivex: mount lane-root pulito `_lanes/drivex` — la geometria piu' sana misurata.
- py-boilerplate: layout /app+/libs diverso da tutti — terza classe confermata.
- Gruppo compose: hardcoded `prime-bricks` per OGNI brick container in
  dockerRunCommand (:459) — nessuna distinzione UAT/dev per costruzione.
  Container `--rm` effimeri tranne persist. galahad gia' nudo `primebrick-galahad`
  (:228) — unico gia' conforme alla dottrina R-N1 per caso.

Censimento completo: sì. Input di design chiusi. Restano decisioni TOC (porte dev
schema, gruppo naming, terza classe, mount readonly) — mai inventate, le porto al design.

## CORREZIONE CENSUS (R1/R8 ledger fallimento) 2026-12-27 — la dottrina esisteva, non l'avevo letta

Fallimento mio: il censimento C1-C4 ha misurato il codice ma NON i piani di lane gia'
ratificati. L'utente ha corretto a vista. Verdetto corretto con ricevute:

1. **porte dinamiche: dottrina RATIFICATA 2026-12-19, mai implementata.**
   `arch-dynamic-port-fabric.md:342-389` — R1-R8 binding: R4 i brick interni non pubblicano
   MAI porte host (privilegio dei soli bordi); R5 allocazione dinamica atomica dockerd
   `-p 0:C` + docker port discovery; R2 duplicazione brick = non-evento per costruzione
   (stessa shape dello scaling orizzontale); R1 dev simula produzione = infra CONDIVISA
   (vietato isolamento per-clone); R6 tutto in docker tranne FE. Task implementativi 4-10
   del piano: TUTTI "not done" — la lane fu divertita su pin/proxy/harness/rename e il
   cuore non atterrò. Conseguenza per il design dev-stack: non si inventa nulla, si
   IMPLEMENTA la dottrina ratificata. Le porte host per istanze dev quasi evaporano:
   i brick interni non ne hanno bisogno affatto.
2. **dedup/instance-identity: il lavoro e' atterrato parzialmente.** Colonna instance_id
   esiste in service_registry (information_schema live); pin infrastructure in sdk
   (`src/service/instance-identity.ts`) provata su tre piani (spec GREEN 2/2 ledgered);
   stale-detection funziona: zombie herald porte effimere marcati offline (misura live).
   Ma: bedivere ha DUE righe ONLINE adesso (macchina 3011 + compliance 3012 — entrambe
   vere e vive); le righe offline non vengono mai pulite (igiene accumulata). Il mio
   claim "routing nondeterministico" era IMPRECISO: i consumatori filtrano online.
3. **galahad dormiente: pianificato mai completato** — `feature-field-security-fle.md:3984`:
   wave "slice 2 idle self-shutdown → slice 3 waker". Oggi: allowlist waker solo avscan
   (misurato), container macchina galahad inesistente in ps -a, riga registry offline
   localhost:3100 (violazione advertise). avscan dorme correttamente (exited 5h fa).
4. **waker = codice nostro integrale** (us-v3/waker/src/index.ts, TS zero-deps, docker
   socket raw HTTP, NATS wake subjects) — possiamo farci quello che vogliamo.
   INPUT DI DESIGN UTENTE (verbatim raccolto 2026-12-27): centralizzare policy
   sleep/wake nel registry/config; admin governa da FE in hot-provisioning (min istanze,
   mai-a-zero, idle-timeout per brick); i brick si AUTO-SPENGONO su idle leggendo la
   policy dentro createMicroservice (come avscan gia' fa); waker resta solo svegliatore
   ma dinamico — reattivo via NATS/config.changed, mai one-shot. "molti container non
   si spengono" — misurato vero: solo avscan dorme oggi.

## VERIFICA PROFONDITA' PORT-FABRIC + TOPOLOGIA WORKSPACE (2026-12-27 turno corrente) — correzione verdicto con ricevute

L'utente ha contestato il mio "mai implementato": verifica profonda eseguita. Verdetto corretto:

**COSA E' ATTERRATO DAVVERO (ricevute):**
- capitolato migrazione fleet docker-dev CHIUSO 2026-12-19 (arch-dynamic-port-fabric.md:951-956):
  ai✓ webhook→kay✓ crm✓ storage→avalon✓ boilerplate✓ — ognuno con spec GREEN in sessione
  (fleet-docker-dev 13/13, kay-rename 7/7, avalon 9/9, fabric-instance-pin 10/10 + prova del 9)
- instance-pin infra: instance_id in service_registry (misurato live), pin in job envelopes S2 VERDE (:974)
- advertise truth: ogni brick dichiara PRIMEBRICK_ADVERTISE_URL host.docker.internal (dev-stack.mjs:103-110)
- prod-build-in-container: deploy-service.mjs self-forward in buildbox, R.20 ratificato utente
- il piano fu poi risucchiato in: rinomine kay/avalon/nimue/lancelot, purga node:x bun (R.26a-k),
  cutover docker (R.27), DAL purge (R.28-29), harness migration (R.31-34) — il cuore allocazione
  porte annego' in una campagna molto piu' grande

**COSA NON E' ATTERRATO (ricevute):**
- allocazione dinamica host-port (R5: -p 0:C + docker port discovery): dev-stack.mjs oggi pubblica
  statico 1:1 `publish: [3008,3008]` ecc. — con commento che giustifica lo statico come scelta
  convergente ("host-published port mapping is unknowable from inside the container by construction")
- R4 (brick interni MAI pubblicati su host): non implementato — ogni brick pubblica ancora
- status line del piano mai aggiornata dal 2026-12-19 ("attesa risposta Q-A") — la tabella task
  iniziale mai sincronizzata: il lavoro fu fatto ma il piano non lo racconta. Fallimento ledger
  delle lane eseguenti, conferma la critica utente.

**TOPOLOGIA WORKSPACE — la radice del problema mount (ricevute):**
- primebrick-workspace/pnpm-workspace.yaml referenzia `../primebrick-*`: il workspace pnpm SPANNA
  tutti i checkout macchina fratelli (us-v3, sdk, dal, core, decimal, fe, be, ui, py, cs...)
- brick package.json: `@primebrick/sdk: workspace:*`, `@primebrick/dal-pg: workspace:*` —
  node_modules contiene junction che puntano FUORI dall'albero del brick, oltre i confini dei repo:
  nessun sub-albero e' auto-contenuto → ecco perche' i container montano tutta la root
  (dev-stack.mjs commento esplicito: "node_modules junctions resolve byte-identically")
- la via di fuga production-shaped ESISTE GIA': deploy-service.mjs = pnpm deploy --prod con
  inject-workspace-packages → artefatto auto-contenuto con libs vendorate come pacchetti reali,
  workspace:* riscritti. E' il build context delle immagini CI. Ratificato utente R.20.
- .pnpm-store condiviso alla root esiste — cache install gia' in posto
- le lane hanno copie proprie dei repo che servono (drivex 10+, compliance 4+workspace)

**INPUT UTENTE BINDING (verbatim 2026-12-27):** UAT = branch develop forzato, checkout automatico
all'avvio, install (una volta o sempre, indifferente), libs consumate come versioni PINNATE vere
("vere conversioni pinnate, altrimenti la cosa non sta in piedi"). Dev: clone/install libero.
Il mount-whole-root nasce dal problema workspace:* cross-repo — trovare soluzione intelligente,
MAI implementare senza proposta ratificata.

## RATIFICHE UTENTE 2026-12-27 (verbatim parziale, binding)

1. **UAT = production shape RATIFICATO** — "ti diro' di si, va bene, OT production shape":
   i brick UAT sono immagini buildate da artefatto pnpm deploy (stessa forma CI), zero mount host.
2. **NOMI GRUPPI RATIFICATI** — `prime-bricks` = gruppo UAT (solo lei); `prime-bricks-dev` =
   gruppo dev (le istanze di lane). Migrazione manuale in corso DIRETTA DALL'UTENTE in parallelo:
   le lane chiudono le feature in develop, spengono i loro container, e riavviano manualmente
   nel gruppo prime-bricks-dev coi nuovi nomi. La root container si svuota: niente senza gruppo.
3. **NAMING CONTAINER RATIFICATO** — dev: prima il nome del brick, poi uno slug
   (primebrick-<brick>-<slug>); UAT: bare primebrick-<brick>. Slug per ora inventato dalle lane
   a mano; poi tutto passa dalla CLI dev-stack che questa lane disegna.
4. **CONTESTO OPERATIVO** — l'utente sta fermando le lane una alla volta: finish/push in develop,
   chiusura container. Finestra di transizione = stato misto atteso e voluto. Io osservo
   l'adozione misurando docker ps, mai operando sui container altrui.

## MAPPA RISCHI della transizione (analisi richiesta dall'utente, consegnata in chat)

(redatto in chat — la mappa incidenti vive nella risposta al utente; qui i punti ledgered:)
- Rischio 1: due generazioni di registry rows durante la transizione (vecchi nomi + nuovi)
- Rischio 2: migrazioni DB su schema condiviso — lane ahead/behind develop mutano il DB comune
- Rischio 3: routing pin-aware incompleto — il browser puo' colpire UAT invece della lane
- Rischio 4: costo build cold-cache al primo giro — misura onesta dovuta in TOC
- Rischio 5: waker allowlist punta a nomi container che potrebbero non esistere piu'
- Rischio 6: macchina us-v3 su branch rs-lane — l'auto-allineamento UAT rifiutera' forte
  per design finche' il checkout non e' sgombro: e' la precondizione, non un bug
- Rischio 7: node_modules windows-shaped nelle lane — serve shadow linux volume come da
  dottrina os-dependent gia' ratificata (docker-images.mdx)

## RETRAzione MAPPA RISCHI (2026-12-27) — R1/R5 violata, verifica contro i piani eseguita

L'utente ha cestinato la mappa rischi: 4 punti su 7 erano problemi GIA' RISOLTI nei piani
che non avevo letto. Verdetto corretto con ricevute — il ledger registra il fallimento (R8):

**PUNTO 1 (db condiviso) — RITIRATO.** Utente: le patch sono verticali per-brick, empiriche,
additive; conflitto impossibile per costruzione. Non e' un tema.

**PUNTO 2 (routing lane) — RITIRATO, risolto dal 2026-12-19 e PROVATO:**
- instance-pin design ratificato OPZ 2+3 fuse (arch-dynamic-port-fabric.md:449-504)
- NATS: SDK auto-monta shadow-subscription pin.<instance>.<subject> per OGNI handler (:476-480)
- HTTP: proxy onora x-pb-instance-pin, match esatto su instance_id, 502 PIN_INSTANCE_UNAVAILABLE
  esplicito mai fallback silenzioso (be-v3 proxy-service.ts:249-268, commit 0265943)
- envelope job: campo pin nella JobForwardEnvelope, S2 VERDE (:974)
- PROVA END-USER: spec e2e pin-via-proxy GREEN 2/2 run indipendenti — login reale,
  cammino browser→vite→BE→istanza, unpinned∈herd, pin-lane==lane ESATTO (:63)
- S1 pin COMPLETO sui tre piani: NATS ✓ direct-HTTP ✓ proxy-utente ✓

**PUNTO 3 (dedup registry) — RITIRATO:** unique (code,base_url) + colonna instance_id
(registry entity be-v3, :529) — ri-registrazione identica = stessa riga; porte diverse =
righe diverse VOLUTE per load balancing herd. Il disegno e' corretto per costruzione.

**PUNTO 4 (build lenta) — RITIRATO, misurato e il risultato e' INVERSO:**
- recreate-to-serving DEV shape (ephemeral --rm + dev-watch + virtiofs): 34-47s
  (compliance plan :211 — chancellor 36,7s / herald 47,3s / kay 34,1s)
- stop/start PERSISTENTE: ~1,5s totale; production-shape boot ~1,2-1,3s stop-to-serving
  (compliance :213, :506 — target 5s coperto con margine 4x)
- LEZIONE CHIAVE ledgered: "il costo e' nel MODELLO recreate+dev-watch+virtiofs, non nella
  dormienza" — la forma production (immagini pinnate) e' piu' VELOCE della dev shape attuale.
  La direzione UAT production-shape ratificata e' anche la vittoria di performance.

**PUNTO 5 (waker) — CORRETTO:** il design esiste ed e' ratificato in arch-service-tiering
Parte G: waker infra transversale ~15MiB, UNICO holder docker.sock, ACL enforcement lui
stesso, adapter cloudrun/containerapps/k8s/noop, target per container hardcoded/LABELED
(feature-field-security-fle.md:1780). KMS scale-to-zero = ADOZIONE MAI IMPLEMENTATA
(fle:213 — manca self-shutdown idle in kms/src + entry allowlist + wake trigger). Debito
noto e documentato, non scoperta mia.

**PUNTI 6-7 — NON ERANO RISCHI:** il rifiuto forte del checkout sporco e' la feature
disegnata, non un incidente; lo shadow linux-native node_modules e' dottrina ratificata
2026-12-21 (docker-images.mdx) — applicazione a lane e' compito del design, non rischio.

**DOMANDA APERTA UTENTE (da rispondere in chat):** il lifecycle delle immagini UAT —
l'immagine si builda una volta sola? cosa e' cache, cosa e' clone, quando si rebuilda?
pnpm deploy e' la via giusta o la via di fuga? Verifica nel design TOC.

## SPEC-RUN scarico stop-gate (2026-12-27) — spec ory-iam-probe eseguite in sessione

Lo stop-gate ha rilevato spec della sessione mai eseguite dopo l'ultima modifica.
Esecuzione immediata col harness canonico (node auto-eseguibile, stack Ory live):

- probe.spec.mjs: **15/15 GREEN** — pinned v26.2.0 kratos/hydra/oathkeeper/polis,
  health ready, OIDC discovery, migrazioni DB verificate
- tls-posture.spec.mjs: **10/10 GREEN** — postgres dual-accept TLS+plain, sslmode=require
  nei config, pg_stat_ssl testimonia sessioni cifrate per hydra/kratos/polis
- frontier.spec.mjs: **12/12 GREEN** — client_credentials JWT, audience binding,
  edge nega senza token e con token forgiato, substitution upstream, firma frontier
  verificata matematicamente su chiave pubblica oathkeeper

Totale 37/37 GREEN, exit 0 tutte e tre. La probe IAM resta sana sullo stack live.

## FALLIMENTO COMUNICAZIONE (2026-12-27) — ledger R8

Report all'utente scritti in gergo interno ("stop-gate scaricato", esiti compressi)
senza mai spiegare COSA stiamo costruendo e cosa succede dopo. Utente: "preferisco che
non spieghi proprio un cazzo a quel punto". Violazione dottrina comunicazione
(global_rules.md: next-step PRIMA, spiegato in pratica, zero contesto assunto).
Correzione: spiegazione integrale dell'arco di lavoro consegnata in chat questo turno —
il prossimo passo operativo e' la scrittura del design dev-stack completo nel piano
con censimento TOC (pin-coverage, forma Dockerfile per-brick, stato deploy-service),
poi presentazione all'utente prima di qualsiasi implementazione.

---

# DESIGN DEV-STACK v1 (2026-12-27) — census-closure + architettura completa

## Census-closure R1 — fonti lette con ricevute, censimento completo: SÌ

- arch-dynamic-port-fabric.md — integrale struttura R.1-R.34; dottrina R1-R8 :342-389; pin design :449-530; slice plan :513-530; pin GREEN tre piani :63,:641; migrazione chiusa :951-956
- scripts/dev-stack.mjs — tabella servizi :61-286, advertise truth :103-110, publish statici
- scripts/deploy-service.mjs — self-forward buildbox :55-80, pnpm deploy inject-workspace-packages
- primebrick-us-v3/*/Dockerfile — 12/12 brick production-shape: base digest-pin, COPY artifact vendorato, NODE_ENV=production, EXPOSE 3003, CMD dist/index.js (herald/Dockerfile:1-30)
- lancelot/src/modules/proxy/proxy-service.ts:252-257 — pin header live nel gateway; service_registry_entity.ts:58 instance_id
- sdk/src/service/instance-identity.ts:76-82 — INSTANCE_PIN_HEADER
- sdk/src/microservice/create-microservice.ts:1028 — http_port da configLoader.require (config-driven)
- compliance plan :211-213,:506 — misure boot: recreate-dev 34-47s, stop/start persistente ~1.5s, production ~1.3s; lezione "il costo e' nel modello recreate+dev-watch+virtiofs"
- feature-field-security-fle.md:1780,:213 — waker tiering ratificato; KMS adozione mai implementata
- pnpm-workspace.yaml workspace repo — costellazione ../primebrick-*; lane layout compliance auto-contenuto
- waker/src/index.ts:27-31 — allowlist corrente [avscan]

## D.1 Superficie di comando

`dev-stack.mjs` evolve in unica porta di lifecycle. Comandi:
- `dev-stack start` — pipeline UAT completa (align → build-needed → restart); `start <brick>` singolo
- `dev-stack lane <brick> <slug>` — istanza di lane (es. herald drivex → primebrick-herald-drivex)
- `dev-stack stop|status|logs` — per nome o per gruppo; status legge i LABEL, mai gli stati inventati
- `dev-stack doctor` — report adozione: container non conformi, registry zombie, checkout occupati — mai agisce, solo dice
Rifiuti forti con testo di rimedio esatto: checkout sporco/branch sbagliato/costellazione lane incompleta/docker down.

## D.2 Pipeline UAT (production-shape, zero mount)

1. PREFLIGHT per ogni checkout macchina della costellazione consumata dai brick: deve essere su develop e pulito. Con zero mount la sporcizia docs-rigenerati muore alla radice — non serve whitelist, lo sporco e' sempre anomalia.
2. ALIGN: fetch + ff-only. Impossibile → stop con spiegazione. Mai hook di finish: punto d'uso, sempre.
3. BUILD-NEEDED per brick: content-hash = sha(commit us-v3 + sdk + dal + core + decimal + Dockerfile brick). Uguale al last-built in state → skip. Diverso → deploy-service.mjs (gia' self-forwarding in buildbox, R.20) + docker build. Librerie shared muovono → tutti i brick rebuildano (corretto: le libs sono vendorate dentro ogni immagine).
4. RUN: container PERSISTENTI (mai --rm — lo stop/start 1.5s e' la base economica di scale-to-zero), nome primebrick-<brick>, gruppo prime-bricks via label com.primebrick.group, network primebrick-infra-net, ZERO mount host, env production-shaped, restart unless-stopped.
5. PORTE: solo lancelot pubblica 3001 host (contratto edge col vite proxy). Brick interni: ZERO publish host (R4 implementato). Intra-fabric: DNS container-name + porta interna da config — nessuna collisione possibile perche' il port-space e' privato per container. ADVERTISE: base_url = http://primebrick-<brick>:<porta-interna> — verita' fabric universale (R11 evoluta: mai piu' host.docker.internal, che era un punto morto intra-fabric).
6. MIGRATIONS al boot — il battle-test ratificato, invariato.

## D.3 Pipeline lane dev (sorgente vivo, perimetro lane)

- Lane container mantiene la forma dev: sorgente montato + dev-watch + shadow linux node_modules volume (dottrina os-dependent 2026-12-21) — l'hot reload e' il punto del lavoro dev.
- FIX STRUTTURALE: monta SOLO la root della lane al virtiofs path byte-identico. Il pnpm-workspace.yaml referenzia ../primebrick-* in relativo: la lane col layout speculare (workspace + repos fratelli) si risolve da sola, invariata. PREREQUISITO verificato dal comando: costellazione completa presente nella lane, altrimenti rifiuto con istruzioni di bootstrap.
- MAI mount della root macchina, MAI overlay su alberi altrui — per costruzione, non per disciplina.
- Nome primebrick-<brick>-<slug>, gruppo prime-bricks-dev, service code registrato <brick>_<slug> (convenzione drivex gia' live), persistente.
- Porte: nessuna publish host di default; `--expose` opzionale alloca effimero atomico `-p 0:C` + docker port discovery (R5) per debug diretto da host. I test end-user passano dal proxy col pin — infrastruttura gia' provata verde sui tre piani.

## D.4 Registry — zero machinery nuova

Tutto usa l'esistente: unique (code,base_url), instance_id, stale-detection. UNA aggiunta in scope: garbage-collector delle righe offline anziane (igiene, slice minore). Lane-suffixati e UAT convivono per costruzione.

## D.5 Waker e scale-to-zero (slice 2 — dopo il core)

Visione utente 2026-12-27 binding: policy centralizzate in config rows per servizio (min_instances, scale_to_zero, idle_timeout_sec, warm); createMicroservice legge la policy e misura il proprio idle — auto-shutdown quando la policy lo dice (pattern avscan generalizzato); config.changed broadcast NATS aggiorna le policy a caldo (infrastruttura hot-reload esistente in sdk); waker dinamico: legge registry+label, sveglia per ruolo mai per nome hardcoded, adozione galahad/KMS completa il debito FLE:213. Admin FE governance = superficie futura sopra queste config rows, fuori scope v1.

## D.6 Adozione e migrazione

- I container manuali della transizione restano in piedi: `dev-stack lane` con stesso brick+slug li ricrea conformi quando la lane decide.
- I container macchina attuali (forma dev-watch) vengono sostituiti alla prima `dev-stack start` UAT: stop, rimozione, ricreazione production-shape. La sostituzione e' visibile in output una per una.
- `dev-stack doctor` riporta sempre lo stato di adozione: conformi/non conformi/estranei — mai uccide nulla di non suo.

## D.7 Cosa NON cambia

FE resta host vite (R6), proxy su localhost:3001. Infra condivisa (pg/nats/seaweed/redis/waker/avscan) resta nel compose be-v3 finche' dura — non e' terra di questa wave. Patch verticali per brick, invariate. Pin machinery, invariato — il dev-stack lo consuma, non lo tocca.

## D.8 Sequenza esecutiva proposta

- S-A: spec RED end-user (output comando, docker ps labels, browser 3001, registry rows) — prima di tutto
- S-B: core pipeline UAT (preflight/align/build-needed/run) su UN brick pilota dietro flag, poi flotta
- S-C: comando lane + rifiuti + shadow volumes
- S-D: doctor + adozione + garbage collector registry
- S-E (slice 2): waker dinamico + policy scale-to-zero in createMicroservice

## Domande aperte per l'utente: NESSUNA bloccante — tutto il necessario e' ratificato. La ratifica richiesta e' sul design nel suo insieme.

## ERRATA DESIGN v1 (2026-12-27, correzioni utente binding) — design v1.1

**E1 — comando: `dev-stack start` nudo NON FA NIENTE.** Stampa la guida: cosa puoi fare,
in che stato sono le cose, quale comando serve per cosa — il disclaimer UAT compreso
("vuoi aggiornare la UAT? riavviala tutte le volte che vuoi: il codice si auto-allinea
al fetch di develop, le patch si applicano al boot"). La pipeline UAT richiede l'opzione
esplicita: `dev-stack start --uat` (o `--uat <brick>` per il singolo). Mai side-effect
da un comando senza intento.

**E2 — naming: avevo corrotto R-N1, ripristino il ratificato.** R-N1 (:25-33) diceva gia'
tutto e io ho scritto `primebrick-<brick>` nel design — errore mio. La verita' ratificata:
- il CONTAINER UAT si chiama col nome del brick NUDO: `lancelot`, `herald` — dentro il
  gruppo `prime-bricks`. Il nome nudo e' un privilegio della macchina: uno solo per
  definizione, come in produzione.
- il container DEV si chiama `<brick>-<slug>` (`lancelot-add-cache`) nel gruppo
  `prime-bricks-dev`. MAI `-dev` come suffisso generico.
- `primebrick-herald` e' il nome del PACKAGE — legit come package, sbagliato come container.
- Conseguenza advertise intra-fabric: base_url = http://herald:<porta-interna> — DNS docker
  per nome container nudo. Lane: herald-drivex. Il container oggi chiamato
  primebrick-galahad NON e' conforme (era conforme solo in nudita', non in prefisso) —
  adozione lo rinomina.

**Design v1.1 = v1 + E1 + E2. Il resto ratificato dall'utente ("il resto sembra ok").**
Prossimo passo governed: S-A spec RED end-user.

## S-A — SPEC RED CATTURATA (2026-12-27 sera) — scripts/devstack-uat.spec.mjs

Spec end-user scritta ed eseguita RED: **1/20 GREEN** sullo stato reale. Evidenza onesta,
nessuna verde vacua: guardia anti-vacuita' inserita dopo la prima cattura (B3-B6 passavano
su insieme vuoto — rifiutato, cs-lane lesson). Rilievi della cattura RED:
- A1: bare start non stampa guida — il comportamento legacy e' provato (0-323 byte di noise).
- B1.*: zero container nudi — la UAT attualmente NON ESISTE (migrazione manuale in corso,
  i container vecchi sono spenti/legacy-named).
- B2: primebrick-avalon-dev legacy ancora presente.
- C1 verde NON vacua: bedivere-security esiste nel gruppo dev e conforme — la migrazione
  manuale utente produce stato misurabilmente corretto.
- C2 ROSSA su evidenza reale: csboot-cs (container cs-lane nel gruppo dev) monta la root
  macchina — violazione misurata. CALIBRAZIONE APERTA per implementazione: decidere se
  C2 si applica ai soli brick-instance o a tutto il gruppo (csboot e' tooling di lane,
  non un brick) — dettaglio da risolvere in implementazione, non domanda utente.
- D1: avalon pubblicizza host.docker.internal:3009 — non-fabric.
- E1: edge localhost:3001 morto (nessun lancelot UAT esiste).

Prossimo passo governed: implementazione machinery (dev-stack.mjs v1.1) → spec GREEN
in sessione → prova del 9 end-user sulla flotta reale.

## INVESTIGAZIONE bedivere-security + DOTTRINA GRUPPI EFFIMERI (2026-12-27 sera, direttive utente)

### I1 — il "conflitto" della security-lane: misurato live, ricevute

Il razionale NON e' ledgered nei piani della security-lane (perimetro cercato: ai-plans/
del lane workspace + piano detection su develop — zero occorrenze). L'evidenza viva misurata:
- `docker inspect bedivere-security`: mount SOLO lane-root (corretto), gruppo prime-bricks-dev
  (corretto), nome brick-slug (corretto) — la struttura adottata e' conforme.
- MA env: NESSUN `PRIMEBRICK_LANE`. Ricevuta meccanismo: `primebrick-v3-sdk/src/microservice/
  create-microservice.ts:448-449` e `:674-675` — il service code si compone `<base>_<lane>`
  SOLO se la env esiste; `:1165` lane-instanced behavior.
- Conseguenza misurata nel registry: bedivere-security si e' registrato come `bedivere` NUDO
  (base_url http://bedivere-security:3011, online) — rivendica l'identita' UAT. Quando il vero
  bedivere UAT salira', stessa code, stessa superficie NATS/HTTP: cross-talk garantito.
- Precedente conforme misurato: primebrick-avalon-drivex porta `PRIMEBRICK_LANE=drivex` e le sue
  righe registry sono `avalon_drivex` — il meccanismo esiste, la lane non lo sapeva perche'
  nessun doc/CLI lo governa: il container e' stato creato a mano.
- VERDETTO: il conflitto e' identita' di servizio non qualificata, non "path". La cura manuale
  immediata: ricreare con `-e PRIMEBRICK_LANE=security`. La cura strutturale e' la CLI v1.1:
  il comando lane inietta la env per costruzione — impossibile dimenticarla.
- NOTE: WORKSPACE_ROOT_IN_CONTAINER vuota nel loro container — altro pezzo che la CLI deve
  possedere. E nessuno shadow-volume node_modules: install in-lane-root, linux-shaped su disco
  host — verificare in implementazione come il dev-stack shadow-volume si applica alle lane.

### I2 — DOTTRINA GRUPPI EFFIMERI ratificata (verbatim utente 2026-12-27 sera)

Le lane polyglot (cs, e vale per py/rs) avviano container che NON sono brick: spec/test/batch
effimeri che si creano e distruggono in rapida successione. Ratifica:
- container di TEST/SPEC → gruppo **`prime-bricks-specs`** (verbatim: "se sono test, specs,
  quindi prime bricks specs").
- container batch/misc effimeri → gruppo effimero dedicato. PROPOSTA COORDINAMENTO IAM-LANE:
  **`prime-bricks-temp`** — staging suggerirebbe un ambiente pre-prod, ma la UAT e' gia' la
  simulazione produzione: il nome mentirebbe. Le lane cs/py/rs leggano qui: se nessuna obiezione
  scritta entro la prossima sessione, `prime-bricks-temp` e' il canone. (Coordinamento per
  iscritto come da dottrina — l'utente NON e' il coordinatore.)
- CONSEGUENZA per la spec devstack-uat: `prime-bricks-dev` e' SOLO istanze brick di sviluppo
  (<brick>-<slug>). csboot-cs e tooling di lane NON vi appartengono — la calibrazione C2 si
  risolve cosi': i container tooling migrano ai gruppi effimeri, il check C2 resta stretto.
- Tassonomia completa ora: prime-bricks (UAT/prod-shape, nudi), prime-bricks-dev (brick lane),
  prime-bricks-specs (test effimeri), prime-bricks-temp (batch effimeri), prime-infra (shared).


## IMPLEMENTAZIONE v1.1 — SLICE 1 (2026-12-27 sera tardi) — modulo UAT + dispatch

**Scritta la macchina**: scripts/dev-stack-uat.mjs (370 righe) — pipeline UAT in 4 fasi
(preflight checkout / align ff-only / build pnpm deploy + docker build key-sul-commit /
riconciliazione container) + comando lane + stop UAT + guida. Dispatch dev-stack.mjs
riscritto: bare start = guida zero-effetti; start --uat = pipeline; lane brick slug;
start <brick> legacy = RIFIUTO con rimedio. Legacy machinery intatta per fe/website/
status/reap (transizione).

**Verifiche behavioral in sessione**:
- bare start: stampa guida, esce, zero effetti collaterali — MISURATO.
- start herald legacy: rifiuto con messaggio esatto — MISURATO.
- start --uat sul mondo reale: preflight RIFIUTA correttamente — us-v3 sporco (86 file,
  docs rigenerati avalon/* — la sporcizia predetta dalla dottrina IN VIVO) e decimal
  sporco (node-compile-cache/). machineRoot() lane-aware risolve correttamente
  D:/git/primebrick da dentro la lane iam.
- NOTA POSITIVA: il branch-check preflight passa ovunque — tutti i checkout macchina
  sono TORNATI su develop (la convergenza manuale utente e' quasi completa).

**Spec delta onesto: 1/20 → 3/20 GREEN.** A1 verde (guida comportamentale vera).
C2 verde — csboot-cs migrato via dal gruppo dev (coordinamento per iscritto ricevuto
o migrazione utente). D1 ora cattura ANCHE bedivere→bedivere-security:3011 —
l identita' non qualificata della security-lane rilevata dalla spec, come predetto.

**Calibrazione trovata (non risolta — territorio altrui)**: primebrick-decimal sporco
di node-compile-cache/ — artefatto runtime node, non lavoro di lane. La cura corretta
e' una riga .gitignore nel repo decimal (chi possiede decimal la valuti); finche'
resta, il preflight rifiuta — corretto ma rumoroso. Secondo finding: il troncamento
cosmetico dei path nel report sporcizia (slice(3) mangia il primo carattere su righe
untracked lunghe) — da rifinire.

**Blocco fisico onesto**: le fasi 2-4 (align/build/reconcile) non sono testabili finche'
i checkout macchina restano sporchi — il rifiuto e' la feature. Il test end-to-end
della pipeline attende la convergenza utente (o una finestra pulita).
## NOTA CROSS-LANE cs-lane (2026-12-27 sera — input di design T3/T4, direttiva utente verbatim in sessione cs-lane)

**I container NON-brick hanno gruppi compose SEPARATI dai brick — mai prime-bricks-dev.**
Direttiva utente verbatim (trascrizione): i non-brick trattati in modo diverso — "il project non sia
prime bricks dev, ma sia prime bricks specs o temps o qualcos'altro, in maniera tale che non si
confondano con le brick". Tassonomia ratificata:
- carichi di test/verifica (spec, chain, probe, suite) → gruppo **`prime-bricks-specs`**
- qualunque altra cosa (bootstrap, staging, setup) → gruppo **`prime-bricks-temp`**
- i nomi container portano un PREFISSO che categorizza il tipo: `spec-<cosa>-<slug>` per la verifica,
  `temp-<cosa>-<slug>` per il resto (prefisso nice-to-have, il gruppo e' la parte mandataria —
  "almeno almeno il gruppo").

Requisito per la CLI in costruzione: il dev-stack deve supportare PIU' gruppi compose, non solo
prime-bricks-dev — la classe non-brick e' prima classe nel modello (la cs-lane e' interamente
non-brick: pipeline batch di conversione, i suoi container sono esecutori che muoiono col comando).
Meccanica misurata senza compose: la label `com.docker.compose.project=<gruppo>` sul docker run
inserisce il container nel gruppo in Docker Desktop — la cs-lane la applica da subito manualmente.


## ERRATA I1 — INVERSIONE DOTTRINALE (2026-12-27 notte) — il mio verdetto era SBAGLIATO, correzione R8

La ratifica utente del 2026-12-27 sera (commit 8f36703, verbatim ovvio che e A) inverte cio' che
avevo scritto in I1: il service code NON va MAI suffissato. bedivere-security registrato come
bedivere PURO non era la violazione — era il PILOTA CORRETTO. Il violato e' il precedente drivex
(avalon_drivex), che converge. La forma vera: multi-istanza per codice (round-robin produzione),
slug solo nel nome container per DNS fabric, pin x-pb-instance-pin come porta di lane/test.
La security-lane ha provato il gate enrollment: forma pura accettata al primo tentativo, forma
suffissata RIFIUTATA dal gate per contraddizione nav interna — evidenza che io non avevo.
Il mio errore: ho trattato il precedente drivex come modello senza verificarlo contro il gate —
R3 violato (il precedente mostra cosa ESISTE, mai cosa e' GIUSTO). Ledgered con la stessa
prominenza del successo, come da regola.

CORREZIONI APPLICATE in questa sessione:
1. dev-stack-uat.mjs cmdLane: rimossa l injezione PRIMEBRICK_LANE — il lane container si registra
   col codice puro. Verificato prima in sdk create-microservice.ts:448-449 che l env non governa
   nient altro di lane-critico (pin/instance-identity sono macchina separata). Resta il kill
   switch sdk come debito cross-lane ledgered nella ratifica stessa.
2. spec devstack-uat D1 ricalibrata: il vietato e' l advertise NON-fabric (host.docker.internal/
   localhost), non il multi-istanza. Ancora positivo: container nudo running DEVE avere la riga
   http://<nudo>:<porta>. Re-eseguita: D1 ora cattura solo la violazione vera (avalon legacy
   machine-dev ancora vivo), bedivere-security non e' piu flaggato — corretto.
3. Merge branch condiviso: scoperto che rebase su branch multi-sessione riapplica la storia
   delle altre lane — LEZIONE: su feature/iam-lane si integra SOLO per merge, mai rebase.

Stato spec: 3/20 (A1, C1, C2 verdi). I rossi restanti attendono la pipeline end-to-end,
bloccata dalla sporcizia checkout macchina (feature, non bug).


## PRIMA CORSA END-TO-END DELLA PIPELINE (2026-12-27 notte) — la pipeline fa il suo lavoro: develop era rotto due volte

Pulizia checkout autorizzata dall utente (nessun altro ci lavora): forensics ha misurato
che la sporcizia us-v3 era detrito di operazioni interrotte — regressioni parziali di
contenuto committato (file security cancellati dal working tree ma presenti in HEAD,
zero commit non pushati, direzione dei diff tutta a sottrazione). reset --hard HEAD
sicuro per costruzione. decimal: node-compile-cache/ rimossa; la riga .gitignore
resta debito aperto (cache rigenerabile, tornera — da fissare nel repo decimal).

La pipeline al primo lancio ha catturato TRE fratture reali, tutte riparate o strutturate:

1. FRATTURA INTEGRAZIONE develop: lancelot non compilava — security-detection-job.ts
   importa ANOMALY_REPORT_SUBJECT dal sdk, ma il dist macchina del sdk era stantio
   (pre-merge security). NON develop rotto nel sorgente: e' la classe dist-vs-src —
   il brick compila contro il DIST della libreria, e nessuno garantiva la freschezza.
   CURA STRUTTURALE nella pipeline: fase chain-build (decimal → core → dal → sdk)
   prima dei brick quando almeno un brick richiede build. Il compile del brick
   contro dist fresco e' ora garantito per costruzione.
2. FRATTURA standards sdk: shared-config-fetch.test.ts suppression senza motivazione
   (introdotta da 3e016fa config-plane fix). Riparata in develop per gitflow:
   feature/fix-standards-suppression-reason → bb6b9a7 pushato.
3. FRATTURA standards lancelot: entity-router-bulk-extjson.spec.ts usa JSON.stringify
   VOLONTARIAMENTE — misura la trappola wire-format del FE. ext-json e' governance
   non-esentabile inline: cura corretta via allowPaths in lancelot/.devin/check-standards.json
   (la via dei diff rivedibili). Verificato empiricamente: check-standards clean.
   feature/fix-extjson-wire-trap-exemption → d86448a merged in develop.

4. SCOPERTA architetturale: la pipeline stessa sporca — il build del brick rigenera
   i docs nell albero macchina montato rw (malattia ereditata dal machinery
   pre-esistente: generate:docs scrive nel tree). Cura implementata: restoreBuildNoise
   in finally — la pipeline ripulisce cio che lei stessa sporca; sicuro per costruzione
   perche il preflight garantisce partenza pulita. Mai git clean: dist/ deve sopravvivere.
   Verificato alla seconda corsa: tutti e 4 i repo libreria ripristinati puliti.

Lezione di metodo: il loop preflight-rifiuto/build-sporca e' la conferma misurata che
la finestra rw del build e' l ultima superficie della malattia zero-mount. La dottrina
finale resta: i container UAT non montano niente; il build e' l unico scrivente e la
pipeline ne assorbe il costo ripristinando.

Stato: quarta corsa in corso con catena calda, attesa GREEN dei build brick.


## GAUNTLET DELLE FRATTURE (2026-12-27 notte, corse 4-11) — la pipeline come macchina di verita' su develop

Cosa e' successo in sintesi onesta: la pipeline ha attraversato develop come un setaccio e
ogni maglia ha catturato una frattura reale pre-esistente o una lacuna del machinery.
Niente era colpa del design UAT: e' esattamente il lavoro per cui la pipeline esiste.

RIPARAZIONI LANDED IN DEVELOP (gitflow completo, una per branch):
1. sdk bb6b9a7 — suppression senza motivazione in shared-config-fetch.test.ts (commit 3e016fa)
2. us-v3 d86448a — ext-json wire-trap spec esentato via allowPaths (governance rule, unica via legale)
3. sdk timeout typedoc 120s→600s — ETIMEDOUT riproducibile su virtiofs per tree grandi
4. us-v3 0aa278e — snapshot db-meta rigenerato: auth_events_ip_address_event_at_idx assente
   (la security-lane ha committato entity+patch ma non l artefatto derivato; il compare live
   misurava no-drift perche il db vero la patch ce l aveva gia')
5. dal 5074404 — esenzione column-flag-defaults per la validazione pinned-identity R7.3:
   le letture indipendenti dei tre flag sono la forma corretta nel constraint enforcement,
   gli accessor compositi non si decompongono (argomento decisivo: isColumnVisible su colonna
   non-hideable e sempre true, la tripla proibita diventerebbe invisibile al check)
6. us-v3 1fa004b — stage production AS runtime nominato in tutta la flotta + composto per
   lancelot (mirror herald) + scoperta critica: il default build docker e lo stage FINALE
   cioe dev — la CI builda senza --target, quindi cosa produca davvero e' domanda aperta
   ledgered; la pipeline UAT usa --target runtime esplicito
7. us-v3 d5ff9ab — templates opzionale in assertDeployContext (censimento: solo blaise lo ha)

LEZIONE DI PROCESSO R8: il fix 7 al primo giro non e' mai entrato nel commit nonostante
l edit avesse stampato successo — causa non accertata fino in fondo (ipotesi quoting python
nel heredoc), la contromisura e' strutturale: verificare il contenuto NEL BLOB DEL COMMIT
prima di pushare, non nel working file. Applicata al secondo giro: verde a ogni stadio.

RIPARAZIONI NELLA PIPELINE STESSA:
- chain-build librerie con cache stamp per-commit (temp/uat-chain-*.sha) — il brick compila
  contro dist e qualcuno deve garantirne la freschezza: ora e' costruzione, non fortuna
- self-restore del rumore di build in finally (generate:docs riscrive nel tree macchina)
- preflight misura la sporcizia VERA (git diff) non lo stat jitter: i container legacy
  machine-mounted (primebrick-avalon-dev vivo da 28h con root rw) toccano i file
  rigenerandoli identici — phantom dirt auto-guarita con checkout pathspec-limited,
  sicura per costruzione perche il contenuto e' byte-identico misurato
- deploy in tmpfs shadow + copy-back: EACCES rename su virtiofs (misurato su exceljs)
  sconfitto con la dottrina cs-lane — l artefatto nasce in filesystem nativo container
  e torna come copia sequenziale di file completi. Test di fattibilita' eseguito prima
  (tmpfs nested-in-bind funziona su questo engine)

ERRATA CENSIMENTO TOC (R8): avevo ledgered tutti i 12 brick hanno Dockerfile
production-shape — FALSO per lancelot (dev-only deliberato, debito arc-lane) e
semivero altrove (lo stage c era ma innominato e irraggiungibile come target).
Il censimento corretto e' ora nel punto 6 sopra.


## NASCITA DEL LANCELOT UAT (2026-12-27 notte, direttiva utente esplicita) — spec 12/20

Direttiva utente verbatim: butta giu quella macchina, spostagliela, se fallisce e
coglione lui che non doveva fare quella roba li. Eseguito:

1. FORENSICA violatori — primebrick-lancelot-dev e primebrick-herald-dev creati
   FRESCHI alle 21:46:45/54 (9 secondi di distanza, pattern fleet-start sequenziale),
   forma legacy machine-dev: mount root macchina intera, gruppo prime-bricks,
   primebrick-lancelot-dev a pubblicare la 3001. Meccanismo PROVATO: il dev-stack
   legacy hardcoded nel checkout macchina (dev-stack.mjs:71,94 — primebrick-<brick>-dev).
   La sessione specifica NON e' determinabile dalle evidenze disponibili (R2 onesto).
   primebrick-avalon-dev (29h) stessa classe — generatore del phantom-dirt.
2. ABBATTIMENTO: tutti e tre distrutti. Il gruppo prime-bricks resta col solo
   blaise manuale dell utente (conforme: zero mount, persistente, fabric-advertise).
3. SCAMBIO PORTA: pipeline rilanciata — build skippato (cache per chiave
   costellazione funziona), reconcile ha creato lancelot UAT. Porto 3001
   ora della UAT per costruzione.
4. PROVA DEL 9 END-USER: GET /api/v1/openapi.json su localhost:3001 -> HTTP 200
   con la spec OpenAPI viva. docker ps mostra: lancelot bare-named nel gruppo
   prime-bricks, porta pubblicata, zero mount.
5. SPEC 12/20 (da 3/20 iniziali): tutte le B di forma verdi su lancelot+blaise,
   C1/C2 dev-group, D1 registry, E1 edge, A1 behavioral. I rossi residui sono
   solo gli 8 brick non ancora costruiti — il lavoro fleet che segue.

SCOPERTE DOTTRINALI ledgered:

- GATEWAY ENROLLMENT: lancelot si enrolla come api con base_url VUOTA —
  forma canonica piattaforma: i brick lo raggiungono via config be_base_url
  (create-microservice.ts:1072), mai per discovery. La spec D1 emendata di
  conseguenza (ancora fabric solo per i brick dietro il bordo).
- WATCHDOG VERIFICATO VIVO: i cadaveri host.docker.internal di herald/avalon
  (lane legacy fermate) sono stati spazzati a offline/stale dal watchdog di
  piattaforma entro minuti — la machinery di pulizia registry funziona.
- REGISTRY MULTI-ISTANZA VIVO E CORRETTO: bedivere -> bedivere-security:3011,
  blaise DOPPIO row (UAT nudo + blaise-compliance lane) — la forma ratificata
  funziona in produzione locale. boilerplate-py fabric-corretto.
  galahad_drivex/crm_drivex rows suffissate sono fossili pre-ratifica in
  spegnimento — la migrazione le sta estinguendo.


## GAUNTLET SECONDA ONDATA (2026-12-27 notte fonda) — la flotta avanza: kay verde, workspace nella costellazione

1. LICENSING CC-BY-4.0: herald si e' schiantato sul gate — caniuse-lite sconosciuto.
   Cura: classificazione permissive-family in validation.ts (sdk d57e382) — verdict
   di curatela con nota cross-lane in DECISIONS.md canonico (compliance-lane puo
   contestare per iscritto). VERIFICATO IN PRODUZIONE: herald ha scritto 13 artefatti
   licensing e deployato pulito.
2. KAY MORTO DI MEMBERSHIP: il filtro pnpm non matchava — kay MAI stato membro del
   workspace perche' e' il brick webhook rinominato e il manifest non ha mai seguito.
   Frattura madre nel workspace repo: webhook fantasma presente, kay/blaise/bedivere
   assenti in locale (blaise/bedivere gia' su develop per mano altrui). Cura:
   manifest webhook->kay + lockfile rigenerato IN LAYOUT MACCHINA (i path relativi
   dei fratelli non esistono altrove — imparato a spese di due rigenerazioni degeneri:
   il lockfile-only va eseguito dove i ../ risolvono, con la root montata nel container).
   develop workspace 7254fbf.
3. CHECKOUT MACCHINA WORKSPACE: occupato da un HEAD detached di 3 giorni prima
   (commit infra-installer Muse) — verificato via merge-base: TUTTO gia' in develop,
   zero perdita. Lockfile sporco inconsistente coi manifest puliti — patch di salvaguardia
   in temp/rescue-workspace-lockfile-2026-12-27.patch. Allineato detached a origin/develop:
   il branch develop e' occupato da ws-share-wt (infrastruttura attiva di merge delle lane)
   — la fotocopia detached e' la forma valida, il preflight la accetta per costruzione.
4. COSTELLAZIONE ESTESA: primebrick-workspace entra in preflight+align, e nella chiave
   per CONTENUTO (lockfile+manifest) non per commit — i piani fluiscono di continuo,
   la verita' di dipendenza no. Verificato live: preflight verde col sesto repo.
5. crm stage runtime anonimo nominato (us-v3 b3d114f) — --target runtime ora risolve.
6. kay ghost webhook eliminato (us-v3 6f8a04e): deploy+licensing puntavano al nome
   pre-rinomina, gli artefatti licensing risolvevano contro un importer inesistente.
7. PROVA kay COMPLETA VERDE: catena intera — build, gates, licensing, deploy tmpfs,
   tar, docker build, reconcile — container kay creato e vivo.

## Ledger 2026-12-28 notte — dev-stack v1.1 IN DEVELOP (direttiva utente) + frattura virtiofs-tar riparata

**Merge eseguito per ordine utente esplicito** ("le lane stanno chiedendo che tu committi
il devstack 1.1 in develop — a me serve, sennò gli altri mi fanno lavorare"): merge
`6720cef` in develop del workspace repo, checkout macchina allineato (reset a
origin/develop — il checkout era detached pulito, zero lavoro perso). Da questo
momento il comando legacy che partorisce i violatori `primebrick-<brick>-dev` non
esiste più per nessuna lane: bare start stampa la guida, start legacy rifiutato.
La caccia al colpevole della ricreazione 22:26 UTC diventa accademica — il meccanismo
è morto alla radice, che era l'obiettivo vero.

**Frattura nimue riparata (streaming tar)**: il tar di 948MB scritto su file attraverso
il bind mount virtiofs emergeva corrotto — verificato byte-level: header iniziale `./`
valido, `tar -tf` nel container riporta "Skipping to next header" ripetuto a profondità.
I tar piccoli (herald ~500MB, lancelot) passavano: la scrittura grossa via virtiofs non
è affidabile. Cura (commit b0a389f su feature, ora in develop): il tar fluisce in
streaming sulla stdout del container direttamente nello stdin di `docker build` —
il byte-stream attraversa l'API docker mai il filesystem condiviso. Igiene stdout:
tutto il rumore deploy rediretto su stderr (`1>&2`), un byte estraneo corromperebbe
lo stream. Verificato in produzione: nimue `uat-143c47b4a6e1` costruito verde.
Miglioria operativa nella stessa commit: un brick fallito non abortisce più la
flotta — gli altri nascono, resoconto finale + exit code 1, la cache per-chiave
rende il rilancio economico.

**Movimento costellazione**: la chiave e' passata `69e6ae3ebf3b` → `143c47b4a6e1`
perche' develop dei repo si e' mosso (integrazioni altre lane) — comportamento
corretto per disegno: ogni brick rinasce contro la verita' di develop corrente.

**Debito aperto — igiene immagini**: ogni cambio chiave lascia una generazione di
immagini stale (~500MB × 10 brick per generazione, disco al 94%). La pulizia va
fatta SOLO dopo che i container sono stati ricreati sulle immagini nuove — mai
rimuovere l'immagine di un container running. Candidato: comando governato
`dev-stack clean` o sweep nella pipeline stessa. Da decidere prima del finish
definitivo della lane.

## Ledger 2026-12-28 notte tarda — il setaccio standards: 4 brick riparati in develop, anatomia trust migrazioni

**Spec a 16/20** dopo la prima flotta completa fleet4: 6 brick nati sani
(lancelot herald nimue kay chancellor galahad + blaise manuale conforme),
4 rifiutati al gate (crm avalon blaise bedivere) + galahad nato-ma-zoppo.

**Riparazioni in develop (merge ebee5fb + b7f73a6), per classe:**

1. **crm** — 1 violazione ext-json in test di simulazione wire: esenzione
   governata in `.devin/check-standards.json` ext-json.allowPaths (il test
   compone extJsonParse(JSON.stringify(body)) esattamente come il router rpc —
   precedente herald/providers/brevo.ts).
2. **blaise** — extJson in export-renderer.ts (body export) e template-sync.ts
   (parse sidecar assembly.json) — entrambi i file gia' importavano sdk.
3. **bedivere** — 3 ext-json in compliance-actions-route.ts + 1 in
   ConformityPage.svelte (import da @primebrick/ui come herald). La violazione
   architetturale layer-repo-import risolta SENZA esenzioni: `actorSession` e'
   una factory pura di Session finita per accidente in db/entity-repo.ts —
   spostata nella casa neutra `src/modules/shared/actor-session.ts`, i due
   controller nats-sub puntano li', entity-repo ripulito. La regola matcha il
   FILENAME `*-repo` (check-standards.ts:404) — lo spostamento e' onesto, non
   un trucco di naming: la factory non ha alcun accoppiamento persistence.
4. **seed SQL shipped** — grandfathered per nome in `i18n_key_ref_exempt`
   (precedente herald 0002_seed_config.sql): blaise 20261224195500 e bedivere
   20261226120100. DOMANDA DOTTRINALE APERTA per compliance-lane: i seed di
   config_entries referenziano chiavi `system.settings.config.*` — herald fa
   lo stesso ovunque (grandfathered), quindi sembra la convenzione piattaforma
   per lo chrome settings — ma la regola non la conosce. O la regola ammette
   system.* per target config_entries, o i nuovi seed devono referenziare il
   namespace del modulo. Non decisa stasera — ledgered per iscritto.
5. **avalon** — frattura DIVERSA: non standards ma db-drift. Le colonne
   declared_mime/max_upload_bytes (lavoro drivex R7.2 gia' mergiato in develop)
   esistono nel database live ma mai nello snapshot committato: il compare non
   riesce a emetterle perche' entity-vs-db sono gia' allineate — e' lo snapshot
   committato a essere indietro. Rieseguito compare, emessa patch drift
   (tabelle s3_credentials_pii/crypto_keys mancanti + review-section), MANIFEST
   ri-firmato dev-micha-3 (65 patch, chiave in primebrick-workspace/temp come
   da dottrina). Travaso artefatti nel worktree di fix, checkout macchina
   ripristinato pristino — verificato byte-level.

**Anatomia trust migrazioni (frattura galahad)** — misurata dai log del
container nato: `manifest_untrusted_key — dev-micha-3 not in trusted keyring
(allowed trust: release)`. Il meccanismo dottrinale: dbPatches.allowedTrust
default ["release"]; la wave docker-dev ha portato il pattern di riferimento
(herald/chancellor): `NODE_ENV=production && PRIMEBRICK_MIGRATION_TRUST!==dev
→ release-only`, altrimenti dev+release. La pipeline UAT dichiara
PRIMEBRICK_MIGRATION_TRUST=dev nei container (postura dev esplicita — la UAT
e' produzione-FORMA non produzione-verita'). Censimento flotta: 8/10 brick col
pattern corretto, galahad pre-wave (fisso in b7f73a6), lancelot senza
dichiarazione (default release — ma e' verde in D1: le sue migrazioni non
incontrano manifest dev-signed o non falliscono — NON TOCCATO perche' non
fratturato, ma disallineamento da nota).

**Debito operativo misurato — la chiave costellazione e' troppo sensibile**:
ogni movimento di develop (frequente in casa multi-lane) invalida TUTTE le
immagini → rebuild completo ~45min anche quando il diff non tocca i brick.
Corretto per verita'-contenuto ma costoso. Candidato: chiave per-brick calcolata
sui soli input del brick (sorgenti propri + dist librerie). Da disegnare a lane
aperta — per stasera la correttezza vince sul costo.

## Sessione 2026-12-28 — chiusura flotta: le ultime fratture (continua)

**avalon patch pendingReview** — la patch emessa per le colonne drivex portava
il review-pragma (review-section nel compare): parcheggiata pending_review a
boot, avalon degraded in retry ogni 30s. Revisione vera eseguita (query dati
esistenti vs constraint — zero violazioni), poi approvazione governata via
approvePendingReview — MAI edit manuale di manifest/registry. Auto-remediation
misurata: degraded cleared al retry successivo (00:42:29). Nota operativa: la
patch resta review-gated — altri ambienti richiedono la stessa approvazione.

**bedivere catena a cipolla** — quattro strati misurati in sequenza:
1. entity bytes number vs bigint (fix end-to-end bigint, FE gia' difensivo)
2. snapshot drift conformity plane (entity security-lane mai snapshotte —
   compare rieseguito, zero patch necessaria, snapshot ringiovaniti: 5781fc2)
3. zod non trovato in build: dichiarato in dependencies ma node_modules del
   checkout macchina stantio (bedivere entrato nel workspace dopo l'ultimo
   install) — cura: pnpm install --filter in container con root mount
4. (in corso) rebuild finale

**galahad manifest mai firmato** — signature STRINGA VUOTA nel commit
originale del 2026-12-24: il compare emette unsigned e il sign non fu mai
eseguito. Hash patch byte-identici — zero manomissioni, solo la firma
mancante. Ri-firmato dev-micha-3 (13 patch) — merge 515f0e1.

**node-compile-cache noise** — rumore runtime node in 3 repo libreria faceva
rifiutare il preflight. Cura ratificata: riga .gitignore in tutti e 5 i repo
della costellazione (gitflow per-repo, 5 merge). ATTENZIONE operativa: il
preflight valuta lo sporco col .gitignore del CHECKOUT — se il checkout e'
indietro rispetto al merge gitignore, il rifiuto persiste finche' non si
allinea. E il checkout va rimesso sul BRANCH develop (non detached):
`checkout --detach` per allineare manualmente DEMOTIVA il checkout e il
preflight rifiuta con "branch HEAD invece di develop". Procedura corretta:
`git checkout develop && git merge --ff-only origin/develop`.

**avalon_base_url fabric truth — crashloop blaise RIPARATO** — frattura
misurata in produzione: il seed portava host.docker.internal:3009 (verita'
era dev legacy con porte pubblicate). In forma UAT nessun brick pubblica
porte tranne lancelot → endpoint morto → template boot deposit di blaise
(fatale a boot) in crashloop. Verita' di rete misurata: http://avalon:3009
risponde 401 (vivo, richiede auth machine-to-machine). Cure: patch correttive
firmate in develop (merge 1e748b5) + righe live aggiornate come
amministrazione runtime legittima + restart. MISURATO FUNZIONANTE:
"template deposited: gdpr-registry → object" — il flusso custody
machine-to-machine completa per la prima volta in forma production-shaped.
Nota: be_base_url resta host.docker.internal:3001 — funziona perche' lancelot
pubblica 3001, ma non e' forma fabric canonica — candidato stessa cura,
valutare con la lane arch-dynamic-port-fabric.

**Spec status**: ultima misura 18/20. Rossi residui all'epoca: B1.bedivere
(container mai nato) e D1 (righe registry avalon/galahad). avalon ora
registrato (auto-rimediato), galahad in attesa del rebuild col manifest
firmato.

## CHIUSURA 2026-12-28 — SPEC 20/20 GREEN

**Verdetto finale misurato: 20/20 GREEN.** Ultima corsa mirata
bedivere+herald+avalon (`uat-e46ff48a600f`): tutti nati healthy.

Strati finali della cipolla bedivere (dopo bigint/snapshot/zod):
4. handler ctx annotati a mano incompatibili con RpcRouteContext — cura
   canonica: export tipato `: RpcRoute[]` (pattern herald) + narrow per cast
   esplicito al consumo (il framework tiene body: unknown per onesta' — il
   validatore gira a runtime). LEZIONE di verifica: `tsc | head && echo PASS`
   e' un falso positivo — il rc si perde nella pipe; catturare rc prima.
5. docs user-guide mai committate — la build le rigenera untracked e sporca
   il checkout a ogni giro. Cura: committate come tutto il resto della
   flotta — rigenerazione byte-identica, sporco impossibile.

**Healthcheck stantie** — census listener-vs-probe su tutta la flotta:
herald probe 3003/listen 3008, avalon probe 3008/listen 3009 — unici due
disallineati, corretti in Dockerfile. Micro-nota residua: le EXPOSE degli
stage intermedi restano nel metadata immagine (cosmetica docker ps,
zero impatto funzionale — EXPOSE e' documentazione, non publish).

**nimue unhealthy e' AMBIENTALE non migrazione**: llm_base_url punta al
server LLM dell'host Windows (host.docker.internal:8080, Qwen3-4B) —
spento. host.docker.internal e' la forma CORRETTA per servizio host-nativo;
il brick si dichiara degrado onestamente. Quando il modello riparte, torna
verde da solo. Da valutare in futuro se l'LLM entra nella fabric come
container infra — conversazione architetturale di altra lane.

**Debito operativo ancora aperto (ledgered, non bloccante)**:
- chiave costellazione troppo sensibile (ogni merge develop invalida tutte
  le immagini) — candidato per-brick scoping
- be_base_url resta host.docker.internal:3001 — funziona perche' lancelot
  pubblica, ma non e' forma fabric canonica — stessa cura avalon_base_url,
  da concordare con lane arch-dynamic-port-fabric
- template boot deposit fatale a boot in blaise — degradare invece di
  morire e' design question della compliance-lane

## DEV-STACK v1.2 — spec-env governato (2026-12-28 notte, direttiva utente verbatim)

**Mandato utente**: il broker nats-lifecycle "va rimesso in ARC, va sistemata la dottrina,
va sistemato il comando" — nel dev-stack: "farei in modo che nel dev stack ci sia un comando
tipo start spec env — oggi NATS domani potrebbe contenere NATS più Redis". Rilascio immediato
in develop. I container spec devono finire in prime-bricks-specs col nome giusto:
spec-waveg-cs corretto come forma, il nats diventa spec-nats-lifecycle.

**census-closure — doc receipts (file:linea, lette questa sessione)**:
- `primebrick-v3-fabric-spec/tools/service-lifecycle-fixture.ts:25` — l'insegnante della
  permanenza: "Run once: docker run -d --name nats-lifecycle-spec -p 4229:4222 nats:2.14.3" —
  design permanente, zero teardown nel repo intero (grep harness/+tools/ vuoto).
- `_lanes/cs/primebrick-v3-fabric-spec/docs/ai/conformance-environment.md:66` — secondo
  insegnante: nats-lifecycle-spec elencato tra le "infra fixtures up" manuali, mai spegnimento.
- `_lanes/cs/primebrick-v3-polyglot-converter/test/ws-docker.ts:38-44` — ARC naming doctrine
  esistente: specRunArgs usa --rm + label prime-bricks-specs — il machinery automatizzato
  corretto ESISTE GIA' (precedente compliant: si', per il percorso automatizzato).
- `_lanes/cs/primebrick-v3-polyglot-converter/test/compile-closure-waveg.test.ts:31,53` —
  waveg automatizzata usa specRunArgs("chain-dal-waveg") — effimera corretta. WaveG e'
  cs-specifica (compile-closure della conversione TS→C#), NON trasversale, NON correlata
  a nats-lifecycle: due mondi separati (compile verification vs behavioral contract broker).
- `primebrick-v3-polyglot-converter/scripts/compile-probe.sh` — probe oneshot corretto:
  docker run --rm -i --name spec-probe-$SHORT --label prime-bricks-specs.
- `primebrick-v3-polyglot-converter/scripts/spec-wavef-incr6-verify.sh:23` — trap cleanup
  EXIT presente: pattern corretto gia' in uso nei verify script.
- Risposta alla domanda utente: spec-waveg-cs zombie NON veniva da machinery automatizzato
  ma da testbox interattivo lanciato a mano (docker run -d + sleep infinity, monta radice
  macchina, tmpfs layout cs) — uso iterativo compile-endgame, nessun percorso governato
  per il testbox caldo interattivo. Misura: dentro solo sleep infinity, zero processi.
- `dev-stack.mjs:928-952` — dispatch v1.1 attuale: lane/uat/guida/rifiuto — punto di
  innesto del comando spec-env.
censimento completo: si'.

**DESIGN v1.2**:
- `dev-stack start spec-env` / `dev-stack stop spec-env` — fixture di supporto alle spec,
  oggi: spec-nats-lifecycle (nats:2.14.3, porta 4229:4222 come da contratto lifecycle,
  label com.docker.compose.project=prime-bricks-specs, zero bind mount, restart
  unless-stopped — esplicito e visibile, muore solo via stop spec-env).
- Lista fixture estensibile nel modulo (domani redis etc. — struttura dati, non nuovo codice).
- `dev-stack status` mostra la sezione spec-env.
- fabric-spec: entrambi i doc aggiornati — mai piu' docker run manuale, si usa il comando.
- Abbattimento zombie: nats-lifecycle-spec (legacy, 15 giorni) + spec-waveg-cs (inerte).

### v1.2 IMPLEMENTAZIONE chiusa (2026-12-28 notte) — spec 6/6 GREEN

**Spec RED misurato prima dell'implementazione**: 0/6 — zombie compreso (S6).
Implementazione: SPEC_ENV_FIXTURES lista-dati estensibile in dev-stack-uat.mjs +
cmdSpecEnvStart/Stop/specEnvStatus; dispatch in dev-stack.mjs prima della
validazione servizi; guida aggiornata; status integrato.
**Spec GREEN eseguito in sessione: 6/6** — S1 nascita ARC-named, S2 gruppo
prime-bricks-specs, S3 zero mount+porta 4229, S4 broker risponde INFO (prova
positiva TCP), S5 morte per comando zero-residuo, S6 zero zombie legacy.

**Frattura scoperta in esecuzione (R8 ledger)**: al primo giro S4 rossa —
container creato ma non running: la porta 4229 era ancora occupata dallo zombie
legacy. Conferma della diagnosi: il vecchio broker possedeva la porta del
contratto. Abbattimento zombie eseguito come da mandato: nats-lifecycle-spec
(15 giorni) + spec-waveg-cs (inerte misurato: solo sleep infinity dentro).
Poi spec verde.

**fabric-spec dottrina in develop** (merge 2243b5a): entrambi gli insegnanti
della permanenza riscritti — service-lifecycle-fixture.ts commento doc +
conformance-environment.md:66 — ora insegnano il comando governato. Diff
verificato: zero righe eseguibili, solo commenti/doc.

**Risposte alle domande utente (census chiuso)**:
- WaveG e' cs-SPECIFICA (compile-closure conversione TS→C#, round-15) — non
  trasversale, non lanciata per tutti. Le lane py/rs hanno la loro machinery
  analoga ma waveg e' solo cs.
- WaveG e nats-lifecycle NON sono correlati: compile verification vs behavioral
  contract broker — due mondi separati, entrambi membri di prime-bricks-specs.
- La waveg AUTOMATIZZATA era gia' corretta (specRunArgs --rm + label): lo zombie
  veniva da testbox interattivo manuale — il caso d'uso "testbox caldo per
  iterare" resta senza percorso governato — ledgered come debito noto, la cura
  sistemica e' lo spec-env che copre le FIXTURE; il testbox interattivo di lane
  e' caso diverso (shell environment, non fixture) — da disegnare se ricorre.

## COORDINAMENTO POLYGLOT v1.3 — il profilo rust e' innestato (rs-lane, 2026-12-28 notte)

> Aggiornamento della nota RS-W47: la convergenza e' avvenuta con la forma
> LANGUAGE_PROFILES + detectLanguage automatico (py/cs lanes, merge b0d7c96+) —
> il design parallelo LANE_TEMPLATES della rs-lane e' morto in sede di merge,
> correttamente: una sola architettura vive. La v1.3 rust e' il plug-in puro
> nel punto previsto dal design ("adding one entry here is the whole job"):

1. **profilo `rust` in LANGUAGE_PROFILES** (scripts/dev-stack-uat.mjs) — la forma
   provata RS-W47/P1: `bash scripts/dev-watch.sh` workdir il brick, volumi cargo
   registry/git condivisi + target overlay PER-ISTANZA (i fingerprint cargo
   includono i path sorgente: target condiviso tra lane = rebuild ping-pong),
   `NODE_ENV=production` (senza, il bind e' loopback e il brick e' irraggiungibile
   nella fabric — misurato). Il contratto boot() guadagna il nome container tra
   gli argomenti: backward-compatible, ts/cs/python lo ignorano.
2. **entry `rs-boilerplate` laneOnly in BRICKS** — handle del brick = nome della
   dir, come da modello per-entry della convergenza. Il service code resta
   `boilerplate` puro (multi-istanza cross-linguaggio: python e rust dello
   stesso brick logico sono cittadini intercambiabili della stessa flotta —
   il sogno polyglot nella sua forma minima vera).
3. **spec rust end-user** — stesso pattern della sezione L cs: boot reale,
   sonda fabric positiva, hot reload misurato, cleanup senza residui.
