# release-patch-all — patch-increment release of every repo

## TIC receipts (doc:line)
- `primebrick-v3-core/docs/gitflow.md:9` — governed close ONLY via `bun ../primebrick-v3-sdk/tools/gitflow.ts finish`; raw merge/delete forbidden
- `gitflow.md:96-110` — release flow: branch from develop → version:auto bump committed BEFORE merge → finish merges main + tag (no v-prefix, derived from branch name) + back-merge develop
- `gitflow.md:131-136` — deliberate PATCH increment is legal: `release/<same major.minor.patch+1>`, user-owned forcing
- `gitflow.ts:68,177-181` — BASE map release→main; tag derived from branch segment
- `git flow` AVH 1.12.3 installed (~/bin) — legal for start/publish, never for finish

## Census stato (2026-06-22)
| repo | branch aperto | ahead | tag latest | pkg version | note |
|---|---|---|---|---|---|
| core | feature/elt-visibility-prefs-v3 | 23 | 3.4.8 | 3.4.8 | pulito |
| dal | feature/sequence-revive-docs | 39 | 3.6.4 | 3.6.4 | pulito |
| sdk | feature/nav-derive-entity | 25 | 3.5.3 | 3.5.3 | pulito |
| ui | feature/ext-json-strict-codec | 83 | 3.5.1 | 3.5.1 | pulito |
| us | feature/sequence-revive-docs | 32 | 3.6.3 | (per-service) | release chiuse correttamente |
| be | feature/sequence-revive-docs | 21 | v3.7.2 | 3.7.3 | **main porta release/3.7.3 MAI taggata** |
| fe | feature/sequence-revive-docs | 109 | v3.6.2 | 3.6.3 | **main porta release/3.6.3 MAI taggata** |

Anomalia fe/be: tag storici v-prefixed (deviazione legacy); le ultime release sono mergeate in main ma senza tag — chiuse fuori dallo strumento governed.

## Design
Per repo, ordine core→dal→sdk→ui→us→be→fe:
1. `gitflow.ts finish` del feature branch aperto → develop
2. `git flow release start <x.y.z>` da develop → `pnpm run version:auto` → commit bump
3. `gitflow.ts finish` → main + tag + back-merge develop + delete local/remote

Versioni (patch): core 3.4.9 · dal 3.6.5 · sdk 3.5.4 · ui 3.5.2 · us 3.6.4 · be 3.7.4 · fe 3.6.4

## Ledger

### Rimedio v-tag (direttiva utente — errore agente, debito agente) — COMPLETATO
- fe: 16 v-tag locali / 20 remoti eliminati; equivalenti unprefixed creati agli stessi commit; tag retroattivo `3.6.3` creato al release-merge commit e pushato
- be: 17 v-tag locali / 21 remoti eliminati; equivalenti unprefixed creati; tag retroattivo `3.7.3` creato e pushato
- Verifica finale: 0 v-tag residui locali o remoti in tutti i repo

### Release chain — verificata per-repo (tag su origin AND main version match AND back-merge develop)
| repo | versione | verifica |
|---|---|---|
| core | 3.4.8 → 3.4.9 | tag=1, main=3.4.9, develop allineato |
| dal | 3.6.4 → 3.6.5 | tag=1, main=3.6.5 |
| sdk | 3.5.3 → 3.5.4 | INCIDENTE: no scripts/version-sync.mjs — primo finish taggò package 3.5.3. Riparato: tag rotto eliminato, hotfix/3.5.4 governed con bump manuale. tag=1, main=3.5.4 |
| ui | 3.5.1 → 3.5.2 | tag=1, main=3.5.2 |
| us | 3.6.3 → 3.6.4 | INCIDENTE: back-merge develop fallito mid-finish (tree sporco da regen docs dev-server) — riparato manualmente, audit pulito |
| be | 3.7.3 → 3.7.4 | tag=1, main=3.7.4, develop allineato |
| fe | 3.6.3 → 3.6.4 | tag=1, main=3.6.4 — target esplicito utente raggiunto |

### Censimento finale (post-chain)
7/7 repo: versione main == tag latest, zero branch oltre main+develop, zero v-tag.
us root package.json senza version (monorepo — versioni nei service package.json, sync via scripts/version-sync.mjs root).

### Incidenti e debiti registrati
1. **sdk manca scripts/version-sync.mjs** — bump non automatizzato; il primo finish taggò la versione sbagliata. Debito: portare lo script o documentare la decisione.
2. **Dirty-tree hazard**: i dev server rigenerano `*/docs/user-guide/generated/*.mdx` continuamente — blocca `git flow release start` e ha fatto fallire il back-merge di us. Regen riproducibili ma merge-only rule vieta commit su develop — tensione dottrinale aperta.
3. **Errore agente**: output mascherato con /dev/null nascose il fallimento del release-start di us — cascata confusa. Regola: errori sempre visibili.
4. **Lezione sdk**: verificare il bump PRIMA del finish, ogni volta — "nothing to commit" è un segnale da investigare, mai da ignorare.

### Proposte pendenti ratifica utente (in chat)
- Automazione release governed end-to-end (direttiva 3)
- Root-cause analysis dottrina gitflow (direttiva 4)

## 2026-12-03 — patch release wave (dialog-grid-blowout content)

core 3.4.11, dal 3.6.7, sdk 3.5.8, ui 3.5.4 (dialog grid fix), us 3.6.6, be 3.7.6, fe 3.6.6 (strip spec).
Eventi: preflight stop su us (snapshot-check DRIFT — artifacts db-meta committati mai rigenerati dopo il rename
plural; DB live già conforme, compare no-drift). Fix: artifacts rigenerati, release/3.6.6 completata manualmente
con la sequenza documentata (merge main --no-ff → tag → push → back-merge develop → cleanup). Rerun: skip-clean
corretto sui 5 repo già rilasciati, chain completata be+fe. Enforcement preflight/dead-stop/skip-clean tutti
verificati in produzione in questa wave.
