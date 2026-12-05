# bugfix-dialog-grid-blowout — strip accent sborda oltre il box della dialog

**Status**: 🔴 IN PROGRESS
**Created**: 2025-12-session

## Problem (end-user evidence)

Delete confirm dialog on `/crm/settings/customer_types`: the red severity strip
extends ~11px (scaled) beyond the white dialog box on the RIGHT only; left edge
flush. Pixel measurement from live screenshot: strip x333→699, white box x333→688.
Only happens with a long UNBREAKABLE recordName (`custom.entities.customer_type.rows.e2e_lc_...`).

## Root cause (measured, not guessed)

`ui/src/lib/components/dialog/dialog-content.svelte:60` — Dialog.Content is
`display:grid` with NO explicit `grid-template-columns` → implicit `auto` column
sizes to the max min-content of items. A long unbreakable string inflates the
track beyond the container; the strip child (`w-full`+stretch, see
`dialog-bordered.svelte` strip div) stretches with the track and overflows the
box. Overflow direction ltr → right-only overhang. Border/footer correct because
the box itself is fine — exactly matching user observation.

## Doc receipts

- ui/src/lib/components/dialog/dialog-content.svelte:60 (grid container classes)
- ui/src/lib/components/dialog-bordered.svelte:102 (strip `h-2 w-full rounded-t-xl`)
- ui/src/lib/components/entity-list/DeleteDialog.svelte:85 (usage with severity)

## Tasks

| # | Task | Status |
|---|------|--------|
| 1 | RED spec: strip geometry inside dialog box with long unbreakable recordName | ⏳ |
| 2 | Impl: constrain implicit track (minmax(0,1fr)) + wrap long text | ⏳ |
| 3 | GREEN in session | ⏳ |
| 4 | Prova del 9 visual on real stack | ⏳ |
| 5 | Ledger + commit + push | ⏳ |

## Ledger

- session start: root cause measured from pixel forensics + DOM structure analysis.
- RED verified: spec failed at strip-right assertion (overhang reproduced).
- Impl: dialog-content.svelte grid → `grid-cols-[minmax(0,1fr)]` constrains the
  implicit track; EntityConfirmQuestion `<em>` recordName → `[overflow-wrap:anywhere]`.
  dist rebuilt by the live watch chain (verified in dist output).
- GREEN: 1 passed (16.7s) dev-HMR lane — first post-restart run flaked on
  visibility timing, rerun green.
- Prova del 9: the spec itself measures the end-user chrome contract in the
  real browser — strip edges inside dialog box, long key now wraps instead of
  blowing the grid. Declared residual: ui `pnpm check` not run (class-only
  change, no type surface touched).
- prova del 9 END-USER confermata dall'utente sulla dialog congelata live: strip allineata, fix funziona (freeze patch revertita, spec pulita).

- 2026-12-04 re-verifica post-merge: branches canonicali `feature/dialog-grid-geometry-verification` create prima di ogni azione in FE+UI. Spec non eseguibile perché `pnpm run dev` si ferma al predev hard gate: `svelte-check` riporta 9 errori implicit-any su snippet `child({ props })` in 5 file. Per `docs/ai/e2e-environments.md` e `dev-server.md` non è consentito bypassare né dev né preview/build. STOP anomalia: nessun componente modificato.


> **Reconciliation 2026-12-05 (empirical, plan-hygiene sweep)**: empirical in-tree evidence 2026-12-05: ui develop carries the grid-track constraint + zero-gap commits (merged via orphan branch closure today), fe spec dialog-strip-geometry.spec.ts present. Work landed though ledger rows were never flipped. ARCHIVED.
