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

## 2026-12-11 — TOC eseguito — migrazione shippata, verifica bloccata da anomaly esterna (STOP→utente)

### Execution ledger
| step | esito | evidenza |
|---|---|---|
| RED check | ✅ 45 violazioni, exit=1 | baseline onesta same-line matching (window-match scartato: falsi positivi su waitForEvent adiacenti — census-driven) |
| migrazione | ✅ 45/45 literal eliminati in 7 file | jobs-pages 27, form-lifecycle 7, deletion-filter 3, entity-events 3, schedule-spec-assist 2, run-as-editorial 2, ai-bubble-chrome 1; forme: `toBeVisible({timeout})` sole-option ×42, multi-prop ×1, second-arg toContainText ×2 |
| enforcement | ✅ clean su 118 spec file, wired in `pnpm check` + script `check:e2e-budget` | commit FE `184a4d5c` |
| GREEN migrated files | ⚠️ PARZIALE — verdetto onesto | batch run 1: **27 passed** inclusi file migrati con budget dottrinali; poi blocker ambientale (sotto) |
| prova del 9 | ⏳ BLOCCATA | richiede decisione utente sul conflitto rate-limit |

### ANOMALIA STOP→UTENTE — conflitto rate-limit R18 vs suite e2e (NON causato dalla migrazione)

Evidenza raccolta:
- screenshot fallimento: login page con box rosso **"Rate limit exceeded"**
- firma uniforme dei failure: `admin-login.ts:94` waitForURL redirect — mai un boot-gate
- degradazione progressiva: run1 13 fail → warm-rerun 33 fail → seriale sempre-verde fallisce anche lei
- Redis live: `primebrick:security_rate_limit:ip_penalty:auth-public:GET /api/v1/auth/config:127.0.0.1` con PTTL ~24h (escalation)
- meccanismo: `security_rate_limit_auth_public_user_points=5` per 300s per utente + IP points + escalation steps; la suite logga `e2e_test_admin` una volta per test → incompatibile per costruzione con qualsiasi batch run parallelo
- il BE è sano: login API risponde 401 in 24ms su probe manuale
- ai-bubble-chrome edit NON verificabile a runtime: la spec fallisce preesistentemente all'auth Edge session (linea 83) prima di raggiungere la linea editata (103) — ledgered trasparente, coperto da typecheck+enforcement gate

### Decisioni richieste all'utente (security-vs-testability)
- (a) esenzione e2e actor dal rate limiting (territorio security-session)
- (b) shared storageState login-once (pattern canonico Playwright, refactor suite grande)
- (c) raise dev config (indebolisce realismo)
- (d) flush chiavi redis in globalSetup (necessario ma non sufficiente: cap 5/300s utente scatta dentro una singola run)
- nota operativa urgente: la penalty escalation su 127.0.0.1 (~24h) impatta ANCHE il testing manuale browser dell'utente sul dev stack — flush manuale redis come mitigazione immediata, attendendo ratifica

| # | task | status | notes |
|---|---|---|---|
| 2 | TOC: RED check + migrazione boot-gate + GREEN + p9 + ledger | ⏳ partial — migrazione+enforcement shippati `184a4d5c`; GREEN/p9 bloccati da anomaly rate-limit | attesa decisione utente security-vs-testability |

## 2026-12-13 — verifica empirica cross-sessione: decisione (a)-(d) MORTA, limitatore scagionato

Direttiva utente: la questione era già risolta e testata dal refactor — verificare empiricamente, mai speculare.

**Evidenza hard raccolta**:
- probe PTTL incrociata sul tracker `ip_penalty:auth-public:GET /api/v1/auth/config:127.0.0.1`: 13.257.743ms → 12.897.501ms in ~6min — decadimento uniforme senza refresh → **zero nuovi penalty event durante le batch run di oggi** (auth-login-boot 6/6 + victim batches, tutte verdi);
- zero chiavi `primebrick:security_rate_limit:*block*` attive su Redis live;
- `auth_events` ultime 48h: solo `login`/`login_failed` normali — 43 login tutti riusciti, nessuna traccia di blocco.

**Verdict**: la chiave penalty è archeologia delle batch pre-refactor del 12-12 sera — la suite login-per-test era per costruzione il bot che il limitatore è progettato per fermare, e il limitatore fece CORRETTAMENTE il suo lavoro. Il refactor shared-worker-session (1 login/worker + restore) ha curato la causa: la suite post-refactor non colpisce il limiter nemmeno in batch multiple. (b) è implementata; (a)(c)(d) sono non-risposte a un non-problema — e se una run futura sforasse il cap sarebbe il segnale giusto di regressione bot-like, mai da silenziare con esenzioni. **La decisione richiesta all'utente è ritirata — non serve più decidere nulla.**

Restano aperte in questo piano solo esecuzioni: GREEN batch dei 7 file migrati (bloccata all'epoca dall'anomalia, oggi eseguibile) + DEBT-1 classificazione literal 10s/15s.
