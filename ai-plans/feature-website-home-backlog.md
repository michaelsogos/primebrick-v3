# Website home lane — backlog aperto (da riprendere uno a uno)

## Status: ✅ BACKLOG FULLY PROCESSED — item1 done, item2 user-deferred, item3 verified-legitimate

## Status: 🔵 BACKLOG — creato 2026-12-15 su mandato utente; ogni item si riprende come task governato singolo

## Items

| # | Item | Origine | Cosa serve per chiuderlo | Stato |
|---|------|---------|--------------------------|-------|
| 1 | **Claim field-security/FLE sulla home** — vincoli utente ledgered in `feature-field-security-fle.md:53-62`: prosa sistemabile, zero perdita concetti — (1) included/for-real, (2) security AND GDPR insieme, (3) mai sopravvive nei backup, (4) mai esposto se RBAC non lo abilita, (5) zero perdita performance via cache in-memory, (6) plaintext mai su disk. Placement delegato all agente con vincolo leggibilita-neighborhood. VINCOLO DURO: la copy finale si scrive nella wave website AL RITORNO, e la pubblicazione e vincolata alla prova end-to-end del piano FLE (M10) — la mezza verita diventa verita prima che il sito la dica | requisito utente pre-promozione, rinviato "post cura" | (a) attesa maturazione lane FLE verso M10 o decisione utente di anticipare; (b) TIC placement (home sezione dedicata? dentro gdpr? security?); (c) copy x6 nel wrapper; la gdpr section home gia parla di erasure-ready — FLE e il suo completamento naturale | ✅ DONE 2026-12-15 — rounds 1-3: sezione x6 + security norms (ISO/NIST/FIPS/PCI-DSS) — vedi feature-website-fle-section.md |
| 2 | **Proofreading de/es/pt/fr tono** — struttura enforced, audit semantico pass 1 fatto (3 fix), ma il tono delle traduzioni agent non e mai stato letto da un madrelingua | promozione E | user (o madrelingua) scorre /de/ /es/ /pt/ /fr/ e segnala frasi che storture; fix chirurgici con wrapper | ⏸ DEFERRED by user 2026-12-15 ("fa niente") — audit round-1 metodo ledgered in feature-website-i18n-audit.md, riapribile quando vuole |
| 3 | **Prosa solution-architect residua** — "Read the architecture docs or get in touch…" in prosa (non label) sulla pagina solution-architect | segnalato 2x fuori scope | decisione user: rinominare o lasciare — e testo discorsivo, la parola architettura in prosa puo essere legittima | ✅ CLOSED 2026-12-15 — user "lascia": prosa legittima audience-appropriate, non e label; verificata coerenza x6 (EN/IT/ES) |

## Chiuso nella lane (mai riaprire)
Promozione E x6 in produzione; preview ritirate; hero docs CTA unificata silver+book; titoli gradiente x8 distinti, brand-pair bannata; final CTA monochrome RATIFICATO PERMANENTE (user: "e la sua semantica dappertutto"); i18n parity enforced; audit semantico con fix DE-KI/PT-BR/gdpr-fragment.
