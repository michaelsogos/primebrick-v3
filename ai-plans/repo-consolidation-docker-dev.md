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

## Groups roadmap

- A: leaf libs (decimal, docs, core, ui) — TIC done
- B: multi-lane integration fabric-instance-pin (sdk, fe, be, dal)
- C: live lanes (us-v3, workspace, website, cs-lanes, polyglot-converter)
- D: merda/orfani (decimal-cs;C empty dir, _lanes/ worktrees, us-v3 stash,
  sdk export-tz-determinism local branch, website-compliance/fabric-spec-cs-w01/sdk-gitflow-lanes worktrees)
