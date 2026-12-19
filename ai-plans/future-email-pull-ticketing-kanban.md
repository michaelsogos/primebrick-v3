# Future plan — pull-email ingestion → classification → ticketing brick → kanban page kind

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| <fill in> | | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-10 | vision capture — utente detta la catena finale | 📝 vision captured, zero TIC iniziata | questo file è solo la scatola della visione: NESSUN census eseguito, ogni TIC futura parte da qui | attende che `feature-user-locked-event-transactional-email.md` chiuda (il footer SUPPORT è la sorgente del flusso) |

## Status: ⚪ TODO — Plan date: 2026-12-10 UTC — **FUTURE/VISION: non schedulato**

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC — quando la visione viene attivata: census pull-email (protocolli, librerie, sistemi tipo JEV citato dall'utente — chiarire il riferimento), stato job-engine, page-kind registry | ⏳ not done | — | mai iniziare su assumption — la TIC è la prima slice vera |
| 2 | Pull email system — mailbox support del PoC leggibile (IMAP/API provider), ingestion nel platform | ⏳ not done | — | la mailbox support è quella del footer delle mail transazionali |
| 3 | Classification — le mail in ingresso vengono classificate (supporto, segnalazione, altro) — il workflow engine è il candidato naturale | ⏳ not done | — | utente cita "il piano per fare un workflow ENGINE, da qualche parte c'è un piano simile" — vedi § Collegamenti |
| 4 | NUOVO BRICK TICKETING SYSTEM — mail catalogate trasformate in ticket | ⏳ not done | — | brick = nuovo modulo/prodotto verticale |
| 5 | Page kind KANBAN — la superficie di lavoro dei ticket | ⏳ not done | — | primo page kind nuovo oltre i kind esistenti — impatto metadata-driven page system |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## La visione (utente 2026-12-10, verbatim)

"piano parallelo FUTURE separato per abilitare un sistema di pull email (la support per il nostro poc) che possiamo leggere e classificare (stavo pensando a sistemi tipo JEV e simili e al piano per fare un workflow ENGINE, da qualche parte c'è un piano simile), al fine ultimo di catalogare le mail e trasformarle in tickets (NUOVO BRICK TICKETING SYSTEM) e questo poi ci porterà a fare la page kind KANBAN."

## Perché la catena ha senso end-to-end

1. Il footer SUPPORT delle mail transazionali (piano `feature-user-locked-event-transactional-email.md`) genera risposte utente verso una mailbox reale — oggi quelle risposte cadono nel vuoto.
2. La mailbox diventa un **ingresso di lavoro** della piattaforma: il pull la legge, la classification la instrada.
3. Il ticket è la forma di lavoro interna — e i ticket vivono naturalmente su una board kanban.
4. Il page kind KANBAN è un capability orizzontale: una volta esiste, ogni entità workflow-like la usa (ticket, job, approvazioni, pipeline CRM).

## Dipendenze e ordine naturale

```
feature-user-locked-event-transactional-email (NOW)
        │  produce: footer SUPPORT + mailbox reale alimentata
        ▼
pull-email ingestion ──► classification ──► ticketing brick ──► kanban page kind
        │                      │
        │                      └── candidato: workflow engine (job-engine? piano esistente?)
        ▼
   protocollo/libreria da scegliere in TIC (utente cita "JEV e simili" — riferimento da chiarire)
```

## Domande da risolvere nella TIC futura (mai indovinare ora)

- cosa intende l'utente con "JEV" — prodotto/libreria specifico? (web research + chiarimento utente)
- quale piano esistente copre il workflow engine — `job-engine-e2e.md` è il candidato censito; verificare se è quello che l'utente ricordava
- pull model: IMAP idle vs API provider (Brevo inbound parsing?) vs mailbox dedicata — il PoC usa Brevo per l'invio, l'inbound è territorio nuovo
- il ticketing è brick verticale nuovo (servizio + entità + nav) — relazione con il comm-engine multicanale (una risposta ticket può essere una mail in uscita via comm)
- kanban page kind: contratto dati (colonne da stato entità? swimlane?), drag&drop = write path, rapporto col metadata-driven page system (`metadata-driven-page-system.md` citato nei piani)

## Collegamenti

- `feature-user-locked-event-transactional-email.md` — la sorgente del flusso (footer SUPPORT)
- `emailsender-to-comm-engine-rename.md` — il multicanale futuro (ticket reply outbound)
- `job-engine-e2e.md` — candidato workflow engine per la classification (da verificare in TIC)
- `metadata-driven-page-system.md` — il sistema dei page kind che KANBAN estenderà

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
