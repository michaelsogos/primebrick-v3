# Feature: tech-leader deep treatment — lane U4 del programma use-cases

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. TIC verifies everything verifiable BEFORE execution.
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line`.
8. Non-vacuity: every prova del 9 carries evidence the problem existed BEFORE.
9. Stop-gate mechanical: implementation edit without pre-existing RED spec /
   spec never executed GREEN in-session / missing commit / plan not updated
   — each BLOCKS the turn's closure.

## Lane parente e binding

Lane figlia U4 di `feature-website-usecases-deep-program.md` (ordinamento ratificato:
visionary → cto → solution-architect → **tech-leader**). Le tre lane precedenti sono
complete e canoniche — questa eredita il metodo rodato: T0.5 census → T1 anatomy →
decisione utente → preview iterata ratificata → merge canonico ×6 type-enforced.

**Nota placement narrativa aloneware**: il placement ratificato utente 2026-12-20 era
"home + entrepreneur + cto + sol arch" — tech-leader NON è nella lista. Il capitolo
aloneware non è quindi obbligatorio in questa lane; se i candidati T1 lo suggeriscono
naturalmente (il tech leader è quello che eredita il codice AI-written nel team),
va proposto all'utente come candidato opzionale, mai inserito di default.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `feature-website-usecases-deep-program.md` Part B riga tech-leader | 11.650b astro, 63.536b copy, blocchi columns/dashboard/onboarding/standards/migration/bottomCta, numeri "100%, 2 hours", massa fabbricazione MEDIA-BASSA | il census T0.5 sotto verifica claim-per-claim — i due numeri sono la pistola fumante attesa |
| `feature-website-usecases-deep-program.md` segnali CTA | tech-leader "we'll show you how to onboard a developer in hours" = promessa di accompagnamento personalizzato che non esiste | bottomCta verdict KO automatico — stessa categoria della fabbricazione soc uccisa in 3.18.0 |
| `feature-website-usecases-deep-program.md` Part D metodo | T0.5 census → T1 anatomy candidati → vincolo persona → preview iterata → merge canonico ×6 CopyShape | la pipeline di questa lane, mai reinventare |
| `feature-website-solution-architect-deep-treatment.md` census SA | zero ADR in tutte le repo (verificato), cadence "on every build" = fabbricazione smentita da scanDate, agentic GUI = megamenu "coming soon", passkey = demo "prossimamente" | stesse fabbricazioni cercate qui — verdetto quasi automatico ma controprovato di nuovo (mai a memoria) |
| `feature-website-cto-deep-treatment.md` verità ratificata multi-tenancy | multi-tenant = produzione (organizzazioni auditate, tenant risolto al login); enforcement fisico = ROADMAP | filtro per il chip multi-tenancy della pagina |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-20 | T0.5 census claim-per-claim con controprobe live su sdk/be/dal/fe/docs — incl. autocorrezione grep su path errato (audit REALE, verdict emendato) | ✅ done | Part A — ogni verdict con prova file:line o assenza-verificata | T1 anatomy candidati → utente decide |
| 2026-12-20 | TL2 preview single-pass: spec RED 22/24 → impl 7 proof + page → GREEN 24/24 in-session → prova del 9 playwright (7/7 proof canonical order, heights 806-900px, grid 1024px, zero console errors, typecheck 0) | ✅ done | specs/tl-deep-preview.spec.ts GREEN; truth filter scoped a <main> dopo diagnosi hit megamenu (chrome onesto, fuori scope lane); scan rows allineate all'artefatto compliance reale ratificato SA (mai inventate) | utente valuta /it/preview/tl-deep/ → ratifica → TL3 merge canonico ×6 |

## Status: 🟠 TL2 PREVIEW LIVE — awaiting valutazione utente su /it/preview/tl-deep/ — Plan date: 2026-12-20

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| TL0 | T0.5 census evidence | ✅ | 2026-12-20 | Part A |
| TL1 | T1 anatomy candidati + decisione utente | ✅ | 2026-12-20 | ratifica utente "tutto" — 7/7 candidati incl. aloneware opzionale |
| TL2 | Preview single-pass /[lang]/preview/tl-deep/ costruita — awaiting valutazione utente | 🟠 | 2026-12-20 | GREEN 24/24, prova del 9 ok — manca la ratifica utente sezione-per-sezione |
| TL3 | Merge canonico ×6 type-enforced, morte preview | ⏳ | post-TL2 | mappa RESTA/MUORE |

---

## Part A — CENSUS T0.5 verificato 2026-12-20 (claim-per-claim, controprobe su repo reali)

Legenda verdicti: 🟢 vero (prova file:line) · 🟡 overclaim/impreciso (cura) · 🔴 fabbricato (muore)

### A.1 — Le fabbricazioni secche (KO, muoiono)

| claim pagina | probe | verdict |
|---|---|---|
| **`generate-crud` CLI** — onboarding step "run generate-crud", chip 'generate-crud CLI' | zero occorrenze in sdk/src e dal-v3/src. Il bin REALE di dal è `primebrick-db` (migrazioni DB) — un CLI diverso che fa altra cosa. La generazione CRUD reale è intrinseca (entity-router/docs-gen generano dalle entity, NON un comando CLI) | 🔴 FABBRICATO — il comando non esiste. La verità è più forte: non serve un CLI perché la generazione è automatica. Chip e step muoiono nella forma attuale |
| **"public ADRs"** — card 4 "MIT-licensed, public code, public ADRs", chip 'Public ADRs', FAQ upgrades "ADRs document every architectural decision" | `find -iname "*adr*"` su sdk/be/dal = zero file (ri-controprovato oggi, non a memoria) | 🔴 FABBRICATO — terza volta che questa fabbricazione muore nel programma |
| **"codemods"** — FAQ upgrades "Breaking changes come with migration guides and codemods" | zero file codemod in sdk | 🔴 FABBRICATO. Nota: `docs/dev-guide/migrations.mdx` esiste ma riguarda migrazioni DB dal-pg, non upgrade del framework |
| **dashboard "Onboarding time: 2 hours to first PR"** | nessuna misura esiste — è un numero inventato presentato come metrica misurata in una dashboard | 🔴 FABBRICATO — stessa malattia dei numeri visionary/cto: precisione falsa presentata come fatto. Il blocco dashboard così com'è è il problema |
| **dashboard "Standards enforced: 100% by framework"** | misura inventata | 🔴 FABBRICATO (la sostanza — enforcement strutturale — è vera e forte, ma il "100%" è una metrica falsa) |
| **dashboard "Modules / bricks: 12+ self-registering"** | be modules reali: auth, collaboration, docs-pack, mcp, proxy, secrets, system = **7** (ls be-v3/src/modules) | 🔴 FABBRICATO il numero. Il meccanismo self-registering esiste (entity-registry nel modulo mcp) ma il count è inventato |
| **bottomCta "we'll show you how to onboard a developer in hours"** | programma segnali CTA — servizio di accompagnamento personalizzato inesistente | 🔴 FABBRICATO — KO automatico |

### A.2 — Gli overclaim e le imprecisioni (CURA, non morte)

| claim pagina | probe | verdict |
|---|---|---|
| **"@RBAC decorator"** — hero "decorators for auth, RBAC", standards matrix "@RBAC decorator, enforced everywhere", card 1 "did you add @RBAC?" | sdk/src/auth: NON esiste un decorator `@RBAC`. Esiste di meglio: `enforceHttpRbac`/`enforceNatsRbac` (rbac-enforce.ts:29,44) + `checkRbac` (rbac.ts:37) — enforcement **strutturale dentro i router**, non opt-in del developer | 🟡 IMPRECISO nella forma, SOTTODICHIARATO nella sostanza: la verità è più forte del claim — non devi ricordarti il decorator, è il router che applica l'enforcement a entrambi i transport. CURA nella forma reale |
| **"@Auditable, tamper-evident, automatic"** — standards matrix | CORREZIONE T0.5 (primo grep su path errato `primebrick-dal-pg` — la repo è `primebrick-dal-v3`): audit è REALE e nella forma decorator — `@AuditTrail()` in uso su entity reali (be user_mfa_factor_entity.ts), `Auditable` mixin (dal entity-base.ts:43), machinery completa in `dal-v3/src/audit/` (audit-log-entity, delta-calculator, auditable-joins). E soprattutto: **delta-calculator dentro i write op del Repository** (add/update/delete/restore/hardDelete) — l'audit non è opt-in, è il write path stesso. "tamper-evident": zero hash-chain trovata → l'aggettivo resta non verificato | 🟢 SOSTANZIALMENTE VERO (nome matrix impreciso: `@Auditable` vs `@AuditTrail` reali) — cura lieve di forma + morte del solo aggettivo "tamper-evident" |
| **agentic GUI present-tense** — card 5 "The agentic GUI reads your existing code and generates", migration phase 2 "can scaffold from existing database schemas", FAQ 3 "the agent reads your existing codebase", chip 'Agentic GUI' | megamenu del sito: Sviluppo Agentic = "Prossimamente". In sdk/src "agentic" appare solo in un test di docs-gen | 🟡 OVERCLAIM — il sito stesso si contraddice. Cura a roadmap/coming-soon o morte dei riferimenti |
| **chip "Passkeys / MFA"** | MFA è reale e seria (mfa-step-up.ts: token single-use offline-verificabili, be mfa.service.ts + user_mfa_factor_entity). Passkey: solo config flags (enable_webauthn/passkey_required in types.ts) — **zero logica di verifica** (no simplewebauthn, no verifyRegistration) | 🟡 MISTO: MFA vero e forte; passkey = scaffolding di configurazione senza implementazione. Cura: il chip deve riflettere la verità |
| **"the conventions page"** — onboarding step 1, card 2 | esistono docs di convenzioni reali (.devin/rules/api-path-conventions.md, data-model-conventions.md, sdk docs/ai/) ma una "conventions page" di prodotto come entity doc non è verificata | 🟡 IMPRECISO — cura a riferimento preciso verificabile |
| **migration phase 2 "scaffold from existing database schemas"** | zero meccanismo di scaffold/introspection da schema DB trovato | 🔴 FABBRICATO (dentro blocco migration altrimenti onesto — cura chirurgica della fase) |

### A.3 — Cosa è VERO e resta (il patrimonio della pagina)

| claim | prova |
|---|---|
| RBAC enforced everywhere — sostanza | `enforceHttpRbac`/`enforceNatsRbac` in sdk/src/auth/rbac-enforce.ts — enforcement dentro i router HTTP **e** NATS, non opt-in |
| `@Cached` decorator con invalidation gestita | `export function Cached(ttl?)` sdk/src/cache/cache-decorators.ts:53 + isEntityCached |
| MFA serio | mfa-step-up.ts: action-authorization token, firma verificabile offline, single-use enforcement via BE; be modules/auth/services/mfa.service.ts reale |
| Audit trail automatico | `@AuditTrail()` decorator + `Auditable` mixin reali (dal entity-base.ts:43); delta-calculator field-level vecchio/nuovo dentro i write op del Repository — l'audit è il write path, non un opt-in |
| OpenAPI auto-generato | verificato nel census SA — docs-gen reale |
| MIT license, zero per-seat | vero |
| Multi-tenancy | produzione per la verità ratificata cto |
| OpenTelemetry | verificato nel census SA — stack completo |
| entity self-registration | be/src/modules/mcp/tools/entity-registry.ts — meccanismo reale |
| migrazione per coesistenza (phases 1/3/4) | architettura modulare reale — la strategia strangler è plausibile e onesta |

### A.4 — Scoperte bonus per T1 (realtà piattaforma rilevanti per il tech leader, censite durante le probe)

- **enforceHttpRbac + enforceNatsRbac**: enforcement uniforme su ENTRAMBI i transport — "non puoi dimenticarti il controllo permessi" è vero per costruzione, ed è la storia più forte della pagina per questa persona
- **MFA step-up ceremony**: token di autorizzazione azione single-use, firma offline, consume governed — il "gold standard" di come la piattaforma tratta le azioni sensibili. Materiale da proof
- **http-signing HMAC** (sdk/auth/http-signing.ts): le chiamate inter-servizio sono firmate — sicurezza strutturale invisibile al team
- **api-key machinery**: api-key-cache/api-key-hash — machine-to-machine reale
- **be modules reali**: auth, collaboration, docs-pack, mcp, proxy, secrets, system — sette moduli, non dodici, ma veri
- **field-crypto-service + aes-gcm** (dal census SA): encryption a livello di campo disponibile come decorato standard
- **collaboration module**: presence/collaboration real-time reale

## Part B — T1 ANATOMY: candidati proof per la persona tech leader (decisione utente)

Il vincolo persona: il tech leader possiede standard, onboarding, qualità del codice del team.
Non gli interessa l'infrastruttura in sé — gli interessa che il team produca codice coerente
senza riunioni di coordinamento, e che le convenzioni siano meccaniche, non documenti che
nessuno legge. La sua domanda quotidiana: "come faccio a scalare il team senza scalare il caos?"

Candidati dalla realtà censita:

1. **"Non puoi dimenticartelo" — l'enforcement strutturale** — la proof centrale per questa
   persona: RBAC dentro i router HTTP+NATS, audit wiring automatico, Cached come decorator.
   La tesi: lo standard non è una regola da ricordare, è una proprietà del framework che il
   developer non può violare neanche volendo. RESTA la spina della pagina (è il claim hero,
   finalmente raccontato con la verità tecnica reale).
2. **MFA step-up: come la piattaforma tratta le azioni sensibili** — la cerimonia reale:
   token di autorizzazione azione, single-use, firma offline, consume governed. Per un tech
   leader è la dimostrazione che "sicurezza by default" non è retorica — c'è una macchina.
3. **L'entity è la documentazione** — il claim hero vero e verificabile: una entity file
   mostra schema, permessi, audit, cache, contratto in un posto solo. La proof può MOSTRARE
   una entity reale annotata — il materiale più onesto possibile perché è il codice stesso.
4. **Onboarding onesto** — il blocco onboarding muore nella forma a numeri inventati e
   rinasce come percorso reale: cosa legge/cosa fa un developer nuovo, senza il timer falso.
   Il "2 hours" muore; la sostanza (pattern unico da imparare, non cinquanta) resta.
5. **AI-native per il team, detto onestamente** — il tech leader è la persona che oggi ha
   il team che usa AI coding tools: il capitolo aloneware in questa voce sarebbe "il tuo
   team sta già scrivendo codice con l'AI — la domanda è dentro quale struttura lo scrive".
   CANDIDATO OPZIONALE: il placement ratificato non include questa pagina — la decisione
   spetta all'utente.
6. **Sette moduli veri, self-registering** — la storia onesta dell'estensibilità: i moduli
   reali (auth, collaboration, secrets…) si registrano da soli; aggiungere un modulo tuo
   segue lo stesso meccanismo. Il "12+" muore, la verità resta.
7. **Compliance senza il progetto** — scanner reale, metodo già ratificato ×3 lane:
   artefatto machine-written che ammette la propria età. Per il tech leader la traduzione è:
   audit prep non è più un progetto del team.

**Decisioni aperte per l'utente**: quali candidati entrano (tutti? subset?) e se il
candidato 5 (aloneware voce tech-leader) entra nonostante il placement ratificato non
lo prevedesse — oppure resta fuori per ratifica precedente.

*Piano creato in T0.5 2026-12-20 — lane U4 programma use-cases.*

---

## TL3 — MERGE CANONICO ×6 + MORTE PREVIEW — VERDICT (2026-12-20 sera)

Ratifica utente: "perfetto, consolida e rilascia tutto tutto" — merge canonico + rilascio.

### Cosa è stato fatto

**TL3a — spec canonica RED genuino**: `specs/tl-canonical.spec.ts` (243 righe, struttura
sa-canonical) — 20/21 fallimenti genuini prima dell'implementazione. Pin: merge
completeness pre-esistente TRUE (A), sette proof in ordine canonico dopo hero (B),
truth-corrections fabricazioni morte ×6 scoped `<main>` (C), ×6 lingue native (D),
morte preview 404 (E).

**TL3b — 7 componenti canonici ×6 CopyShape** in `src/components/use-cases/tech-leader/`:
enforcement-proof (371 righe), mfa-stepup-proof (345), entity-doc-proof (356),
onboarding-proof (329), aloneware-team-proof (272), modules-proof (389),
compliance-proof (374). Copy inline ×6 type-enforced `type CopyShape = typeof enCopy`.
Tedesco: KI mai bare AI (verificato 7 hit KI, 0 bare AI nel rendering de).

**TL3c — cure copy file ×6** via script governed (temp/cure-tl-copy.py, 120+ regole
exact-string, zero miss ammessi — il file si scrive solo se TUTTE le regole atterrano):
- dashboard block MORTO ×6 + rimosso dall'interfaccia TS + rimosso dal rendering pagina
  (territorio coperto onestamente dalle proof 1/4/6 — dottrina SA deployment-matrix)
- generate-crud morto ×3 (onboarding step2 ×6, chips ×6 — lo step curato: "explore what
  the machinery generates")
- public ADRs morti ×6 (chip + card4 fragment → "public history")
- codemod morti ×6 (faq5 sentence dropped)
- passkey chip morto ×6 → "MFA step-up" (vero)
- '@RBAC'/'@Auditable' corretti ovunque: hero → enforcement strutturale, card1 → router,
  standards matrix → 'Enforced inside the routers, on both transports' / '@AuditTrail —
  automatic, inside the write path'
- agentic GUI present-tense → roadmap-honest ×5 siti ×6 lingue (card5 title+body, faq1
  sentence dropped, faq3 q+a riformulate al futuro/onesto, migration phase2)
- 'Day 1 · Hour N' → Step/Passo/Schritt/Paso/Étape onesti ×4×6
- 'onboarding in hours' precision morta ×6 (metaDescription, card2 title → "Onboarding
  without archaeology" ×6, faq4 → "one pattern, not fifty", bottomCta → "judge the
  pattern by reading one real entity")
- 'on every build' cadence morta ×6
- 'CRUD UI' → 'CRUD API' + before-column corretta ×6
- chips array ×6 riscritte: 12 chip con 4 fabbricazioni → 9 chip tutte vere

Incidente escaping: fr step2 apostrofo raw in single-quoted (`d'elle`) — parse error,
curato a byte-level. PARSE OK typescript. Lezione già nota dalla lane SA — resta
documentata: apostrofi nelle cure devono rispettare il quoting della stringa ospite.

**TL3d — rewiring + morte preview**: 7 import + 7 proof insert dopo hero prima dei
blocchi esistenti in `src/pages/[lang]/use-cases/tech-leader.astro`; dashboard section
rimossa dal rendering. Preview morta: pagina, 7 componenti, spec — tutto cancellato,
404 verificato live.

Bug della spec corretti in scrittura (stessa classe incidente SA — pin scritti a
memoria invece che dal copy reale): 4 pin italiani sezione A errati ('Il framework
applica gli standard', 'Nessuna licenza per utente da mettere a budget', 'Onboarding
di un nuovo developer', 'Migrazione dal sistema legacy'). Documentato, corretto.

### Verifiche — tutte green in sessione

- **spec canonica: 21/21 verdi al primo lancio** dopo il merge
- typecheck `astro check`: 0 errori
- prova del 9 end-user (playwright MCP, viewport 1440×900):
  - it: 7/7 proof in ordine canonico, altezze 805–900px, grid 1024px, scrollH 11206,
    zero errori console; screenshot aloneware verificato a occhio — stats card +
    attribuzione onesta solide
  - de: 7/7 titoli nativi tedeschi, KI ×7 bare-AI ×0, altezze 853–973px, zero errori console
  - en/it/de/fr tutte 200, preview 404
- suite completa: primo run 1205 passed / 2 failed — i due baseline governed
  (personas-extraction + content-inventory), drift ESATTAMENTE e SOLO le cure
  ratificate + le proof aggiunte
- **fragment accounting pre-capture**: +190 aggiunti (7 proof + copy curato),
  -44 rimossi OGNI singolo frammento verificato cura ratificata (12 frammenti dashboard,
  3 generate-crud, 4 @RBAC/@Auditable, 2 ADR, 1 codemod, 1 passkey, 5 agentic-present,
  4 timebox, 2 in-hours, 1 bottomCta, 1 on-every-build, 2 CRUD-UI, resto copy curato).
  Zero unexplained drift — accounting scritto nel commento della spec extraction
- baseline persona-tech-leader re-captured + inventory rigenerato → entrambe le spec
  governed verdi (18/18)

### Commit

- website: vedi hash nel git log — lane feature/ai-debt-narrative
- ledger: questo file

### RESTA per il rilascio (ordinato dall'utente)

gitflow governed: audit → finish feature → develop, release/<version> → main + tag +
push (Cloudflare auto-deploy su main) → back-merge develop. La feature branch
`feature/ai-debt-narrative` porta ANCHE il merge SA oltre al TL — la finish chiude
entrambi i lavori in una sola release, coerente con la storia del branch.

---

## RILASCIO 3.19.0 — procedura governed completata lato git (2026-12-20 sera)

Sequenza eseguita per `docs/gitflow.md`, zero deviazioni:

1. `gitflow.ts audit` — clean (2 branch aperti legali in parallel-lanes era:
   feature/ai-debt-narrative mio + feature/compliance-pages lane parallela non mia)
2. `gitflow.ts finish feature/ai-debt-narrative` — merged --no-ff in develop, pushed,
   deleted local+remote. Il branch portava 9 commit: programma aloneware completo
   (home+visionary+cto), footer compliance column, merge canonico SA, merge canonico TL
3. `release/3.19.0` creata da develop, version bump package.json 3.18.0→3.19.0 (dcce9d7)
4. **Pre-release local gate verde**: `pnpm run build` — check 0 errori + test:static
   full green + astro build completa + postbuild check-orphans OK ×6 lingue
5. `gitflow.ts finish release/3.19.0` — merged --no-ff in main, tag 3.19.0, pushed,
   back-merge main→develop, deleted local+remote. Audit finale clean.
6. Cloudflare CI triggered dal push main (f424d57) — deploy in corso al momento
   della scrittura. Produzione ancora 3.18.0 alla prima probe.

Resta: deploy watch footer marker → 3.19.0, prova del 9 produzione sulle pagine
toccate (tech-leader ×6, solution-architect, home aloneware, visionary, cto),
ledger closure con evidence produzione.

## RILASCIO 3.19.0 — DEPLOY VERIFICATO IN PRODUZIONE — LANE COMPLETA (2026-12-20 19:53)

Deploy watch: footer version marker produzione → **3.19.0** in ~5 minuti dal push main.

Prova del 9 produzione (byte-level probes ×6 lingue su https://primebrick.dev):
- tech-leader ×6: enforceHttpRbac + enforceNatsRbac + @AuditTrail + docs-pack + GitClear
  presenti; generate-crud/Day-labels/@RBAC-decorator/Public-ADRs/12+ ASSENTI — OK
- solution-architect ×6: layer-spine proof + OpenTelemetry presenti; Helm/Bicep/
  CloudFormation assenti — OK
- home ×6: sezione aloneware GitClear — OK
- visionary ×6: proof aloneware GitClear — OK
- cto ×6: fatto quarta-via Censuswide+Appian — OK (nota: la prima probe cercava
  GitClear per errore di chi scrive — il contenuto ratificato cto usa il framing
  Censuswide/Appian, produzione conforme al ratificato, mai il contrario)
- preview /en|it/preview/tl-deep/ — 404 in produzione — OK

146 probe byte-level, zero failure reali. merged → deployed → verified: la catena
è chiusa. **Lane U4 tech-leader COMPLETA E RILASCIATA.**
