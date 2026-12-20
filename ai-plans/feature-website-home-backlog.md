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

---

## Item 4 — Round home 2026-12-20: pin collision + thesis pin + accessibility section + ISO enrichment

### User verbatim (2026-12-20, binding)

> "Il backoffice è già costruito. Tu costruisci solo il tuo business." non pinna
> on top come gli altri !
> "I dettagli che ripagano ogni giorno" questo pinna ma lascia fuori la chip
> "Perchè Conviene" che deve essere anche lei pinna e vale per tutti i titoli questo !
> "Le fondamenta sono già costruite." pinna male
> accessibility, un blocco tutto suo sotto "ISO 27001 e NIS2. Scansionato, non
> auto-dichiarato", e già che ci sei dai un occhio anche a questa sezione, mi
> pare scarna, possiamo dire di più sicuramente e magari ridurre il sotto
> titolo e fare la sezione un po' meglio ?

### DOC RECEIPTS (verified before acting, never memory)

| doc:line | what it says | how it applies |
|---|---|---|
| `src/pages/[lang]/index.astro:74-76` | TopBanner sticky non-dismissible + Nav sticky | the fixed chrome at viewport top |
| measured live 2026-12-20 (provadel9 evidence) | banner 0-36px + nav 36-95px = 95px fixed chrome; section headers pin at `top-9` = 36px → the nav covers the first 59px of every pinned header; vp chip measured at 52-82px = FULLY hidden under nav (visiblePx -13) | ROOT CAUSE of "lascia fuori la chip" + "pinna male": the collision, not the chip placement (chip IS inside the sticky — verified) |
| `src/pages/[lang]/index.astro:132-136` | thesis section standalone, no sticky container — cannot pin | restructure: thesis becomes the sticky header of the story section |
| `index.astro` 16 sticky containers | all carry `top-9` | global fix `top-9` → `top-24` (96px = 95+1) |
| translations.ts:608 thesis, :619-621 vp chip, :776 bricks | the three quoted texts | bricks has no chip; its h2 is at sticky top — worst collision victim |
| compliance plan P28 ledger | accessibility block copy corrected-to-truth, dead today; doctrine «home non toccata» — user derogates explicitly with this directive («un blocco tutto suo») | the section copy must carry the measured-truth frame: real self-scan, dated public report, honest coverage — never «WCAG compliant» |
| CTO-lane census (feature-website-cto-deep-treatment.md) | scanner really covers ISO/NIS2/GDPR/CCPA with file:line evidence; PDF in CI | ISO section can say MORE truthfully — GDPR/CCPA scanned is true and currently unsaid |
| `specs/e2e/home-storytelling.e2e.ts` pattern | @playwright/test, BASE_URL, real browser | pin-behavior spec lives here — scroll physics is browser-only |
| `specs/home-polish-batch.spec.ts` | static/SSR pins for home sections | SSR copy pins live in vitest |

### Design

1. **Pin collision fix (global)**: every sticky header `top-9` → `top-24` — pins
   exactly below the nav (96 = 95+1). Kills both "chip left out" and "pinna male".
2. **Thesis pinning**: the thesis moves inside the story section as its sticky
   header — same anatomy (sticky top-24, bg-slate-950/80 backdrop-blur) — pins
   while the six story frames scroll under, releases after. No chip (it has none),
   no shrink — the ratified aesthetic is big pinned headers.
3. **Accessibility section (new)**: after securityCompliance, before GDPR. Home
   stamp: chip + cyan gradient title + short intro + 4 cards + CTA to
   /[lang]/compliance/accessibility/. Truth frame binding (P28): real self-scan
   on rendered routes, VPAT generated from scan data — never written by hand,
   public+dated, honest coverage (~50/86 automated, rest Not Evaluated). Never
   «compliant». ×6 languages.
4. **ISO section enrichment**: subtitle reduced to the scanner core sentence;
   the OIDC federation content moves out of the subtitle into its own card;
   cards enriched — add GDPR+CCPA scanned card (true, verified) and audit-trail
   file:line evidence depth. Same visual stamp, more truth per card. ×6.

### Round steps

spec RED (e2e pin physics + SSR copy pins ×6) → implement → GREEN in-session →
prova del 9 visual scroll → ledger + path-scoped commit. Lane note: translations.ts
and index.astro are shared surfaces — path-scoped staging, verify diffs.

### Ledger — round executed 2026-12-20

| step | evidence |
|---|---|
| ROOT CAUSE measured | fixed chrome 95px (banner+nav) vs pin at top-9=36px → nav covered first 59px of every pinned header; vp chip measured 52-82px = FULLY hidden (visiblePx -13). Same collision explained bricks «pinna male»; thesis had no sticky container at all |
| spec RED | e2e `home-pin-collision.e2e.ts` 3/4 failed pre-fix (chip covered, bricks collision, thesis no-sticky); vitest `home-accessibility-section.spec.ts` 29 failed pre-copy |
| fix 1 (pin collision) | `top-9` → `top-24` ×16 in index.astro — pin at 96px clears the 95px chrome; static pin in home-polish-batch.spec.ts evolved to match |
| fix 2 (thesis) | thesis moved inside `data-story` section as its sticky header — pins while the 6 story frames scroll under |
| accessibility section | new `data-accessibility-section` after securityCompliance, before GDPR — cyan stamp, doctrine-echo title («L'accessibilità non si dichiara. Si misura.» = the sector page closing line), measured-truth copy ×6: self-scan on rendered routes, VPAT generated never written by hand, public+dated violations included, honest coverage (Not Evaluated named). CTA internal → /[lang]/compliance/accessibility/ — the dead P28 copy resurrected as truth, rewritten stricter (the old «screen-reader-compatible out of the box» flourish did not survive the frame) |
| ISO enrichment | subtitle reduced to scanner core (no questionnaires/file:line evidence); OIDC content rescued into own card «Your identity provider stays»; NEW card «GDPR & CCPA, same scanner» — true (compliance-scan.mjs maps Art. 5/15/17/30/32/33 + §1798.150/130 with file:line evidence) and previously unsaid; ×6 |
| GREEN | vitest home-accessibility 49/49; e2e home-pin-collision 4/4 incl. universal test (every sticky header pins clear, chip visible); regressions home-polish-batch 32/32, home-storytelling 8/8 |
| measurement discipline note | first e2e green was doubted — step-measurement showed linear scroll because docPos measured WHILE pinned corrupts the math; clean protocol (measure at scrollY=0) proved clamp exactly 96px for the full pin range. Evidence over theory, twice |
| prova del 9 visual | screenshots: chip «Perché conviene» pinned fully visible below nav; thesis pinned over scrolling frames; accessibility section cyan stamp; ISO enriched cards |
| apostrophe entity lesson | Astro renders `'` as `&#39;` and `&` as `&amp;` — copy specs must match on extractVisibleText, never raw html (fr/de/en failures traced to entities, not missing copy) |
