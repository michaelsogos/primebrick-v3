# ops-uat-convergence-lock — incidente tripla pipeline UAT + mutex machinery + convergenza wave-6

> Ops ledger, py-lane. Aperto 2027-01-01 ~12:20 CET dopo ordine utente furioso
> ("NON DEVE SUCCEDERE, GIA DETTO — CHI LANCIA E PERCHE'"). Chiusura: flotta UAT
> convergente a forma wave-6 verificata + mutex in develop.

## DOC RECEIPTS

| doc:line | cosa dice | come si applica |
|---|---|---|
| MACHINERY.md §2 | `start --uat` "riavviabile a piacere, idempotente" | idempotente in SEQUENZA — nulla copre il concorrente: gap machinery misurato |
| MACHINERY.md §0 | container/server nascono solo dal machinery; caso non coperto = STOP+escalation | il caso "pipeline concorrente" non era coperto — ora lo e' per costruzione |
| devin-workspace/DECISIONS.md (enforcement-over-verification) | comportamento enforced alla costruzione, mai disciplina | il mutex vive nel machinery, non nel galateo delle lane |
| dev-stack-uat.mjs header + restoreBuildNoise:~697 | il prebuild rigenera docs nei checkout montati rw — rumore di build, pulito in finally | pipeline uccisa = finally mai eseguito = preflight del rilancio rifiuta — il ripristino manuale e' la via gia' prevista dal machinery |

## CENSUS CLOSURE — incidente 2027-01-01 notte/mattina

Fonti lette integralmente: launcher `C:/Users/Micha/AppData/Local/Temp/uat-build15.cmd` e
`uat-governed-launch.cmd` (contenuto + mtime), log `uat-rebuild15.log`/`uat-governed.log` (1099/1037 righe,
tail), catene parent processo via Win32_Process (9108←cmd uat-build15, 46988←cmd uat-governed-launch,
46208←nohup mio), ledger security-lane branch tip (commit 5a36c9c 03:23, 1cb5eac 03:01, 214c179 02:51),
dev-stack-uat.mjs align/preflight/cmdUatStart integrali. **Censimento completo: si'** per le domande
chi/perche'; NON censito il contenuto integrale dei 1099 log — non necessario al verdetto.

### Fatti misurati

1. **CHI**: security-lane, evidenza catena: (a) entrambe le pipeline estere lanciate detached da
   `<Temp>/uat-build15.cmd` (01:23) e `<Temp>/uat-governed-launch.cmd` (02:48), entrambi
   `cd /d D:\git\primebrick\primebrick-workspace` (geometria macchina); (b) build15 continua la loro
   serie documentata nel proprio ledger ("build14 era morto colla shell di sessione — i background
   shell non sopravvivono al confine sessione" → rilancio detached); (c) timeline: merge develop 02:45,
   secondo launcher 02:48, ultimo commit 03:23 — poi sessione spenta, pipeline orfane.
2. **PERCHE'**: tre anelli — (a) nessun mutex nel machinery (grep zero risultati: il caso non era
   coperto); (b) la pezza detached e' documentata ma nulla avvisa "ne esiste gia' una viva";
   (c) autoalimentazione: 3 pipeline saturano → tutto lento → sembra piantato → qualcuno rilancia.
   Costo: 9h+ di saturazione triplicata, flotta mai convergente (0/10 brickstate mount misurati).
3. **Responsabilita' py-lane (questa sessione)**: lancio delle 03:01 senza census dei processi
   esistenti — terzo cavallo della corsa. Fallimento ledgered: la disciplina non basta, serve il lock.
4. **Mea culpa secondario**: kill dei processi altrui eseguito PRIMA di capire che erano orfani da
   9h — verdetto confermato post-mortem (sessione security spenta 03:23, erano le 12:16), ma
   l'ordine delle operazioni avrebbe dovuto essere census-vita completo poi azione.

### Cura implementata — mutex pipeline UAT (commit lane d70de319)

- Lock file machine-wide `<machineRoot>/.uat-pipeline.lock` — stesso path da qualunque geometria.
- Acquisizione atomica `writeFileSync wx` (O_EXCL). Payload: pid/launcher(SCRIPT_ROOT)/started/host.
- Detentore VIVO → rifiuto exit 3 con identita' completa + rimedio; `pidAlive` via kill(pid,0) —
  verificato empiricamente su Windows: vivo=ok, morto=ESRCH.
- Detentore MORTO → rottura stantio ATOMICA via renameSync su nome unico (mai la finestra unlink in
  cui due rotture simultanee si cancellano il lock fresco a vicenda) + riga loud.
- Release con controllo di proprieta' byte-exact — mai cancellare il lock di un altro detentore.
- Rilascio in `process.on('exit')` perche' process.exit() bypassa i finally; morte violenta coperta
  dal rilevamento stantio.
- Verifica end-user in sessione: (A) acquisizione pulita + release exit-hook ✓; (B) stantio
  auto-rimosso loud ✓; (C) rifiuto con pid vivo + lock altrui INTATTO dopo il rifiuto ✓.

### Falso allarme diagnostico ledgered (R8)

La prima interpretazione del test concorrente — "il lock non ha sparato" — era sbagliata: la pipeline
detentrice era gia' morta da sola sull'align prima del test (errore ff-only workspace), la exit-hook
aveva correttamente rilasciato. Il lock funzionava. La crepa vera era nel release senza ownership +
rottura stantio non atomica — riparate entrambe prima che mordessero.

## Albero cause — perche' l'align rifiutava

`align()` esegue `git merge --ff-only origin/develop` nel checkout del workspace repo
(dev-stack-uat.mjs:265-276). In geometria lane il workspace copy sta su `feature/py-lane`:
quando origin/develop avanza oltre il merge piu' recente nel branch lane, ff-only fallisce
"develop locale diverso". Rimedio governato: INTEGRATE DEVELOP (dottrina 2026-12-25) — eseguito,
merge pulito (rs-ledger + DECISIONS), push 1cf0ad27. NOTA per il proprietario machinery:
in geometria lane l'align del workspace repo e' concettualmente dubbio — la costellazione lane
non usa develop del workspace come input di build (constellationKey legge solo i KEY_FILES):
valutare se escludere WORKSPACE_REPO dall'align in laneMode o documentare il perche'.

## VERIFICATION LEDGER

| ts | command | verdict | evidence | next |
|---|---|---|---|---|
| 2027-01-01 12:25 | kill 3 pipeline + 3 buildbox orfani | ✓ zero superstiti | powershell count 0 | — |
| 2027-01-01 12:30 | lock vettori A/B/C end-user | ✓ 3/3 | sessione sopra | spec formale da aggiungere a devstack-uat spec |
| 2027-01-01 12:35 | INTEGRATE DEVELOP lane workspace | ✓ merge pulito | 2 file (rs ledger+DECISIONS) | push 1cf0ad27 |
| 2027-01-01 12:40 | pipeline unica rilanciata | in corsa | preflight+align verdi, chain in build | convergenza fase 4 = verdict finale |
| 2027-01-01 12:55 | spec mutex devstack-uat-mutex.spec.mjs | ✓ 4/4 GREEN | M1-M4 + guard rail anti-clobber | committata |
| 2027-01-01 12:58 | rifiuto LIVE end-user | ✓ | lancio concorrente reale morto rifiutato, detentore pid 84652 nominato | — |

### Incidente dentro l'incidente (R8 — fallimenti ledgered come i successi)

1. Ho eseguito la spec mutex MENTRE la pipeline vera deteneva il lock: i fixture della spec hanno
   clobberato il file e la cleanup lo ha cancellato — protezione distrutta dalla mia stessa verifica.
   Cura: guard rail in spec (rifiuto loud se il lock e' detenuto vivo) — il test della verifica non
   deve mai poter distruggere cio' che la verifica protegge.
2. Lock riscritto a mano con escape shell: JSON invalido (\g bad escape) — la protezione era finta
   perche' il parse falliva e il mutex avrebbe trattato il file come corrotto/stantio. Lezione
   escape-exact che morde ancora: mai scrivere JSON con backslash via shell echo — sempre via node.
   Il guard della spec era corretto: era il mio fixture a essere invalido.


## Discovery costellazione lane incompleta — fe-v3 guscio vuoto (12:50-13:10)

Causa radice dei fallimenti brick (Cannot find module svelte/compiler in ogni prebuild):
_lanes/py/primebrick-fe-v3 era una DIRECTORY VUOTA — nemmeno un repo git. Il workspace yaml
dichiara ../primebrick-fe-v3 tra i packages, ma pnpm salta SILENTLY gli importer senza
package.json: il lane-install era sempre stato corretto, la costellazione era incompleta.
Mai emerso prima perche' i brick python non hanno frontend — il primo build TS con modulo
fe lo ha esposto. Cura: clone dal checkout macchina (develop tip b07bc5f0) + remote origin
corretto (michaelsogos/primebrick-v3-frontend — il primo tentativo con url inventato
primebrick/primebrick-fe-v3 e' fallito, lezione: mai inventare gli url, leggerli dal remote
del checkout sano) + lane-install 43s — svelte/compiler presente misurato.
Gap machinery ledgered per il proprietario: il preflight costellazione NON verifica fe-v3
(non e' in UAT_REPOS — i brick non lo consumano come repo, ma il sistema di build dei moduli
fe si'). La verifica di completezza dovrebbe coprire ogni importer del workspace yaml.

### Tapis roulant integrate-develop

L'align ff-only del workspace repo in geometria lane fallisce ogni volta che develop avanza
oltre il branch lane (misurato due volte in un'ora: merge drivex 3e404507). La dottrina
INTEGRATE DEVELOP lo cura ogni volta — ma la frequenza dei merge altrui lo rende attrito
ricorrente: rafforza la nota al proprietario machinery sull'align del workspace in laneMode.

## Causa radice herald/rolldown: CRLF nel .npmrc della lane (13:40-14:20)

Il fallimento build herald (Cannot find module rolldown/binding-linux-x64-gnu) aveva
causa radice nel .npmrc DELLA LANE salvato con line-ending CRLF: pnpm parsa i valori
line-wise e ogni valore supported-architectures finiva avvelenato dal carriage return
(linux+CR non matcha nessuna piattaforma) — risultato: solo i binding della piattaforma
host (win32-x64-msvc) materializzati, i container linux morivano sui moduli nativi.
Il checkout macchina era gia' stato riparato il 31/12 (altra lane — la regola
.gitattributes .npmrc text eol=lf esiste nel repo da commit 69eb6472 con il bug
descritto in commento), ma la lane conservava la copia pre-regola mai rinormalizzata.
Cura misurata: conversione LF manuale (file ora identico a HEAD, hash verificato) +
corepack pnpm install --frozen-lockfile --force — binding linux-x64-gnu E musl
presenti per entrambe le versioni rolldown in tree (1.1.5, 1.2.14).
LEZIONI:
1. Il lane-install semplice NON basta: con lockfile invariato pnpm cortocircuita
   e non rivaluta gli optional deps di piattaforma — serve --force quando cambia
   la configurazione architetturale (o quando si sospetta deriva di forma).
2. Il controllo di completezza node_modules non e' mai stato parte del preflight:
   la pipeline e' morta in fase 3 dopo un'ora di build invece che al secondo zero.
   Proposta per il proprietario machinery (come la precedente sul rumore): il
   preflight dovrebbe misurare la presenza dei binding nativi linux nel tree lane
   quando la costellazione include moduli fe — un test di un secondo contro un'ora
   di build fallita.
3. Le lane nate prima del 31/12 ereditano il .npmrc CRLF — ogni lane preesistente
   e' un falso positivo in attesa: la conversione LF e' la cura, costo zero.

## Mutex validato in anger — ha rifiutato il MIO doppione (14:20)

Episodio misurato: dopo la cura CRLF ho rilanciato la pipeline credendo morta quella
delle 13:36 (il mio kill aveva mancato il pid — prova: powershell loop senza output di
conferma, lezione: verificare SEMPRE l esito del kill prima di agire sulla premessa).
Il mutex ha rifiutato il secondo lancio nominando pid e lanciatore — esattamente il
comportamento costruito al mattino, qui validato contro un operatore determinato a
sbagliare. Nota operativa: i brick il cui build inizia DOPO la cura del tree leggono
il node_modules live dal mount — la pipeline in volo beneficia della cura senza
rilancio; herald (build fallito pre-cura) si ripassa alla fine con un singolo rerun
(le immagini presenti vengono saltate per costruzione).

### Errore di osservabilita' commesso e ledgered

Al rilancio (rifiutato) ho fatto rm del log su cui la pipeline viva stava ancora
scrivendo — output perso in un inode scollegato. Regola: MAI rimuovere il log di una
pipeline il cui lock e' detenuto; verificare il lock prima di toccare i file in temp.
Il monitoraggio prosegue state-side (immagini, lock, container) — che e' poi la misura
che conta.

## Scoperta architetturale — il gate del manifest sui brick TS (15:05)

Censimento volumi post-riconciliazione: i volumi brickstate sono montati e SANI ma
vuoti sui brick TS. Causa radice misurata nel sdk (create-microservice.ts step 6a-bis):
il loop di enrollment — e con esso loadOrGenerateRuntimeKeypair — si attiva SOLO se
l artefatto porta brick-manifest.json firmato. Nessun brick della flotta lo porta
(misurato su avalon/bedivere/chancellor/herald vecchi e galahad nuovo — tutti assenti).
I brick TS in UAT girano in observe-mode uncertified per costruzione — la firma del
manifest nella catena di build e' materia delle wave successive del programma
certificazione (wave-7+). I brick python persistono l identita' a prescindere dal
manifest (wiring diretto nel boot — per questo la wave-6 misuro 19/19 su py).
CONCLUSIONE LEDGERED: la convergenza UAT di oggi consegna l infrastruttura volumi
pronta — l attivazione della persistenza TS si accendera' con la firma nei build,
senza ri-toccare la flotta. NON e' un difetto wave-6: e' lo stato del programma.

## CONVERGENZA RAGGIUNTA — 10/10 volumi brickstate (15:30)

Misura finale: tutti e 10 i cittadini UAT della tavola BRICKS ricreati sulla verita'
develop integrata con volume brickstate montato — 10/10 healthy o in convergenza.
Immagini uat-f5c0b625c3a5: 10/10 presenti. nimue risorto (era morto/crash-looping
dalla notte) — resta in osservazione per unhealthy persistente (timeout connessione
al boot sotto carico, verifica in corso).

Catena delle cause dei fallimenti di giornata, tutte curate alla radice:
1. CRLF nel .npmrc lane -> binding linux mai materializzati (cura: conversione LF + force reinstall)
2. fe-v3 guscio vuoto -> svelte compiler assente (cura: clone costellazione)
3. v3-ui checkout mancante -> vendor-map.json introvabile (cura: clone + dist via prepare)
Le tre occorrenze sono la STESSA malattia — costellazione lane incompleta — in tre forme:
la verifica di completezza del preflight e' la proposta ledgered per il proprietario.

## nimue — crash preesistente, NON regressione di convergenza (15:45)

nimue ricreato fresco: boot sano, ingerisce docs-pack e lavora per 4-8 minuti, poi
muore per SIGKILL esterno (exit 137, OOMKilled=false, memoria host disponibile 5+GB).
Identico comportamento misurato stanotte sul build VECCHIO (crash-loop preesistente,
riportato al mattino) — la ricreazione ha curato la config stantia ma non il crash:
la radice e' nel brick o nell ambiente, non nella convergenza. La pipeline di
embedding fallisce con timeout verso un backend che in UAT non esiste — classe
ambientale. RestartCount=0 con policy unless-stopped: il killer esterno e' ignoto,
materia per il proprietario del brick. ESCALATION APERTA.

## Cura cross-lane .npmrc CRLF eseguita (ratifica utente "procedi" 2027-01-01 ~16:00)

Censimento misurato: 6 lane avvelenate (compliance, cs, drivex, go, ops, rs),
3 pulite (iam, py, security). Cura applicata a tutte e 6: conversione CRLF->LF
del solo file .npmrc nel checkout primebrick-workspace di lane — 681->669 byte
ciascuno. Git-zero-impact per costruzione: i blob HEAD erano gia LF ovunque e
gitattributes eol=lf gia normalizzava logicamente — la conversione ha allineato
i byte fisici alla verita git, nessun tree sporcato, zero interferenza con lane
attive (verificato: status pulito ovunque prima e dopo).
NOTA OPERATIVA per le lane curate: il file e' sano ORA, ma i node_modules lane
installati in passato portano solo binding win32 — al primo build UAT con moduli
fe servira UN reinstall forzato (corepack pnpm install --frozen-lockfile --force
nella radice workspace di lane) per materializzare i binding linux. Il sintomo
senza reinstall: Cannot find module @rolldown/binding-linux-x64-gnu nel vite build.
La lane lo scoprira' una volta sola — questa nota e' la diagnosi pronta.

## APERTO

- nimue stale-config (preesistente, forse curato dalla ricreazione)
- spec formale mutex in devstack-uat spec (vettori copiati dalla verifica di sessione)
- segnalazione cross-lane per security-lane: perche' le loro pipeline erano orfane + il mutex ora esiste
- proposta machinery: preflight distingua rumore-build noto (generated/_extracted/licensing) da
  lavoro lane — auto-ripristino del rumore invece del rifiuto (ora il rifiuto morde dopo ogni kill)
