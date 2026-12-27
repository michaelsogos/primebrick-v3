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
