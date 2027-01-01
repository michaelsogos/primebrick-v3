# Feature: FLE claim section on home — the engineering proof of the erasure promise

## Status: ✅ ROUND 2 DONE — security norms integrated x6 (ISO/IEC 27002 A.8.27/A.8.24/A.8.3, NIST SP 800-88 crypto-erase, FIPS 197/NIST SP 800-38D cipher); GDPR cites preserved verbatim (lasciamo constraint GREEN throughout); perf card honestly technical (no norm exists); spec 29/29; prova del 9 HTTP live 7/7 norms YES; incidente ledgered: bash backtick-corruption sulla spec, riparata byte-intact — mai backtick in python -c — security-standards integration (user 2026-12-15 verbatim): "non menzioni mai una norma, regolamentazione, legge, iso o standard legato ai punti di sicurezza e non solo privacy. FSE NON e GDPR, quello che c e lasciamo, va benissimo, ma devi integrare" — GDPR cites stay verbatim, security norms integrated per point.
## Round-2 mapping (norms per card — verifiable facts)
card1 included -> ISO/IEC 27002:2022 A.8.27 secure architecture; card2 crypto-shredding -> NIST SP 800-88 Rev.1 Cryptographic Erase; card3 -> ISO/IEC 27002 A.8.24 use of cryptography; card4 RBAC -> ISO/IEC 27002 A.8.3 information access restriction; card5 performance -> NO norm exists, stays technical (honest); card6 cipher -> AES-256-GCM = FIPS 197 + NIST SP 800-38D. Intro text gains the security-frame sentence x6.
## Status: DONE round 1 — user mandate "scriviamo il website!!" 2026-12-15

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
| 5 | ledger + commit + push | ✅ | 2026-12-15 | done-in-reality — ROUND 2/3 ledgerati sotto con spec 29/29 e prova del 9 live; commit website per cadence |


## ROUND 3 DONE (user 2026-12-15): PCI-DSS integrato col framing onesto ratificato dall utente — "rispettiamo uno standard, non diciamo di essere compliant". Placement: intro standards list x6 + card4 access-control cite PCI-DSS Req. 7 (need-to-know — fit semantico esatto: masking+RBAC). Scartati HIPAA/DORA come verticali, PCI accettato perche industry-standard trasversale riconosciuto. Spec 29/29, INVENTORY_OK, prova del 9 HTTP live YES x3.
