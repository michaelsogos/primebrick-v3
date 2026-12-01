# Combo API Pagination — paged vocabularies, ordering groups, audit attribution snapshot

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
| dal-v3 src/repository/repository.ts:1851-1900 | `distinctAuditActors` — UNION over main-table created/updated/deleted_by, LEFT JOIN user_profiles + service_registry, `ORDER BY label`, NO pagination/search | the endpoint at the center of the vertical — digit-prefixed uuids sort before letters (ASCII), hence Prime Admin buried under dead-actor noise |
| sdk src/http/entity-router.ts:808-822 | audit-actors route: `handler: async () => ({ items: await service.auditActors() })` — zero query params | pagination/search contract must be added HERE |
| ui src/lib/components/combo-select/combo-select.svelte:679-703 | render window machinery exists: INITIAL_RENDER_LIMIT 50, RENDER_CHUNK 50, client infinite scroll, `onLoadMore` hook documented for server-paged consumers; re-window NEVER on options identity (scroll-position defense) | the building blocks exist — the vertical wires them to real server paging; the flick means the defense leaks somewhere (verify mechanism, cmdk re-filtering suspect) |
| CGUE C-484/24 (18.6.2026) + art. 4 co. 2 St. Lav. + art. 2220 c.c. + art. 17(3)(b)(e) GDPR | audit authorship retention is lawful: work-tool byproduct, not surveillance; erasure yields to legal obligation/legal claims; 10y business records canonical | legal basis for the display_name snapshot design and the two compliance docs — full analysis in website-landing-value-props.md |
| dal-v3 docs/ai/dal-testing.md (Test-DB convention MANDATORY) | Vitest + REAL PostgreSQL no mocks; test tables lifecycle-owned — dropped by the same suite's teardown, never left on shared dev DB; TRUNCATE RESTART IDENTITY CASCADE between tests | the RED spec owns its fixture table lifecycle |
| dal-v3 docs/dev-guide/api-reference.mdx:945 | distinctAuditActors documented contract: entity → Promise<{value,label}[]> — no paging/search | docs are the contract: extending the signature REQUIRES updating this mdx in-turn |
| dal-v3 src/entity/entity-service.ts:109-125 | ListQuery contract: search/page/page_size in — {items,page,page_size,total:bigint} out | the census wire envelope mirrors the list contract for uniformity |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-01 | sed repository.ts:1851-1915 | census reads MAIN table not audit partitions — scalability concern revised: bounded by entity rows, not history | union query verbatim in receipts | paging/search/ordering contract design |
| 2026-12-01 | error-context yaml elt-filters-parity:195 | popover renders raw uuids — dead e2e actors sort first (digit-prefixed, ASCII before letters) | snapshot in test-results | ordering groups task |
| 2026-12-01 | vitest audit-actors-census pre-fix | RED exact 5/5 failed — ordering/pagination/search assenti | run output | implementazione 3 layer |
| 2026-12-01 | vitest audit-actors-census post-fix + regression | GREEN 5/5 + regression dal 976/976 (1 oracolo stale aggiornato al nuovo contratto) + tsc dal/sdk puliti | run output | prova del 9 |
| 2026-12-01 | playwright audit-actors-census.spec.ts (fe) | PROVA DEL 9 verde 3/3 in 10.2s — envelope paginato + ordering groups + search server-side attraverso il gateway reale con sessione utente | run output | ledger+commit |
| 2026-12-01 | vitest audit-actors-census (ERR13 red→green) + regression + tsc | PAGE_SIZE_MAX turn: RED exact-point poi GREEN 7/7 + regression dal 978/978 + tsc dal/sdk puliti. `PAGE_SIZE_MAX=250` esportato da @primebrick/core (wire contract unico); dal `coercePageSize` fail-closed shared list+census; `PageSizeExceededError extends ValidationError` (ERR13) — oracolo list pre-esistente passa invariato, prova che la gerarchia è il design corretto | run output | prova del 9 wire |
| 2026-12-01 | playwright audit-actors-census.spec.ts 4/4 | PROVA DEL 9 verde — page_size=251 → **422 ERR13** sul wire reale, page_size=250 → 200, mai clamp silenzioso | run output | ledger+commit |
| 2026-12-01 | grep mapper per ERR11 | **GAP SCOPERTO**: ERR11 (reversed-pair circular reference) è pg_raise di produzione in repository.ts:2534 ma NON ha caso in mapDalError → cade in default/500 invece di 409. Censito come known gap in error-mapping.mdx — fix rinviato a turno dedicato (decisione utente) | codice verificato | decisione utente su ERR11 |
| 2026-12-01 | docs | **Error census doc scritta** (user-ordered SUBITO): sdk dev-guide error-mapping.mdx — tabella completa ERR01-ERR13+legacy, classi origine PG/TS, verdetto 422 motivato (413/416/449 scartati), regola PAGE_SIZE_MAX=250 documentata anche in entity-router.mdx | file committati | commit dependency order |

## Status: 🟠 WIP — Plan date: 2026-12-01 / multi-turn

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | **Sorting 3-group nel census audit-actors** | ✅ done | 2026-12-01 | CASE WHEN grp + ORDER BY grp,label — repository.ts; provato dal-spec 5/5 + wire 3/3 |
| 2 | **Contratto paginazione+search server-side su audit-actors** | ✅ done | 2026-12-01 | envelope {items,page,page_size,total} dal→service→router; search ILIKE su label+value; api-reference.mdx aggiornato |
| 3 | **Combo-select: wiring server-paged reale** — consumer compone onLoadMore; pre-buffer quando l'ultima pagina caricata diventa visibile (raffinamento del -20: la latenza non deve mai far toccare il fondo); append senza flick | ⏳ not done | — | machinery render-window già esiste |
| 4 | **Footer sticky nel popover** — "Stai visualizzando x di y {plural entity}" — copy in tutte le 7 lingue | ⏳ not done | — | requisito utente |
| 5 | **Scroll-flick fix** — l'append non deve resettare la posizione; verificare il meccanismo empiricamente (sospetto re-filtering cmdk su options identity) | ⏳ not done | — | bug osservato da utente |
| 6 | **Scrollbar verticale sottile sempre visibile** nei popover combo | ⏳ not done | — | requisito utente |
| 7 | **Censimento findAll()** — quante volte i servizi chiamano findAll, reverse-path alle rotte che la espongono, chi consuma; classificato (legittimi boot-config vs violazioni) — GET ALL è data-breach legalizzato, vietato per costruzione tranne export system RBAC | ⏳ not done | — | audit di governance, output: report nel piano |
| 8 | **Test redesign** — elt-filters-parity:195 riscritto: scroll N pagine → item appare; poi la via utente vera: search nella popover → trova; mai più first-N visibility | ⏳ not done | — | il test attuale fallisce deterministico per census inquinato |
| 9 | **display_name snapshot nelle righe audit** — copia frozen at write-time; profilo cancellabile integralmente, attribuzione operativa sopravvive privacy-compliant | ⏳ not done | — | design ratificato; open question utente: qui o nel futuro sistema JOB GDPR? |
| 10 | **Doc DEV audit trail** — perché audit funziona così, cosa salva, giustificazione difensiva GDPR + frase canonica art. 30 | ⏳ not done | — | taglio dev |
| 11 | **Doc USER audit trail** — prolissa, usage-oriented, normative spiegate, sempre "privacy compliant" | ⏳ not done | — | taglio end-user |
| 12 | ~~Nota compliance nel piano website~~ | ✅ done | 2026-12-01 | website-landing-value-props.md — sezione compliance deep-dive con fonti |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — il framing corretto del problema (utente, 2026-12-01)

"Prime Admin non si vede" NON è un bug — in un'azienda di 100 dipendenti
qualcuno finisce sempre in fondo. Il problema vero è la UX della combo:
paginazione, indicazione x-di-y, pre-buffer fluido, search come via primaria.
Gli uuid morti sono attesi e corretti: traccia storica di chi non esiste più
(turnover 20-30%/anno + cancellazione post-disabilitazione T≥30gg = uuid
persi per sempre in produzione, non solo nei test — il sistema JOB GDPR/DPO
gestirà il lifecycle, è nel futuro).

## Part B — sequencing proposto (dipendenze reali)

1. **Turno 1**: task 1+2 — il census endpoint completo (ordinamento + paging +
   search) con RED spec API-level. Sblocca tutto il resto.
2. **Turno 2**: task 3+4+5+6 — la combo UI (wiring, footer, flick, scrollbar).
3. **Turno 3**: task 8 — test redesign end-user (scroll + search).
4. **Turno 4**: task 7 — censimento findAll (investigation + report).
5. **Turno 5**: task 9 — snapshot display_name (dal-level, patches).
6. **Turno 6**: task 10+11 — le due doc (dopo lo snapshot: descrivono il
   comportamento finale).

## Part C — note tecniche verificate

- Il census NON scansiona partizioni audit: UNION su 3 colonne della tabella
  principale — scala con le righe vive dell'entità, non con la storia.
- La combo ha già render-window 50+50 e hook onLoadMore — il vertical è
  wiring, non riscrittura.
- `system` writers risolvono via service_registry — gruppo 2 (fictitious
  non-uuid) include migration-*, nats subjects, system:<code> non risolti.
