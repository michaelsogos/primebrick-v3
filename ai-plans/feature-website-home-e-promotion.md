# feature-website-home-e-promotion — home-D merged → variante E → home di produzione

> Governed plan. Owner lane: website home promotion. Created 2026-12-15 TIC.
> Branch: `feature/investors-rewrite-sources` (website), workspace ledger su lane parallela.
> CONCORRENZA: `feature-website-content-review.md` è editato attivamente dalla sessione
> dev-c — questo piano vive in file dedicato per non collidere. MAI staggiare file altrui.

## Status: ✅ COMPLETE — variante E promossa in produzione ×6, preview ritirate

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC: prova mai-promozione, drift anatomia, inventario merge, fork utente | ✅ done | 2026-12-15 | Evidence below; zero source edits made. |
| 2 | User fork decision: quale contenuto extra entra in home-E | ✅ done | 2026-12-15 | RISOLTA: dev-c non centra (errore mio averlo proposto); merge è automatico perché il lavoro recente vive nello shell condiviso + translations; banner seed già dentro home-d; claim field-security POSTICIPATO dallutente ("lo vediamo dopo") — fuori da E. |
| 3 | RED spec end-user per home-E preview + implementazione generatore (orderE) | ✅ done | 2026-12-15 | RED genuino (404, 8 fallimenti) → orderE=orderD nel generatore + rigenerazione zero-drift (home-a/b/c/d byte-identiche, prova determinismo) → GREEN 43/43 spec file, vitest full 360 passed/8 skipped, build green. Prova del 9: screenshot live hero+strike/banner, story frames ×5, final CTA merged titolo esatto+Leggi la Documentazione argento+icone. Commit website `ffc1f56` pushato. Identità narrativa E≡D pinned byte-level (badge normalizzato). |
| 4 | Browser validation by user of `/preview/home-e/` → ratifica | ✅ done | 2026-12-15 | Utente: "perfetta" — variante E validata nel browser. |
| 5 | Promotion wrapper: spec RED byte-exact → copy ×6 translations.ts + index.astro rewrite → GREEN → prova del 9 live → preview cancellate → ledger/commit/push | ✅ done | 2026-12-15 | COMPLETO. RED genuino 11/14 fail → rewrite (translations ×6 incl. SOC fix governano/osservano, index.astro orderE via extraction-mechanics, de/es/pt/fr agent-translated) → GREEN: home-production 15/15, vitest full 332 passed/8 skipped, playwright storytelling+final-cta 17/17, build green, inventory rigenerata canonica. Prova del 9: screenshot live /it/ thesis+frames e /de/ vp tedesca verificati visualmente. Preview home-a..e cancellate, spec scaffolding rimossa, storytelling retarghetata a produzione (rename), final-cta trimmata (dev-a pin sopravvive). Commit website `c323e56` pushato. File dev-c paralleli MAI staggiati. |

## User mandate (verbatim, 2026-12-15)

> la home-d deve diventare la home nuova ma attenzione al merge con le cose fatte
> oggi e ieri, mi fai una version E merged !

## TIC evidence (file:line receipts — all verified empirically 2026-12-15)

| receipt | binding content | consequence |
|---|---|---|
| `feature-website-content-review.md:417` | "D è la variante vincente scelta dall'utente. A/B/C sono baseline frozen, NON toccarle" | home-D is the ratified narrative spine of E |
| `feature-website-content-review.md:503` | "nulla in produzione — tutto in preview scaffolding, ratifica ×6 mai avvenuta" | promotion never executed; nothing was lost |
| `feature-website-content-review.md:230` | pipeline: vincitore = copy mandate → wrapper ×6 (spec RED byte-exact → translations.ts → GREEN → prova del 9 → commit) → preview cancellate | the canonical promotion path E must follow |
| git probe `git log --all -S "The back office is already built" -- src/i18n/translations.ts` | empty across ALL branches | D copy never entered production — confirmed mechanically |
| live HTTP probe 2026-12-15 | `/en/` serves "From schema to production"+"Two ways to build"; `/en/preview/home-d/` HTTP 200 serves "The back office is already built"+"AI is not a feature"+"Erasure-ready" | production = old landing; home-d alive and intact |
| `scripts/generate-preview-variants.mjs:36-45` | EXPECTED = 22 flat sections — comment "Verified 2026-12-14 (global final CTA extraction)" | generator already re-synced to current anatomy after final-CTA extraction — regeneration is NOT broken |
| `scripts/generate-preview-variants.mjs:87-92` | section inventory: hero, badges, multicloud, aiChat, agentic, designFree, rules, bricks, modularity, postgres, realtime, enterprise, infrastructure, rag, architecture, accessibility, enforcedSecurity, posture, compliance, privacy, benefits, openSource + terminal island | the full extraction inventory |
| `scripts/generate-preview-variants.mjs:287-290` | orderD = hero, badges, thesis, story, benefits, vp, aiNative, multicloud, bricks, modularity, realtime, enforcedSecurity, posture, compliance, gdpr, openSource | D DROPS: aiChat, agentic, designFree, rules, postgres, enterprise, infrastructure, rag, architecture, accessibility, privacy (replaced by gdpr), terminal/SchemaToProduction — the sections in the user's screenshots |
| commit `3ba974e` diff | removed the legacy inline final-CTA section from index.astro (22 deletions) | the ONLY production-home change in the "oggi/ieri" window — already absorbed in anatomy |
| commits `aef2137`, `b703359`, `7f35b89` | final CTA greyscale/icons/labels/exclusion — all in shared Footer/final-cta.astro + translations | already global: every page incl. any variant inherits them by construction — NO merge needed |
| `src/components/preview/` inventory | `zero-gen-proof.astro`, `behaviors-proof.astro`, `caching-proof.astro`, `openapi-proof.astro`, `events-proof.astro`, `mfa-stepup-proof.astro`, `doc-chrome.astro`, `dev-variant-shell.astro` | the dev-c proof machinery — the bulk of "le cose fatte oggi e ieri" (commits c1cad67→91983e7, 12-14/15) |
| `feature-website-content-review.md:669` | "Tre varianti preview (/en\|it/preview/dev-a\|dev-b\|dev-c/)" — dev-* are DEVELOPER-page variants, not home variants | dev-c content targets the developer persona page — merging it into the HOME is a design decision, never automatic |
| dev-c spec order pin (`use-cases-developer-variants.e2e.ts`) | proof order: zeroGen, behaviors, caching, openapi, mfa, events — titles: "One class to rule them all", behaviors mixin vocabulary, "La cache che abiliti…", "La documentazione non può mentire. È la route table.", MFA step-up, events emission | the six proof sections available for merge, in their ratified dev-c order |
| final-cta spec `specs/e2e/final-cta-global.e2e.ts` | previews must not drift or duplicate the final CTA | home-E inherits Footer CTA unchanged — no work, but spec-pinned |
| `specs/preview-home-variants.spec.ts` | 34 vitest HTTP/HTML probes on preview variants | canonical spec surface to extend for home-E (never throwaway files) |
| `.devin/rules/workflow.md` + user protocol | RED spec before implementation; prova del 9 visible to user; ledger+commit+push | wrapper for every slice |

## Merge inventory — what "oggi e ieri" actually contains

1. **Already-global, zero merge needed**: final CTA (greyscale docs gradient, book/mail icons, documentation labels ×6) lives in shared Footer + translations — inherited by construction.
2. **Production-home drift**: only the final-CTA section removal — already absorbed by the generator re-sync of 12-14. Nothing else changed in index.astro since the extraction era.
3. **The dev-c proof machinery** (the real merge question): six proof sections + doc-chrome + shell, built for the developer page — zero-gen (ring verse, entity decls window, 4-surface fanout), behaviors (mixin vocabulary hybrid flow), caching (server-side truth), openapi (derived yaml, no-drift), mfa step-up (fresh proof recreation), events (emission window, envelope fanout).

## OPEN FORK — user decides, never guess

**Q1 — che cosa del materiale dev-c entra in home-E?**
- **A**: tutte e 6 le proof sections, adattate alla narrativa home
- **B**: una selezione (l'utente indica quali)
- **C**: nessuna — E = home-D pura rigenerata sull'anatomia corrente; le proof restano patrimonio della pagina developer
- **D**: le proof dev-c NON si copiano — ma la home-E adotta il PATTERN (finestre ricreate, flow, fanout) per prove home-specifiche

**Q2 — ordine/posizione**: se proof nella home, dove rispetto a orderD (hero → thesis → story → …)?

## TOC sequence ratificabile (dopo risposte + PROCEED)

1. Spec RED end-user su `/preview/home-e/` (estendere `specs/preview-home-variants.spec.ts` + e2e storytelling dove serve): presenza sezioni orderE, copy iniettato byte-exact EN+IT, assenza sezioni droppate, nessuna duplicazione final CTA.
2. Implementazione SOLO nel generatore `scripts/generate-preview-variants.mjs` (orderE + COPY_TS/eventuali innesti componenti) → rigenerare — mai editare i `.astro` generati a mano.
3. GREEN spec in sessione.
4. Prova del 9: screenshot annotati in chat + preview live utente su `/it/preview/home-e/` — l'utente valida nel browser.
5. A validazione avvenuta — wrapper promozione ×6: spec RED byte-exact produzione → rewrite translations.ts ×6 + index.astro → GREEN + full vitest + build → prova del 9 live su `/it/` → preview cancellate (pipeline ratificata) → ledger + commit selettivo + push.

## Guardrails

- Dev server :4321 è dell'utente — mai uccidere, riusare via HMR.
- Sessione dev-c parallela attiva: MAI staggiare file fuori da questo task; commit sempre path-scoped.
- `test-results/` transienti mai committati.
- Le preview dev-a/b/c e home-a/b/c NON si toccano (frozen/reference).


## TIC promotion wrapper (2026-12-15 — receipts empirici)

| receipt | consequence |
|---|---|
| `translations.ts`: 6 blocchi locale (en:18, it:467, de:916, es:1365, pt:1814, fr:2263), ~450 righe cad. | copy ×6 centralizzato; le 11 sezioni esistenti di orderE sono GIÀ ×6 |
| COPY_TS generatore: copy iniettato (thesis 2 righe, story 5 frame kicker/title/text, vp 6 card, aiNative 3 card, gdpr 4 card con citazioni) esiste SOLO en+it | bulk del lavoro: scrivere de/es/pt/fr (~38 stringhe × 4 lingue), en+it copiati byte-exact dal generatore |
| `SchemaToProduction` usato anche da `ThankYouScroll.svelte` | il componente NON orfana quando la home lo droppa — nessuna cancellazione componente |
| demo routes sono `[lang]` generiche | i link dei frame funzionano ×6 automaticamente |
| spec che pinnano la home prod attuale: `content-inventory/en.json` (rigenerazione canonica), `preview-home-variants.spec.ts` (test "production unchanged" da invertire/rimuovere), forse fixture persona | la promozione include l'aggiornamento della superficie spec |
| chiavi t.* delle sezioni droppate restano in translations.ts — possibilmente condivise con altre pagine | decisione: NON pulire (zero rischio), nota nel ledger |
| preview home-a/b/c/d/e cancellate dopo il rewrite (pipeline ratificata); dev-* sono lane diversa — MAI toccare | spec file preview ripulito nello stesso wrapper |

## Sequenza TOC promozione (dopo PROCEED)

1. Spec RED produzione byte-exact (file persistente nuovo `specs/home-production.spec.ts`): ordine sezioni orderE, copy EN+IT+DE+ES+PT+FR a sonde, drops assenti, final CTA una volta, banner presente.
2. Rewrite: chiavi nuove ×6 in translations.ts (en+it byte-exact da COPY_TS; de/es/pt/fr traduzioni agente) + index.astro riassemblato in orderE con markup iniettato wired a t.* — le sezioni esistenti restano byte-identiche, solo riordinate.
3. GREEN spec + inversione pin preview-spec + rigenerazione inventory canonica + full vitest + build.
4. Prova del 9 live `/it/` e `/de/` visibile all'utente.
5. Cancellazione preview home-*, cleanup spec, ledger + commit + push.
