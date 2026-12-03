# Enforcement: CI/dev typecheck hole + WAIT_BUDGET_MS retrofit

## Origine
Debiti registrati in governed-release-automation.md dopo la chain 7/7:
1. CI check-standards non lancia tsc — il drift-da-dipendenze entra da lì (prova empirica: be rotto giorni invisibile)
2. dev non typechecka durante lo sviluppo (tsx transpile-only) — divergenza dev/prod
3. 1074 timeout literals in e2e — la costante WAIT_BUDGET_MS esiste ma la migrazione è debito; senza enforcement sul letterale il drift ricomincia

## Receipts (doc:line)
- primebrick-be-v3/package.json predev/prebuild — predev: solo standards; prebuild: check completo
- be .github/workflows/check-standards.yml — solo check-standards.ts, NO tsc (letto in sessione)
- fe docs/ai/e2e-browser-session.md — wait budget 5s per step, padding vietato
- src/e2e/helpers/wait-budget.ts — WAIT_BUDGET_MS = 5_000 canonico

## Tasks
| # | task | status | evidence |
|---|---|---|---|
| 1 | TIC: censimento typecheck CI 7 repo + distribuzione literals per valore/tipo | ✅ | buco UNIVERSALE: zero typecheck su develop push in 7/7; literals 846 al budget vs 182 over-budget |
| 2 | slice A: CI typecheck wiring dove manca — spec: push di codice non-compilante = CI rossa | ✅ | tools/check-types.ts spec 4/4 GREEN (fixture RED provato); job wired 7/7 repos; PROVA DEL 9 LIVE: check-types job green su GitHub in core+sdk+ui (ui = custom svelte-check, varianza critica); catch LIVE pre-wiring: boilerplate bigint drift trovato+fixato (config-entries.service.ts BigInt) — il buco era reale |
| 3 | slice B: dev typecheck continuo (design + implementazione) | 🔶 | us services avevano GIÀ check:types in predev (pattern canonico); libs coperti per costruzione (build=tsc); be wired+committed (tsc 4.7s misurato); fe wired — verifica costo in corso |
| 4 | slice C: migrazione literals + enforcement check-standards anti-letterale | ⏳ | — |
