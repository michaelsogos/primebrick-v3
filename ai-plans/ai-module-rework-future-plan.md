# AI Module Rework — FUTURE plan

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
| primebrick-v3-sdk/docs/dev-guide/service-registration.mdx | routes derived never literals; R1 plural leaf at enrollment | la convenzione che il rename tabella deve soddisfare |
| primebrick-v3-sdk/src/http/derive-entity-nav.ts | leaf derivato dal tableName verbatim; nav:false opt-out | perché ai_cerebellum è escluso oggi e cosa il rename sblocca |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-01 | census tabelle ai schema | ✅ verified | `ai_cerebellum` singolare — unica violazione plurale tra le entity nav-exposed; `ai_models` plurale conforme | rinominare quando si affronta il modulo |

> Piano FUTURE — da affrontare DOPO il rework CRM (decisione utente 2026-12-01).
> La pagina custom di gestione modelli+cerebellum è molto custom e si affronta per ultima.

## Status: ⚪ TODO — Plan date: 2026-12-01 / sera

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | **Rename tabella `ai_cerebellum` → plurale conforme** — patch firmata + entity meta + ogni riferimento SQL; poi rimuovere il `nav:false` se la lista diventa navigabile | ⏳ not done | — | decisione utente 2026-12-01: oggi nav:false perché vive nella pagina custom modelli |
| 2 | **Pagina custom gestione modelli+cerebellum** — una sola nav leaf per modelli+cerebellum; la pagina ha già le sheet per la create cerebellum; molto custom, si affronta per ultima | ⏳ not done | — | ai_model e ai_cerebellum vivono sotto la stessa pagina |
| 3 | Valutare leaf unica nav "modelli+cerebellum" — forma e label_key | ⏳ not done | — | dipende da 2 |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->
