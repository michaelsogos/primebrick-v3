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
- (in corso)
