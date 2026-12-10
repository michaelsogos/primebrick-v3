# bugfix-e2e-boot-gate-timeout-debt — migration of fear-timeouts to the doctrine budget

> Governed task born 2026-12-10 from user decision: "30 solo se serve empiricamente,
> altrimenti è pura paura … o la dottrina parla da sola". The evidence says the
> doctrine speaks. Slice: boot-gate literals only; other shapes ledgered as debt.

## DOC RECEIPTS (doc:line — prima di agire)

| doc:line | cosa dice | applicazione |
|---|---|---|
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md` "5 seconds is the expectation budget" | ogni wait in slot ≤5s; se non appare è un PROBLEMA, non un sistema lento | il budget dottrinale è 5s, mai 30 |
| stesso doc: "a generic `timeout: 30000` is a violation — it hides problems instead of surfacing them" | i literal 30s sono violazioni esplicite | migrazione = deletion dell'override |
| stesso doc "Environment confounds" | cold vite-recompile misura COMPILATION, non prodotto; il controllo è il warm rerun | la risposta alla cold-start è il rerun warm, mai un timeout più lungo — conferma che 30s è paura |
| `src/e2e/helpers/wait-budget.ts:12` | `WAIT_BUDGET_MS = 5_000` — la dottrina è già codificata come costante | i boot-gate migrati cadono sul default expect (5s), coerente con i ~1000 usi esistenti |
| `playwright.config.ts` — nessun `expect.timeout` override | default playwright expect = 5s | deletion del literal → esattamente il budget dottrinale |
| workspace `AGENTS.md` "Enforcement over verification" | behavior enforced at construction/lint time | serve un check statico, non solo la migrazione |

## TIC EVIDENCE — misura empirica eseguita (spec persistente `src/e2e/boot-budget.spec.ts`)

Tre run warm consecutivi sullo stack live, delta misurati dentro la spec finale:

| run | BB-1 list→table | BB-2 popup→entity-form-surface |
|---|---|---|
| 1 | 1673ms | 1764ms |
| 2 | 1746ms | 1928ms |
| 3 | 1555ms | 2254ms |

**Verdetto empirico**: boot reale 1.5-2.3s — il budget 5s copre con margine 2-3x;
il literal 30s è 13-20x il bisogno reale. PAURA, non necessità. Utente confermato.

## TIC CENSUS — shape classification (file:line evidence)

- `timeout: 30000` corpus-wide: 46 occorrenze `30000` + 19 `30_000`; shape dominante
  `locator("table")` ×34 + `entity-form-surface` ×7 + sidebar-link ×2 = **boot-gate**
- `jobs-pages.spec.ts` 30s: 25× `table` + 1× form-surface = tutti boot-gate
- `job-trigger-run-as-editorial.spec.ts:33,39` — 2 boot-gate (introdotti da noi,
  copiando il pattern del sibling — la violazione si propaga per copia: lezione doc)
- **NON boot-gate (fuori scope questa slice)**: i literal 15000/10000 su
  `input`, `service-record-panel`, `ref-cell-trigger-text`, `entity-search`
  (jobs-pages ×57), remote-sheet/ai-guide (attese pannello AI/modello — alcune
  forse long-polling dichiarabili). Richiedono evidenza shape-per-shape: DEBT row.

## SCOPE RATIFICABILE

**In scope**: migrazione dei boot-gate literals (`table`, `entity-form-surface`,
sidebar hydration link) in 6 file: jobs-pages (~26), job-trigger-form-lifecycle (6),
job-triggers-deletion-filter (5), job-trigger-run-as-editorial (2),
entity-events-choreography (2), schedule-spec-assist (2) — deletion dell'override,
nessuna altra modifica comportamentale.

**Fuori scope (DEBT-1 ledgered)**: literal 10s/15s e gli shape AI/remote-sheet —
census registrato, classificazione evidence-based rimandata.

## SPEC RED design (prima dell'implementazione)

Enforcement statico, mai una verifica skippabile (doctrine): script
`scripts/check-e2e-wait-budget.mjs` — scansiona `src/e2e/**/*.spec.ts` e fallisce
se un literal `timeout: <n>` con n > 5000 è applicato entro 3 righe da un boot-gate
shape (`locator("table")`, `entity-form-surface`, `a[href^="/system/"]`).
Wired in `pnpm check` come gli altri gate. RED ora: ~45 violazioni. GREEN post-migrazione.

`boot-budget.spec.ts` resta come regression persistente della misura (già GREEN).

## TOC steps (trascrizione)

1. RED: scrivere check + run → violazioni censite (baseline onesta)
2. Migrazione: deletion degli override nei 6 file
3. GREEN: check pulito + **run dei 6 file migrati green in sessione** (warm)
4. Prova del 9: la suite migrata gira verde coi budget dottrinali — l'evidenza
   end-user è che nessun test diventa flaky né lento, e i tempi restano quelli misurati
5. Ledger + commit + push

## Verifica onesta / rischi

- Cold-recompile: il controllo dottrinale è il warm rerun — se un file fallisce cold
  per compilation, si rerunna warm prima di giudicare (mai alzare il timeout)
- `jobs-pages.spec.ts` è grande: la run completa è il costo maggiore della verifica

| # | task | status | notes |
|---|---|---|---|
| 1 | TIC: misura empirica + census + classificazione | ✅ done | 3 run warm 1.5-2.3s; boot-budget.spec.ts persistente GREEN |
| 2 | TOC: RED check + migrazione boot-gate + GREEN + p9 + ledger | ⏳ pending | attende PROCEED |
| 3 | DEBT-1: classificazione literal 10s/15s + shape AI/remote-sheet | ⏳ debt | census nel piano, evidence per-shape rimandata |
