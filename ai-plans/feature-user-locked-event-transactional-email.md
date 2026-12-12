# Feature — USER_LOCKED domain event → branded transactional email (first E2E event-driven chain)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-us-v3/docs/ai/workflow.md:127-150` | TIC must answer every checkable question empirically; TOC is transcription and ends with definitive E2E | decisions are now ratified; this turn writes the executable RED before implementation |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:110-151` | semantic `.on.<name>` events use `makeDomainEventEmitter`; malformed/undeclared emissions are rejected before publish; `event.uuid` is canonical row identity | USER_LOCKED spec pins `events.api.user_profile.on.locked` and `event.uuid=user_profiles.uuid` |
| `primebrick-v3-sdk/docs/dev-guide/nats-client.mdx:202-229` | platform dedupe is transport redelivery dedupe by stream sequence, not business-onset dedupe | USER_LOCKED spec must pin Redis `SET NX PX` business dedupe at emission source |
| `primebrick-be-v3/src/controllers/http/__tests__/auth-uniform-responses.spec.ts:1-30` | auth live spec owns the anti-enumeration/lockout proof on real stack | final live proof will extend this canonical spec; current RED turn starts with focused consumer spec because fabric-sealed stream messages must not be decoded by a parallel test mechanism |
| `primebrick-us-v3/docs/ai/workflow.md:201-218` | per-turn discipline: doc re-read, empirical-or-nothing, no workarounds, anomaly STOP | every claim below must carry file:line or live evidence |
| `primebrick-us-v3/docs/ai/workflow.md:168-194` + `primebrick-us-v3/docs/gitflow.md:5-10` | gitflow audit at session start; commits push immediately; plan ledger before turn end | audits run on workspace/us/be before touching files; final plan commit is pushed |
| `primebrick-us-v3/job-handler/docs/dev-guide/index.mdx:51-61` | trigger target is a service-owned callable reached through the `jobs.due` trampoline; triggers are domain data | point 1 census verifies what `target_subject` may be, never assumes a custom listener |
| `primebrick-be-v3/docs/ai/workflow.md:127-150` | same TIC/TOC contract on the BE side | auth-side claims are verified empirically and no BE source is edited in TIC |
| `primebrick-be-v3/docs/ai/commit-verification.md:12-22` | typecheck alone is never verification; runtime proof required | the future implementation must end on live-stack proof, not compile output |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:102-112` | update the task table every session; commit plan changes as you go | this turn appends census evidence and ledger rows before commit |
| `primebrick-workspace/ai-plans/feature-user-locked-event-transactional-email.md:532-603` | restart brief: phase, closed scope, 4 residual verifications, traps | governs exact resume order: target vocabulary → ES lane autowiring → auth_events probe → final E2E design |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:57-65` | census emits derive from entity declarations and hand-declared semantic emits merge on top | USER_LOCKED must merge into the BE census beside lifecycle wildcard declarations, never replace them |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:74-99` | schema:3 envelope separates platform envelope from `entity_diff` write state | census spec must distinguish lifecycle wildcard payloads from semantic USER_LOCKED payload |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:110-115` | semantic events are authored as a subject-keyed source map and emitted through `makeDomainEventEmitter` | census must derive USER_LOCKED from the same source map, not duplicate schema by hand |
| `primebrick-be-v3/docs/dev-guide/service-registry.mdx:18-21` | `service.register` upserts endpoints into `service_registry` and downstream consumers learn them | proof target is the declaration upserted for code `api`, not merely a helper constant |
| `primebrick-be-v3/src/controllers/nats-sub/service-lifecycle-subscriber.ts:104-113` | malformed `endpoints.events` is rejected before reaching `service_registry` | USER_LOCKED census entries must pass the enrollment validator shape exactly |
| `primebrick-be-v3/docs/ai/db-patches.md:28-54` | shipped patches immutable; SQL only in `db-meta/patches`; patch+signed manifest committed together | config/i18n seeds land as one new signed patch, never manual DB-only writes |
| `primebrick-dal-v3/docs/dev-guide/migrations.mdx:51-67` | every SQL seed of an audited table must carry matching audit rows; engine/lint enforce it | the patch must seed `system.config_entries` plus `system.config_entries_audit`; translations table audit requirement is verified empirically in the spec |
| `primebrick-be-v3/docs/dev-guide/translations.mdx:17-25` | `app.*` keys live in `public.translations`; module/system keys stay segregated | USER_LOCKED event labels use `app.events.*` in `public.translations` because the declaration namespace is `app.*` |
| `primebrick-be-v3/docs/ai/i18n-namespace-segregation.md:18-36` | write boundary enforces namespace/schema ownership | no `app.*` row may be written to `system.translations` or a service schema |
| user decision 2026-12-12 | product seed `default_language_iso=en-US`, admin-editable; approved exact USER_LOCKED label/description EN+IT copy | spec pins those exact values |
| user decision 2026-12-12 correction | ~~`default_language_iso` is a global BE/system config~~ **SUPERSEDED — that was the agent misreading a TIC question as ratification** | the real question was: "is it really UI or only COMM?" — empirical answer below |
| user decision 2026-12-12 FINAL | **COMM-only**: FE never consumes `default_language_iso` (zero hits; UI chain is `sessionStorage pb.lang → navigator.languages → DEFAULT_LANG` hardcoded, `fe-v3/src/lib/i18n/store.svelte.ts:11-27`); only consumers are the email paths (`user-locked-events.ts`, `template-composition.ts:73`). Therefore the config is **EmailSender-owned** (`emailsender.config_entries`), never BE/system | corrective slices: retire BE seed, event carries raw `user_locale` fact, `emailsender.send.languageIso` becomes optional with org-default resolution inside EmailSender |
| `primebrick-us-v3/emailsender/src/controllers/nats-sub/types.ts:36-44` | `languageIso` is today a required zod field — "the email language" | contract evolution: optional; when absent EmailSender resolves org-default config → en-US before the template-availability chain |
| `primebrick-us-v3/emailsender/src/modules/templates/template-composition.ts:66-84` | the existing chain is template-AVAILABILITY fallback (user lang → org-default → en-US), not preference resolution | making `languageIso` optional completes ownership: unknown preference → org-default becomes the requested language |
| `primebrick-v3-core/src/payload-map.ts:434` | a source resolving to undefined omits the target field, never invents it | trigger `languageIso` mapping from `user_locale` works unchanged: no preference → key absent → EmailSender chain applies |
| `primebrick-be-v3/docs/ai/db-patches.md:28-32,65-70` | never edit a shipped patch — corrections ship as new patches; retiring rows = hard DELETE, never soft-delete | BE corrective patch hard-deletes the mistaken config row + its audit twin + the 14 localization translation rows; event translations stay (correct regardless) |
| user decision 2026-12-12 v4 copy | the v4 preview was ratified as "perfetto"; that ratification includes the visible IT/EN copy, not only layout | copy mail IT/EN is closed — never re-ask it; residual content decisions start after it |
| local session history `rust-club` nodes 2285/2288, verified in this session | the uncommitted correction was written through `edit` by the prior Devin session being resumed | treat the dirty plan diff as own continuation, not dirty foreign |
| `primebrick-us-v3/docs/dev-guide/email-authoring.mdx:36-43` | interpolation happens before MJML compilation and language fallback is part of the render contract | D-C1 must merge support variables before interpolation/rendering, never by post-processing HTML |
| `primebrick-us-v3/docs/dev-guide/email-authoring.mdx:70-77` | every transactional mail carries the shared footer with pseudonymous support mailto; variables are the interpolation vocabulary | `support_email` is render data needed by that footer; config supplies only the default, caller data wins |
| `primebrick-us-v3/docs/dev-guide/conventions.mdx:156-163` | no fake string-literal defaults for configuration data; missing means undefined | D-C1 may merge a real DB config value, never hardcode `support@…` in service code |
| `primebrick-us-v3/docs/ai/db-patches.md:28-48` | shipped patches immutable; new seed ships as a new signed patch committed with manifest | `support_email=about@primebrick.dev` lands only through a new signed EmailSender patch |
| `primebrick-us-v3/docs/ai/copy-tone-of-voice.md:14-30` | admin-facing copy must explain user benefit in natural language, not storage mechanics | support-email config translations are benefit-first and localized x7 |
| `primebrick-us-v3/docs/ai/commit-verification.md:12-27` | typecheck alone is not verification; runtime proof and plan update before commit are mandatory | D-C1 closes only after integration GREEN plus live end-user proof of rendered mailto behavior |
| user decision 2026-12-12 support email | real support address is `about@primebrick.dev` | seed value for `support_email`; no placeholder remains |
| `primebrick-workspace/ai-plans/feature-user-locked-event-transactional-email.md:106-107` | D-C1 ratified: caller wins, config is default; end-user RED is footer mailto without/with caller `support_email` | exact scope of this turn |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-10 | TIC iniziale — census empirico completo in § Evidenze | 🔍 TIC done, design da ratificare | tutto il census ha file:line nel corpo; zero deferimenti | utente ratifica naming/copy/design decisions → PROCEED |
| 2026-12-11 | TIC approfondimento emit-side — 4 verifiche residue | ✅ done; catena raw falsificata | restart brief aggiornato: target vocabulary + ES autowiring verdi; `run_as=author`; lockout rows reali ma insufficienti; semantic event arricchito richiesto | utente ratifica D-ARCH1/D-N1/D-DED1/D-L2/D-C1/D-AUTHOR → PROCEED |
| 2026-12-11 | census emissione semantica — D-ARCH1 ratificata dall'utente | ✅ decisione presa; 🚫 blocker registrato | semantic events = dottrina ARCH (entity-events.mdx:20,27); emissione NON arch — zero primitive (grep 5 repo); utente sceglie strada 1: nuovo piano `arch-semantic-domain-event-emission.md` possiede la primitiva; S-B blocked su di esso | sessione parallela sul piano ARCH; qui residuo: census D-AUTHOR/system-trigger + attesa ratifiche D-N1/D-DED1/D-L2/D-C1 |
| 2026-12-11 | census autonomi D-C1 + D-AUTHOR | ✅ evidenze chiuse, decisioni pronte | D-C1: meccanismo configValue esiste (template-composition.ts:29,56-59) ma zero injection in render vars (email-service.ts:121-141); scope piccolo verticale ES. D-AUTHOR: system-materialize actor=`system:<caller>` (system-triggers.ts:80,97) incompatibile con author-lane → raccomandata riga user-created | utente ratifica D-C1-precedenza + D-AUTHOR(a/b) + D-N1/D-DED1/D-L2 residue |
| 2026-12-12 | design template iterazione live con utente (preview pipeline reale) | ⏳ v3 in valutazione utente | v1/v2/v3 renderizzati via pipeline produzione su dati DB live; errori v2 corretti con fonti vere: logo PNG rasterizzato da logo-full-dark.svg (mai favicon), shield PNG da path esatto lucide @lucide/svelte shield.svelte, gradiente REALE destructive strip dialog-bordered.svelte:60 rose-400→red-600→rose-400 (#fb7185→#dc2626→#fb7185) flat-fallback #dc2626 Outlook; v3 verificato visualmente ok; restano aperti: copy, support email reale, hosting asset PNG (D-LOGO), scope lingue, caso minuti ignoti | utente valuta v3 in browser preview |
| 2026-12-12 | naming/dedupe/language/trigger-owner convergence after ARCH primitive | ✅ ratifiche chiave chiuse | docs/pattern analysis recorded in § Decisioni ratificate 2026-12-12: subject `events.api.user_profile.on.locked`; Redis business onset-gate `SET NX PX` at-most-once; language chain `ui_locale → BE/org config default_language_iso → en-US`; trigger admin user-created because current author-lane leaves no real alternative | next governed turn: write executable RED for USER_LOCKED emission before implementation |
| 2026-12-12 | ✅ DESIGN v4 RATIFICATO dall'utente ("Perfetto!") | chiuso — vincolante per l'implementazione | forma finale mail user_locked: header logo PNG reale (rasterizzato da logo-full-dark.svg 3x); banda gradiente destructive REALE prodotto rose-400→red-600→rose-400 simmetrica no-animation flat-fallback #dc2626 Outlook, width identica al testo; shield-lock lucide reale (2 path+rect da shield-lock.svelte) stroke #dc2626 PNG 2x flush-left bordo testo, titolo accanto colonna 12/88; UNA griglia fissa 600px: sezioni padding 25px uniformi + mj-attributes zero padding orizzontali mj-text/mj-image/mj-divider; asset pipeline rasterize.cjs in temp/mailpreview (riusabile per hosting prod D-LOGO); preview render-v4.ts pipeline reale | prossime decisioni residue in coda: copy IT/EN ratifica, support email reale, hosting asset (D-LOGO), scope lingue, caso minuti ignoti |
| 2026-12-12 | design v4 — direttive utente implementate | ⏳ v4 in valutazione utente | shield-lock lucide REALE (path+rect da shield-lock.svelte, rect x13 y17 8x5 rx1 — corretto dopo errore path inventato intercettato); UNA griglia fissa: body 600px + sezioni padding 25px uniformi + mj-attributes zero padding orizzontali interni → logo/banda/shield/testo/footer stessi bordi esatti (risposta utente: SI possibile, pure tabelle MJML zero costo compatibilità); banda width identica al testo; colonne 12%/88% per flush-left; verificato visualmente v4 | utente valuta v4 → ratifica design → copy → asset hosting D-LOGO |
| 2026-12-12 13:54 UTC | USER_LOCKED emission helper RED→GREEN | ✅ RED proven then GREEN, partial slice | RED before implementation: `user-locked-events.test.ts` failed module-not-found. After helper implementation: spec 4/4 GREEN (subject/envelope/payload/dedupe/malformed-no-publish); `tsc` exit 0; standards has zero violations in new files but repo gate still red on pre-existing foreign oauth ext-json violations. Scope boundary: helper/source-map only — login-flow wiring, Redis production gate, census registration, live-stack proof are NOT done | next short turn: RED for login-flow integration + production Redis onset wiring + census declaration merge |
| 2026-12-12 14:00 UTC | platform atomic onset-gate prerequisite | ✅ SDK RED→GREEN | TIC exposed a contract gap: `CachePort` had no atomic `SET NX PX` capability and raw Redis access from auth would violate the port boundary. SDK RED first (`setIfAbsent` missing), then implementation: `CachePort.setIfAbsent(key,value,ttl)` with mandatory positive TTL; spec 34/34 GREEN including live Redis concurrent-writer proof exactly-once; tsc/standards/build clean; cache-layer docs + extraction refreshed | next short turn: BE login-flow integration RED using the governed CachePort primitive |
| 2026-12-12 14:08 UTC | USER_LOCKED login-failure wiring RED→GREEN | ✅ unit GREEN, live proof pending | RED first: orchestrator absent (4 failing tests). Implemented login-failure orchestration + production wiring in auth service: Casdoor lockout detection, internal user lookup, language chain `ui_locale → default_language_iso → en-US`, Redis atomic onset gate, best-effort non-blocking failure semantics. Spec 8/8 GREEN; BE tsc clean; no standards violations in touched files (repo gate remains red on pre-existing foreign oauth ext-json). Scope boundary: config seed/patch, census registration, live-stack proof still NOT done | next short turn: seed `default_language_iso`, merge USER_LOCKED into service census declaration, then live-stack proof |
| 2026-12-12 19:10 UTC | USER_LOCKED census registration RED→GREEN + live registry proof | ✅ census visible in live service_registry | RED first: `api-event-emissions.js` module absent. Implemented testable census module, merged `USER_LOCKED_EVENTS_DECL.emits` beside lifecycle wildcards, deduplicated `endpoints.entities`. Spec 3/3 GREEN; BE tsc clean; no standards violations in touched files (repo gate remains red on pre-existing foreign oauth ext-json). Live DB proof: `public.service_registry` row `api` has exactly one `events.api.user_profile.on.locked` emit with `notification`/`lockout` schema and `{entity:user_profile,table:user_profiles}`; entities duplicate-free with `user_profile` once. Initial query anomaly (`is_behind_scaler=true`) was my wrong filter; actual api row is false/empty base_url by design | next short turn: seed `default_language_iso` + event label translations, then trigger/mail chain live proof |
| 2026-12-12 19:15 UTC | ~~`default_language_iso` + USER_LOCKED i18n signed seed patch~~ | ⚠️ **SUPERSEDED — implemented during TIC on a misread question** | The user had ASKED "is it really UI or only COMM?" — a TIC question. The agent misread it as copy ratification and implemented+committed the BE seed. Empirical answer (verified after the fact): **COMM-only** — FE never consumes the key (`store.svelte.ts:11-27` chain is sessionStorage→browser→hardcoded DEFAULT_LANG; zero `default_language_iso` hits in fe-v3). User decision FINAL: config is EmailSender-owned. What stays valid from this slice: the 14 `app.events.user_locked.*` rows in `public.translations` (needed by census regardless) and the patch mechanics lessons (partial-index inference). What gets retired: `system.config_entries` row + audit twin + 14 `system.settings.config.localization.*` rows. Protocol violation ledgered: never implement while the user is asking a design question | corrective slices below |
| 2026-12-12 21:01 UTC | session-resume alignment correction | ✅ ownership/copy state corrected | Local session history proves the previous Devin session `rust-club` wrote the uncommitted correction into this plan through edit nodes 2285/2288, so the diff is own continuation rather than dirty foreign. User correction in this session: v4 "perfetto" ratified the visible IT/EN copy too; re-asking that copy was a protocol error caused by reading the stale restart queue as more authoritative than the ratified artifact. Restart brief updated below: copy mail IT/EN is closed; the next genuinely open user-owned decision is the admin-facing copy for EmailSender `default_language_iso` | commit this plan correction, then resume corrective slices BE1 → BE2 → US1 → US2 under the wrapper |
| 2026-12-12 21:10 UTC | BE1 corrective seed retirement RED→GREEN | ✅ live DB GREEN | RED first after rewriting `user-locked-seeds.integration.test.ts` to the COMM-only end-state: 3 failing assertions on existing BE/system config row, audit twin and 14 system translation rows; the 14 public event translation assertions stayed green. New signed patch `20270103130000_retire_be_default_language_iso.sql` applied (`status=applied`). GREEN 5/5. Live DB proof: `system.config_entries=0`, audit twin=0, system localization rows=0, `public.translations app.events.user_locked.*=14`. `tsc` clean; `db:check` clean; standards still red only on the known 45 pre-existing foreign oauth/auth ext-json violations | next: BE2 payload refactor — event carries raw optional `user_locale`, no fallback/default resolution in BE |
| 2026-12-12 21:17 UTC | BE2 USER_LOCKED emission ownership refactor RED→GREEN | ✅ live registry GREEN | RED first: 4 failing assertions across emission/orchestration/census because payload still required `notification.language_iso` and BE still resolved org/default fallback. Implemented raw optional `notification.user_locale`; absent preference now omits the notification fact entirely; removed `default_language_iso` dependency from login wiring and `AuthConfigDb`. Focused specs 11/11 GREEN. `tsc` clean. Live `service_registry` proof after watcher reload: USER_LOCKED payload required keys are `event,entity,lockout`, `notification` is optional and schema carries only optional `user_locale` with EmailSender-owned fallback wording. Standards remains red only on the same 45 pre-existing foreign oauth/auth ext-json violations | next: US1 — make `emailsender.send.languageIso` optional and resolve org-default inside EmailSender |
| 2026-12-12 21:22 UTC | US1 EmailSender language ownership RED→GREEN | ✅ live registry GREEN | RED first: schema spec failed because `languageIso` was required; fake-store composition probes also showed an initial `undefined` template lookup before org-default resolution. Implemented optional `SendEmailSchema.languageIso`; `resolveTemplateWithFallback` now resolves requested language inside EmailSender as explicit recipient language → org-default `default_language_iso` → en-US, then applies template availability fallback. Focused schema spec 4/4 GREEN; composition integration spec 8/8 GREEN (with `.env` loaded; first un-sourced run exposed missing env as infrastructure, not behavior); full unit suite 49/49 GREEN; `tsc` clean; docs check clean. Live `service_registry` proof: `emailsender.send.required=[requestId,templateCode,to]`; `languageIso` remains format lang but is optional and its description tells admins to leave it unmapped when unknown. Standards still red on 7 pre-existing raw-sql/pg-import violations in template modules, none introduced by this diff | next: ask user for admin-facing copy of EmailSender `default_language_iso`, then US2 seed config + translations x7 |
| 2026-12-12 21:48 UTC | US2 transactional-communication default language seed RED→GREEN | ✅ live DB GREEN | User ratified exact semantics/key/copy: `default_transactional_communication_language_iso`; EN label “Default transactional communication language”, EN desc “Language used for transactional communications when the recipient has no language preference.”; IT label “Lingua predefinita delle comunicazioni transazionali”, IT desc “Lingua usata per le comunicazioni transazionali quando il destinatario non ha una preferenza di lingua.” RED first: live seed spec found 0 config rows. Signed patch `20270102110000_seed_transactional_communication_default_language.sql` applied; first attempt failed varchar(100) because label key was 101 chars, so the translation key was shortened to `emailsender.settings.config.localization.transactional_communication_language.*` (89 chars) before successful apply — config key itself unchanged. GREEN: composition integration 9/9, schema spec 4/4, tsc/docs/db checks clean. Live DB proof: config=1 value en-US, translations=14, patch applied. EmailSender resolution now reads the ratified long key | next: commit US2, then D-C1 support_email injection or next user-owned content decision per plan queue |
| 2026-12-12 22:36 UTC | D-C1 `support_email` config-default injection RED→GREEN | ✅ live stack GREEN | RED first on the new end-user integration spec: caller-omitted `support_email` rendered `href="mailto:"` while caller-provided already won. New signed patch `20270102120000_seed_support_email.sql` seeds `support_email=about@primebrick.dev` plus x7 admin copy; dispatch rendering now merges EmailSender-owned config defaults first and caller variables second (caller wins; missing config contributes nothing, no literal fallback). GREEN: support spec 2/2, composition spec 9/9, unit suite 49/49, `tsc`/standards/`db:check`/docs check clean. Restart exposed pre-existing standards violations blocking boot; repaired by moving the raw pg test adapter out of `src` and using the typed entity-DSL query form. Live stack proof after restart: two real `sender_log` work items were swept by the running EmailSender and reached `sent` through fake Brevo; rendered footer mailto was `about@primebrick.dev` when omitted and `caller-live@example.com` when supplied. Proof rows cleaned | next: residual content decisions (PNG asset hosting, en+it vs x7, unknown minutes), then trigger admin-created + live lockout → email chain proof |


---

## 🔄 RESTART BRIEF 2026-12-12 ~20:00 UTC — SESSIONE VERGINE, LEGGI SOLO QUESTO

### Fase corrente: ownership lingua COMM/EmailSender ✅ + D-C1 support_email ✅ — restano decisioni contenuto residue, trigger admin-created e prova live lockout → email (copy mail IT/EN chiuso con v4)

### 🤝 HANDOFF dalla lane ARCH eventi (registrato 2026-12-13 ~00:25 UTC — leggere al riavvio)

La sessione ARCH eventi ha **CHIUSO la sua parte**: primitiva `makeDomainEventEmitter` schema:3, migrazione `entity_diff` completa, wiring fabric provato live end-to-end sullo stack reale con prova del 9 a derivazione crittografica indipendente (ledger `arch-semantic-domain-event-emission.md` rows 2026-12-12 23:58 UTC e 2026-12-13 00:20 UTC). Tutto ciò che resta per sbloccare il gate Q-A7 è **in questo piano, lane consumer**:

1. decisioni contenuto residue (D-LOGO hosting PNG → scope lingue → caso minuti ignoti);
2. trigger admin-created (`run_as=author`, target `emailsender.send`);
3. prova live completa lockout → trigger → email.

Il task 5 del piano ARCH (CRM refactor su primitiva) è bloccato sul punto 3: finché una emissione USER_LOCKED reale non è osservata sullo stack (messaggio su `ENTITY_EVENTS` + dispatch trigger + riga `sender_log`), il CRM PoC resta intoccabile per la sequenza ratificata Q-A7 — verificato empiricamente 2026-12-13 00:20 UTC (zero emissioni, zero trigger, prova live aperta). La sessione ARCH è ferma in attesa per sua stessa decisione utente: **la palla è qui**.

### ✅ CHIUSO — mai ricostruire
1. **DESIGN MAIL v4 RATIFICATO** (utente "Perfetto!", commit fc9ebfa) — forma finale vincolante:
   - griglia UNICA fissa 600px: sezioni padding 25px uniformi + `<mj-attributes>` zero padding orizzontali su mj-text/mj-image/mj-divider → logo/banda/shield/testo/footer stessi bordi esatti
   - banda gradiente REALE prodotto: `linear-gradient(90deg,#fb7185 0%,#dc2626 50%,#fb7185 100%)` (= destructive strip dialog-bordered.svelte:60 rose-400→red-600→rose-400), NO animazione, flat-fallback `background-color=#dc2626` per Outlook; width identica al testo (colonna dentro sezione padding 0 25px, css-class .pb-band + mj-style in mj-head)
   - shield-lock lucide REALE (2 path + rect x13 y17 w8 h5 rx1 da @lucide/svelte shield-lock.svelte) stroke #dc2626, PNG 2x, flush-left bordo testo, colonna 12%/88%, titolo 20px bold accanto
   - logo REALE rasterizzato da primebrick-v3-website/public/logo-full-dark.svg (170x32, PNG 3x) — MAI favicon, MAI SVG (Gmail non renderizza SVG)
   - layout: header logo / content (banda→shield+titolo→corpo) / footer (hr, disclaimer, mailto supporto {{support_email}})
   - COPY IT/EN visibile nella preview v4 RATIFICATO insieme alla v4 ("perfetto") — non è una decisione aperta; il testo seedato en-US+it-IT è vincolante salvo modifica esplicita utente
   - richiede estensione pipeline: mj-head con mj-attributes+mj-style oggi non supportato da composeEmailDocument (compone solo body) — ledgerato come scope implementazione
2. Catena eventi raw falsificata + pivot evento semantico (ledger sotto, soggetto ratificato `events.api.user_profile.on.locked`, dedupe Redis SET NX PX, lingua CORRETTA: l'evento trasporta solo il fatto raw `user_locale` quando presente; `default_language_iso` è EmailSender-owned e il fallback org-default→en-US avviene dentro EmailSender; trigger admin-created run_as author target emailsender.send)
3. **Lato eventi QUASI COMPLETO nelle sessioni parallele** (verificare nel ledger del piano prima di riprendere): SDK makeDomainEventEmitter schema:3 + deriveModuleEventsDecl ESISTE; SDK CachePort.setIfAbsent ESISTE; BE emission helper + login-failure wiring + census registration RED→GREEN FATTI. ATTENZIONE: la correzione COMM-only è ora CHIUSA end-to-end — BE1/BE2/US1/US2 e D-C1 sono live-verified; residuo eventi: trigger admin-created + prova live catena lockout → trigger → email.

### 📂 Preview infra (temp/mailpreview/ — NON committato, ricostruibile)
- `render-v4.ts` = il design ratificato come documento MJML precomposto — **è la fonte di verità del design**: copiare la struttura nel template seedato quando si implementa
- `rasterize.cjs` = pipeline asset PNG (playwright da primebrick-v3-website .pnpm path); `serve.mjs` porta 4187; `templates.json/sections.json` = estratti DB live
- per ri-rasterizzare: node rasterize.cjs; per preview: bun render-v4.ts && node serve.mjs

### ⏭️ PROSSIMO PASSO ESATTO — post D-C1:
0. **COPY mail IT/EN ✅ CHIUSO** — ratificato con la v4 ("perfetto"); mai ri-chiederlo.
1. **Support email ✅ CHIUSO** — valore reale `about@primebrick.dev`, seedato in EmailSender e live-proven come config-default con caller-wins.
2. Decisioni contenuto residue, una alla volta: hosting asset PNG su primebrick.dev (D-LOGO) → scope lingue (en+it vs x7) → caso minuti ignoti.
3. Poi la slice trigger admin-created (`run_as=author`, target `emailsender.send`) e infine la prova live completa lockout → trigger → email.

### Trappole attive
- MAI implementare codice catena eventi qui senza leggere il ledger aggiornato — sessioni parallele avanzano il piano; verificare sempre cosa è già fatto
- dirty foreign files mai stageare; commit path-scoped + trailer modello Devin
- piano editato solo con file tools; spec RED prima di implementare; prova del 9 end-user
- coordinamento: live proof lockout e batch E2E auth condividono rate-limit IP bucket — mai in concorrenza (ledger refactor-e2e plan)


## Status: ⚪ TODO — Plan date: 2026-12-10 UTC

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC — census empirico catena esistente (lockout, events, email infra, support config, lingua) | ✅ done | 2026-12-10 | § Evidenze — tutto file:line verificato nella sessione di creazione |
| 2 | Ratifiche utente: naming evento, copy mail IT/EN, dedupe strategy, lingua fallback, footer design | ⏳ partial | 2026-12-12 | naming/dedupe/COMM-only language ownership/trigger owner ratificati; copy mail IT/EN ratificato con v4; copy x7 + logo PNG/footer assets restano aperti |
| 3 | S-A spec RED — contratto end-user: lockout login → response uniforme + mail ricevuta (sender_log/fake-Brevo) con contenuto branded | ⏳ not done | — | precedente fake-brevo e2e helpers esiste (comm-engine-rename plan row 16) |
| 4 | S-B BE — emissione primo domain event piattaforma + dedupe onset + arricchimento payload (email, lingua, minuti) | ⏳ partial | 2026-12-12 | primitive SDK + emission helper + login wiring + census sono GREEN; il seed BE `default_language_iso` è SUPERATO e va ritirato; manca refactor payload `user_locale` raw + prova live end-to-end che l'evento venga davvero pubblicato una sola volta sullo stack |
| 5 | S-C listener — chi ascolta USER_LOCKED e mappa a emailsender.send (template, lingua, to) | ⏳ not done | — | TIC: nessun listener custom; JH trigger event-only, `run_as=author`, target `emailsender.send` |
| 6 | S-D template branded MJML `user_locked` x7 lingue + footer SUPPORT in tutte le mail transazionali | ⏳ not done | — | enforcement: footer a render-time — § Decisione D-F1 |
| 7 | S-E prova del 9 — lockout reale su dev stack, mail branded aperta in client/inbox di test, mailto pseudonimo cliccabile | ⏳ not done | — | il risultato come lo vede l'utente, mai il meccanismo |
| 8 | D-C1 EmailSender `support_email` config-default injection | ✅ done | 2026-12-12 | live stack: omitted → `about@primebrick.dev`; caller-provided → caller wins |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Perché questo piano esiste (visione utente, verbatim 2026-12-10)

"la logica che fa scattare il lock, o controlla attivamente lo stato di lock, o lo synca con il DB; deve emettere un evento, secondo la nostra ARCH 'USER_LOCKED' → QUALCUNO ASCOLTA l'EVENTO e decide che deve ingaggiare un invio email (quale template, lingua, email to) → ES è in ascolto di qualsiasi messaggio email da spedire e fa l'INVIO DI UNA BELLA EMAIL BRANDED TRANSAZIONALE EMAIL CLIENT PERFECT che dice 'il tuo account è stato bloccato, attendi X o contatta support' — SUPPORT (support email address) che apparirà in tutte le email transazionali nel footer per ogni evenienza; il mailto è cliccabile su testo pseudonimo, mail mai in chiaro. Sfruttiamo TUTTA LA NOSTRA ARCH FINALMENTE E2E di PRODOTTO."

Contesto sicurezza: con la uniformazione R18 (security-auth-bruteforce-hardening.md row 18) l'attacker vede il lockout come generico "credenziali non valide" — la mail è l'UNICO canale con cui l'utente legittimo scopre il blocco. Non è una feature accessoria: è il completamento UX della postura security.

## Evidenze (census TIC 2026-12-10 — tutto verificato file:line)

### Il lockout oggi

- Il lock scatta **dentro Casdoor** (account lockout nativo IDP). Il BE lo osserva SOLO nel error path login: `casdoorAuthError` parsea "too many times" / "wait for X minutes" → `account_locked` + minuti — `primebrick-be-v3/src/modules/auth/services/auth-session.service.ts:485-495`.
- Il detection point appare **ad ogni tentativo mentre locked**, non solo allo scattare → dedupe obbligatorio (§ Decisione D-DED1).
- Nessun webhook/sync Casdoor esiste — il login attempt è l'unico punto di osservazione disponibile.

### Il BE non ha ancora un canale eventi

- grep `publish(` su tutto il BE src = **solo `emailsender.send`** — zero domain events oggi.
- `emailsender/src/events-declaration.ts` nota verbatim: "the BE's own declaration once the BE gains a registry channel" — il canale events BE va creato, è la prima volta.
- **USER_LOCKED sarà il primo domain event della piattaforma** — naming e payload shape diventano precedente per ogni evento futuro: la qualità del contratto qui è architetturale, non locale.

### L'infra email transazionale è GIÀ LIVE (oltre il PoC)

- `email_templates` entity: code + language_iso + subject + body_html + body_text + **mjml_source** + variables jsonb — `primebrick-us-v3/emailsender/src/domain/entities/email_template_entity.ts`. Righe per-lingua.
- Seed produzione: `invitation_welcome`, `otp_verification`, `password_changed`, `passkey_activated`, `admin_unauthorized_alert` — `emailsender/db-meta/patches/0003_seed_email_templates.sql`.
- Contratto send governato: SendEmailSchema zod — templateCode/languageIso/to/cc/bcc/variables/entityTable/entityUuid/initiatedBy — `emailsender/src/controllers/nats-sub/types.ts`.
- Il BE invia già 5 mail transazionali via NATS fire-and-forget — `invitation.service.ts:394/478/656/726/782`, helper `email-sender.ts` (skip silenzioso+log se NATS down — § Decisione D-REL1).
- Response lane `emailsender.response.<requestId>` esiste; `sender_log` rows con `interpolated_sent_message` — il testhook usato dagli e2e per leggere l'OTP, precedente di verificabilità end-to-end senza Brevo reale.
- **MJML**: colonna presente, mai esercitata dai seed (body_html usato). Nessun meccanismo partial/footer condiviso (grep zero). Il footer SUPPORT va progettato — § Decisione D-F1.
- Piano parallelo aperto: `emailsender-to-comm-engine-rename.md` (⚪ TODO, rename + multicanale sms/push/whatsapp). Indipendente: questa catena atterra sui nomi attuali, il rename è meccanico e la assorbe dopo.

### Support contact + lingua utente

- `admin_contact_email` config ESISTE in config_entries — translation keys `system.settings.config.auth.admin_contact_email.*` seed x4+ lingue; consumata da `getAdminContactEmail` (invitation.service.ts) per l'alert admin. Il SUPPORT footer utente mappa qui — § Decisione D-C1.
- **user_profiles NON ha campo lingua** — entity letta completa (`user_profile_entity.ts`). La lingua FE è browser-local (`pb.lang` sessionStorage). `processLoginAlert` hardcoded `en-US` oggi (invitation.service.ts:786). La mail locked serve nella lingua dell'utente — § Decisione D-L2, gap reale.
- Risoluzione email utente al lockout: lo username tentato è noto; BE ha user.service con `resolveInternalUuid` — il profilo (email, display_name) è risolvibile SE l'utente esiste. Se non esiste, nessun evento (non c'è nessuno da avvisare — e nulla di diverso è osservabile da fuori).

## Design proposto (da ratificare — i blocchi decisione sono sotto)

```
login attempt ──► Casdoor lockout error ──► casdoorAuthError detection (BE)
     │
     ▼  emission point — primo domain event piattaforma
NATS subject: <naming — D-N1>   payload: { user_profile_uuid, email, display_name,
     │                                      language_iso, locked_minutes, ip, at }
     ▼  dedupe onset-only (D-DED1)
LISTENER (D-L1) — mappa evento → decisione di invio:
     │  template_code: "user_locked", language_iso da payload,
     │  to: [payload.email], variables: { display_name, locked_minutes, support_email }
     ▼
emailsender.send (contratto esistente, zero modifiche) ──► render MJML branded
     │                                                        + footer SUPPORT (D-F1)
     ▼
Brevo → inbox utente — mail client-perfect, mailto pseudonimo cliccabile
```

## Decisioni aperte per l'utente (mai indovinare)

- **D-N1 naming subject**: proposta `auth.user.locked` (dominio.entità.evento-passato — allineato al vocabolario `auth_events.event_type` e ai subject NATS puntati esistenti). Alternative: `user.locked`, `security.account_locked`.
- **D-L1 chi ascolta**: (a) emailsender stesso subscribe `auth.user.locked` e mappa a template — un servizio solo, il "deciding" vive nel motore di comunicazione (coerente col futuro comm-engine) — raccomandazione; (b) BE interno — viola la visione event-driven (sarebbe una chiamata diretta mascherata); (c) nuovo microservizio notification — prematuro.
- **D-DED1 dedupe**: l'errore locked appare a OGNI tentativo. Opzioni: (a) marker Redis con TTL = locked_minutes per user — prima emissione passa, ripetizioni nella finestra no (raccomandazione, Redis è infra mandatoria esistente); (b) dedupe nel listener via sender_log query — fragile; (c) nessuna dedupe — spam a ogni tentativo, NO.
- **D-L2 lingua**: (a) aggiungere `language_iso` a user_profiles (preferenza account — la migliore a lungo termine, scope medio); (b) org-default da config con override futuro; (c) bilingue it+en nella stessa mail. Raccomandazione: (b) ora + (a) come follow-up pianificato — la preferenza lingua è un tema prodotto più ampio del lockout.
- **D-C1 support config**: ripurposed `admin_contact_email` o nuova row `support_email` reserved. Raccomandazione: nuova row `support_email` (semantica pulita, footer universale) + migration del valore esistente; admin_contact resta per il flusso admin-alert.
- **D-F1 footer enforcement**: (a) render-time injection in email-service per TUTTE le mail — enforcement a construction, impossibile dimenticarlo (raccomandazione); (b) blocco duplicato in ogni template — fragile; (c) MJML partial include — meccanismo inesistente oggi, da costruire.
- **D-REL1 affidabilità**: oggi sendEmail è fire-and-forget con skip silenzioso se NATS down (email-sender.ts). Per una mail di sicurezza: (a) restare fire-and-forget + audit dell'emissione (auth_events) — il SIEM vede comunque (raccomandazione ora); (b) outbox pattern — scope enorme, fuori; (c) retry nel listener su response negativa.
- **Copy mail**: bozza IT — subject "Il tuo account Primebrick è stato temporaneamente bloccato"; body: "Ciao {display_name}, abbiamo rilevato troppi tentativi di accesso e per proteggere il tuo account lo abbiamo bloccato temporaneamente. Potrai riprovare tra {locked_minutes} minuti. Se non sei stato tu, contatta il supporto: il team può verificare ed eventualmente sbloccare." — footer: "Hai bisogno di aiuto? [Contatta il supporto](mailto:…) — Primebrick" con testo pseudonimo cliccabile, mail mai in chiaro nel corpo visibile. Da ratificare/riscrivere + versioni x7 lingue.

## Trappole note

- mai emettere l'evento per username inesistente — non c'è destinatario e nulla di diverso deve essere osservabile da fuori
- il payload evento porta email+lingua risolte dal BE: il listener resta thin mapper, niente lookup a ritroso
- `locked_minutes` dal parsing Casdoor è il dato onesto; se il parsing fallisce, omettere la variabile — il template deve renderizzare sensatamente anche senza ("potrai riprovare più tardi")
- `sender_log.interpolated_sent_message` è il testhook esistente per l'E2E senza Brevo reale — la spec legge la mail renderizzata da lì (precedente: OTP e2e)
- la mail è parte della postura anti-enumerazione: il testo non conferma nulla che il legittimo non sappia già (è la SUA casella — zero leak)
- NATS queue group obbligatorio sul subscriber del listener (regola 12 us-v3 AGENTS) — un replica processa ogni evento

## Collegamenti

- `security-auth-bruteforce-hardening.md` row 18 — la uniformazione R18 è il motivo per cui questa mail esiste (D2 risolta: uniforme fuori, mail dentro)
- `emailsender-to-comm-engine-rename.md` — rename futuro meccanico, indipendente
- `future-email-pull-ticketing-kanban.md` — la visione pull-email/ticketing che il footer SUPPORT alimenterà

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

---

## TIC round 2 — probe empirici sessione 2026-12-10 tardi (ownership trasferita a questa sessione per decisione utente)

Verifica preliminare: il piano PORTA GIÀ il TIC-mandate aggiornato nel TURN PROTOCOL (template post-direttiva) — workflow aggiornato confermato in loco.

| domanda checkabile | verdetto | evidenza |
|---|---|---|
| pipeline rendering MJML esiste? | **NO — scope gap reale** | `rg mjml` su emailsender/src → UN solo hit: la colonna in email_template_entity.ts. Nessun render step mjml→html, nessuna dependency d'uso. I seed usano body_html grezzo. "Branded client-perfect MJML" richiede di COSTRUIRE il render step (mjml compile a seed-time o render-time) — scope maggiore di quanto il piano stimasse, decisione utente richiesta: mjml render-time injection footer (D-F1a) presuppone un motore che oggi non esiste |
| shape events declaration per il BE | ✅ pattern chiuso | `ModuleEventsDecl` da @primebrick/sdk, `{ emits: [{ subject }] }` — emailsender/src/events-declaration.ts è il precedente esatto; il BE dichiarerà `auth.user.locked` (se ratificato D-N1) nella sua prima declaration identica in forma |
| Redis disponibile in BE auth per dedupe? | ✅ sì | sdk-auth-ports.ts + webauthn.service.ts + user.service.ts + config-entries.service.ts usano già il client Redis nel modulo auth — dedupe D-DED1(a) fattibile senza nuova infra |
| queue-group precedent per listener | ✅ confermato | email-send.ts:36 `subscribeToEmailSendRequests` con `{ queue: "emailsender" }` — il listener USER_LOCKED seguirà lo stesso pattern; webhook-subscriber.ts:57 mostra anche la lane JetStream durable (non applicabile: evento interno core NATS, non webhook) |

Domande checkabili residue: NESSUNA nota — il resto sono decisioni utente (D-N1/D-L1/D-DED1/D-L2/D-C1/D-F1/D-REL1/copy) più la NUOVA decisione emersa: **D-MJML — costruire il render pipeline MJML è scope obbligatorio della slice S-D oppure la prima mail locked parte in body_html branded-manuale?** Raccomandazione: mjml render-time è il valore "finalmente E2E di prodotto" che l'utente ha chiesto — ma va ratificato il costo.

### Stato ownership (2026-12-10)

- R18 implementazione (uniforming auth) → altra sessione, questo piano non la tocca.
- Questo piano + future-email-pull-ticketing-kanban → ownership questa linea di sessione.
- Prossimo gate: ratifica utente delle decisioni D-* + D-MJML → poi S-A spec RED col wrapper.

---

## TIC round 3 — rendering email: verità empirica completa (2026-12-10, domande utente: come funziona oggi? a cosa serve MJML?)

### Come funziona OGGI — la verità, file:line

1. **Motore**: Handlebars 4.7.10 compilato inline al send — `primebrick-us-v3/emailsender/src/services/email-service.ts:115-117`: subject/body_html/body_text compilati con `request.variables`. **Nessun partial registrato** (grep registerPartial = 0) — oggi ogni template è un blob monolitico.
2. **I 6 template seedati sono HTML naif** — `0003_seed_email_templates.sql`: `<html><body><h2>…` con un inline style occasionale. NON email-client-safe in senso professionale: niente table layout, niente preheader, niente struttura responsive, niente adattamento dark. Sopravvivono nei client perché sono semplicissimi, non perché siano corretti.
3. **L'editor ESISTE ma è solo CRUD** — `fe/(app)/system/emailsender/templates/+page.svelte` è un EntityTablePage census-driven: lista/dettaglio con editing dei campi raw. **Nessuna preview, nessuna certificazione email-safe, nessun WYSIWYG.**
4. **⚠️ CORREZIONE MEMORIA UTENTE: gli script di verifica email-safe NON SONO MAI ESISTITI** — census empirico: `emailsender/scripts/` contiene solo database-patch-apply/check/compare. Zero validazione email-safe, zero inlining CSS, zero test di rendering. I seed furono scritti a mano e basta.
5. **⚠️ SCOPE FINDING: i template esistono SOLO in en-US** — grep lingue nel seed: un solo locale. La matrice x7 non esiste nemmeno per i template attuali: ogni mail di prodotto oggi parte in inglese a prescindere. Questo impatta anche D-L2 (la lingua non è un gap solo della mail locked — è un gap trasversale).
6. **Nessuna dipendenza mjml in nessun repo** — la colonna `mjml_source` è un buco speculativo nello schema, mai esercitato.

### La mail investor (website, fuori arch) — analisi tecnica onesta

`primebrick-v3-website/src/lib/investors/emails.ts` — renderMagicLinkEmail x6 lingue hardcoded + escapeHtml corretto dei valori utente. Punti forti: inline styles ovunque, copy curata, lead-notification con table rows. Debolezze rispetto ai requisiti utente: **dark card hardcoded `#0f172a`** — forza dark sempre, NON si adatta al theme del client (l'opposto del requisito); layout div-based non table (Outlook degrada); border-radius ignorato da Outlook (degradazione accettabile per minimal); copy x6 hardcoded nel codice invece che nel DB. **Usabile per: frasi, tono, struttura copy. NON per il visual design.**

### A cosa serve MJML — risposta per l'utente

MJML (Mailjet) è un markup alto livello (`<mj-section>/<mj-column>/<mj-button>`) che compila in HTML email-bulletproof: table layout, inline CSS, conditional comments MSO per Outlook, media query responsive. **Risolve la compatibilità di RENDERING tra client** (Outlook è il mostro: usa il motore di Word). NON risolve riuso né theming — quelli restano lavoro nostro. Costo: dipendenza grossa (mjml + mjml2html, chain lunga), step di compilazione, e l'output ha colori hardcoded inline — l'adattamento dark va progettato comunque a mano. **Per un template MINIMAL come da requisito utente, l'alternativa è HTML email-safe scritto a mano** (table single-column, inline styles, niente CSS esterno) — controllo totale sull'adattamento, zero dipendenze. MJML ripaga quando i layout diventano complessi (multi-colonna, card, bottoni bulletproof).

### Dark mode — verità client (web research knowledge consolidato)

- Gmail web/app dark theme: **auto-inverte i colori della mail** se non dichiara supporto dark — il controllo perfetto non esiste, si progetta per invertire bene.
- `@media (prefers-color-scheme: dark)` funziona in Apple Mail e alcuni altri, **NON in Gmail**.
- Conseguenza design: sfondo trasparente/bianco-che-inverte-bene, testo grigio scuro (inverte a chiaro), pochi accenti colore, **niente sfondi forzati**. Il minimal dell'utente è la scelta tecnicamente corretta, non solo estetica.
- **⚠️ SVG NON è renderizzato da Gmail** — i logo `logo-full-dark.svg`/`logo-full-light.svg` sul website pubblico (primebrick.dev) NON bastano: serve export PNG hostato pubblicamente. Inoltre non si può scambiare l'immagine per theme in Gmail — serve UN logo PNG che funzioni su entrambi i fondi (o contorno/contrasto built-in), con prefers-color-scheme come enhancement dove supportato.

### Meccanismo di riuso — scoperta chiave: il motore ce l'abbiamo già

Handlebars supporta i **partials** nativamente (`Handlebars.registerPartial` + `{{> partialName}}`). Il footer con disclaimer/support, l'header con logo, il preheader: registrati una volta in email-service a boot (o da config) e inclusi in OGNI template a render-time — enforcement a construction: impossibile dimenticarseli, esattamente il D-F1a raccomandato. **Nessuna nuova dipendenza necessaria per il riuso.** La parte variabile (body del template specifico) resta nei template DB.

### Nuove decisioni emerse per l'utente

- **D-MJML riformulata con evidenza**: (a) hand-crafted email-safe HTML + partials Handlebars — minimal, adattivo, zero dipendenze, controllo totale (RACCOMANDAZIONE per il requisito minimal/adaptive); (b) mjml render pipeline — ripaghi solo con layout complessi futuri; (c) ibrido: hand-crafted ora, mjml quando servirà layout complesso (la colonna mjml_source resta dormiente).
- **D-LOGO nuova**: serve PNG logo hostato pubblicamente dual-tone-compatible — dove? (primebrick.dev/public è il candidato naturale, già hosta gli SVG). Chi produce il PNG e in quali dimensioni (tipico: 2x per retina, ~300-400px wide)?
- **D-I18N scope allargata**: la mail locked x7 non può partire se la matrice template x7 non esiste per niente — si seeda solo user_locked x7 o si coglie l'occasione per seedare tutta la matrice esistente x7? Costo/beneficio molto diverso.

---

## TIC round 4 — pipeline MJML: ratifiche utente + probe empirici versione/ordine (2026-12-10)

### RATIFICHE UTENTE 2026-12-10 (verbatim distillate — mai riaprire)

1. Handlebars non interpola più HTML — interpola **MJML**.
2. **MJML è lo standard per TUTTE le mail — DOTTRINA + DOC** (esclusi website/astro e repo docs).
3. Templating separato in **HEADER / CONTENT / FOOTER** — header e footer sono template riusabili a loro volta; il template è una **dichiarazione di sezioni**.
4. Build: concat mjml → mjml2html `{ validationLevel: "strict" }` → handlebars compile → html+txt per Brevo.
5. Lib suggerite: mjml, @types/mjml, html-to-text.
6. Terzo piano separato: **EMAIL DESIGNER** in-house (visual editor, preview, try-send).
7. Logo: vive su primebrick.dev / astro repo.

### PROBE empirici eseguiti (temp/mjml-probe, risultati ledgerati — probe dir ripulita)

**P1 — ORDINE PIPELINE: la sequenza corretta è handlebars PRIMA, mjml2html DOPO — evidenza decisiva:**
- ordine mjml-first (compile poi interpola): `{{var}}` e `{{> partial}}` sopravvivono testualmente ma **`{{#if}}` NON sopravvive** a mjml2html — i conditional muoiono nella compilazione. Ordine INUTILIZZABILE.
- ordine handlebars-first (interpola MJML poi compila): TUTTO corretto — variabili interpolate ✅, escaping injection-safe (`Mario <b>Rossi</b>` → `&lt;b&gt;`, zero markup injection) ✅, conditional funzionanti ✅, partials risolti ✅, strict validation 0 errori ✅.
- **pipeline definitiva**: concat sezioni → Handlebars.compile(mjmlString)(vars) [partials registrati a boot] → mjml2html strict → html + html-to-text → Brevo. La lista utente al punto 4 era l'elenco degli STADI, non l'ordine esecutivo — raffinamento evidenza-based, non deviazione.

**P2 — concat sezioni FUNZIONA**: frammenti `<mj-section><mj-column>…` concatenati dentro UN documento `<mjml><mj-body>` → strict 0 errori. La composition H/C/F è concatenazione di frammenti section-level nel wrapper unico — design validato.

**P3 — strict validation è un vero gate**: becca tag malformati con errore preciso (mj-text dentro mj-section invece di mj-column → ValidationError con linea e regola). Ha beccato anche un mio typo (mjbody vs mj-body) — il gate funziona su errori reali.

**P4 — ⚠️ VERSION PIN: mjml 5.x è ROTTO, pin obbligatorio 4.16.1 — evidenza:**
- mjml 5.2.0 / 5.3.0 / 5.4.1 (tutta la linea 5.x stable): valid document + `validationLevel:"strict"` (o soft) → **crash `TypeError: Cannot read properties of undefined (reading 'length')`** — il validator ritorna `undefined` invece di array vuoto sui documenti VALIDSI; documenti invalidi invece validano correttamente. Bug upstream trasversale alla linea 5.x (mjml-core/lib/index.js:661-662).
- mjml **4.16.1**: probe completo PASSA — strict validation corretta in entrambe le direzioni, pipeline end-to-end verde, html-to-text pulito.
- `pnpm add mjml` alla cieca avrebbe installato 5.4.1 → crash su OGNI mail valida in produzione. Pin: `mjml@4.16.1` + `@types/mjml` (0.x allineati alla linea 4) + `html-to-text@9.0.5` (testata; 10.x esiste — la 9 è la linea provata dal probe, upgrade valutabile in TOC con test). Nota: licenze pulite — mjml MIT, html-to-text BSD-3-Clause (verifica engine licensing in TOC).

**P5 — editor landscape FE: GREENFIELD TOTALE** — zero rich-text editor nelle deps FE (no tinymce/quill/tiptap/grapesjs). Il Designer parte da foglio bianco — vedi piano `feature-email-designer.md`.

### Schema dati design — la "dichiarazione di sezioni"

Direzione (da raffinare in S-A): `email_template_sections` entity (code, section_kind: header|content|footer, language_iso, mjml_source, variables jsonb meta) + `email_templates` che passa da blob monolitico a `{ header: "<code>", content: "<code>", footer: "<code>" }` — declarative composition. Seed migration: i 6 template esistenti vanno ri-spezzati in sezioni (content) + header/footer shared x1 — prima applicazione reale del riuso. Strict validation a SAVE time (write path enforcement — il partial malformed non entra mai nel DB) OLTRE che a render time.

---

## ⚠️ RETRACTION TIC round 4 P4 + round 5: mjml 5.x FUNZIONA — il bug era nel mio probe (2026-12-10, correzione utente verificata empiricamente)

**La mia conclusione "mjml 5.x è rotto, pin 4.16.1" era FALSA — artefatto metodologico.** L'utente ha corretto: mjml 5 è breaking change vera (uscita 2026-04-16) — `mjml2html` è diventata **async**, ESM puro, mj-include disabilitato di default per CVE-2025-67898, Node 20+ required. Il mio probe chiamava la API v5 in stile v4 (sync, `.errors.length` su una Promise) — il TypeError era nel MIO codice di test, non in mjml. Errore mio, ledgerato come lezione: **probeare una major upgrade richiede di leggere prima il changelog/migration-notes della major — la doc-first rule vale anche per le dipendenze candidate**.

### Re-probe corretto (temp/mjml-probe2, ESM + await — evidenza definitiva)

| test | Node 24 | Bun 26.3.0 (RUNTIME PRODUZIONE emailsender) |
|---|---|---|
| v5.4.1 correct usage full pipeline (handlebars-first → strict → html+txt) | ✅ errors:0, var/escape/conditional/partial tutti corretti | ✅ identico |
| malformed doc strict | ✅ ValidationError con linea+regola precisa | ✅ identico |

### PIN FINALE verificato (sostituisce il pin errato di round 4)

- **`mjml@5.4.1`** — linea maintained, strict validation corretta in entrambe le direzioni, async nativa (il render path email-service è già async — zero attrito)
- **`@types/mjml@5.4.2`** — mjml 5 non bundlea types propri; DefinitelyTyped allineato alla linea 5.x (modified 2026-10-27)
- **`html-to-text@9.0.5`** — output verificato pulito
- vincoli v5 ledgerati per TOC: await obbligatorio; mj-include ignorato di default (irrilevante — la composition H/C/F è concat manuale, mai include; posture CVE un plus); Node 20+/Bun ok.

### Nota processuale onesta

La sequenza di questa TIC è esattamente il workflow che funziona: probe empirico → conclusione errata per difetto metodologico → correzione utente → **re-probe empirico corretto** → verità stabile pinata. La fiducia non è mai stata la fonte: la fonte finale è il re-probe, che avrebbe confermato o smentito entrambi. Ha confermato l'utente.

---

## DESIGN R1-R4 — rendering architecture a turni (2026-12-10, presentato per conferma utente — MAI implementare prima del via)

### Ratifica aggiuntiva utente: **mj-include SEMPRE disabilitato** — no-op feature documentata, pericolosa per noi (path traversal CVE-2025-67898). La composition H/C/F è concat manuale di frammenti sezione, mai include. Dottrina fissa salvo future indicazioni esplicite.

### La risposta alla domanda "la corretta lib dove fare tutto questo" — evidenza-based

**Dentro `emailsender`, nel modulo `modules/templates` che esiste già. Niente shared lib, niente SDK, niente BE.**

| opzione | verdetto | evidenza |
|---|---|---|
| shared package us-v3 | ❌ NO | zero precedenti shared-package nel repo (census); regola AGENTS us-v3 #3/#4: shared package solo se PIÙ servizi lo usano — oggi renderizza UN solo servizio |
| SDK | ❌ NO | l'SDK è infrastruttura trasporto/config/NATS — il rendering email è dominio |
| BE | ❌ NO | il BE è consumer: pubblica `emailsender.send` con template_code+variables e non tocca HTML — già oggi |
| **emailsender/modules/templates** | ✅ SÌ | il modulo ESISTE (template.meta.ts + templates.service.ts); il rendering è già centralizzato qui per architettura (primebrick-us-v3/emailsender/src/services/email-service.ts:115-117); job-handler/BE sono solo consumatori della lane send — verificato grep |

Placement interno: `modules/templates/render-pipeline.ts` (motore PURO, unit-testabile, zero I/O) + entity `email_template_sections` in `domain/entities` + resolution composition in `templates.service.ts`. `email-service.ts` resta orchestrazione send e CHIAMA la pipeline — separazione netta motore/orchestrazione. Il rename futuro comm-engine assorbe tutto meccanicamente.

### Pipeline canonica (pinata a evidenza round 5)

```
sections (DB, 3 rows stessa lingua) 
  → concat: <mjml><mj-body> HEADER + CONTENT + FOOTER </mj-body></mjml>
  → Handlebars.compile(doc)(vars)     [partials registrati a boot, escape default ON]
  → await mjml2html(strict)           [mjml@5.4.1 — ASYNC, validationLevel strict, mj-include MAI abilitato]
  → html                               [per Brevo htmlContent]
  → htmlToText(html)                   [per Brevo textContent — body_text authoring muore]
```

### TURN R1 — fondamenta: deps + motore puro (nessun behavior change)

- deps pin: `mjml@5.4.1` + `@types/mjml@5.4.2` + `html-to-text@9.0.5` in emailsender/package.json
- `render-pipeline.ts`: composeSectionDocument + renderTemplate + partials registry
- spec RED unit: fixture sezioni — concat order, strict rejection malformato, escaping injection, conditional, txt output, async correctness. GREEN in sessione.
- prova del 9: render demo stampato e ispezionato (html+txt reali)
- NESSUN wiring — il motore esiste, niente lo chiama ancora

### TURN R2 — schema: entity sezioni + composition declaration

- patch DB: `email_template_sections` (uuid, code, language_iso, section_kind header|content|footer, mjml_source, variables jsonb meta + colonne standard entity)
- `email_templates` perde body_html/body_text/mjml_source → guadagna `header_section_code` / `content_section_code` / `footer_section_code` (refs per code+stessa lingua)
- **save-time strict validation** sulla write path delle sezioni — enforcement a construction: MJML malformato non entra mai nel DB
- migration seed: i 6 template esistenti decomposti in 6 content sections + UN header shared + UN footer shared — prima applicazione reale del riuso
- spec RED: migration verification + save-time rejection probe

### TURN R3 — wiring: email-service usa la pipeline

- resolveTemplate → resolveComposition (3 sezioni per code+lingua, fallback lingua = decisione D-L2)
- rimpiazzo compile inline con pipeline; sender_log continua a registrare html interpolato (testhook e2e OTP preservato)
- regression spec: le 5 mail esistenti + flusso OTP end-to-end
- prova del 9: mail welcome reale inviata su dev stack, html MJML-grade ispezionato nel sender_log/inbox test

### TURN R4 — dottrina + docs

- dottrina MJML-standard in us-v3 dev-guide + regola .devin/rules (astro/docs repo esclusi per ratifica)
- mj-include documentato no-op/pericoloso; convenzioni authoring sezioni; regole design dark-mode-adaptive (round 3); contratto variabili; strategia matrice x7

### Decisioni di design emerse in questo round (utente decide)

- **D-SEC1 shape composition**: proposta refs per code su email_templates (sopra). Alternativa: sections jsonb array flessibile. Raccomandazione: 3 colonne ref — semplice, tipizzata, allineata al designer H/C/F.
- **D-TXT**: body_text auto-generato via html-to-text (raccomandazione — output provato pulito, elimina authoring doppio) vs authoring manuale per controllo fino.
- **D-L2 lingua fallback** (già aperta, ora impatta resolution): se manca la sezione nella lingua utente → fallback en-US? o org-default config?

---

## TURN R1 EXECUTION — receipts (2026-12-10, wrapper completo, autorizzazione utente "ripigliati")

### DOC RECEIPTS (doc:line prima di agire)

| doc:line | cosa dice | applicazione |
|---|---|---|
| `primebrick-us-v3/docs/ai/workflow.md:127-151` | TIC verification mandatory; TOC transcription; E2E finale | R1 esegue il design già ratificato — zero rianalisi |
| `primebrick-us-v3/emailsender/package.json` scripts.test | `vitest run` + check:standards + vendor-drift + docs:check | la spec R1 vive in `src/__tests__/`, runner vitest persistente |
| `primebrick-us-v3/emailsender/src/providers/__tests__/brevo.test.ts` | convenzione test colocati `__tests__/` | stessa forma per la spec engine |
| piano questo file § TURN R1 | deps pinnate + render-pipeline.ts puro + spec fixture | scope R1: nessun cambio comportamento, engine isolato |
| user msg ratifiche MJML 2026-12-10 | mjml standard, H/C/F, concat+strict+handlebars+txt, libs pinnate | direzione architetturale chiusa — implementazione è trascrizione |

### Note scope R1 — zero decisioni aperte richieste

D-SEC1/D-TXT/D-L2 impattano R2 (schema) e R3 (wiring) — il motore puro è indipendente: input = documento mjml composto + variabili, output = html+txt. handlebars-first order provato in probe round 4 (mjml-first distrugge `{{#if}}` — evidenza nel ledger). mj-include SEMPRE disabilitato (ratifica utente, default v5 già safe).

### TURN R1 — EXECUTION LEDGER (2026-12-10, wrapper completo ✅)

| step | risultato | evidenza |
|---|---|---|
| spec RED | ✅ onesto — file assente, import fail, 0 test | vitest pre-implementazione |
| implementazione | ✅ `emailsender/src/modules/templates/render-pipeline.ts` + deps pinnate esatte: mjml 5.4.1, html-to-text 9.0.5, @types/mjml 5.4.2, @types/html-to-text 9.0.4 | pnpm add --filter dalla workspace root (unico metodo funzionante — `pnpm add` dentro il servizio fallisce: workspace root non raggiungibile walking up da sibling repo) |
| spec GREEN | ✅ **14/14** in sessione | vitest run |
| regression | ✅ full vitest emailsender **48/48**; tsc --noEmit pulito | zero rotture pre-esistenti |
| prova del 9 | ✅ artefatto reale stampato: mail lockout branded completa — 10.6KB html, 14 tabelle Outlook-proof, MSO conditional comments, media query responsive, variabili interpolate zero residui, mailto supporto, text version italiana pulita | output in sessione |
| standards | ⚠️ nota: 3 violazioni ext-json in `providers/brevo.ts` — **pre-esistenti su HEAD, mai toccato da R1** (verificato git diff vuoto). Debito censito, fuori scope | debito visibile |

**FINDING EMPERICO NUOVO — strict validation non copre unclosed tags**: probe strict/soft × 3 malformation types. htmlparser perdona i tag non chiusi in ENTRAMBI i livelli (zero errori) E il contenuto dell'elemento non chiuso **viene perso silenziosamente** nell'output. Strict gates semantic malformation soltanto (unknown elements → throw con linea+motivo; bad nesting → idem — entrambi pinnati in spec). La spec pinna il hazard come comportamento documentato — mai una menzogna.

**NUOVA DECISIONE APERTA — D-WF1**: chiudere il buco unclosed-tag richiede un pre-check XML well-formedness proprio con tradeoff falsi positivi (void elements `<mj-divider>` senza self-close slash: mjml li accetta, uno scanner strict li rifiuterebbe — serve lista void o parser tollerante). Opzioni: (a) scanner tag-balance proprio con whitelist void — enforcement vero, ~50 righe, costo falsi positivi su edge case authoring; (b) accettare il rischio documentato — il designer visuale (piano designer) renderà il contenuto in preview live quindi l'autore VEDE la perdita; (c) ibrido: scanner solo sul path manuale, mai su output designer. Raccomandazione: (b)+(c) — il designer preview è la mitigazione vera, scanner opportunistico sul save manuale. **Utente decide.**

Nota installazione: unmet peer warning cssnano@^8 vs found 7.1.9 da htmlnano (minify chain) — irrilevante, minify non usato. R1 chiuso. Prossimo: R2 schema sezioni — richiede D-SEC1/D-TXT/D-L2.

---

## RATIFICHE UTENTE DEFINITIVE 2026-12-10 (verbatim — MAI RIAPRIRE, MAI RICHIEDERE)

### D-SEC1 — CHIUSA. Modello utente (corregge e migliora opzione A):
> "il template è di fatto il content a cui viene associato un header e un footer [...] se li mettiamo come colonne di tabella non sono riutilizzabili, quindi serve il set templates per HEADER e per FOOTER e quello CONTENT non sono altro che assemblatori che referenziano H e F [...] si esistono ma solo sul type CONTENT"

Schema ratificato:
- `email_templates` (evoluta) = il CONTENT vive QUI: `content_mjml` rimpiazza body_html/body_text; refs `header_section_code` + `footer_section_code` esistono SOLO qui (mai sulle sezioni)
- `email_template_sections` (nuova) = SOLO frammenti riusabili kind header|footer: `code, language_iso, kind, mjml_source`
- il content non è MAI esternalizzato perché non è mai riusato — ogni mail ha il suo corpo
- delega utente "ref lazy o no vedi tu" → RISOLTA: **lazy, risolta a render time** (l'unico modo in cui il riuso propaga davvero: edit footer condiviso → tutte le mail lo ereditano senza re-save); enforcement a scrittura: refs devono esistere e validare o il template non entra nel DB; kind-error impossibile per costruzione (tabella sezioni contiene solo H/F)

### D-TXT — MAI STATA UNA DOMANDA APERTA. Ritirata come errore processuale dell'agente.
L'utente aveva GIÀ deciso quando ha pinnato `html-to-text` nelle librerie (msg ratifiche MJML punto 5). La versione testo è AUTO-GENERATA dalla pipeline — come già implementato e verificato in R1. Dettaglio meccanico agente-delegated: colonna opzionale `text_override` nullable sul template (costo zero, valvola per controllo fine futuro, mai obbligatoria). Violazione processuale registrata: richiedere una decisione già ratificata è un difetto grave — il piano era la fonte e andava riletto, non ri-domandato. Seconda occorrenza dello stesso errore: pattern da non ripetere MAI.

### D-L2 — CHIUSA: **B** (verbatim utente: "B, B")
Catena di risoluzione lingua: lingua utente → **org-default da config_entries** → en-US ultima spiaggia hardcoded. La lingua di casa è proprietà del tenant, non costante globale.

### Stato decisioni per R2: ZERO APERTE — design completo, esecuzione in wrapper
Residui aperti ma NON bloccanti R2: D-WF1 (well-formedness pre-check — orthogonal), D-I18N scope matrice (impatta seeds contenuto, non schema), D-N1/D-L1/D-DED1/D-C1/D-REL1/copy x7/D-LOGO (impattano la slice mail locked, non il substrato R2).

---

## TURN R2 — schema sezioni + migration (2026-12-10 notte, PROCEED implicito da "ripigliati"+ratifiche — wrapper)

### DOC RECEIPTS R2 (doc:line, prima di agire)

| doc:line | evidenza | applicazione |
|---|---|---|
| `emailsender/src/domain/entities/email_template_entity.ts` | entity attuale: uuid key, code(100), language_iso(10), subject?, body_html?, body_text?, mjml_source? (MAI popolato), variables? jsonb | evoluzione = aggiungere content/refs, expand-contract |
| `emailsender/db-meta/patches/20270102100000_sender_log_request_id.sql` | forma patch: commento motivazione + ALTER idempotente-safe, naming timestamp sequenziale | stessa forma per la patch R2 |
| db live `emailsender` schema (probe 2026-12-10) | tabelle: config_entries, sender_log, providers, translations, email_templates, sequences — NESSUNA sections; e2e_gate_* litter censito non-scope | migration crea email_template_sections da zero |
| seeds live | admin_unauthorized_alert en-US, customer_high_value it-IT + auth templates — html naif, mjml mai popolato | decomposition converte content html→mjml, crea std_header/std_footer shared en-US+it-IT |
| `vitest.integration.config.ts` | test integration real-PG in `test/integration/`, serializzati | la spec R2 è integration live-DB |
| ratifiche utente (sezione sopra) | SEC1 modello content-centrico, TXT auto, L2=B org-default chain | lo schema riflette il modello ratificato 1:1 |

### Design R2 definitivo (trascrizione-ready — zero decisioni aperte)

**Entity nuova** `EmailTemplateSectionEntity` @Entity("email_template_sections"): uuid key, code(100), language_iso(10), kind varchar(10) CHECK in ('header','footer'), mjml_source text NOT NULL, Auditable+Deletable come templates. Unique composto (code, language_iso, kind).

**Entity evoluta** `EmailTemplateEntity`: + `content_mjml` text NULL, + `header_section_code` varchar(100) NULL, + `footer_section_code` varchar(100) NULL, + `text_override` text NULL. body_html/body_text RESTANO (expand-contract — il servizio live li usa finché R3 non taglia; drop = patch post-R3 separata). mjml_source colonna preesistente mai usata: deprecata nella migration (drop — colonna zombie mai popolata, la fonte vera è content_mjml).

**Patch migration** `20261211000000_template_sections_model.sql`:
1. CREATE TABLE emailsender.email_template_sections (+ audit partition pattern se applicabile — verificare sequences_audit pattern)
2. ALTER email_templates ADD 4 colonne nuove, DROP mjml_source (zombie)
3. SEED: std_header + std_footer branded minimal dark-adaptive in en-US E it-IT (logo PNG hosted primebrick.dev — placeholder url `/logo-mail.png`, disclaimer + support mailto pseudonimo); content dei template esistenti convertito html-naif→mjml in content_mjml, refs popolate a std_header/std_footer
4. conversione content conservatrice: h2/p → mj-text, struttura semplice dei seed attuali lo consente senza perdite

**Write-path enforcement** in templates.service (save-time): content_mjml e section mjml_source validano via validateMjmlFragment (R1) — invalid → reject; refs devono risolvere a sezioni esistenti del kind corretto — broken/kind-mismatch → reject.

### RED spec design — `test/integration/template-sections-schema.integration.test.ts`

1. sections table esiste con constraint kind
2. std_header/std_footer seeded per en-US+it-IT
3. ogni template reale ha content_mjml popolato + refs valide risolvibili stessa lingua o fallback
4. end-user proof: template+sections caricati da DB live → pipeline R1 → html+text validi (lo schema serve il motore)
5. write-path: section con mjml semanticamente invalido REJECTED; valido passa
6. write-path: template con ref rotta o kind-mismatch REJECTED
7. expand-contract pin: body_html/body_text ancora presenti nel db live
8. mjml_source zombie column assente post-migration

RED atteso: tutti fail (tabella inesistente). Prova del 9 R2 (post-implementazione): query live su DB reale + render mail welcome da righe DB ispezionato.

### R2 EXECUTION — CHECKPOINT RED (2026-12-11 ~00:01, sessione notturna)

| step | stato | evidenza |
|---|---|---|
| receipts+design | ✅ pushato | sezione TURN R2 sopra — schema riflette modello SEC1 ratificato |
| spec RED scritta+eseguita | ✅ **8 failed / 2 passed** — firma onesta | `test/integration/template-sections-schema.integration.test.ts` 10 test: gli 8 fail sono i contratti schema/migration/end-user (tabella assente, seeds assenti, refs assenti, content_mjml assente, body columns pin… aspetta — body_html pin PASSA perché expand-contract ancora vero, zombie mjml_source PASSA perché la colonna non è MAI arrivata nel DB live: esisteva solo nell'entity TS — drift entity/db pre-esistente censito, la migration la risolve dichiarando la verità); i 2 pass = gate R1 già operativo + zombie già assente |
| implementazione | ⏳ prossima sessione — zero righe prodotto scritte | resume: entity EmailTemplateSectionEntity, evolve EmailTemplateEntity, patch `20261211000000_template_sections_model.sql`, seeds std_header/std_footer x2 lingue, conversione content, write-path validation hook, GREEN+p9 |

**RESUME BRIEF R2 — zero rianalisi**: spec RED è la verità del contratto (10 test nel file sopra). Implementazione in trascrizione dal design TURN R2. Attenzione ai punti scoperti: (1) `mjml_source` zombie esiste in entity TS ma MAI nel DB — la patch NON deve dropparla dal DB (non c'è), deve solo NON crearla; (2) litter e2e_gate_* escluso dalle query della spec con NOT LIKE — mantenere quel filtro; (3) audit partition pattern: verificare sequences_audit prima di decidere se sections vuole trail (templates NON ce l'ha per requirement — seguire lo stesso). Dopo GREEN: prova del 9 = query live + render mail reale da righe DB.

## TURN R2 — CHIUSO ✅ (2026-12-10, sessione continua)

Schema/migration/write-path implementato end-to-end, RED 8f/2p → GREEN 10/10.

### Evidenze
- patch 20261211000000_template_sections_model.sql applicata (create email_template_sections kind-CHECK header|footer, evolve email_templates +content_mjml/+refs/+text_override, DROP zombie mjml_source mai popolata — empirico: count=0)
- patch 20261211010000_fix_content_mjml_apostrophes.sql — correttivo over-escaping apostrofi seed (bug trovato dalla prova del 9, mai editare patch shipped)
- seeds: std_header/std_footer en-US+it-IT (logo top-left, disclaimer, mailto pseudonimo {{support_email}}); 6 template en-US convertiti html→content_mjml verbatim
- write-path enforcement: TemplatesService.create/update override — strict validation mjml + ref-resolution check prima di ogni write; provato: invalid mjml REJECTED
- suite completa 48/48 + integration 10/10 + tsc pulito
- prova del 9: welcome mail reale renderizzata da righe DB — 11.3KB, 14 tabelle Outlook-proof, logo/disclaimer/mailto/variabili tutti corretti, text version leggibile

### Scoperte ledgerate
- mjml_source NON era zombie solo-TS come ipotizzato: esisteva nel DB ma MAI popolata (drift inverso) — DROPpata nella patch struttura
- customer_high_value (it-IT) è litter e2e-test (created_by) non presente nel seed 0003 — filtro spec corretto su evidenza, mai indebolito il gate authored
- sign workflow: primebrick-db sign --db-meta db-meta --key @temp/dev-micha-2.key --key-id dev-micha-2 (devin-agent NON fidato in emailsender keyring)
- compare non genera CHECK constraints né DROP — hand-authored nella patch prima della firma (legittimo: patch shipped è il contenuto autore)

### Prossimo: TURN R3 — wiring email-service alla pipeline (resolution refs lazy + fallback lingua B + cutover da body_html)

## TURN R3 — receipts (in corso)

- census send path: email-service compila inline subject/body_html/body_text — zero fallback lingua oggi (exact match code+lang)
- design: template-composition.ts (risolutore lazy refs + fallback chain user-lang → config default_language_iso → en-US); email-service cutover expand-contract: content_mjml presente → pipeline; assente → legacy inline (litter e2e); text_override vince sul txt generato
- catena fallback implementata come lookup config con skip a en-US se la row manca — seeding della config è dato ops, non codice
## TURN R3 — CHIUSO ✅ (2026-12-10)

Send-path wiring completato: email-service renderizza via pipeline mjml.

### Evidenze
- template-composition.ts: risolutore lazy refs con store dependency-injected (pg per test/tooling, svcFor governed per il service — zero SQL nel service layer)
- fallback chain L2=B implementata: user-lang → config default_language_iso (skip se assente) → en-US; PROVATA: de-DE richiesto → en-US servito
- expand-contract: content_mjml presente → pipeline; assente → legacy inline (litter e2e sopravvive)
- text_override wired in renderEmail options — vince sul txt autogenerato
- spec composition GREEN 6/6, engine unit 14/14, suite 48/48, tsc pulito
- PROVA DEL 9: send reale via EmailService+BrevoMock su DB live — subject/hmtl 11.3KB/14 tabelle/logo/footer/variabili tutti corretti, zero residui

### Resta aperto
- seed config default_language_iso (dato ops, la chain è già wired)
- drop body_html/body_text quando il contratto consumer è migrato (contract expansion)
- R4 dottrina MJML + decisioni mail user_locked (D-N1, listener, dedupe, copy x7, logo PNG)
## Template user_locked — SEEDATO ✅ (2026-12-10, lavoro autonomo)

- patch 20261211020000 applicata: user_locked en-US + it-IT sul sections model, copy security-notice style piattaforma, contratto variabili {display_name, locked_minutes, support_email} (già nel design)
- scelta scope ledgerata: en+it (le lingue dei fragments esistenti) — x7 resta D-I18N aperto per copy review utente
- prova del 9: send reale it-IT — subject corretto, minuti interpolati, apostrofo singolo corretto (escape SQL giusto stavolta), logo+footer+mailto tutti presenti, zero residui
- regression OTP verificata: codice presente in html+text dopo cutover pipeline

### Cosa manca perché la mail PARTA davvero (non mio scope — altra sessione/R18)
- emissione evento auth.user.locked dal BE (D-N1 naming da ratificare) + listener che invoca emailsender.send con locked_minutes
- seed config default_language_iso (ops, chain già wired) e asset logo PNG su primebrick.dev (D-LOGO)

## TURN R4 — CHIUSO ✅ (2026-12-10)

Dottrina MJML in docs/dev-guide/email-authoring.mdx + rule pointer .devin/rules/email-authoring.md: sections model, pipeline contract, ban permanente mj-include, leniency documentata, authoring rules, testing map.

## STATO FINALE SESSIONE — il mio scope è COMPLETO

Tutto ciò che era autonomamente eseguibile nel perimetro email-rendering è chiuso: R1+R2+R3+R4+seed user_locked. Restano SOLO: decisioni utente (copy x7, D-N1, logo PNG asset) e lavoro altra sessione (emit-side BE listener R18).
## TIC emit-side (2026-12-11) — definizione prima di partire, zero esecuzione

### Fatti censiti ora (doc:line / file:line)
- R18 UNIFORMING È IMPLEMENTATO nel BE: commit 8d77619 "R18 response-semantics uniforming — anti-enumeration auth surface" + auth-session.service.ts contiene la detection casdoorAuthError/lockout. Il punto di emissione ESISTE come detection, manca solo la pubblicazione evento.
- BE NON ha events-declaration — sarebbe la prima (precedente esatto: emailsender/src/events-declaration.ts, shape ModuleEventsDecl da @primebrick/sdk).
- Redis già in uso nel modulo auth BE (webauthn/user/config-entries services) — dedupe D-DED1(a) zero nuova infra.
- Template user_locked en+it GIÀ SEEDATO e provato (sessione precedente) — il design originale assumeva da costruire: quella parte è chiusa.
- D-F1 footer enforcement: PARZIALMENTE OBSOLETA — il sections model porta il footer via ref; resta solo la domanda se write-path deve IMPEDIRE refs nulle (una riga di validation, raccomandazione: sì).

### Scope slices precise
- SLICE E1 (BE, territorio security-session): emissione evento al detection point in auth-session.service.ts + events-declaration BE + dedupe Redis onset-only. COLLISION RISK: il file è ownership della sessione security — coordinamento obbligatorio.
- SLICE E2 (emailsender, territorio questa sessione): listener subscribe auth.user.locked con queue group, thin mapper → emailsender.send, config support_email lettura, spec e2e su sender_log testhook.
- SLICE E3 (hardening opzionale): write-path validation refs non-nulle.

### Decisioni che richiedono ratifica (raccomandazioni pronte)
- D-N1: auth.user.locked — raccomandato
- D-L1: (a) listener in emailsender — raccomandato
- D-DED1: (a) Redis marker TTL=locked_minutes — raccomandato
- D-L2 payload: (b) org-default ora + (a) user_profiles.language_iso follow-up — raccomandato
- D-C1: nuova row support_email in emailsender.config_entries — raccomandato
- D-REL1: (a) fire-and-forget + auth_events audit — raccomandato ora
- ownership E1: questa sessione o handoff security-session?
## TIC approfondimento emit-side (2026-12-11) — direttiva utente: trigger come proxy/passacarte

### Fatti nuovi censiti (file:line)
- entity-events auto-wired CONFERMATO: sdk/nats/entity-events.ts — write path DAL emette events.<service>.<entity>.<uuid> su stream JetStream ENTITY_EVENTS; BE già wired (be-v3/src/index.ts:351 wireEntityEventEmission). JH è l UNICO consumatore sanzionato: reazioni = righe job_triggers, mai subscription nel codice consumer.
- R18 seam preparata: primebrick-be-v3/src/modules/auth/services/auth-session.service.ts:484 — lock detection belongs to the event emission path; auth_events.failure_reason porta il marker grezzo prima della uniformazione wire.
- TRIGGER PROXY MODE ESISTE per design: job_trigger entity docs — "event only → immediate dispatch on match (no JetStream schedule)"; event_subject/schedule_spec almeno uno obbligatorio. Il passacarte senza schedule è la modalità nativa.
- ES send lane: emailsender.send via makeNatsRoutes facade, durable JetStream, queue group (email-send.ts) — lane pre-esistente funzionante per utente; naming/decl autowiring post-refactoring DA VERIFICARE.

### Domande residue census (prossimo turno)
- vocabolario TARGET del trigger: cosa può essere il callable target — esiste nats-publish come azione? (due-forwarder.ts è il candidato da leggere)
- naming convention emailsender.send vs standard puntati + facade autowiring completo (metadata, service registry decl) post-refactoring
- prova empirica: riga auth_events esiste davvero per il caso lockout con marker distinguibile
- E2E lane NATS mai provata end-to-end in questo flusso (unità provate, mai la catena trigger→JH→ES→Brevo)
---

# 🔄 RESTART BRIEF per sessione vergine (2026-12-11, aggiornato dopo census emit-side) — LEGGERE PRIMA DI TUTTO

## Dove siamo — fase esatta
**TIC-APPROFONDIMENTO emit-side COMPLETATO. D-ARCH1 ratificata 2026-12-11.** Non implementare ancora.
**🚫 BLOCKER attivo**: la meccanica di emissione semantica è scope del piano `arch-semantic-domain-event-emission.md` (primitiva ARCH `emitDomainEvent` — in sessione parallela). Slice S-B di questo piano consuma quella primitiva — mai hand-rolled. Qui si può avanzare su: ratifiche residue D-N1/D-DED1/D-L2/D-C1/D-AUTHOR e census autonomi (system-trigger ownership, support_email config path) — tutto ciò che non dipende dalla primitiva.

## CHIUSO — mai ricostruire né riverificare
- R1 engine mjml (render-pipeline.ts) 14/14 — R2 schema sections GREEN 10/10 — R3 wiring send-path GREEN 6/6 + prova del 9 — R4 dottrina email-authoring.mdx — template `user_locked` seedato en+it e provato end-to-end via service.
- Commits su primebrick-us-v3 branch `feature/nav-virtual-groups-red-specs`, tutto pushato.

## Verdetto TIC delle 4 verifiche residue — evidenze, non opinioni

### 1. Target vocabulary del trigger — CHIUSO
`target_subject` non è un'azione generica `nats-publish`: è un **callable service-owned censito**. Il trigger event-only pubblica un envelope sul trampoline `jobs.due.<lane>.job.forward.<trigger_uuid>`; il due-forwarder ripubblica il payload già mappato verbatim verso il callable (`primebrick-us-v3/job-handler/src/services/due-forwarder.ts:1-20`, `:214-283`). La validazione write-path richiede il subject nel census (`primebrick-us-v3/job-handler/src/services/callable-catalog.ts:11-14`). Quindi `emailsender.send` è il target corretto.

### 2. Autowiring lane ES — CHIUSO, verde
`makeNatsRoutes` registra automaticamente ogni route con `payload_schema` nel callable registry (`primebrick-v3-sdk/src/nats/callable-registry.ts:14-24`); `createMicroservice` dopo `onReady` fa la seconda registration con `endpoints.callables` (`primebrick-v3-sdk/src/microservice/create-microservice.ts:1079-1089`). Prova live DB `public.service_registry` dev: `emailsender.send` esiste come callable `pub`, required `requestId/templateCode/languageIso/to`, `requestId.x_inject=uuid`, permission `emailsender.send`, `to` array email, `variables.x_map_keys={from:"templateCode",prop:"variables"}`. Naming conforme.

### 3. `run_as` — CHIUSO: deve essere `author`, non `originator`, non `system`
Semantica codice: `originator` copia headers auth dell'evento e rifiuta se assenti; `author` risolve il creator del trigger via `auth.ctl.resolve_user`; entrambi user-lane; `system` non porta utente (`primebrick-us-v3/job-handler/src/services/triggers-engine.ts:17-29`, `:190-219`). Entity-events automatici pubblicano senza headers applicativi (`primebrick-v3-sdk/src/nats/entity-events.ts:95-105`) e `auth_events` è scritto in sessione system (`primebrick-be-v3/src/modules/auth/services/auth-events.service.ts:122-125`): **`originator` è impossibile**. La lane `emailsender.send` è permissionata, quindi `system` è incoerente per costruzione (`primebrick-us-v3/job-handler/src/modules/jobs/jobs.service.ts:91-110`). Serve `run_as:"author"` e un autore trigger reale con permesso email-send.

### 4. Prova riga lockout — CHIUSA, ma falsifica la catena grezza
DB dev `public.auth_events` contiene sequenze reali: `4,3,2,1,0 remaining chances`, poi ripetizioni identiche `"too many times ... wait for 15 minutes"` a ogni tentativo. La riga esiste e il marker è distinguibile, però:
- `user_profile_uuid` è NULL nel login fallito (`primebrick-be-v3/src/modules/auth/services/auth-session.service.ts:110-122`);
- non esistono email, display_name, lingua o minuti strutturati nella riga (`primebrick-be-v3/src/modules/auth/auth_event_entity.ts:31-67`);
- `user_profiles` non contiene locale (`primebrick-be-v3/src/modules/auth/user_profile_entity.ts:57-103`); la lingua sta in `user_preferences` key `ui_locale` (`primebrick-be-v3/src/modules/auth/user_preference_entity.ts:44-56`);
- JH non ha throttle/dedupe business: solo dedupe trasporto/at-least-once. Quindi filtrare `contains "too many times"` manderebbe mail duplicate a ogni tentativo.

### 5. Correzione soggetto — il brief vecchio era sbagliato
Live registry BE: il subject auto-censito è **`events.api.auth_event.>`** (singolare), non `events.api.auth_events.>`. La tabella è `auth_events`, l'entity API è `auth_event`.

## VERDETTO ARCHITETTURALE — la catena raw `auth_events` auto-emit → `emailsender.send` è FALSIFICATA
Il solo evento CRUD della riga audit non può soddisfare il contratto mail. `payload_map` sa solo copiare `const/path/meta/inject`, liste e mappe; scalar→array è supportato, ma **non fa lookup DB, regex, trasformazioni né dedupe** (`primebrick-v3-core/src/payload-map.ts:280-290`, `:338-409`). Perché la catena sia dichiarativa, l'evento stesso deve nascere già arricchito e onset-only.

Gli eventi semantici sono **dottrina ARCH di piattaforma** (introdotta 2026-11-18, `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:20,27` — grammatica `.on.<name>` canonica): il CRM è il primo consumatore/prova della dottrina, non un'invenzione verticale. Dichiarazione + census + validazione sono ARCH-complete. **Ma la meccanica di emissione NON è ARCH**: non esiste alcuna primitiva `emitDomainEvent` (grep zero hit su 5 repo, 2026-12-11); il CRM costruisce l'envelope a mano (`fake-event-emitter.ts:84-131`) e pubblica raw (`:181`). L'envelope canonico dal-pg già prevede i semantici (`primebrick-dal-v3/src/entity/events.ts:70-72`). USER_LOCKED non deve diventare il secondo emitter hand-rolled.

## 🚫 BLOCKER ATTIVO — emissione re-homed in piano dedicato
**La meccanica di emissione ARCH è scope di `arch-semantic-domain-event-emission.md`** (decisione utente 2026-12-11 — strada 1: massima soluzione premium). Slice S-B di QUESTO piano (emissione) consuma la primitiva ARCH, non la reimplementa. Tutto il resto di questo piano (dedupe onset, arricchimento payload, trigger, E2E) resta qui — sono decisioni verticali di dominio che la primitiva non copre. Cross-ref in entrambe le direzioni.

## Architettura raccomandata da ratificare (sostituisce la catena grezza)
1. **Domain event semantico BE** — subject candidato `events.api.auth.on.user_locked` oppure `events.api.user_profile.on.locked` (D-N1 da ratificare; la grammatica CRM suggerisce `<entity>.on.<name>`).
2. Il flusso auth, nel punto già esistente in cui scrive l'audit failure, classifica il marker Casdoor locked e pubblica il fatto semantico **solo se l'username esiste** — tramite la primitiva ARCH `emitDomainEvent` (BLOCKER sopra: piano `arch-semantic-domain-event-emission.md`), mai hand-rolled. Il flusso non sa che esiste una mail: emette un fatto security.
3. Payload arricchito alla sorgente: recipient email, display_name, language_iso (da `user_preferences.ui_locale` con fallback org-default), locked_minutes se parsing riesce, user_profile_uuid, attempted_username, event_at. Nessun lookup a ritroso nel trigger.
4. Dedupe onset-only nel punto di emissione: Redis marker `SET NX PX` TTL=lockout window. Ripetizioni durante la finestra non riemettono. È l'unico punto che conosce user+window; JH non può farlo.
5. JH resta la reazione dichiarativa: trigger event-only su quel subject, filter minimo o nullo, target `emailsender.send`, `run_as:"author"`, payload_map const/path. Zero listener custom.
6. `support_email` non deve entrare come costante del trigger: è configurazione EmailSender/render-time. Il footer seed usa già `{{support_email}}`; il template `user_locked` la dichiara required. D-C1 diventa quindi bloccante: EmailSender deve risolvere/iniettare support_email da config, altrimenti la mappa dichiarativa sarebbe costretta a hardcodare un valore di configurazione.

## Bozza payload_map target (non implementare prima della ratifica)
- `requestId`: `{kind:"inject",inject:"uuid"}` — deve essere materializzato nella mappa; runtime NON auto-seeda.
- `templateCode`: `{kind:"const",value:"user_locked"}`
- `languageIso`: path dal payload evento, fallback org-default deciso alla sorgente
- `to`: path al recipient email scalar; `applyPayloadMap` lo converte in array perché target `to` è array
- `variables`: kind `map` con `display_name`, `locked_minutes` e (fino a decisione D-C1) `support_email`
- `entityUuid/entityTable/initiatedBy`: solo se il semantic emit dichiara correttamente `entity` e actor; altrimenti non inventare.

## E2E finale — prova del 9, design chiuso ma mai eseguita
1. Fixture utente reale dev con email e `ui_locale` nota.
2. Produrre lockout con wrong password ripetute fino al marker Casdoor.
3. Assert response byte-uniforme (nessuna leak).
4. Assert una sola emissione semantica onset nella finestra; secondo tentativo locked → nessuna seconda emissione.
5. Assert `job_run` del trigger `dispatched→succeeded` correlato al trigger uuid.
6. Assert `emailsender.sender_log` row: `request_payload.templateCode=user_locked`, recipient corretto, `entity_uuid` = uuid evento/utente deciso, `interpolated_sent_message` contiene brand, minuti (se presenti), support mailto pseudonimo e lingua corretta.
7. Il testhook è esistente: `primebrick-us-v3/emailsender/src/services/email-service.ts:154-163` popola `interpolated_sent_message` anche sul successo; `:166-173` anche in failure.

## Decisioni utente ora necessarie (non procedere senza)
> ⏸️ REMINDER — direttiva utente 2026-12-12: **tutto ciò che riguarda eventi è CONGELATO** (ci lavora la sessione ARCH su `arch-semantic-domain-event-emission.md`). D-N1/D-DED1/D-L2/D-AUTHOR non si chiedono più qui finché la primitiva non è chiusa — restano come reminder, mai cancellarle. Unica decisione disgiunta dagli eventi: **D-C1** (vertical EmailSender).
- ~~D-N1~~ ✅ RATIFICATA 2026-12-12: subject definitivo `events.api.user_profile.on.locked`. Non è una preferenza estetica: la grammatica impone `<entity>.on.<name>`, la row canonica è `user_profiles.uuid`, `auth` è un modulo e `auth_events` è audit-log; quindi `user_profile` è l'unica entity onesta e `locked` il fatto semantico.
- ~~D-ARCH1~~ ✅ RATIFICATA 2026-12-11: USER_LOCKED è evento semantico arricchito alla sorgente; la catena raw `auth_events` è superata; la meccanica di emissione è la primitiva ARCH di `arch-semantic-domain-event-emission.md` (BLOCKER — strada 1 scelta dall'utente).
- ~~D-DED1~~ ✅ RATIFICATA 2026-12-12: Redis business onset-gate nel punto di emissione, `SET NX PX` at-most-once. NATS/JetStream deduplica redelivery della stessa stream sequence, non episodi business distinti pubblicati da tentativi login diversi; EmailSender deduplica solo lo stesso `request_id`, mentre ogni trigger genererebbe un nuovo uuid.
- ~~D-L2~~ ✅ RATIFICATA 2026-12-12: language chain `user_preferences.ui_locale` → BE/org config `default_language_iso` → `en-US`. La config default vive nel BE/org config, quindi l'evento esce già arricchito con `language_iso`; non si evolve `emailsender.send.languageIso` in questa slice.
- ~~D-C1~~ ✅ RATIFICATA 2026-12-12: support_email (e future chiavi org-owned) risolta da EmailSender config a render-time; **nel merge il caller vince — la config è solo il default** (`{...config_defaults, ...request.variables}`). Scope verticale EmailSender: seed chiave config + merge a dispatch-time. Disgiunta dagli eventi — implementabile subito.
- ~~D-AUTHOR~~ ✅ CHIUSA COME CONSEGUENZA ARCH 2026-12-12: il trigger USER_LOCKED è user-created da un admin. Non è una scelta reale nel contratto corrente: `run_as:"author"` richiede un autore umano risolvibile, mentre system-materialize scrive `system:<caller>`; inventare un attore reale delegato sarebbe redesign permissionale fuori scope.

## Census autonomi post-blocker (2026-12-11, evidenze — D-C1 e D-AUTHOR quasi chiusi)

### D-C1 support_email — il meccanismo ESISTE, manca solo il wiring variabili
- `CompositionStore.configValue(key)` è già nel contratto di composition (`primebrick-us-v3/emailsender/src/modules/templates/template-composition.ts:29`) con store pg implementato (`:56-59`) — usato oggi SOLO per `default_language_iso` nella catena fallback lingua (`:66-77`, ratificata L2=B nei turn R).
- **Zero iniezione config nelle variabili di render**: `dispatchRow` compila subject/html/text esclusivamente con `request.variables` (`email-service.ts:121-141`) — `{{support_email}}` nel footer oggi si risolve solo se il caller la passa in variables.
- Dev DB `emailsender.config_entries` contiene solo le 5 chiavi identity reserved — **né `support_email` né `default_language_iso` sono seedate**.
- Scope quindi piccolo e verticale EmailSender (non ARCH): seed chiave config `support_email` (+ label/desc i18n) + merge config-owned keys nelle variabili a dispatch-time + decisione precedenza (config vince su caller per chiavi org-identity — raccomandato; da ratificare).

### D-AUTHOR — system-materialize è INCOMPATIBILE con run_as:author
- Le righe system-trigger sono inserite con actor `system:<caller>` (`primebrick-us-v3/job-handler/src/services/system-triggers.ts:80,97`) — `created_by` non è un utente reale, quindi la risoluzione author-lane (`auth.ctl.resolve_user`) non può produrre un'identità permissionata.
- Quindi per il trigger user_locked con `run_as:"author"` restano due sole vie: **(a) riga user-created** — un admin la crea una volta dal form trigger census-driven (allineato alla dottrina "reazioni = domain data, mai codice"); richiede uno step di setup documentato e un autore con permesso `emailsender.send`; **(b) estendere il materialize** per seedare con un attore reale — scope creep su job-handler.
- Raccomandazione: (a). Il trigger non è codice piattaforma — è configurazione di dominio, e la sua assenza è visibile/riparabile dalla stessa UI che lo crea.

## Trappole attive (mai violare)
- mai emettere per username inesistente; payload con email+lingua risolte dal BE; `locked_minutes` omesso se parsing fallisce; anti-enumerazione wire intatta.
- dirty foreign in us-v3 sotto job-handler (`docs/user-guide/generated` + `nav-declaration.test.ts`) — MAI stageare; commit sempre path-scoped.
- firma patch: `primebrick-db sign --db-meta db-meta --key @D:/git/primebrick/temp/dev-micha-2.key --key-id dev-micha-2`.
