# Bugfix: bordered dialog white gap

## Status: ✅ done — 2026-12-01

## Receipts
- ui/src/lib/components/dialog/dialog-content.svelte — base `grid gap-4 p-4`
- ui/src/lib/components/dialog-bordered.svelte:93 — override `cn('p-0')` lasciava gap-4 ereditato

## Causa radice
La variante bordered (tone default) azzerava il padding ma non il grid-gap:
16px di spazio bianco tra lo strip colorato h-2 e il body — regression
nata col passaggio del base content a grid+gap.

## Prova
- RED exact-point: dialog-bordered-layout.spec.ts — misura geometrica
  strip.bottom → body.top = **13.68px** (falliva)
- Fix: `p-0 gap-0` — una riga, alla radice nella shared component (tutte
  le dialog bordered ereditano, mai fix per-consumer)
- GREEN: misura 0px post-fix
- Regression: svelte-check ui + suite parity
