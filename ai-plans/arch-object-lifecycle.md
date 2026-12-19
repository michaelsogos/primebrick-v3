# Object lifecycle — purge-after-delete, bytes destiny, trash semantics

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. TIC verifies everything verifiable BEFORE execution — probes, tests,
   live-stack queries are MANDATORY in TIC. TOC transcribes the plan.
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line`.
8. Stop-gate mechanical: implementation edit without pre-existing RED
   spec / spec never executed GREEN in-session / missing commit / plan
   not updated — each BLOCKS the turn's closure.

> Spin-out del blocco B2 (decisione utente Q2 2026-12-18): il lifecycle object-store
> è purge-after-delete, semanticamente diverso da age-expiry — progetto a sé,
> affrontato DOPO la chiusura di B2 per la regola un-blocco-alla-volta.
> Padre programma: `analysis-privacy-compliance-us-regulations.md` Parte K.
> Questo file è il SEED del piano — la TIC-1 profonda si esegue all'apertura,
> mai in anticipo (regola programma: la super-analisi anticipata si perde).

## Il problema da risolvere (evidenza raccolta in B2 TIC-1)

- `storage.objects` / `storage.object_versions` sono `Deletable(Auditable(EntityBase))` (`object_entity.ts:10`) — soft-delete: la riga cancellata resta nel DB marcata, per restore/undelete
- i BYTES vivono in seaweedfs — cancellare la riga non cancella i bytes; cancellare i bytes è irreversibile
- oggi **nessuna governance**: quanto resta una riga soft-deleted prima dell'hard-delete? chi cancella i bytes orfani? esiste undelete come superficie utente? la quarantena (antivirus) che lifecycle ha?
- intrecci da mappare nella TIC: versioning (object_versions), multipart uploads abortiti, public assets, quarantine_cases, object_grants

## Domande da chiudere nella TIC-1 (mai indovinare ora)

1. undelete/restore esiste come superficie oggi? se sì il cestino è una feature — il purge-after-delete deve rispettarla
2. bytes-orfani in seaweedfs: esiste già un reaper/garbage collector? verifica empirica
3. quarantine lifecycle: i file in quarantena hanno scadenza propria?
4. versioning: le versioni precedenti hanno retention indipendente?
5. il purge-after-delete è `@Retention`-compatibile (age da deleted_at) o serve machinery nuovo (deleted-at-sweep)? — il dal ha già qualcosa? verificare
6. GDPR erasure vs undelete: se il subject esercita cancellazione, il cestino è una violazione? (B4 erasure-orchestration mangerà questa integrazione — confine da disegnare)

## Perimetro probabile (da validare in TIC)

- retention-after-delete dichiarativa per objects/versions (cestino che si svuota)
- bytes reaper coerente: hard-delete della riga → bytes rimossi da seaweedfs (o tombstone differita)
- quarantine lifecycle
- spec end-user: file cancellato → resta ripristinabile per X → poi non esiste più né riga né bytes

## Status: ⚪ SEED — da aprire dopo la chiusura di B2 — Plan date: 2026-12-18

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Seed creato da spin-out B2 Q2 | ✅ done | 2026-12-18 | decisione utente: preparato subito, affrontato dopo B2 |
| 2 | TIC-1 empirica all'apertura | ⏳ not done | — | domande sopra, probe live, nessuna pre-analisi |
| 3 | TIC-2 spec esaustive + RED | ⏳ not done | — | — |
| 4 | TOC + prova del 9 | ⏳ not done | — | — |
