# Feature: home section titles — all gradients, never brand identity

## Status: ✅ COMPLETE — 8 gradients live, visible-text pins strengthened

## User mandate
"i titoli hanno tutti dei gradienti gradevoli e poi altri bianchi, puoi farli tutti gradienti diversi
e belli ma mai come brand identity?" — aesthetic choice DELEGATED, one constraint: never brand identity.

## Doc receipts (TIC)
- `src/pages/[lang]/index.astro` — 13 h2: 5 already gradient (vp:195 sky/fuchsia, aiNative:218 violet/fuchsia, gdpr:469 emerald/cyan, forDevs:160 sky/cyan, forCtos:172 indigo/purple) — user likes them, UNTOUCHED
- 8 white flat: multicloud:236, bricks:259, modularity:286, collaboration:337, security:381, securityPosture:407, securityCompliance:433, openSource:490
- `src/components/svelte/GitHubCTAButton.svelte:76` — BRAND identity = linear-gradient #0ea5e9→#6366f1 = sky-500→indigo-500 pair. CONSTRAINT: no title gradient may use the sky+indigo pair.

## Palette (3-stop symmetric, matching the beloved vp/aiNative/gdpr style)
multicloud cyan/teal — bricks amber/orange (terracotta) — modularity fuchsia/pink — collaboration lime/emerald — security red/rose — securityPosture yellow/amber — securityCompliance violet/purple — openSource green/teal

## Tasks
| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | spec RED: every h2 in home has bg-clip-text+text-transparent; no h2 uses sky+indigo pair | ✅ | 2026-12-15 | RED genuino 2/20 fail |
| 2 | implement 8 gradient classes | ✅ | 2026-12-15 | INCIDENTE: gruppi regex invertiti — testo titoli corrotto in "4xl", spec class-level cieca; riparato + spec rinforzata con pin byte-exact testo visibile ×8 via import translations |
| 3 | GREEN + vitest full + build | ✅ | 2026-12-15 | spec 23/23, full 340 passed/8 skipped, build green, inventory ×2 canonica |
| 4 | prova del 9 screenshots | ✅ | 2026-12-15 | live textContent verificato + screenshot in chat; final-cta title ESCLUSO consapevolmente (blocco monochrome ratificato) — user può override |
| 5 | ledger + commit + push | ✅ | 2026-12-15 | hash nel commit |
