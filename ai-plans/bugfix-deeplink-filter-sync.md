# Bugfix — deep-link filter sync: duplicate-key crash, URL-doesn't-win, dead same-page navigation

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| fe-v3 src/lib/components/entity-list-table/composables/use-url-filters-sync.svelte.ts:10-13 | documented PURPOSE: "primarily so the AI assistant can navigate to a filtered list" | the contract the defects betray |
| fe-v3 src/lib/components/entity-list-table/composables/use-url-filters-sync.svelte.ts:88-101 | positional ids `url-filter-${counter++}` restart at zero per parse event | defect A — collisions across independent parse events |
| fe-v3 src/lib/composables/useEntityList.svelte.ts:354-360 | comment says "URL filters WIN over persisted state" then `_state.advancedFilters = [..._state.advancedFilters, ...url.advancedFilters]` APPENDS | defect B — merge contradicts its own documented contract; stale filters pollute the deep-linked view even when ids don't collide |
| fe-v3 src/lib/composables/useEntityList.svelte.ts:197,313,377 | `skAdvancedFilters` persisted + restored round-trip | the residue that makes defect A fire on the next parse |
| fe-v3 src/lib/composables/useEntityList.svelte.ts:357 | `parseUrlFilters` has exactly ONE caller — inside the init/restore block | no double-parse within a mount — the duplication is restore+append |
| grep `afterNavigate` over fe-v3 src — ZERO hits | no client-side re-parse exists anywhere | defect D — same-route client-side navigation (the AI-assistant case) NEVER applies the deep-link: feature dead when already on the page |
| fe-v3 src/lib/components/entity-list-table/toolbar/FilterBar.svelte:99 | `{#each advancedFilters as filter (filter.id)}` keyed each | the crash surface — `each_key_duplicate` when ids collide |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-01 | probe tmp-nulltest-probe (turno null-test) | crash riprodotto in the wild | each_key_duplicate url-filter-0 in FilterBar — probe playwright | RED spec definitiva |
| 2026-12-01 | npx playwright test deeplink-filter-sync (pre-fix) | RED exact-point: 2 failed 1 passed — (a)+(b) crash/merge e (c) same-page dead fallivano | test-results deeplink-filter-sync | implementazione |
| 2026-12-01 | implementazione useEntityList.svelte.ts:256-282,378-379,431-443 | replace semantics + afterNavigate re-parse + urlSearchApplied guard | npx tsc --noEmit rc=0 | GREEN |
| 2026-12-01 | npx playwright test deeplink-filter-sync (post-fix) | GREEN 3/3 passed in 15.6s — stack reale (FE 5173, BE, DB) | run e2e | regressione spec filtri |
| 2026-12-01 | regressione 4 spec filtri — 12 workers | 29 failed TUTTI al login-username-input timeout — cascata da carico parallelo vite, non regressione (prova: a 4 workers 11/13 verdi) | error-context identici su 4 spec non correlate | analisi 2 residui |
| 2026-12-01 | elt-filters-parity 4 workers | 11/13 — residuo 1: opRows count 2→4 = oracolo STALE del turno null-test (IS NULL/IS NOT NULL ora offerti sulle nullable) — mio, fixato; residuo 2: audit-actor combo — vedi anomalia sotto | error-context yaml | fix oracolo + report anomalia |

## Status: 🟠 WIP — Plan date: 2026-12-01 / turno unico

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | RED spec e2e — tre contratti end-user | ✅ done | 2026-12-01 | deeplink-filter-sync.spec.ts — RED 2F/1P pre-fix |
| 2 | Implementazione: replace semantics + afterNavigate re-parse | ✅ done | 2026-12-01 | useEntityList.svelte.ts — tsc 0 err |
| 3 | GREEN + prova del 9 browser + ledger/commit/push | ⏳ partial | — | GREEN 3/3 fatto; commit in chiusura |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — i quattro difetti verificati (meccanica completa, mai teorizzata)

- **A — id posizionali**: ogni parse numera `url-filter-0..N` ripartendo da zero.
  L'identità non è del contenuto né unica per evento — collisione garantita quando
  due parse indipendenti si incontrano.
- **B — append invece di URL-wins**: il merge concatena i persisted con i parsed.
  Anche senza collisione di id (entry manuali con uuid), il deep-link NON produce
  la vista che promette: i filtri stale dell'utente si intersecano silenziosamente
  — una navigazione `ref_count` può mostrare zero righe per filtri residui.
- **C — NON un difetto** (ritirato dopo analisi): la persistenza dei filtri
  applicati è coerente — una volta applicato, un filtro URL è indistinguibile da
  uno manuale (chip rimovibile). Diventa corretto quando A+B sono sistemati.
- **D — same-page navigation morta**: zero `afterNavigate` in tutto il FE.
  SvelteKit non rimonta il componente su navigazione stessa-rotta — init non
  ri-gira — il deep-link dell'AI assistant è un no-op silenzioso se l'utente
  è già sulla lista. È il caso d'uso DICHIARATO della feature.

## Anomalia scoperta in regressione — PREESISTENTE, non di questo turno (report a utente)

**audit-actor combo — census inquinato da attori effimeri e2e**: il test
`elt-filters-parity.spec.ts:195` fallisce deterministico. Evidenza decisiva
(error-context yaml): il popover renderizza decine di **uuid raw** — attori
effimeri e2e (mintati dal globalSetup, distrutti al teardown) le cui righe
audit RESTANO nel censimento `/entities/job_trigger/audit-actors`. Le label
risolte degli utenti reali (Prime Admin) sono spinte oltre la finestra di
render del combo. Meccanica estranea a questa sessione (i miei diff non
toccano né l'endpoint né il render del combo — verificato: attivazione solo
con hasUrlFilters=true, il test naviga plain). Debito candidato: la pulizia
degli attori effimeri dovrebbe coprire le righe audit che li referenziano,
oppure il census dovrebbe escludere attori non risolvibili a profili vivi.
DECISIONE UTENTE (2026-12-01): **NON è un'anomalia — è comportamento ATTESO e corretto**.
Gli uuid morti sono traccia storica legittima di attori cancellati (in produzione:
turnover + cancellazione post-disabilitazione, non solo test). Il problema vero è
la UX della combo (paginazione, search, ordinamento) — programma spostato in
`combo-api-pagination-plan.md` che include anche il census findAll e lo snapshot
display_name privacy-compliant. Test elt-filters-parity:195 da riscrivere (scroll+
search, mai first-N) — registrato come task 8 del nuovo piano. CHIUSA qui.

## Part B — design della soluzione (da contratto documentato, non inventato)

1. **Replace semantics quando l'URL porta filtri**: `filterValues` e
   `advancedFilters` diventano ESATTAMENTE quelli dell'URL — il commento
   "URL filters WIN" è il contratto; la vista deep-link è la vista promessa.
   Search/search_in si applicano solo se presenti nell'URL (assenza ≠ clear).
2. **Re-parse su navigazione client-side**: `afterNavigate` nel composable —
   se lo search string cambia restando sulla stessa pagina, ri-applica con
   la stessa replace semantics. Nessun loop possibile: la sync è one-way
   (URL → stato), lo stato non riscrive mai l'URL.
3. **Id posizionali RESTANO**: con replace semantics ogni applicazione parte
   da stato pulito — gli id sono unici dentro il singolo parse, che è l'unica
   sorgente. Nessuna finestra di collisione residua. (Panel-created entries
   portano `crypto.randomUUID()` — namespace disgiunto.)
4. Reload della stessa URL deep-linked ri-applica i filtri — coerente: l'URL
   è la verità di quella location; chi non li vuole naviga alla lista plain.
