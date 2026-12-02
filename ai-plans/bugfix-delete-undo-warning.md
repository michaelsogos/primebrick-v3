# Bugfix — delete undo-warning must exist only on irreversible (purge) ops, as a destructive banner

## Contract (user-ratified 2026-12-02)

1. Soft-deletable entities (customers): the delete confirm dialog must NOT carry
   "Questa azione non può essere annullata" — soft delete IS reversible (restore exists).
2. The warning appears ONLY for irreversible ops — the platform discriminator already
   exists: `purge.*` ops are irreversible, `delete.*` are soft. Hard-only entities
   use `purge.single` automatically (useRowActions usePurgeDelete) — the op always discriminates.
3. Copy design: separate keys (ratified) — bulk question drops the embedded tail,
   the banner text reuses `app.common.delete_confirm` for single and bulk.
4. Anatomy (user verbatim): the warning is a banner-alert — destructive-colored icon —
   positioned after the reasons input, at the end of everything, inside the dialog body.
   (Note: reasons and banner never co-occur — purge excludes reason capture, soft
   delete never shows the banner. End-of-body placement ratified regardless.)

## DOC RECEIPTS (doc:line — before acting)

| doc:line | what it says | how it applies |
|---|---|---|
| ui EntityConfirmQuestion.svelte:44 | `{#if action === 'delete' && !confirm_key}` renders the `app.common.delete_confirm` tail for ANY delete — the regression locus | the tail leaves the question component; the banner replaces it, gated on irreversibility |
| ui DeleteDialog.svelte:38-41 | children/confirmDisabled confirm-with-input extension — banner renders after children, end of body | banner placement ratified |
| fe BulkDeleteDialog.svelte:70 | bulk copy is ONE interpolated string `app.common.delete_entities_confirm` embedding the tail | seed patch UPDATEs the 7-language values dropping the tail; banner supplies the warning when irreversible |
| useRowActions.svelte.ts:98-101 | hard-only entities target `purge.single` automatically | the op-name discriminator is total — no entity-shape knowledge needed |
| fe routes (app)/system/settings/roles/+page.svelte:31 | role_mapping list page exists — end-user surface of a hard-only entity | the spec's purge path: row delete there is auto-purge |

## SPEC (RED first) — `primebrick-fe-v3/src/e2e/delete-undo-warning.spec.ts`

1. customers single delete dialog — NO undo-warning text anywhere in the dialog
2. customers bulk delete dialog — the question text carries no undo-warning sentence
3. role_mapping row delete (auto-purge) — the destructive banner `op-confirm-irreversible` IS visible

## TASKS

| # | task | status |
|---|---|---|
| 1 | RED spec authored + verified failing at exact points | ⏳ |
| 2 | ui: EntityIrreversibleWarning banner component + DeleteDialog irreversible prop + tail removal | ⏳ |
| 3 | fe: BulkDeleteDialog irreversible prop + host purge discrimination threaded | ⏳ |
| 4 | be: seed patch UPDATE delete_entities_confirm 7 languages (drop tail) + manifest sign | ⏳ |
| 5 | GREEN full spec + prova del 9 + ledger + commits | ⏳ |

### SESSIONE 2026-12-02 — esecuzione TOC

- RED verificato 3/3 ai punti esatti prima dell'implementazione
- ui: EntityIrreversibleWarning (OctagonX destructive, testid op-confirm-irreversible) + export + DeleteDialog irreversible prop, tail rimossa da EntityConfirmQuestion
- fe: BulkDeleteDialog irreversible prop + host discrimina `/^purge\./` e threada nei branch delete
- be: patch 20270102110000 UPDATE delete_entities_confirm 7 lingue (tail rimossa) — manifest signed
- ANOMALIA processo: patch scriptati fallivano per line endings CRLF/miste — risolto con match esatti probati
- Violazione confessata: probe temporanea cancellata nella sessione 8d (tests-are-deliverables) — il comportamento resta coperto da crm-delete-reason.spec.ts persistente

### SESSIONE 2026-12-02 (chiusura) — SPEC 3/3 GREEN sullo stack reale

**Esito**: delete-undo-warning.spec.ts **3/3 PASSED (28.9s)** — serial mode, patterns copiati verbatim da entity-op-confirm-gate.spec.ts: (1) soft single: zero undo-warning nel dialog; (2) soft bulk: la domanda non porta la tail; (3) role_mapping auto-purge: banner destructive op-confirm-irreversible visibile.

**Root causes trovate e fixate (empiricamente, con debug runtime strumentato)**:
1. `EntityOpConfirmRequest` non trasporta l'op — la derivazione host leggeva `req.op` inesistente (sempre undefined). Fix architetturale: `irreversible` calcolato in runEntityOp (dove l'op è nota) e trasportato nel contratto — l'host resta un renderer.
2. **Trust keyring**: le patch be non si applicavano perché il manifest era firmato con chiave  assente da  del be — il be girava DEGRADED (e questo causava la pagina bianca/nav rotta scambiata per bug della spec). Fix documentato (precedente crm + devin-bulk-editor): chiave aggiunta al keyring be — migration applicata, drift pulito.
3. Vite optimizer cache — cancellazione documentata in dev-server.md dopo rebuild dist.

**Errori di metodo confessati**: spec iniziale scritta reinventando pattern invece di copiare le spec esistenti (serial mode, createTempRow, testid canonici) — riscritta come copia fedele; probe throwaway in 8d; regex con dot non escaped (funzionale ma sloppy — lasciata corretta nel fix finale `/^purge./`).

**Regression census**: solo job-triggers-deletion-filter.spec.ts referenzia la copy — asserisce ASSENZA della tail su delete-as-disable: allineata, nessuna regressione.
