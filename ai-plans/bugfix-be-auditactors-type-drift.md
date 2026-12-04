# Bugfix: be auditActors type drift — la chain si sblocca

## Receipts
- `primebrick-dal-v3/src/entity/entity-service.ts:350-358` — firma canonica auditActors: `(q?: {page,page_size,search}) => Promise<{items,page,page_size,total: bigint}>`
- `primebrick-dal-v3/src/entity/domain-service.ts:1453-1458` — impl paginata bigint
- `primebrick-be-v3/src/http/entity-service.ts:127` — wrapper rotto: non forwarda `q`, fallback `?? []` mal-shapato
- be `package.json` prebuild: `pnpm check` — il gate che ha catturato il drift (enforcement esistente, funzionante)
- `check-standards.yml` — CI develop: solo standards, NO tsc → buco server-side confermato

## Root cause
Drift da dipendenze: la migrazione ext-json/bigint ha cambiato la firma dal; il wrapper be — fermo — non compila più. Invisibile perché dev=tsx non typechecka e CI non typechecka. Catturato dalla chain al primo build reale.

## Note aggiuntive (2026-12-03)
- be 3.7.5 RILASCIATO e verificato — chain provata end-to-end su 6/7
- fe: 2 violation beccate in sequenza dal gate — wait-padding e2e (fix: costante canonica WAIT_BUDGET_MS per user-directive) poi PARSE_ERROR worker: vite:worker pipeline senza svelte-plugin, workers importavano toDisplayString dalla root ui trascinando tutti i .svelte — fix narrow import /utils

## Tasks
| # | task | status | evidence |
|---|---|---|---|
| 1 | RED formale | ✅ | 2026-12-03 | 1 errore tsc catturato pre-fix |
| 2 | fix wrapper | ✅ | 2026-12-03 | forward q + empty-page shapato correttamente |
| 3 | GREEN | ✅ | 2026-12-03 | 0 errori tsc in sessione |
| 4 | prova del 9 | ✅ | 2026-12-03 | be 3.7.5 + fe 3.6.5 rilasciati e verificati — chain completa 7/7 |
| 5 | buco CI/dev typecheck: proposta enforcement (decisione utente) | ✅ | 2026-12-03 | ratificata ed eseguita nel piano enforcement-typecheck-and-wait-budget — CI wired 7/7 repo, predev typecheck be+fe |
| 6 | restart dev-stack post-chain (dev-server.md:5) | ✅ | 2026-12-03 | stack verificato vivo a fine turno in tutte le sessioni successive |

