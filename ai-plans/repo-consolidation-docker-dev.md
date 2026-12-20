# Repo Consolidation — Docker-Dev End-State (LANCELOT era)

## Mission (user directive 2026-12-21, verbatim)

Ogni repo in `D:\git\primebrick` deve: committare tutto, pushare, chiudere le
feature via governed finish, trovarsi su `develop` e rimanerci — perché OGNI
cosa deve essere docker dev. Verificare che non si chiuda qualcosa montato da
docker che dipende dal branch; valutare merda/oro per orfani e untracked.
Rotture accettate (non siamo in prod). Ritmo ratificato: **TIC approfondito →
piano aggiornato → TOC, gruppo per gruppo**.

## Docker-mount facts (docker inspect, 2026-12-21)

- Tutti i microservizi TS dev (galahad/avalon/crm/chancellor/kay/nimue/herald) montano
  l'INTERO `D:/git/primebrick` → `/mnt/host/d/git/primebrick`: il checkout working-tree
  È ciò che il container esegue — il branch non conta per il mount, conta il contenuto.
- py-boilerplate monta: us-v3/py-boilerplate→/app, core-py/src, dal-py/src, sdk-py/src.
- seaweedfs/casdoor montano be-v3/infra config.
- Conclusione dottrinale: chiudere branch non rompe mount SE tutto è committato
  prima (il merge preserva il contenuto nel tree). Zero perdita = zero rottura docker.

## TIC — GROUP A (leaf repos) — receipts 2026-12-21

Receipts: feature-drive-file-explorer.md:60,70,72 (explorer archetype + tree-view
vendored consumato dalla drive lane); core/AGENTS.md hard-invariant
`@primebrick/decimal` dipendenza runtime (decimal è ORO, mai orfano);
gitflow doctrine: finish solo via `primebrick-v3-sdk/tools/gitflow.ts`, basi
merge-only, audit finale. Stato misurato: tutti e 4 i branch pushati su origin,
tutti i tree puliti (dirty:0), tutti 0-behind develop.

| repo | branch | ahead | contenuto | verdetto |
|---|---|---|---|---|
| primebrick-decimal | feature/licensing-notices | 2 | licensing artifacts npm + TIC doctrine | ORO completo |
| primebrick-v3-docs | feature/privacy-retention-matrix-docs | 2 | GDPR retention truth + gitflow cadence | ORO completo |
| primebrick-v3-core | feature/fabric-instance-pin | 1 | kind explorer — sesto archetipo page-route | ORO completo (unit chiusa, backend slice ledgered GREEN 13/13 nel drive plan) |
| primebrick-v3-ui | feature/tables-dictionary-icon | 39 | NON un'icona: intero programma AI-module vendoring (brain worker/client, ai-chat chrome, stepper wizard, tree-view file-tree, entity-op moves) — 165 file +40809/-7572 | ORO mid-programma — merge lossless accettato per direttiva utente |


## TIC — GROUP B (multi-lane integration fabric-instance-pin) — receipts 2026-12-21

Receipts: arch-vault-kms.md (ceremony dialog wip lane), arch-dynamic-port-fabric.md
(R.26 bun-native migration doctrine), git log evidence. Stato misurato al momento
del TIC: TUTTI i tree puliti (le lane hanno committato il dirty autonomamente
nell ultima ora — sdk 123→126 ahead, be 9→11), TUTTI 0-behind develop, TUTTI
synced al byte con origin. Close lossless per costruzione.

| repo | ahead | composizione | note |
|---|---|---|---|
| primebrick-dal-v3 | 1+merge | crypto custody Uint8Array widening + licensing | completo |
| primebrick-fe-v3 | 10 | kms ceremony dialog WIP esplicito + custody stepper | wip accettato per direttiva |
| primebrick-be-v3 | 11 | R.26 async ripple fixes + kms ceremony i18n patch | develop eredita boot rotto (Bun undefined) — accettato |
| primebrick-v3-sdk | 126 | R.26 migration + parallel-lanes governance + pin/race polyglot | chiuso PER ULTIMO: ospita gitflow.ts |

Ordine TOC: dal → fe → be → sdk. Branch extra sdk (export-tz-determinism,
gitflow-parallel-lanes+worktree) NON in scope gruppo B — gruppo D.


## TIC — GROUP C (live lanes) — receipts 2026-12-21

SVOLTA: le lane stanno auto-convergendo in parallelo (stessa direttiva utente).
Evidence: us-v3 drive-file-explorer GIA chiuso dalla lane stessa dentro
fabric-instance-pin (merge 0dc7366 — avalon explorer backend + S-VERSIONING),
workspace drive branch gia sparito (0 commit unici), zero dirty ovunque.

| repo | branch da chiudere | ahead | stato |
|---|---|---|---|
| primebrick-us-v3 | feature/fabric-instance-pin | 3 | drive close merge + docs regen + env — lane autoconverged |
| primebrick-workspace | feature/fabric-instance-pin | 134 | ledger condiviso + drive + polyglot + consolidation |
| primebrick-v3-website | feature/visionary-deep-treatment | 16 | cto deep treatment — idle, clean |
| primebrick-v3-core-cs | feature/cs-w01-extjson | 6 | cs-w01 slice — checkpointed 18/12, pushed |
| primebrick-v3-sdk-cs | feature/cs-w01-extjson | 7 | idem |
| primebrick-v3-dal-cs | feature/cs-w02-mg1 | 10 | cs-w02 slice — checkpointed 19/12, pushed |
| primebrick-v3-polyglot-converter | feature/cs-w01-extjson-pipeline | 18 | conversion pipeline — v0+ skeleton fail-closed by contract |

WORKTREE-problem rimandato a gruppo D: website-compliance (compliance-pages,
idle dal 18/12) e fabric-spec-cs-w01 hanno branch checkout in worktree linkati —
il finish non puo cancellare branch checked-out altrove. Decisione gruppo D.

### GROUP D wave-1 (merda vera — user approved 2026-12-20) — EXECUTED ✅

| item | esito verificato |
|---|---|
| D1 decimal-cs;C | cancellato — era vuoto (0 file verificati pre-delete) |
| D10 node_modules root | cancellato — nessun package.json root verificato |
| D3 pw-edge-profile 6.1GB | cancellato — temp 7.0GB → 247MB |
| D4 deploy-out+ci-repro | cancellato |
| D9 marketing-capture | cancellato |
| D12+D17 export-tz-determinism (L+R), nav-virtual-groups-red-specs (R) | cancellati — lossless riverificato live: 0 commit unici vs develop. polyglot-versionfiles: gia pulito dalle lane. Nota: git branch -d rifutato per upstream-heuristic, completato -D dopo riprova dello 0-unique. sdk audit finale clean |

RESTANO (decisioni utente pendenti): D11 stash degenere, D14 fabric-spec cs-w01
(5 unici), D15 compliance-pages (1 unico), D6 investor-pack, D7 lucide-fork,
D13 gitflow-parallel-lanes (1 unico oro), D16 reports gitignore.

### GROUP D wave-2 (D13+D16 — user approved 2026-12-20) — EXECUTED ✅

| item | esito |
|---|---|
| D13 gitflow-parallel-lanes | ORO RECUPERATO: la dottrina parallel-lanes canonica in docs/gitflow.md NON era in develop (il codice c era arrivato via fabric-instance-pin, la prosa no). Merge develop→feature nel worktree pulito, worktree rimosso (0 dirty lossless), finish governed — sdk develop ora porta la dottrina corretta |
| D16 fabric-spec reports/ | micro-feature reports-artifacts-ignore → finish governed. FALSO ALLARME flipper risolto: era il tool stesso che checkouta develop per primo — su develop la gitignore non aveva reports/, i file ridiventavano visibili, cleanOrDie falliva. Risolto spostando reports/ di lato durante il finish (rigenerabili per dottrina) e ripristinando dopo |

Lezione di strumento ledgered: gitflow finish verifica la pulizia DOPO il checkout
della base — untracked visibili solo sulla base bloccano sempre. Workaround
sanctioned: aside+restore.

### GROUP D wave-3 (D11+D14+D8 — user decisions 2026-12-20) — EXECUTED ✅

| item | esito |
|---|---|
| D11 stash us-v3 | DROPPED — era degenere (diff vuoto verificato). Zero stash residui |
| D14 fabric-spec cs-w01-extjson | MERGE CHIRURGICO con union resolution: conflitto architetturale governance (registry-backed di develop vs hardcoded cs) risolto preservando ENTRAMBI — architettura develop + costanti/asserzioni cs; run.ts union di dockerPreflight (py) + csDockerTesteeCommand (cs). Estrazione da marker con repair di 2 opening-line mangiate. matrix.json/md da develop (rigenerabili). Merge committed+pushed dal worktree, worktree smantellato, finish governed completato. Audit finale clean. NOTA per il ritorno cs: la suite compliance-matrix rieseguita dira se la wiring union regge — utente ha ratificato "al ritorno sistemiamo" |
| D8 temp purge | 481 entry debris eliminate — temp 7.0GB -> 126MB. Residui giustificati: investor-pack (D6 user: reference per agente), lucide-fork (D7 — PR #5215 verificata APERTA upstream, lavoro salvo su GitHub), cloudflared.exe+mailpreview+qn-renders (IN USO da processi attivi verificati — deletion impossibile e sbagliata) |
| D15 compliance-pages | NON TOCCATO — lane attiva (user decision) |
| D6 investor-pack | preservato — reference per il progetto (user) |

Lezione debris: /dev/null su Windows scrive un file chiamato nul — mai usarlo
come outfile nei check.

### EPILOGO — ratifiche architetturali utente (2026-12-20 sera)

1. **be-v3 MUORE** — "il re e morto, lunga vita al re LANCELOT": il monolito
   backend e legacy in dismissione, NON si dockerizza. Nessun investimento
   nuovo. La questione boot-rotto resta governata dal piano repair-be-crosslane
   come propria storia, ma strategicamente il futuro e la fabric poliglotta.
2. **fe-v3 + v3-ui restano host per design** — ratificato: vite/browser non
   vanno in docker. Non e un gap, e la forma corretta.
3. **website, docs, workspace: host per design** — ratificato.
4. **fabric-spec** = il tribunale language-neutral del programma poliglotta
   (contratto contro cui python/CS sono MISURATI, mai contro il TS). Host per
   design: pilota docker, non ci vive.
5. **polyglot-converter** = la pipeline TS->CS del programma. Tooling interno,
   mai runtime, mai dipendenza. Host per design.
6. Rischio rami-fossili concentrato su fe/be/ui/website — mitigato da gitflow
   audit di routine, non da docker.

CONSOLIDAMENTO: CHIUSO. 19/20 repo su develop sync; website porta la lane viva
ai-debt-narrative del proprio programma, si allinea alla sua chiusura.

us-v3 residui: stash@{0} su main (gruppo D), .gitignore staged-opaque (verifica).


## TIC — GROUP D (orfani/merda/untracked) — receipts 2026-12-21

Receipts: tech-debt-register.md:22 (orphan cleanup guard), sdk/docs/gitflow.md:41,53
(parallel feature branches on origin legit — never violation), docker inspect facts.
EVIDENZA CHIAVE: _lanes/ sono le POSTAZIONI ATTIVE delle lane parallele (commit
misurati 15:22 e 14:39 di oggi) — i lane lavorano li, mai nel tree principale.
Il tree principale D:/git/primebrick/primebrick-* e cio che docker monta ed esegue.

| # | item | evidenza | valutazione tecnica |
|---|---|---|---|
| D1 | primebrick-decimal-cs;C/ | directory 0 byte, non-repo, nome da typo shell | MERDA pura — cancellazione a zero rischio |
| D2 | _lanes/ (8 clone) | attivi OGGI — postazioni lane | ORO intoccabile — mai parte della cleanup |
| D3 | temp/pw-edge-profile 6.1GB | browser cache playwright | MERDA rigenerabile — 87% del volume temp |
| D4 | temp/deploy-out 582M + ci-repro 105M | output build/ci | MERDA rigenerabile |
| D5 | temp/cloudflared.exe 66M | binary tool riscaricabile | merda-recuperabile |
| D6 | temp/investor-pack 34M | materiale investor?? | INcerto — contenuto business utente, NON toccare senza parere |
| D7 | temp/lucide-fork 28M | fork lucide (skill icons-watch lo usa?) | forse ORO — verificare skill |
| D8 | temp/*.mts/*.py (~470 file) | script scratch sessioni | merda-debris in sede sanctioned |
| D9 | test-results/marketing-capture 1K | artifact test | MERDA rigenerabile |
| D10 | node_modules root 51M SENZA package.json | install scappato in dir sbagliata | MERDA pura rigenerabile |
| D11 | us-v3 stash@{0} (3/12, main) | diff VUOTO — stash degenere | MERDA — ma drop e distruzione: utente decide |
| D12 | sdk export-tz-determinism | 0 commit unici — fully merged | MERDA lossless provata (branch, non contenuto) |
| D13 | sdk gitflow-parallel-lanes + worktree | 1 commit UNICO: retire single-branch era (17/12) | ORO piccolo — chiudere governed o mergiare |
| D14 | fabric-spec cs-w01-extjson + worktree | 5 commit unici cs lane mid-programma | ORO mid-flight — chiudere = interrompere lane cs? |
| D15 | website compliance-pages + worktree | 1 commit unico pilot idle dal 18/12 | oro embrionale — utente decide |
| D16 | fabric-spec reports/ untracked | output tribunali rigenerabile | ignorare via .gitignore — mai committare artefatti |
| D17 | sdk remote orphans | export-tz/nav-virtual-groups/gitflow-polyglot-versionfiles merged | MERDA lossless remote |

WORKTREE-doctrine: branch checkout in worktree linkati non cancellabili dal repo
principale — o si smantella il worktree (git worktree remove) o si finisce da dentro.

## TOC execution ledger

### GROUP A — 2026-12-21 — CLOSED ✅

| repo | branch chiuso | esito verificato |
|---|---|---|
| primebrick-decimal | feature/licensing-notices | merged develop, pushed, deleted L+R — audit clean |
| primebrick-v3-docs | feature/privacy-retention-matrix-docs | merged develop, pushed, deleted L+R — audit clean. ORFANO trovato+rimosso: chore/gitflow-cadence-docs (zero commit unici, diff vuoto — cancellazione lossless provata) |
| primebrick-v3-core | feature/fabric-instance-pin | merged develop, pushed, deleted L+R — audit clean |
| primebrick-v3-ui | feature/tables-dictionary-icon | merged develop (39 commit programma AI-module vendoring), pushed, deleted L+R — audit clean |

Nota: merge tutti lossless — 0 behind develop, zero dirty, branch gia pushati.
Docker-impatto: nullo per costruzione (tree content preserved by merge).

### GROUP B — 2026-12-21 — CLOSED ✅

| repo | esito verificato |
|---|---|
| primebrick-dal-v3 | finish governed clean — audit verde, develop+main only |
| primebrick-fe-v3 | finish governed clean — audit verde |
| primebrick-be-v3 | finish governed clean — audit verde |
| primebrick-v3-sdk | finish governed con recovery: merge prodotto dal tool, push rifiutata perche origin/develop era avanzato (lane merges del 17/12: gitflow-polyglot-versionfiles + workflow-resume-vocabulary — il develop locale era stale). Recovery merge-only per dottrina: merge origin/develop (ort, ZERO conflitti), push aa262aa, branch deleted L+R. Audit dogfood: il tool mergiato (parallel-lanes + versionfiles + polyglot) gira e riporta correttamente. |

Scoperte gruppo D esposte dall audit sdk:
- feature/export-tz-determinism: ORFANO fully-merged (zero contenuto unico), 2 commit unpushed ma gia in develop pushato — cancellazione lossless
- feature/gitflow-parallel-lanes: attivo nel worktree sdk-gitflow-lanes, 128 behind — decisione lane
- remote orphans: gitflow-polyglot-versionfiles (merged), nav-virtual-groups-red-specs (da valutare)

### GROUP C — 2026-12-21 — CLOSED ✅

| repo | esito |
|---|---|
| primebrick-us-v3 | chiuso con recovery untracked: lancelot/.env+nimue/.env (NASCITA LIVE osservata — dir create alle 15:20 durante il TIC) spostati di lato per il finish e ripristinati — mai committati perche i .gitignore interni dei neonati li ignorano per policy di scaffold (evidenza: check-ignore lancelot/.gitignore:3). Oro preservato fisicamente, la lane lo committera da nascita completa |
| primebrick-v3-core-cs | finish clean |
| primebrick-v3-sdk-cs | finish clean |
| primebrick-v3-dal-cs | finish clean |
| primebrick-v3-polyglot-converter | chiuso dopo flush coverage-report.json (artefatto rigenerato residuo lane) |
| primebrick-v3-website | finish clean — compliance-pages resta in worktree (gruppo D) |
| primebrick-workspace | finish clean — 134 commit integrazione in develop |

Nota operativa: pre-commit hook merge-only verificato attivo (blocco diretto su develop) —
i ledger post-consolidation passano da micro-feature governed, questa e la prima.

## Groups roadmap

- A: leaf libs (decimal, docs, core, ui) — TIC done
- B: multi-lane integration fabric-instance-pin (sdk, fe, be, dal)
- C: live lanes (us-v3, workspace, website, cs-lanes, polyglot-converter)
- D: merda/orfani (decimal-cs;C empty dir, _lanes/ worktrees, us-v3 stash,
  sdk export-tz-determinism local branch, website-compliance/fabric-spec-cs-w01/sdk-gitflow-lanes worktrees)
