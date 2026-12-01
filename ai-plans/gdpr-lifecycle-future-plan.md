# GDPR Lifecycle System — FUTURE plan (ex "Opzione B")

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
| primebrick-dal-v3/src/dal/partition-maintenance.ts:70-73 | `{table}_audit` parents synthesized from `@AuditTrail()` entities — `changed_at` key, `auditRetention ?? "12 months"` | receipt fondativo: la retention audit ESISTE già, non è scope di questo piano |
| primebrick-dal-v3/src/dal/partition-maintenance.ts:117-121 | fallback row-level sweep anche per audit non partizionate — "retention never depends on physical shape" | copertura universale già presente |
| primebrick-dal-v3/src/meta/entity-decorators.ts:312 | `@AuditTrail({retention})` override, default `"12 months"` | governance dichiarativa della durata — meta-driven, patch-governed |
| primebrick-dal-v3/src/entity/entity-service.ts:~1231 | coalesce `changed_by_name ?? changed_by_display_name` — frozen snapshot è attribution of record | la firma frozen esiste già — l'erasure la rispetta per legge |
| combo-api-pagination-plan.md (receipts riga audit) | CGUE C-484/24 + art. 17(3)(b)(e) GDPR — cancellazione cede a obblighi legali e difesa in giudizio | base giuridica ratificata per la sopravvivenza della firma |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-01 | census part_config + lettura partition-maintenance | ✅ verified | retention 12 mesi su tutte le `_audit` (partman), `retention_keep_table:false` = DROP; enforcement automatico via `crm.partition_maintenance` system job | nessuna azione — esiste |
| 2026-12-01 | audit snapshot implementato (combo plan task 9) | ✅ done | `changed_by_name` frozen at write-time, read-path consuma snapshot, spec e2e verde | prerequisito del lifecycle erasure |

> Piano FUTURE — separato dal combo-api-pagination plan per decisione utente
> (2026-12-01 sera). Raccoglie tutta l'Opzione B / questione GDPR lifecycle.
> NON iniziare l'esecuzione senza una decisione utente sulle open question.

## Status: ⚪ TODO — Plan date: 2026-12-01 / sera

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | **Erasure orchestration** — art. 17: cosa cancella il sistema, in che ordine, con quale prova (profilo, credenziali casdoor, preferenze, dati operativi — mentre la firma frozen sopravvive per legge) | ⏳ not done | — | studio prima, implementazione poi |
| 2 | **Legal hold** — sospensione retention/erasure per controversie in corso (art. 17(3)(e)) | ⏳ not done | — | interagisce con partition-maintenance: le partizioni in hold non devono essere droppate |
| 3 | **Registro art. 30** — la documentazione vivente dei trattamenti | ⏳ not done | — | probabilmente doc + struttura dati, non solo testo |
| 4 | **Differenziazione retention per categoria** — se mai servirà (oggi 12 mesi uniformi) | ⏳ not done | — | valutare se serve davvero prima di costruire |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Perimetro — cosa RESTA all'Opzione B "il job" (testo ratificato 2026-12-01)

Non la retention — quella c'è. Resta il lifecycle GDPR vero, che oggi non esiste:

- **erasure orchestration**: utente esercita art. 17 → cosa cancella il sistema, in che ordine, con quale prova (profilo, credenziali casdoor, preferenze, dati operativi — mentre la firma frozen sopravvive per legge)
- **legal hold**: sospensione retention/erasure per controversie in corso (art. 17(3)(e))
- **registro art. 30**: la documentazione vivente dei trattamenti
- **differenziazione retention per categoria** se mai servirà (oggi 12 mesi uniformi)

Questo è il perimetro dello studio B — delimitato in modo onesto perché sappiamo cosa già esiste.

---

## Cosa abbiamo GIÀ per costruirlo (inventario verificato)

| Asset | Dove | Rilevanza per il lifecycle |
|---|---|---|
| retention automatica 12 mesi | pg_partman + `dal/partition-maintenance.ts`, eseguita dal system job `*.partition_maintenance` schedulato da job-handler | la base temporale esiste — il lifecycle la orchestra, non la ricostruisce |
| firma frozen `changed_by_name` | dal write-path + read-path coalesce (combo task 9, done) | l'erasure può cancellare la persona senza cancellare la storia — prerequisito risolto |
| job system completo | job-handler con triggers, system jobs materialized (`partition_maintenance`, `sequence_revive`) | l'erasure orchestration è naturalmente un JOB — schedulato, tracciato, ripetibile |
| audit trail universale | ogni scrittura entity tracciata in `{table}_audit` partizionata | la "prova" dell'erasure può essere essa stessa auditata |
| governance patch firmate | db-meta MANIFEST + firme per schema | le mutation del lifecycle (tabelle hold, registro) seguono il canale standard |
| user_profiles come identità centrale | `public.user_profiles` cross-app | il punto pivot dell'erasure — la persona è qui, gli artifact altrove |

## Le domande aperte — l'utente decide, mai indovinare

1. **Chi esercita l'erasure?** L'utente self-service (diritto all'oblio automatizzato), l'admin su richiesta, o entrambi? Il flusso cambia radicalmente.
2. **Cosa sono i "dati operativi" cancellabili?** La firma sopravvive — ma il CONTENUTO delle righe scritte dall'utente (es. un customer creato) non è del cancellato, è dell'organizzazione. L'erasure copre solo i dati personali DELL'interessato (profilo, credenziali, preferenze) o anche artifact dove è referenziato (es. come contatto di un customer)?
3. **Prova dell'erasure**: serve una receipt machine-readable (art. 5(2) accountability) — auditata dove? Nella stessa audit chain o in un registro separato?
4. **Legal hold**: chi dichiara l'hold? Ruolo admin dedicato? Serve UI o basta operazione governata?
5. **Tempistica**: art. 17 dà un mese — il job gira schedulato (quale cadenza?) o on-demand alla richiesta?
6. **Casdoor**: le credenziali vivono nel provider esterno — l'erasure lo pilota via API o è manuale?

## Perché — la base giuridica (receipts dal combo plan)

- **CGUE C-484/24**: la cancellazione cede di fronte a obblighi legali e difesa in giudizio
- **art. 17(3)(b)(e) GDPR**: eccezioni per compliance legale e legal claims
- **attribuzione operativa**: sottoprodotto lecito dello strumento di lavoro, non sorveglianza — la firma frozen è minimale (solo nome) e attribution-only
- **art. 5(2) accountability**: il titolare deve PROVARE la compliance — il lifecycle deve essere self-documenting
- **art. 13/14 trasparenza**: gli utenti devono sapere proattivamente che i nomi sopravvivono e che le audit durano 12 mesi — questo va nello user doc (combo plan task 11, NON in questo piano)

## Come — i vincoli architetturali già decisi

- **è un JOB, non un servizio nuovo**: il job system esiste, l'erasure orchestration è per natura batch/schedulata/tracciata
- **nessun meccanismo parallelo**: enforcement-over-verification — la porta dell'erasure è una sola, auditata, governata
- **la retention resta dov'è**: pg_partman + partition-maintenance — il lifecycle la SOSPENDE selettivamente (legal hold), non la sostituisce
