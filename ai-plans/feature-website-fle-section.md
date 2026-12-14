# Feature: FLE claim section on home — the engineering proof of the erasure promise

## Status: DONE — user mandate "scriviamo il website!!" 2026-12-15

## User mandate + maturity override ledgered
User: "e gia matura ed e tutto nel piano, scriviamo il website !!" — the M10-wait constraint
(feature-field-security-fle.md:62) is OVERRIDDEN by explicit user decision: the design is final,
implementation is transcription, copy publishes now.

## Doc receipts
- `feature-field-security-fle.md:53-62` — the 6 inviolable concepts: (1) included/for-real, (2) security AND GDPR insieme, (3) mai sopravvive nei backup, (4) mai esposto se RBAC non lo abilita, (5) zero perdita performance via cache in-memory, (6) plaintext mai su disk. Placement delegated to agent with neighborhood constraint — DECIDED: new section after gdpr, before openSource (promise → engineering proof second act)
- `src/i18n/translations.ts:53-59` — gdpr section anatomy: badge/title/text/cards[{title,cite,text}]
- `src/pages/[lang]/index.astro:467-490` — gdpr rendering: GDPR_CHIPS indexed array + gdprCards map

## Copy design (en+it byte-exact in spec, de/es/pt/fr agent translations)
badge Field-Level Encryption; title "Encrypted per record. Erased by destroying a key — even in backups.";
6 cards mapping the 6 concepts 1:1 — cites: Art. 17 GDPR (backup paradox), Art. 32(1)(a)+Art. 25, RBAC, hot-tier RAM index, no-plaintext-at-rest.

## Tasks
| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | spec RED: fle section present after gdpr before openSource, 6 concepts pinned per lang, title byte-exact en+it | ✅ | 2026-12-15 | RED x3 genuine; probe MIT raffinata (head meta collision) + backup-word language-aware |
| 2 | implement: translations x6 + markup section + chips | ✅ | 2026-12-15 | fle x6, gradiente rose/orange distinto, badge lock, placement after gdpr before openSource |
| 3 | GREEN + inventory + vitest full + build | ✅ | 2026-12-15 | home-production 26/26, vitest 347 passed / 8 skipped (inventory timeout = noto flake parallelo, 4/4 isolato), build green, INVENTORY_OK |
| 4 | prova del 9 /it/ + /de/ | ✅ | 2026-12-15 | screenshot /it/ verificato: titolo gradiente rose/orange, card Art.17/RBAC/Art.32 visibili; DE textContent nativo byte-verificato |
| 5 | ledger + commit + push | ⏳ | — | |
