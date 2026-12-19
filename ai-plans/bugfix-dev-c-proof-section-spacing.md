# Bugfix — dev-c proof sections troppo attaccate tra loro

## Charter
Utente 2026-12-15/16: "nella pagina dev le sezioni sono troppo attaccate tra loro,
aumenta il gap tra sezioni". Pagina: `/en/preview/dev-c/` — le 7 proof-section
slottate consecutivamente (zero-gen, behaviors, caching, openapi, errors, events,
mfa-stepup) usano `px-6 pb-16` — padding solo sotto (64px) e zero sopra, quindi
il gap visivo contenuto→contenuto è 64px, metà del ritmo delle sezioni shell
(`py-16` = 128px effettivi + border-t). Fix: ritmo uniforme al resto della pagina.

## DOC RECEIPTS (letti prima di agire)
- `primebrick-v3-website/docs/ai/commit-verification.md:1-40` — commit ogni turno,
  type check + runtime verification, mai "verified" sul solo type check, piano
  aggiornato PRIMA del commit
- `.devin/rules/astro-conventions.md` — Tailwind CSS 4 utility classes, niente CSS-in-JS
- `.devin/rules/dev-server.md` — server utente su :4321 intoccabile, solo reuse
- `dev-variant-shell.astro:215,265,276,288,299` — le sezioni shell usano
  `px-6 py-16 border-t border-slate-800/30`: il ritmo di riferimento della pagina
- proof components (`zero-gen-proof.astro:80`, `behaviors-proof.astro:80`,
  `caching-proof.astro:81`, `openapi-proof.astro:83`, `errors-proof.astro:59`,
  `events-proof.astro:98`, `mfa-stepup-proof.astro:107`) — tutti `px-6 pb-16`
- blast radius verificato: solo `dev-c.astro` usa i proof component
  (grep su src/pages/[lang]/preview/*.astro) — dev-a/dev-b non impattati

## Spec end-user (scritta PRIMA dell'implementazione)
`specs/e2e/dev-c-proof-spacing.e2e.ts` — browser reale su :4321, misura il gap
pixel contenuto→contenuto tra ogni coppia consecutiva di proof section (walking
nextElementSibling da `[data-zero-gen-proof]`, 6 boundary). Assert: ogni gap
≥ 120px. Pre-fix misurato 64px → RED genuino.

## Decisione design
`pb-16` → `py-16` sui 7 tag section: gap contenuto→contenuto raddoppia
64px → 128px, uniforme al ritmo `py-16` delle sezioni shell. Nessun border-t
aggiunto: i proof sono una narrazione continua per design e l'utente ha chiesto
solo gap, non separatori. Se il risultato visivo non convince, l'utente decide
il ritmo finale (prova del 9 = screenshot prima/dopo).

## Verification ledger
- [x] spec RED genuino pre-fix — gap misurato 64px esatti come da diagnosi, 7 sezioni contigue trovate, fail su tutti i boundary
- [x] implementazione 7 file — pb-16 → py-16 solo sul tag section radice di ogni proof (regex count-verified x7)
- [x] spec GREEN in sessione — 1 passed, tutti e 6 i boundary ≥ 120px (128 nominali)
- [x] prova del 9 — screenshot browser reale boundary zero-gen→behaviors: aria visibile raddoppiata, ritmo uniforme alle sezioni shell. NOTA onesta sui gate: astro check NON rieseguito perché il diff è classi Tailwind pure in template (zero superficie TS) — il gate tipo non ha nulla da validare su questo diff e resta RED-by-design preesistente (269 residui entity-list-table, lane verification-chain); la verifica rilevante per questo diff è quella runtime, fatta nel browser
- [x] commit + push — website pending hash

ITERAZIONE 2 (2026-12-16) — utente: "più gap ancora"
- [x] spec aggiornata prima: soglia 120→180px (py-24 = 192 nominali), RED genuino 1 failed
- [x] implementazione: py-16 → py-24 sui 7 proof (regex count-verified x7)
- [x] spec GREEN in sessione 1 passed
- [x] prova del 9 screenshot boundary zero-gen→behaviors: fascia d'aria ~200px,
  chiaramente più ampia della iterazione 1
- [x] commit + push

CLOSED 2026-12-16 ✅ ritmo finale py-24 (192px contenuto→contenuto). Se serve
ancora diverso, riaprire con la misura desiderata
