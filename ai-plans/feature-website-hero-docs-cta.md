# Feature: hero docs CTA unification — silver gradient + documentation label

## Status: ✅ COMPLETE — unified docs CTA live ×6

## User mandate
"la seconda cta nella hero è Scopri Architettura, lo sai che è sbagliato" → procedi.
Unified with the ratified docs language: same destination = same label = same style.

## Doc receipts (doc:line, read in TIC)
- `src/pages/[lang]/index.astro:98-103` — hero second CTA: ghost anchor `border-slate-700` to docs.primebrick.dev, label `t.hero.ctaArchitecture`
- `src/i18n/translations.ts:75,569,1063,1557,2051,2545` — `ctaArchitecture` ×6 = "architecture" labels
- `src/i18n/translations.ts:309,803,1297,1791,2285,2779` — `ctaDocs` ×6 ALREADY the ratified labels ("Leggi la Documentazione" etc.) — single source of truth, hero references `t.finalCta.ctaDocs` directly, zero new strings
- `src/components/astro/final-cta.astro` — silver gradient docs button: `bg-gradient-to-r from-neutral-100 to-neutral-400 … text-neutral-900` + book-open svg (paths M2 3h6a4…/M22 3h-6a4…)
- fixtures grep: zero pins on hero architecture label; inventory en.json regenerated canonically post-change

## Tasks
| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | spec RED in home-production.spec.ts: old labels absent ×6, docs label exactly 2× per page, silver-gradient anchors ≥2, no ghost docs anchor | ✅ | 2026-12-15 | RED genuino 3/16 fail pre-implementation |
| 2 | implement: hero anchor → silver gradient + book icon + t.finalCta.ctaDocs; delete ctaArchitecture ×6 | ✅ | 2026-12-15 | zero new strings — hero references the ratified ctaDocs key; 6 arch keys removed, zero residual references |
| 3 | GREEN in session + inventory regen + vitest full + build | ✅ | 2026-12-15 | spec 19/19, vitest full 336 passed/8 skipped, inventory rigenerata canonica |
| 4 | prova del 9 screenshot live /it/ hero | ✅ | 2026-12-15 | screenshot in chat: GitHub primario blu + Leggi la Documentazione argento+book nella hero |
| 5 | ledger + commit + push | ✅ | 2026-12-15 | vedere hash nel commit stesso |
