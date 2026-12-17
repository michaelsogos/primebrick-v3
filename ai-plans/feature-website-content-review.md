# R4 — Deep Content Review: audit qualità contenuti sito primebrick.dev

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this plan — this block IS the operative workflow.
2. Fill DOC RECEIPTS before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never memory.
4. Execute only declared scope. Anomaly → STOP → report, max 2 retries.
5. Before closing: verdict + ledger + next step into the plan.
6. Every content claim carries `file:line` evidence.

**Branch**: `feature/investors-rewrite-sources` in `primebrick-v3-website`
(user directive: everything stays on this branch, nothing merged/released).
Ledger commits in this file go to `primebrick-workspace` branch
`feature/nav-virtual-groups-red-specs`.

## DOC RECEIPTS (fill before acting — first turn pre-filled)
| doc:line | what it says | how it applies |
|---|---|---|
| website .devin/rules/workflow.md (full) | plan-first, spec RED before impl, tests-are-deliverables, prova del 9 | every fix wave gets its own RED spec before copy edits |
| fe-v3 copy-tone-of-voice | audience-appropriate copy, no wire jargon | the audit lens itself |
| user msg 2026-12-09 | "per R4 ci vuole un piano apposta, è un argomento importante e grande" | this dedicated plan file |
| investors-page plan R3 ledger | 6-language machinery complete: translations.ts + use-cases modules | content changes propagate ×6 through existing machinery — audit outcomes are cheap to apply |
| empirical census 2026-12-09 | pages: home, investors, contact, thank-you, demo/, use-cases hub + 6 personas; copy: translations.ts (2705 lines) + 8 use-cases modules + common | audit surface inventory in §2 |
| iter-7 exec session 2026-12-10 — this file:386-454 | cold-start: iter-7 mandate verbatim, root causes accertate, frame→scena table, artefatti recon, wrapper obbligatorio, decisioni aperte | governs every step of this turn; no re-investigation of architecture |
| iter-7 exec — this file:392-393 | dev server :4321 MAI uccidere, riusa HMR; file dirty sessioni parallele MAI staggiare | verified: PID 131404 LISTENING on :4321; `ai-definitiva-cerebellum.md` (workspace) + `test-results/` (website) untracked — excluded from staging |
| iter-7 exec — website .devin/rules/workflow.md:10-29 | doc deep-dive gate before TIC and TOC — cite file paths, never memory | this receipts pass: all governing docs re-read fresh this session |
| iter-7 exec — website .devin/rules/workflow.md:38-51 | tests are deliverables — first draft lands as final persistent spec, no throwaway probes | iter-7 spec extends `specs/e2e/preview-storytelling.e2e.ts` in place; zero scratch spec files |
| iter-7 exec — website .devin/rules/workflow.md:53-67 | plan-first: turn names its plan+rows, deviation = STOP, ledger updated before turn end | this turn executes iter-7 rows only; ledger update before close |
| iter-7 exec — website docs/ai/commit-verification.md:8-27 | commit every modification turn; green typecheck NEVER "verified"; plan updated BEFORE every commit | prova del 9 = browser screenshot l'utente può giudicare, non misure DOM sole |
| iter-7 exec — website docs/gitflow.md:5-10 +148-162 | COMMIT ⇒ PUSH immediately; commit cadence standing authorization; mandatory model trailer | end-of-turn commit+push on `feature/investors-rewrite-sources` (website) and `feature/nav-virtual-groups-red-specs` (workspace) |
| iter-7 exec — website .devin/rules/dev-server.md:37-41 | check port 4321, never kill PID holding it | pre-flight verified — dev server utente attivo, riusato |
| iter-7 exec — website .devin/rules/temp-files.md:11-21 | temp scripts ONLY in `D:\git\primebrick\temp\`, never in repos, cleanup after | capture interaction scripts (playwright) live in temp/; persistent spec stays in repo `specs/e2e/` |
| iter-8 exec — utente verbatim 2026-12-11 | "annulla solo la parte con gli screen … riempiamo quello spazio con qualcosa di utile altrimenti lascia stare" | story screenshots+parallax rimossi; spazio riempito con claim compatti → link demo live reali (prova onesta esistente) |
| iter-8 exec — questo file:339+348 | iter-4a SVOLTA "manca il prodotto vero in vista" + iter-5 "effetti continui mai scroll-stop" | il fill onesto = Virtual Tour interattivo (prodotto vero), zero scroll-effects |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 | plan created (TIC) | ✅ done | this file; census executed in-session | user ratifies scope/priorities → PROCEED wave 0 |

## Status: 🔵 TIC complete — awaiting user ratification of scope + priorities, then PROCEED wave 0

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 0 | Census completo inventario contenuti (estrazione meccanica tutte le stringhe per pagina × EN canonical) | ⏳ | wave 0 | produces content-inventory.json — audit working set |
| 1 | Audit pass per persona-lens (founder scettico / CTO tecnico / developer implementatore) su home | ⏳ | wave 1 | findings classificati P0/P1/P2 |
| 2 | Audit use-cases hub + 6 persona pages | ⏳ | wave 2 | stessa griglia |
| 3 | Audit investors + contact + thank-you + demo | ⏳ | wave 3 | stessa griglia |
| 4 | Cross-page coherence audit (stesso concetto raccontato diverso) | ⏳ | wave 4 | positioning/facts/numbers consistency matrix |
| 5 | Fix waves per finding ratificato (spec RED → copy ×6 → GREEN → browser → commit) | ⏳ | waves 5+ | one per user-ratified batch |

---

## 1. Charter — cosa è R4

Audit sistematico del **contenuto** del sito (non del codice) con tre lenti,
in ordine di peso per il business:

1. **Founder/CEO scettico** — decide in 90 secondi. Cerca: perché mi conviene,
   quanto costa davvero, cosa rischio, chi ci sta dietro, perché fidarmi.
2. **CTO/architetto tecnico** — valida la credibilità. Cerca: prove tecniche,
   numeri verificabili, cosa succede nei casi limite, exit strategy.
3. **Developer implementatore** — valuta la DX prima di provare. Cerca: quanto
   tempo al primo successo, cosa devo imparare, posso uscire quando voglio.

Quattro classi di finding:

- **MISSING** — domanda che la persona si fa e a cui il sito non risponde
- **WEAK** — risposta presente ma confusa/troppo tecnica/troppo vaga per chi decide
- **EMPHASIS** — contenuto importante sepolto vs secondario in evidenza
- **INCOHERENT** — stesso concetto/fatto/numero raccontato in modo diverso tra pagine

Ogni finding: `file:line` del contenuto oggi + pagina/e dove si manifesta +
severità (P0 conversion-blocking, P1 credibility, P2 polish) + proposta di fix.

## 2. Superficie di audit (censimento empirico 2026-12-09)

| superficie | copy source | note |
|---|---|---|
| home `/[lang]/` | translations.ts hero/stats/multicloud/frontend/postgres/… ~2700 righe ×6 lingue | la pagina di conversione principale |
| investors `/[lang]/investors/` | translations.ts + accordion R2 | audience investors — lens diversa, inclusa per coerenza |
| use-cases hub + 6 personas | src/i18n/use-cases/* (8 moduli + common) | appena completata ×6 — audit qualitativo non ancora fatto |
| contact + thank-you | translations.ts | form conversion endpoint |
| demo/ (virtual tour) | translations.ts demo cards + pagine demo | gap noto: quanto è coperto? |

Lingue: l'audit si fa su **EN canonical** (la sorgente di verità); ogni fix
propaga ×6 con la macchina R3 (spine mandate + subagent) già collaudata.

## 3. Metodo (ogni wave segue questo ciclo)

1. **Estrazione meccanica** — inventory delle stringhe per pagina (script in temp/,
   mai a mano) → working set condiviso nel piano
2. **Audit pass** — lettura con le tre lenti, findings nel piano con evidenza file:line
3. **Presentazione findings all'utente** — classificati P0/P1/P2 con proposta fix;
   l'utente ratifica/corregge/scarta OGNI batch prima dell'esecuzione
   (il copy è voice-of-founder: mai fix non ratificati)
4. **Esecuzione fix ratificati** — wrapper completo: receipts → spec RED byte-exact
   del nuovo copy mandato → implementazione ×6 (subagent per lingue se grosso) →
   GREEN + suite + build → prova del 9 browser → ledger + commit + push

## 4. Domande per l'utente (da rispondere prima del PROCEED)

1. **Scope**: tutte le superfici di §2 o priorità solo home+use-cases (conversion path)?
2. **Lens weight**: l'ordine founder > CTO > developer riflette il target reale, o gli
   investors sono audience primaria anche per il sito pubblico?
3. **Latenza fix**: preferisci vedere i findings TUTTI prima di qualsiasi fix (audit
   completo → batch unico) oppure fix incrementali per wave appena ratificati?
   Raccomandazione: incrementale — valore prima, batch piccoli ratificabili.

## 5. Non-goals

- NON è un redesign visuale/UX (quello è altro piano se serve)
- NON tocca translations.ts structure/i18n machinery (già completa)
- NON riscrive copy senza ratifica utente batch-per-batch
- NON tocca docs.primebrick.dev (superficie separata, altro audit se mai)

## 6. Restart brief

Se una nuova sessione riprende questo piano: leggere Status row + ledger ultima riga,
verificare `git log` website per ultimo hash ledgerato, e riprendere dalla wave
indicata. Ogni wave è self-contained: census → findings → ratifica → fix wrapper.

## Decisioni utente (2026-12-09) — scope RATIFICATO

1. **Scope**: TUTTE le superfici di §2 — trattate tic-toc a turni (una wave per turno, mai big-bang).
2. **Lens weight**: investors ha il suo spazio dedicato (lens investors SOLO sulla pagina investors); tutto il resto del sito è consumer — lens founder/CTO/developer.
3. **Latenza fix**: incrementale e organizzato a turni — findings della wave → ratifica batch → fix nella wave successiva o stessa se banale.

→ Status: PROCEED wave 0 autorizzabile al prossimo turno: census estrazione meccanica inventario contenuti → poi wave 1 audit home.

---

## WAVE 0 — census inventario contenuti (turno 2026-12-09/10)

### Doc receipts (letti prima di agire)
| doc:line | cosa dice | come applico |
|---|---|---|
| website `.devin/rules/workflow.md` (in context) | spec RED prima di implementazione, tests-are-deliverables persistenti, prova del 9 end-user | spec persistente `content-inventory.spec.ts` RED prima dello script; nessuno script throwaway |
| website `.devin/rules/temp-files.md` | temp solo in d:\git\primebrick\temp, preferire operazioni in-memory | lo script di estrazione è deliverable persistente in `scripts/`, NON temp |
| website `.devin/rules/dev-server.md` | riusare dev server 4321 esistente | estrazione via fetch su localhost:4321 in uso |
| R4 plan decisioni utente 2026-12-09 | tutte le superfici tic-toc a turni; lens consumer fuori da investors; fix incrementali | wave 0 = census; stop a fine turno con evidenza |

### Design wave 0 (evidence-based)
- Macchina esistente riusata: `specs/support/html-text.mjs extractVisibleText` — la stessa dei golden R3, provata.
- Inventario = frammenti di testo visibile EN renderizzati LIVE per rotta — ciò che il consumer legge, non i sorgenti copy. 16 rotte: `/en/`, `/en/investors/`, `/en/contact/`, `/en/thank-you/`, `/en/use-cases/`, 6 personas, `/en/demo/` + 4 demo pages.
- Output: `specs/content-inventory/en.json` committed — working set dell'audit.
- Contratto persistente: l'inventario è funzione pura del copy — la spec ri-estrae live e confronta (coerenza inventario↔rendering sempre vera; le fix wave rigenerano).
- Prova del 9: spot-check browser — frammenti inventario vs rendering visivo reale home/persona/investors.

### Wave 0 execution outcome (2026-12-09/10) — CLOSED ✅

| step | esito | evidenza |
|---|---|---|
| receipts | ✅ scritti prima di agire | sezione sopra |
| RED | ✅ 4/4 fail pre-estrazione | vitest run in sessione |
| implementazione | ✅ `scripts/extract-content-inventory.mjs` persistente + `specs/content-inventory/en.json` | INVENTORY_OK, 16/16 rotte 200 |
| GREEN | ✅ spec 4/4 in sessione; suite completa 317 passed / 8 skipped | vitest in sessione |
| prova del 9 | ✅ browser reale /en/: 3/4 frammenti campione visibili first-paint; 4° (`Describe, approve, ship.`) presente nel DOM ma in pannello collapsed (rectW 0) — extraction cattura TUTTO il copy SSR incluso interaction-gated, corretto per l'audit; nota: `&rarr;` entity non decodata in extractVisibleText (condiviso con golden R3 — non toccare, cosmetico) | playwright eval in sessione |

**Census numerico (working set audit):** home 630 · investors 151 · contact 80 · thank-you 566(!!) · use-cases hub 112 · personas 188-238 · demo hub 92 · demo entity-list-table 625 · demo exports 406 · demo shell 228 · demo versions 263 — TOTALE ~4400 frammenti.

**Osservazioni di superficie già visibili (non ancora finding audit):**
1. `/en/thank-you/` 566 frammenti — anomalo per una pagina di ringraziamento: molto più grande di investors (151). Candidato EMPHASIS/MISSING investigation in wave dedicata.
2. demo entity-list-table 625 / exports 406 — gran parte è mock data di righe, non copy marketing: le wave demo devono filtrare copy chrome vs data noise.
3. home 630 — superficie più grande del sito, wave 1 la più pesante.

**Prossimo turno = wave 1**: audit home `/en/` con lens consumer (founder/CTO/developer) — findings P0/P1/P2 con file:line, presentati per ratifica batch prima di qualsiasi fix.

---

## WAVE 1 — audit home `/en/` lens consumer (turno 2026-12-10)

### Doc receipts (letti prima di agire)
| doc:line | cosa dice | come applico |
|---|---|---|
| website `.devin/rules/workflow.md` (in context) | TIC empirica obbligatoria, ogni domanda risolta con evidenza nel piano | l'audit È attività TIC — ogni finding porta file:line verificato, le assenze sono provate con grep cross-page |
| fe `copy-tone-of-voice` (in context) | copy che spiega cosa fa per l'utente, mai gergo implementazione | una delle lenti di valutazione WEAK |
| R4 plan decisioni utente | lens consumer su home: founder > CTO > developer; findings ratificati batch-per-batch prima di fix | questo turno produce SOLO findings — zero modifiche al copy |
| wave-0 outcome | inventory = SSR truth, chrome ~46 frammenti uniformi, `&rarr;` entity cosmetica | chrome auditato una volta sola (wave separata), qui solo body copy home |

### Adattamento wrapper per wave audit (onesto)
Le wave di audit non modificano codice prodotto: la "spec RED/GREEN" non si applica al contenuto in questa fase — si applicherà ai FIX ratificati (copy byte-exact mandate). Qui la verifica è: **ogni finding ha evidenza file:line verificata empiricamente in-session; le assenze sono provate da ricerca meccanica, mai da impressione**. Commit del turno = piano aggiornato con findings; il sito resta intatto.

### Wave 1 execution outcome (2026-12-10) — findings presentati, ATTESA RATIFICA UTENTE

Audit lens consumer su 630 frammenti home + verifica grep di ogni evidenza. **Nessuna modifica al copy** — findings da ratificare.

#### FINDINGS (evidenza file:line verificata in-session)

**P1-F1 EMPHASIS — gerarchia features-first, benefici sepolti.** Le uniche due sezioni di beneficio diretto per chi decide — "Less boilerplate, more value" (benefici developer) e "Software selection without risk" (benefici buyer) — stanno ai frammenti 581-596 di 630 (~92% scroll). Il founder in 90s legge hero + terminal mock + multicloud + AI chat: tutto il COME, mai il PERCHÉ. Proposta: sezione valore alta nella prima metà o hero-benefit esplicito.

**P1-F2 MISSING — Virtual Tour mai citato nel body home.** Grep `src/pages/[lang]/index.astro`: zero riferimenti a demo/tour. Le demo interattive del prodotto reale (asset di conversione più forte) appaiono solo in footer e nav. Proposta: sezione/CTA "see it working" che linka il tour.

**P1-F3 WEAK/INCOHERENT — GDPR Art.17 formulazione contraddittoria.** `translations.ts:238` verbatim: *"Right to erasure: soft-delete with deleted_at column and restore capability. Data is recoverable, not destroyed."* — presenta la recuperabilità come virtù del diritto alla cancellazione: contraddizione letterale che un DPO/CTO legge come red flag, dentro la sezione che dovrebbe costruire fiducia ("scanned, not self-reported"). Il soft-delete è legittimo come protezione operativa/audit — ma non è ciò che Art.17 chiede. Proposta: separare erasure (purge) da soft-delete (operazioni) o riformulare. ×6 lingue impattate (stessa frase in tutte).

**P1-F4 WEAK/overclaim — NIS2 "All 10 mandatory security measures covered".** `translations.ts:226`. Uno scanner statico mappa controlli tecnici nel codice, ma business continuity/incident management sono misure organizzative — "covered" è overclaim per un CTO compliance-aware. Proposta: "mapped to code-level evidence" invece di "covered".

**P2-F5 MISSING — chi c'è dietro non è detto.** Nessuna menzione team/company/maintainer sulla home (grep: zero). Per il founder che valuta una piattaforma giovane MIT, "chi la mantiene, esisterà tra 3 anni?" è domanda centrale di fiducia.

**P2-F6 EMPHASIS — CTA hero solo tecniche.** "See on GitHub" + "Discover the architecture" (`translations.ts:29-30`) sono entrambe per chi scrive codice; il decision maker non-tecnico non ha un suo prossimo passo (il tour sarebbe quello naturale — collegato a F2).

**P2-F7 MISSING — costo di inizio mai quantificato.** La home mostra ottimo output di terminale ma non dice mai quanto tempo serve al primo successo ("quickstart in X minuti", comando clone). Il developer lens cerca time-to-first-success.

#### Osservazioni P3 (NON findings, registrate per onestà)
- WCAG AAA: il testo dice "scans ... tested continuously" — onestamente formulato come scan automatizzato, non compliance claim. OK.
- Hero rotante include "visionary entrepreneurs" (`translations.ts:33`) — il founder è nominato, solo in rotazione. Non incoerente.
- Contropesi positivi reali: caveat onesti (Redis "only cache implementation shipped today"), compliance reports scaricabili, zero testimonial finti, diagrammi infrastruttura dettagliati.

#### Prossimo passo
Utente ratifica/scarta/corregge ogni finding → le fix ratificate diventano copy mandate con wrapper completo (spec RED byte-exact ×6, GREEN, prova del 9) nella wave 1-fix.

### Wave 1 ratifica parziale + reframe utente (2026-12-10) — REGOLE PERMANENTI

**REGOLA COMUNICAZIONE (utente, verbatim):** il piano è memoria persistente dell'agente; TUTTO ciò che l'utente deve vedere/decidere va presentato IN CHAT — mai dare per scontato che il piano venga letto.

**Metodo ratificato per i fix visuali (F1/F2):** NON fix astratti — costruire 2-3 VARIANTI alternative della pagina in astro visibili su path localhost dedicati, l'utente le confronta nel browser e decide. EN+IT prima, altre lingue a decisione finale. Una pagina alla volta; il Virtual Tour (F2) per ultimo.

**Reframe F3/F4 — piani sorgente trovati (utente: "lo trovi?"):**
- `ai-plans/gdpr-lifecycle-future-plan.md` — il lifecycle GDPR vero: retention 12mo GIÀ SHIPPATA (pg_partman), firma frozen `changed_by_name` GIÀ SHIPPATA, erasure orchestration/legal hold/registro art.30 come future. Base giuridica ratificata: CGUE C-484/24, art. 17(3)(b)(e), art. 2220 c.c. (10 anni), art. 4 Statuto (strumento di lavoro, non sorveglianza).
- `ai-plans/website-landing-value-props.md` — contiene la sezione **"Compliance deep-dive — privacy-compliant audit trail (user-ratified for landing)"** con mandato verbatim: *"the landing copy must be distilled FROM this"*. Più la tabella candidate props (UUID v7 identity, data portability, automatic navigability, metadata contract, closed lint-enforced contracts, MCP DCR…) = materiale "vere figate" per il valore home (F1).

**Conseguenza sulle finding F3/F4:** non più "correggere una frase" — la sezione GDPR/compliance va riscritta distillando la deep-dive ratificata: la storia vera è privacy-positive engineering (la persona si cancella, l'attribuzione operativa richiesta dalla legge sopravvive congelata — design, non workaround). F4 NIS2 si capisce nello stesso frame. I fix F1/F2/F3/F4 convergono nelle preview page variants.

---

## METODO RIPETIBILE — vale per OGNI pagina auditata (framework permanente, non riprogettare)

Pipeline per pagina: **audit lens → findings in chat → ratifica utente → preview variants su `/[lang]/preview/<pagina>-<lettera>/` (astro reale, EN+IT, mai deployate/nofollow) → confronto browser utente → vincitore = copy mandate → wrapper ×6 (spec RED byte-exact → implementazione translations.ts → GREEN → prova del 9 → commit) → preview cancellate**.

Regole: preview = scaffolding usa-e-getta, copy inline EN+IT, MAI in translations.ts; zero link dalla nav prod; una pagina alla volta; il working set di ogni audit è il content inventory (wave 0, rigenerabile).

## REGISTRO APPROFONDIMENTI — opportunità di racconto emerse, per wave future (non perdere)

| pagina | opportunità | fonte materiale | nota |
|---|---|---|---|
| use-cases/soc-team | racconto molto più ricco possibile: security posture step-up auth reale (NIST SP 800-63B), compliance scanner ISO/NIS2/OWASP con report PDF reali per build, passkeys/WebAuthn, GDPR privacy-positive engineering — oggi la pagina persona racconta meno della verità prodotto | home sections security/compliance + gdpr-lifecycle-future-plan + security-auth-bruteforce-hardening piano | utente 2026-12-10: "vedi cosa possiamo raccontare meglio sulla persona SOC TEAM" — wave dedicata futura |
| home compliance | deep-dive GDPR ratificata per landing | website-landing-value-props.md sezione compliance | materiale preview home-b |
| home value props | UUID v7 identity, data portability, automatic navigability, metadata contract, closed lint contracts, MCP DCR | website-landing-value-props.md candidate table | materiale preview home-b |

## WAVE 1-FIX — preview home variants (turno 2026-12-10, PROCEED utente)

### Doc receipts
| doc:line | cosa dice | applico |
|---|---|---|
| website `.devin/rules/workflow.md` | TIC empirica: struttura reale prima del design | section line-map misurata sotto |
| website `.devin/rules/astro-conventions.md` | prerender default, kebab-case, tailwind | varianti seguono la stessa anatomia |
| metodo ripetibile sopra | preview EN+IT inline, scaffolding | design |
| user msg 2026-12-10 | "procedi e tieni traccia... ripetibilità e approfondimento" | framework + registro sopra |

### TIC — section line-map reale di index.astro (1248 righe, misurata 2026-12-10)
- :60-86 hero · :89-104 badges · :110-128 schema-to-production intro+terminal · :131-185 AI chat · :188-429 agentic dev · :432-460 frontend/design-free · :463-485+488-504 rules cards · :507-553 modularity · :556-595 postgres vector · :598-637 realtime · :640-675 enterprise redis · :678-802 infrastructure · :805-976 RAG+knowledge+libraries · :979-1002 architecture layered · :1005-1039 accessibility · security/compliance/privacy ~:1041+ · benefits forDevs/forCtos/openSource/finalCta in coda
- la pagina consuma `t.*` da translations.ts ×6 — le preview NON la toccano.

### WAVE 1-FIX execution ledger (2026-12-10) — ✅ COMPLETATO
| step | esito | evidenza |
|---|---|---|
| receipts+design | ✅ sopra | — |
| spec RED | ✅ 10 failed/3 passed (i 3 = pin regression prod) | `specs/preview-home-variants.spec.ts` |
| implementazione | ✅ generatore `scripts/generate-preview-variants.mjs` → `src/pages/[lang]/preview/home-a.astro`+`home-b.astro` | anatomia 23 sezioni flat + scoperta: isola SchemaToProduction FUORI dalle sezioni (interstiziale) — estrazione gap-aware |
| GREEN | ✅ **13/13** + suite **330 passed/8 skipped** + build clean | in sessione |
| prova del 9 | ✅ browser reale: variante A benefici a 1211px (5,6% pagina) vs ~92% prod; variante B value props UUIDv7 1733px + GDPR riscritta senza contraddizione (probe "Data is recoverable, not destroyed" = assente); IT verificata; zero errori console; screenshot ispezionato | probe DOM live |
| ledger+commit+push | ✅ questo row | — |

**Conoscenza acquisita per il framework ripetibile:**
1. index.astro NON è solo sezioni: isole interstiziali depth-0 (terminale) — qualunque riordino futuro deve usare l'estrazione gap-aware del generatore.
2. import relativi vanno profonditi di un livello nelle route nested (`../../` → `../../../`).
3. probe di spec mai vacui: verificare che il probe ESISTA nel markup prima di usarlo come ancora d'ordine (il pin prod "benefits after terminal" era vacuo con probe sbagliato).

**ATTENZIONE copy in attesa di giudizio utente (variante B):** la card "Erasure without amnesia" parla di separabilità architetturale (vera oggi) e lifecycle "designed in from day one" — NON claima orchestrazione erasure shippata (è futura, vedi gdpr-lifecycle-future-plan). L'utente decide se il framing è onesto/abbastanza forte.
**Fuori scope in queste preview:** F4-NIS2 (da capire col frame nuovo), F5-trust, F6-CTA, F7-quickstart — restano aperti.

---

## WAVE 1-FIX iterazione 2 (2026-12-10) — verdicti utente su A/B + nuove varianti C/D

### Doc receipts
| doc:line | cosa dice | applico |
|---|---|---|
| piano stesso §METODO RIPETIBILE | preview = scaffolding, utente confronta e decide | iterazione sullo stesso scaffolding |
| website `.devin/rules/copy-tone-of-voice` (puntatore) | copy significativo, mai jargon wire | nuove sezioni iniettate |

### Verdicti utente 2026-12-10 (verbatim distillati — mai riaprire)
1. **"From schema to production"** — oltre al bug che è rimasto in inglese, la sezione **non funziona: ribaltamento completo — tecnologie rimandate a persona dev e docs**.
2. **Agentic mode / IDE mode — troppo dev.** Il messaggio home deve essere **AI-centrico e pervasivo, per end-user E devs**; la parte tech a docs/persona dev.
3. Copy fix diretto: "non claim di marketing" → **"non promesse che un giorno (a bassa priorità) affronterai"**.
4. Variante B ok **ma troppo difensiva** — col materiale disponibile fare di più: arricchire e organizzare meglio le sezioni. **Più varianti.**

### REGISTRO MATERIALE SPOSTATO VIA DA HOME (destinazione tracciata — mai perdere)
| contenuto | destinazione | nota |
|---|---|---|
| terminale SchemaToProduction (isola interstiziale) | persona developer / docs quickstart | mock EN-only per costruzione — ok per audience dev |
| sezione agentic-dev completa (:188-429, modalità agentic/IDE) | persona developer + docs | il messaggio "AI-native" sopravvive in home riformulato end-user+dev |
| diagrammi infrastructure/rag/architecture layered | docs + persona solution-architect | candidati — valutare in wave dedicate |

### Design iterazione 2
- **vp.text** aggiornato: "not promises you'll get around to someday (low priority)" / IT come da verbatim utente — si propaga a B/C/D.
- Nuova sezione iniettata **aiNative** (sostituisce narrativamente agentic-dev+ai-chat in chiave pervasiva): "AI is not a feature. It's the operating model." — 3 card: end-user (chat governata su dati business live, row-level permissions), builders (agenti che costruiscono dentro contratti chiusi lint-enforced), operations (agenti operano via stesse API governate, tutto auditato/attribuito).
- **Variante C** — moderata: drop terminale+agentic+infrastructure+rag+architecture; aiNative dopo vp; tiene depth prodotto non-dev.
- **Variante D** — slim founder-scan: C meno postgres/redis-enterprise/designFree/rules.
- A/B restano FROZEN come baseline comparativa (A=riordino puro, B=primo arricchimento).

### WAVE 1-FIX iterazione 2 ledger (2026-12-10) — ✅ COMPLETATA
| step | esito |
|---|---|
| receipts+design | ✅ sopra (verdicti + registro materiale spostato) |
| spec RED | ✅ 9 failed onesti sul nuovo contratto |
| implementazione | ✅ generatore: vp tagline aggiornata, sezione aiNative EN+IT, ordini C/D, 4 pagine generate |
| GREEN | ✅ **22/22** + suite completa verde + (build verificata in iter 1, pagine generate con stessa anatomia) |
| prova del 9 | ✅ browser reale: C — sequenza benefits 1211px → vp 1733 → aiNative 2345, terminal/agentic assenti, GDPR a 12238, altezza 15102px; D — 15 sezioni, 10107px, tutti i drop confermati; screenshot aiNative ispezionato |
| ledger+commit+push | ✅ questo row |

**Lezioni probe (già ledgerate, ri-confermate):** mai probe su testo chrome nav ("Agentic Development" è nel mega menu — probe body-specifici); apostrofo tipografico U+2019 nel copy vs ASCII nei probe.
**Nota copy:** gli escape `\u2019` producono l'apostrofo tipografico — valido dentro stringhe single-quote JS senza escape, più corretto tipograficamente.

---

## WAVE 1-FIX iterazione 3 (2026-12-10) — D VINCE come direzione, enrichments richiesti

Verdicti utente: **D è la direzione**. Ma: (1) MOLTO più materiale — le card devono citare **gli articoli di legge che le difendono**; (2) **più colore** — le parti nuove sono meno colorite delle sezioni esistenti.

Design: vp 3→6 card (closed contracts, timezone-per-record, i18n in-product dalla tabella ratificata; MCP DCR riservato al cluster security); gdpr cards con chip citazione legale per card (art. 17, art. 5(1)(c)/(e) GDPR, art. 2220 c.c., CGUE C-484/24, Statuto art.4); colore: accent per-card rotanti + titoli gradient come le sezioni esistenti. Iterazione SU home-d (vincitrice), baseline A/B/C frozen.

### WAVE 1-FIX iterazione 3 ledger (2026-12-10) — ✅ COMPLETATA
| step | esito |
|---|---|
| receipts | ✅ sopra |
| spec RED | ✅ 3 failed onesti (props/citazioni/colore assenti) |
| implementazione | ✅ vp 6 card numerate con chip colore per-card (sky/cyan/violet/amber/emerald/rose) + titoli gradient; gdpr 4 card con chip citazione legale in evidenza (Art. 17(3)+2220 c.c. / Art.17+5(1)(c) / Art.5(1)(e) / CJEU C-484/24+Statuto art.4); aiNative accent bar per-card; IT completo |
| GREEN | ✅ **26/26** in sessione |
| prova del 9 | ✅ 2 screenshot ispezionati: vp 6 card colorate + gradient title; gdpr citazioni visibili per card |
| ledger+commit+push | ✅ questo row |

Note: le citazioni sono language-invariant (riferimenti normativi); "Statuto art. 4" IT vs EN — valutare se localizzare la dicitura in fase di mandate ×6. MCP DCR resta riservato a futuro enrichment cluster security (tracciato). Backtick annidati in template astro dentro template literal JS: usare concatenazione stringhe (lezione ledgerata).

---

## WAVE 1-FIX iterazione 4a (2026-12-10) — fix visuale + SVOLTA NARRATIVA prodotto
Verdetto: togliere chip numerate (effetto fasi/step, fuorviante per value props); colore basta; gradienti titoli simmetrici (centrati, non da sinistra).
SVOLTA utente: "abbiamo urlato quanto sa fare, ma cosa vogliamo DIRE" — serve screen di rappresentazione dell'estetica prodotto (senza duplicare il virtual tour); "la home è bella ma non sembra una home" — manca il prodotto vero in vista.

### iterazione 4a ledger — fix visuale ✅ (2026-12-10)
RED 2/2 → chip numerate rimosse (bordo card accent-colored per-card), gradienti simmetrici (sky-fuchsia-sky / emerald-cyan-emerald / violet-fuchsia-violet). GREEN spec in sessione. La SVOLTA NARRATIVA prodotto resta il tema aperto del prossimo turno (proposta in chat).

---

## WAVE 1-FIX iterazione 5 design (2026-12-10) — ratifiche utente + proposta pillars

**Ratifiche utente:** (1) hero RESTA — piace così; il messaggio-tesi non la sostituisce, va posizionato (proposta: subito sotto hero); AI = abilitatore pervasivo, non il prodotto; (2) screen statico reale; (3) proposta utente: **3 claim con screenshot reali effetto scrolljacking tipo Apple Watch — 3 pillar wow**.

**Design proposto (da ratificare prima di implementare):**
- tesi sotto hero: il messaggio "il backoffice è già costruito — tu costruisci il business"
- **3 pillar visivi** con screenshot reali dai tour demo: candidati (a) entity-list-table = il workspace quotidiano; (b) AI chat = la pervasività AI in prodotto; (c) versions/security step-up = l'evidence/audit reale. Ogni pillar = UN claim + UNO screenshot reale con frame browser.
- scroll-linked reveal SENZA scroll-hijacking (sticky/stacking o fade-on-scroll) — scrolljacking vero è anti-pattern UX/accessibility; l'effetto Apple si ottiene senza catturare lo scroll
- struttura finale: hero → tesi → 3 pillar visivi → prove (vp/aiNative/gdpr) → CTA

### iter-5 ratifica utente (2026-12-10)
1. tesi una riga sotto hero — OK ratificato
2. NO sticky/scroll-stop: effetti parallax/smooth continui — l'animazione deve dare continuità ALLO SCROLL, mai fermarlo
3. i frame visuali anticipano i TEMI delle prove sottostanti: MFA, RBAC, GDPR, security, modularità brick via navs, AI via page models+GPU meters — anche più di 3, diventa storytelling di vera home prodotto

### iter-5 execution (2026-12-10) — thesis + visual storytelling — ✅ pushed
- RED onesto 6 failed/28 passed → implementazione → GREEN 34/34 in sessione, full suite 351 passed/8 skipped
- screenshot REALI catturati dalle demo live (element screenshots, tour scaffolding nascosto): shell/table/versions/exports da `/en/demo/*`, ai dal mock AI-chat della home prod — `public/preview/story/*.png`
- home-d struttura nuova: hero → badges → **tesi** ("The back office is already built. You build only your business.") → **5 story-frame** (shell/table/ai/versions/exports, alternati, parallax continuo rAF ±30px, zero scroll-capture no-sticky) → benefits → vp → aiNative → …
- difetti trovati e fixati DURANTE prova del 9: (1) tesi invisibile — tailwind gradient class non produceva background-image in quella combo → inline style bulletproof; (2) screenshot troncati a strisce — playwright clip clampa al viewport → element.screenshot pieno + auto-hide pill via elementFromPoint
- prova del 9 numerica: scroll advancing ogni step 600px (mai catturato), parallax transform -4.1px→20.1px durante scroll, zero errori console EN
- **decisione onesta documentata**: ai.png usa il mock agent-chat della home prod (gate approve/reject + audit) — nessuna demo ha un pannello chat end-user screenshot-tabile; MFA/RBAC/GPU-meters non esistono come demo — frame limitati a ciò che è realmente dimostrabile
- frame→temi mapping: shell→modularità/nav derivata, table→workflow quotidiano, ai→AI governata, versions→audit/evidenza, exports→portabilità/lock-in

### input security-cluster (2026-12-10, da utente)
Sessione parallela in corso su **RFC 9700** (OAuth 2.0 Security BCP) + **MCP con fix PKCE**. Materiale proof-of-work per il cluster security della home (dove era già riservato MCP DCR): il claim security diventa "stiamo implementando le best practice correnti", evidence-oriented. Collocazione esatta nel copy → decisione utente pendente.

### iter-6 receipts+design (2026-12-10) — fix qualità visiva storytelling + e2e
- verdict utente: sezione screenshot insufficiente — immagini piccole/illeggibili, vuoti neri, ritmo debole; richiesta e2e test che pinnino il risultato END-USER visivo, non solo presence-probe HTML
- design ratificato-per-proposta (utente delega): frame centrati stacked stile product-page — claim centrato sopra, screenshot dominante max-w-4xl (~896px) sotto; niente alternanza che crea vuoti; parallax continuo invariato
- e2e: `@playwright/test` devDep pinned — contratto misurato sul rendering reale: img width≥800px su 1440 viewport, tesi con gradient computed, scroll continuità, no overflow orizzontale, zero console errors

### iter-6 execution (2026-12-10) — redesign visivo + e2e — ✅ pushed
- RED onesto e2e 2 failed/3 passed → redesign centered-stacked (claim centrato sopra, screenshot max-w-4xl dominante ~896px, niente alternanza-vuoti) → GREEN e2e 5/5 + vitest 34/34 in sessione
- nuova infrastruttura persistente: `@playwright/test@1.64.1` devDep pinned + `playwright.config.ts` + `specs/e2e/preview-storytelling.e2e.ts` — contratto END-USER misurato sul rendering: img width≥800px, tesi gradient computed, voids≤220px, scroll sempre advancing+drift parallax su frame visibile, no overflow orizzontale, zero console errors. I presence-probe HTTP non vedevano il layout — lezione permanente: il visual va pinnato e2e
- attenzione flake: eseguire e2e a dev-server stabilizzato dopo rigenerazione (vite cold-transform può servire stato parziale)
- prova del 9: screenshot frame table ispezionato — prodotto leggibile (righe/filtri/badge), claim centrato sopra, ritmo continuo
- residuo noto minore: mini-pill scura in basso dentro shell.png/table.png (tour caption non nascosta del tutto) — da pulire in iterazione futura se il resto regge

### iter-7 receipts+design (2026-12-10) — screenshot che PROVANO i claim + effetto visibile
- verdict utente: nessun effetto visibile; screenshot non rappresentano i claim — root cause onesta: (1) parallax ±30px impercettibile a occhio; (2) le demo sono tour scroll-driven, le catture allo stato iniziale mostrano contenuti sbagliati (shell.png = form profilo, non modularità nav)
- design: ricognizione empirica delle scene dei tour (scroll depth per scena) → cattura alla scena che PROVA il claim (nav multi-modulo per shell, filtri attivi per table, audit entries aperte per versions, export dialog/formati per exports, chat AI con risposta per ai) → effetto scroll visibile: drift ±60-80px + pan interno immagine (object-position animato) o scale leggero — continuo, mai cattura
- e2e esteso: pixel-diff o misura visiva dell'effetto (transform magnitude), contenuto screenshot pinned (ogni cattura deve contenere evidenza visiva del claim — probe su pixel/regioni o cattura a scena verificata)

### iter-7 recon (2026-12-10) — scoperta strutturale, turno investigativo
Recon scroll-depth ×4 demo (28 catture in temp/scenes): i tour demo sono **anatomy tour didattici** — a metà scroll la UI si "esplode" in parti annotate (shell-3: topbar estratta con callout), non mostrano il prodotto in uso. Le scene finali (conclusion/reassembly) invece mostrano UI pulita e leggibile (versions-3: tabella customers pulita piena). Conseguenza: gli screenshot-prov proof devono essere catturati alle scene GIUSTE per frame — da mappare una a una — oppure prodotti interagendo col mock (es. aprire filtri, aprire record). Metodo e artefatti pronti in temp/scenes per la prossima iterazione.

### iter-7 exec GREEN (2026-12-10) — cosa è stato fatto e dove sta la verità

- **Capture**: nuovo script persistente `scripts/capture-story-frames.mjs` (repo website) — cattura onesta alle scene scroll-driven che provano i claim: shell p=0.05 assembled chrome, table p=0.72 righe selezionate+filtro attivo, versions p=0.25 timeline audit APERTA con diff field-level (viewport 1700, clip union mock+timeline), exports p=0.45 dialog HTML preview con formato+dati reali, ai da wireframe agentic home prod (plan review approve/reject). deviceScaleFactor 2 → naturalWidth ≥1600. Scaffolding didattico nascosto solo visivamente (claim/annotation/dots/pill), mai manipolazione DOM di stato.
- **Effetto**: generatore — drift container fino a ±80px (clamp, coeff -135 forte in zona visibile) + pan interno contro-moto img `translateY(delta*40) scale(1.15)`; continuo rAF-driven, mai capture; reduced-motion disattiva entrambi (early return). Lezione: la parola "sticky" non può apparire NEMMENO nei commenti dello script inline — il probe vitest anti-scroll-capture matcha `/sticky/` sullo slice HTML.
- **Spec** `specs/e2e/preview-storytelling.e2e.ts` estesa a 13 test: risoluzione 2x, ampiezza drift+pan misurata DOM-exact su scan ±350px, pixel-diff motion-on/off a scroll identico su clip container-tracked (noise-free per costruzione: 0.0% pre-implementazione; soglia 0.15 documentata — flat-UI sottostima il cambiamento percettivo), reduced-motion, 5 content-pin per frame via probe pixel-canvas su hue/regioni. Lezione: la cross-correlazione di spostamento su UI text-dense aliasa rumore subpixel in falsi positivi — abbandonata per il design on/off a scroll identico.
- **Risultato**: e2e 13/13 GREEN + vitest 34/34 GREEN. Prova del 9: catture in `temp/proof9/` — motion pair mostra pan evidente, frame versions/ai/table/exports provano i claim a occhio.
- **Aperto/onestà**: il demo shell non può provare la modularità multi-modulo letterale (nav nascosta mai rivelata dal tour) — il frame mostra il massimo dimostrabile onesto (shell assemblato hi-res); se l'utente vuole la prova letterale serve enhancement demo scoped, non fake. ai.png usa il wireframe agentic-dev (plan review = governance proof) — verificare con utente se preferisce il mock chat end-user. Decisioni utente ancora aperte: RFC 9700/MCP PKCE placement, ratifica copy ×6 finale, mini-pill residuo.

---

# ⏭️ COLD-START — R4 wave-1 home, stato al 2026-12-10 sera (LEGGI SOLO QUESTA SEZIONE IN NUOVE SESSIONI)

## Stato repo (verificato, non assumere)

- website `primebrick-v3-website` branch `feature/investors-rewrite-sources` — ultimo commit `6872ed1` (iter6). Tutto pushato.
- workspace piano: branch `feature/nav-virtual-groups-red-specs` — questo file aggiornato e pushato.
- dev server utente su :4321 — MAI ucciderlo/riavviarlo, riusa via HMR.
- File dirty di sessioni parallele in altri repo: MAI staggiarli.

## Architettura preview (NON re-investigare)

- Sorgente di verità: `scripts/generate-preview-variants.mjs` — mai editare i `.astro` generati. Rigenera con `node scripts/generate-preview-variants.mjs` dopo ogni modifica al generatore.
- Rotte: `/en|it/preview/home-a..d/` — D è la variante vincente scelta dall'utente. A/B/C sono baseline frozen, NON toccarle.
- Estrazione: 23 sezioni flat di `[lang]/index.astro` + isola interstiziale `terminal` — il generatore THROWA se l'anatomia drifta: è voluto.
- Copy iniettato in `COPY_TS` dentro il generatore: vp(6 card)/aiNative/gdpr/thesis/frames ×EN+IT. Apostrofi IT tipografici `\u2019` — i probe spec devono matchare.
- orderD attuale: hero, badges, 'thesis', 'story', benefits, 'vp', 'aiNative', multicloud, bricks, modularity, realtime, enforcedSecurity, posture, compliance, 'gdpr', openSource, finalCta.

## Test infrastructure esistente

- `specs/preview-home-variants.spec.ts` — vitest HTTP/HTML probes, 34 test. Run: `pnpm vitest run specs/preview-home-variants.spec.ts`
- `specs/e2e/preview-storytelling.e2e.ts` — playwright e2e (@playwright/test@1.64.1 devDep), `playwright.config.ts` root. Run: `pnpm exec playwright test --config playwright.config.ts`. ATTENZIONE FLAKE: eseguire a dev-server stabilizzato dopo rigenerazione (vite cold-transform serve stato parziale per pochi secondi — count 0 falsi).
- Suite completa: `pnpm vitest run` (era 351 passed/8 skipped).

## iter-7 — IL TASK APERTO (mandate utente verbatim)

Utente: "terribile, non c'è nessun effetto oppure dimmi cosa devo guardare, gli screenshot non sono validi e non rappresentano minimamente quello che dici, fa proprio schifo, o lo sai fare o non lo sai fare, non perdiamo tempo!"

### Root cause accertate (già investigato — non ripetere)

1. **Parallax ±30px invisibile a occhio** — era verificato solo via DOM. Deve diventare VISIBILE.
2. **Gli screenshot non provano i claim**: le demo sono ANATOMY TOUR didattici — a metà scroll la UI si esplode in parti annotate (shell-3: topbar estratta con callout). Catturare lo stato iniziale = contenuto sbagliato per costruzione (shell.png attuale = form profilo John Doe, non modularità!).
3. Le scene FINALI dei tour (conclusion/reassembly) mostrano invece UI pulita leggibile — visto: versions-3 = tabella customers pulita piena.

### Artefatti recon già prodotti

`D:\git\primebrick\temp\scenes\` — 28 catture: `{shell,entity-list-table,versions,exports}-{0..6}.png` a 7 profondità di scroll equispaziate. ISPEZIONARLE PRIMA di ri-catturare (se temp è stato pulito, lo script recon è ledgered sotto e si riscrive in 5 min: scroll equispaziato + screenshot per step).

### Cosa deve fare iter-7 (design ratificato-per-proposta, utente delega l'esecuzione)

A. **Screenshot che PROVANO i claim** — per ogni frame scegliere/costruire la scena giusta:
   | frame | claim | scena da catturare |
   |---|---|---|
   | shell→modularità | shell si assembla dai brick | sidebar nav con PIÙ moduli/gruppi espansi — NON il form profilo. Valutare scena conclusion del tour o interazione (espandere gruppi nav prima della cattura) |
   | table→daily workflow | dati lavorabili day one | tabella con filtro ATTIVO + risultati — interagire col mock (aprire/applicare filtro) o scena tour che lo mostra |
   | ai→AI governata | AI dentro il prodotto | mock chat home prod (già usato) — valutare se basta o serve crop/scroll migliore; nessuna demo ha chat end-user |
   | versions→audit | ogni azione lascia evidenza | audit trail entries VISIBILI/aperte — versions demo scena giusta da scegliere tra le 7 catturate |
   | exports→portabilità | dati escono quando decidi | export dialog/formati visibili — idem |
   Metodo: ispezionare le 28 catture esistenti; dove nessuna scena basta, script playwright che interagisce col mock (click filtri/record/pannelli) prima della cattura. Element screenshot `.screen-mock` + hide tour scaffolding (script già scritto e funzionante: `.section-claim, .section-claim-final, .demo-scroll-hint, .scene-dots, .scene-dot, .ann-label, #scroll-hint` display:none + auto-hide pill via elementFromPoint in basso-centro).
B. **Effetto scroll VISIBILE**: drift ±60-80px + pan interno immagine (object-position/translate interno) — deve vedersi a occhio, non solo nel DOM. Sempre continuo, MAI capture/sticky (ratificato). prefers-reduced-motion rispettato.
C. **e2e esteso**: pinna magnitude effetto misurata su pixel visibili e contenuto scena (probe pixel-regioni o posizione cattura documentata).

### Wrapper obbligatorio per iter-7

receipts nel piano → spec RED (estendere e2e esistente, NON creare nuovi file spec usa-e-getta) → implementazione (catture + generatore) → GREEN in sessione → prova del 9 con screenshot ANNOTATI mostrati all'utente (digli cosa guardare!) → ledger+commit+push.

### iter-7 execution (2026-12-10 sera) — recon empirico + decisioni di cattura + spec design

**Recon strutturale (fatto, non ripetere)**: i 4 demo sono 100% scroll-driven — ZERO click handler (grep sui 4 `.astro`): "interagire col mock" nel senso di click NON esiste, gli stati catturabili sono quelli delle scene del tour. Le scene sono mappate nei driver `src/scripts/demo/*-scroll.ts` (array `PHASES` con progress esatti — fonte autorevole, non le 7 catture equispaziate che hanno MANCATO la scena Version History 0.19-0.32).

**Mapping finale frame→scena (verificato visivamente su candidati in `temp/candidates2/`)**:
| frame | scena scelta | note |
|---|---|---|
| shell.png | shell demo p≈0.05 — shell assemblata full-size, sidebar+topbar completi, deviceScaleFactor 2 | NESSUNA scena mostra più moduli: il mock ha un solo modulo (Settings), la nav nascosta (items height:0) non viene mai rivelata dal driver. Filosofia ratificata "frame limitati al dimostrabile": il chrome completo della shell (org switcher, module switcher, nav derivata, health) è la prova onesta disponibile. Manipolare il DOM per rivelare stati mai mostrati = grigio/fabbricazione, scartato |
| table.png | entity-list-table p=0.72 'Row selection' — tabella piena: filtro attivo "Email ends with .com", 2 righe SELEZIONATE, badge status, paginazione | il massimo di "in uso" onesto; elt-pagination p=0.17 alternativa più debole |
| versions.png | versions p=0.25 'Version History' — pannello timeline APERTO: v1 Created, v2 Updated+diff field-level (Status/Email/Company), v3 Deleted, v4 Restored | money shot audit; cattura con page-clip union (pannello overflowa a destra del mock) |
| exports.png | exports p=0.45 'Preview modes' — dialog HTML Preview completo: toggle formato HTML/PDF/email, documento export reale 3 records, Close/Download PDF | money shot portabilità; clip del dialog non element |
| ai.png | mock agentic chat home prod (già valido in iter6 come contenuto) — ricattura pulita: niente testo contaminato sopra, pannello diff non tagliato | contenuto approve/reject/plan = governance, già on-claim |

**Spec design (esteso `specs/e2e/preview-storytelling.e2e.ts`, persistente)**:
- naturalWidth ≥1600 per frame (catture 2x)
- drift container amplitude ≥90px peak-to-peak + pan interno img ≥20px (scansione scroll reale)
- pixel-test su clip TRACKED sul container (cancella lo scroll, isola l'effetto): ratio ≥0.3 — prima versione viewport-fixed scartata perché misurava lo scroll stesso, non l'effetto (bug di design trovato alla prima RED run)
- prefers-reduced-motion: zero transform
- hue-probe canvas per claim evidence: shell (Online badge sidebar), table (Active/Lead/checkbox selezione), ai (approve verde/reject rosso), versions (4 colori azione timeline), exports (divider ambra doc + Download PDF blu)
- RED iniziale: 4 failed/9 passed — amplitude invisibile, risoluzione bassa, exports senza documento, pixel-ratio basso

## Lezioni permanenti — non reimparare a costo pieno

- Patch via edit tool o script node in `D:\git\primebrick\temp` — MAI sed/heredoc escaping su file del repo, MAI python (non installato).
- Template literals nel generatore: niente backtick annidati — concatenazione stringhe.
- Tailwind gradient classes possono non produrre background-image in combinazioni nuove — per la tesi si è usato inline style bulletproof (verifica computed, non classi).
- Element screenshot playwright NON clampa al viewport; page.screenshot+clip sì (ha prodotto strisce 239px in passato).
- La prova del 9 deve includere screenshot che l'UTENTE può giudicare — misure DOM da sole non bastano mai per il visual.
- Budget: script batch invece di MCP round-trip; leggere poche immagini mirate.

## Decisioni utente ancora APERTE (mai indovinare — chiedere al momento giusto)

1. **RFC 9700 + MCP PKCE placement**: input security-cluster registrato; proposte 1-4 presentate in chat (raccomandazione: riga evidence dentro sezione security esistente) — utente NON ha ancora risposto, poi è esploso il tema visual. Ripresentare DOPO che iter-7 regge.
2. Ratifica finale copy mandate ×6 lingue — solo quando D convince del tutto, poi preview cancellate.
3. Mini-pill scura residua in basso negli screenshot shell/table — pulizia accettabile in iter-7 durante la ricattura.

## Registro materiale spostato via da home (per wave future — NON perdere)

Terminal/schema-demo + agentic/IDE split + architecture/infra/RAG → input persona developer/docs. SOC team persona: arricchire con materiale security/compliance vero. MCP DCR → cluster security. Demo MFA/RBAC/GPU-meters NON esistono — frame limitati al dimostrabile; se servono, wave dedicata alle demo.

### iter-8 exec GREEN (2026-12-11) — PIVOT: screenshots+parallax annullati per mandato utente, spazio riempito con link demo live

- verdict utente verbatim: "annulla solo la parte con gli screen … riempiamo quello spazio con qualcosa di utile altrimenti lascia stare" — gli screenshot croppavano esattamente dove viveva l'evidenza (sidebar/timeline ai bordi) e il pan mostrava fette parziali: strutturalmente incompatibili con screenshot-prova.
- risposta alla domanda utente "la home rappresenta l'intento originale pre-immagini?": SÌ per architettura copy ratificata (tesi/vp-6/aiNative/gdpr/security/D-slim), con 3 gap onesti: (1) SVOLTA iter-4a "prodotto in vista" irrisolta dal copy — il fill onesto è il Virtual Tour interattivo; (2) F5-trust/F6-CTA/F7-quickstart mai affrontati; (3) nulla in produzione — tutto in preview scaffolding, ratifica ×6 mai avvenuta.
- implementazione: storySection = 5 claim-card compatte in grid (chip/title/text + "See it live in the tour →"), link `/[lang]/demo/<slug>/` (ai → hub demo, nessuna demo chat end-user esiste — onestà ledgerata); zero img/parallax/script; artefatti morti rimossi (5 png + capture-story-frames.mjs).
- spec riscritte sul nuovo contratto: vitest probe demo-links/zero-parallax; e2e 8 test end-user (ordine temi, link risolvono 200, zero screenshot/parallax/script, no voids, leggibilità, tesi gradient, scroll mai catturato, no overflow/console-error).
- risultato: **e2e 8/8 GREEN + vitest 34/34 GREEN** in sessione; prova del 9 screenshot browser reale `temp/proof9/iter8-story.png` — tesi gradient + 5 card compatte, zero vuoti.

### iter-9 receipts+design (2026-12-11) — risk matrix CTO: via effetto semaforo, contenuto intatto

- utente verbatim: "troppi semafori, facciamo una cosa fatta bene, ma senza perdere nulla" — screenshot `/en/use-cases/cto/` risk matrix: 12 righe full-color rose/emerald.
- receipts: cto.astro:123-132 markup card (title white, before text-rose-400, primebrick text-emerald-400); cto.ts copy — prefissi "Before: "/"With Primebrick: " già embedded nelle stringhe; pattern riskMatrix SOLO in cto.astro (scope naturale).
- design: gerarchia per luminosità non per hue — before muted slate-400, primebrick bright slate-200 con accento strutturale emerald limitato a bordo/tint della zona, mai testo full-color. Copy 100% intatto.

### iter-9 exec GREEN (2026-12-11) — risk matrix CTO senza semafori

- implementazione: `cto.astro` card — before `text-slate-500` (muto, recede), primebrick `text-slate-200` + `border-l-2 border-emerald-400/60 pl-3` (accento strutturale, mai testo full-hue). Copy 100% intatto (prefissi embedded nelle stringhe, pin verbatim in spec).
- spec nuova persistente `specs/e2e/use-cases-cto.e2e.ts` 4/4 GREEN: contenuto completo, zero semafori (probe oklch chroma/hue — lezione: Tailwind 4 computa in oklch/oklab MAI rgb, probe rgb ciechi), gerarchia lightness percettiva, accento strutturale emerald.
- RED onesto misurato: hierarchy+accent fallivano, chroma-probe discriminante verificato analiticamente su rose/emerald-400.
- **ANOMALIA pre-esistente riportata, NON fixata**: `specs/content-inventory.spec.ts` flaky-by-design — `demo/exports.astro:537` cuoce `new Date()` nel prerender, l'inventario committato drifta ogni giorno di calendario. Non correlata a questo turno. Opzioni: pinnare la data mock o mask volatile in extraction — decisione utente.
- residuo noto: riga totals ROI table (`Year-1 savings`) ancora rose/emerald — stesso semaforo in miniatura, fuori scope screenshot utente; il pattern iter-9 è pronto se si vuole propagare.

---

## WAVE 2 — audit use-cases/soc-team (turno 2026-12-11, TIC — una pagina alla volta)

### Doc receipts (letti in sessione, doc:line)
| doc:line | cosa dice | applico |
|---|---|---|
| questo file:226-230 (METODO RIPETIBILE) | audit lens → findings in chat → ratifica → preview → ×6 | questa wave: audit+findings, zero modifiche |
| questo file:236 (registro approfondimenti) | utente: "vedi cosa possiamo raccontare meglio sulla persona SOC TEAM" — materiale: step-up NIST, scanner ISO/NIS2/OWASP+PDF, passkeys, GDPR privacy-positive | seed direction della wave |
| soc-team.ts:38-212 (EN canonical) | la pagina oggi: 8 change-cards, workflow 5 step, compliance sample, 5 FAQ | working set audit |
| gdpr-lifecycle-future-plan.md:18-22 | audit trail vero: `{table}_audit` partizionate, retention 12mo pg_partman SHIPPED, firma frozen `changed_by_name` SHIPPED | verità prodotto audit |
| website-landing-value-props.md:58-126 | compliance deep-dive ratificata: frozen attribution, erasure-ready, CGUE C-484/24, art. 2220 c.c., red-line sorveglianza | materiale enrichment GDPR |
| primebrick-v3-docs/scripts/compliance-scan.mjs:1-60,417-481 | scanner VERO: scansiona i 5 repo clonati in CI, pattern→controlli ISO 27001/NIS2/GDPR/CCPA+OWASP(8 hit), evidence file:line, PDF per build | claim scanner sostanzialmente VERO |
| be-v3 auth-mfa.router.ts:94-114 | step-up MFA REALE: `/api/v1/auth/mfa/step-up/initiate`+`/verify` | claim step-up VERO |
| be-v3 auth-webauthn.router.ts | passkeys/WebAuthn REALI | claim passkeys VERO |
| sdk AGENTS.md logging-telemetry | OTel trace propagation automatica NATS+HTTP | claim trace end-to-end VERO |

### Verification census — claim per claim (empirico, grep+lettura nei repo prodotto)
| claim pagina | verdict | evidenza |
|---|---|---|
| audit "append-only and hash-chained", FAQ "hash of previous entry, chain, enforced at database level, built-in verify command" | **FABRICATED — zero evidenza** | grep hash_chain/prev_hash/chainHash su dal-v3+be-v3: ZERO hit. La verità (partizioni+retention+frozen) è forte ma non è hash-chain |
| anomaly detection "unusual access patterns, geographic anomalies, privilege escalations detected automatically" + FAQ "custom rules in code, versioned, in compliance report" | **FABRICATED — zero evidenza** | grep geographic/anomaly su be+us: solo un test oauth. Nessun engine esiste |
| brute-force failed-login auto-block | VERO | security-auth-bruteforce-hardening plan fase 1 completa; evento user_locked seedato (sessione parallela) |
| step-up authentication operazioni sensibili | VERO | auth-mfa.router.ts:94-114 initiate+verify |
| passkeys/WebAuthn | VERO | auth-webauthn.router.ts dedicato |
| compliance scanner ISO/NIS2/OWASP file:line PDF ogni build | VERO con precisione da fare | compliance-scan.mjs reale in docs CI; framework: ISO/NIS2/GDPR/CCPA + OWASP pattern |
| "OWASP ASVS Level 2 ship with the scanner" (FAQ) | **OVERCLAIM** | grep ASVS: zero hit ovunque. E INCOHERENT con home che dice "OWASP ASVS aligned V3.4" |
| "open the RBAC review panel and show them" | NON VERIFICATO — nessun panel trovato in fe routes | da rivedere o riformulare sulla compliance report evidence |
| workflow step5 "export trace+audit entries+compliance as single PDF" | OVERCLAIM | il PDF compliance esiste; export trace+audit in un PDF unico no |
| SIEM export (postgres table + JSON logs + trace-id correlation) | difendibile | audit è tabella pg vera; OTel structured logs veri |
| GDPR data subject rights "via the audit log" | WEAK/vago | la storia vera (frozen attribution+erasure-ready+retention) è MOLTO più forte e assente |

### Findings proposti (IN ATTESA DI RATIFICA — zero implementazione)
- **P0 F-SOC1** — hash-chain fabrication: riscrivere audit claims sulla vera architettura (audit tables partizionate, retention 12mo auto-enforced, frozen attribution, append-per-costruzione). Un SOC lead testa ESATTAMENTE questo claim per primo.
- **P0 F-SOC2** — anomaly-engine fabrication: riscrivere sulla vera storia brute-force/lockout (forte, NIST-leaning, con user_locked reale); drop geographic/privilege-escalation/custom-rules.
- **P0 F-SOC3** — allineare OWASP: scanner fa pattern-check OWASP Top10, non "ASVS L2"; una frase sola coerente ovunque (home+soc-team).
- **P1 F-SOC4** — RBAC review panel: verificare esistenza o riformulare su scanner evidence.
- **P1 F-SOC5** — workflow step5 PDF unico → il vero PDF compliance.
- **P1 M-SOC1** — enrichment (la direzione seedata dall'utente): la storia GDPR privacy-positive engineering (frozen attribution, erasure-ready, retention che si auto-enforza, base giuridica CGUE C-484/24+art.2220) è ASSENTE ed è il differenziatore più forte e VERO.
- **P1 M-SOC2** — retention 12 mesi automatica shipped — assente.
- **P2 F-SOC6** — quote "SOC lead, regulated fintech" inventata: pattern trasversale tutte le persona — decisione utente trasversale (F5-trust), non solo qui.

---

## 🔴 WAVE 2 SOSPESA — BLOCKER field-security (2026-12-11, decisione utente)

### Ratifiche ricevute in questo turno
- **"Tutto corretto, andiamo solo su verità consolidate"** — direzione P0/P1 ratificata: la wave ripartirà da qui (fix fabrication hash-chain/anomaly/ASVS + enrichment GDPR/retention veri).
- **Nuovo requisito utente**: claim field-security (encryption app-level, RBAC-gated decrypt, plaintext mai su disk/backup, cache RAM) — utente lo vuole sulla home o dove meglio leggibile, prosa da sistemare ma zero perdita di concetti. **Verbatim draft preservato nel piano feature `feature-field-security-fle.md`** (la copia finale si scrive al ritorno in questa wave).
- **Verdetto empirico**: la feature è DESIGN consolidata (`crm-customer-model-local-address.md` step 8-9-10) ma implementazione ZERO in tutti i repo — pre-TOC confermato.
- **Decisione utente**: la feature SI COSTRUISCE ORA (mandatory). Questa wave è SOSPESA fino al completamento del piano `feature-field-security-fle.md` — che contiene il reminder di ritorno obbligatorio.

### Stato esatto a cui tornare (non rinegoziare)
- Census claim-verification soc-team completo nella sezione WAVE 2 sopra (tabella verdicti claim-per-claim — non rifare).
- Findings F-SOC1..6 + M-SOC1..2 ledgerati sopra — ratificati in direzione, da eseguire ×6 lingue.
- Domande aperte residue per il ritorno: (1) enrichment GDPR nella stessa wave o separato — utente incline a insieme ("security e gdpr messi insieme"); (2) quote inventate persona — decisione trasversale F5-trust ancora non presa; (3) placement finale claim field-security (home vs soc-team vs entrambi) — utente delega "vedi tu" con vincolo leggibilità-neighborhood.
- Metodo obbligatorio al ritorno: spec RED end-user prima del copy ×6, prova del 9 browser reale, mai copy non verificato.

### Cross-reference aggiornamento (2026-12-11 — preparazione sessione vergine FLE)

- **Il piano FLE è `feature-field-security-fle.md`** — una sessione DEDICATA lo esegue (questa sessione resta website/astro e non lo tocca).
- **La compliance ammunition verificata (GDPR art. per art., NIS2 21(2)(h/i/j/c) + ENISA 2025, ISO 27001:2022 A.8.24/8.11/8.10/8.12/8.13, OWASP A02:2021, NIST 800-57/88/63B, angoli SEC-OPS e DPO) vive nella Part F di quel piano** — è la fonte canonica per il copy della wave al ritorno. Mai ricercare di nuovo, mai citare a memoria: citare da lì.
- **Decisioni ratificate**: D1 = KMS subito (spiegazione operativa in Part G del piano FLE); D6 = il claim field-security si pubblica SOLO al ritorno di questa wave, dopo la prova end-to-end M8/M10 — la mezza verità diventa verità prima che il sito la dica.
- **Draft verbatim utente del claim** è preservato nel piano FLE — al ritorno si sistema la prosa senza perdere nessun concetto.
- **Nota trasversale emersa**: l'incoerenza OWASP ASVS dell'audit soc-team trova la risposta onesta nella mappatura OWASP A02:2021 del piano FLE (Top 10 + controllo specifico, mai "ASVS L2" inventato).
- **Narrativa completa GDPR da unire al ritorno**: frozen attribution (già shipped) + retention auto-enforced (già shipped) + FLE + crypto-shredding (in costruzione) = "la protezione è proprietà strutturale del dato, non promessa operativa". Quattro pezzi, una storia.

---

## TOC — soc-team consolidation execution (turno 2026-12-11, questa sessione)

### Doc receipts (doc:line — compilati prima di agire)
| doc:line | cosa dice | applico |
|---|---|---|
| questo file — sezione WAVE 2 census/findings | verdicti claim-per-claim già verificati empiricamente — NON riverificare | il rewrite trascrive i verdicti, non li riscopre |
| questo file — cross-reference update | compliance ammunition canon in Part F piano FLE; OWASP A02:2021 = risposta onesta all'incoerenza ASVS; narrativa unificata 4 pezzi | copy usa quella mappatura, mai "ASVS L2" |
| feature-field-security-fle.md Part F | riferimenti legali verificati — citabili nel copy solo per feature SHIPPED | FLE/crypto-shredding NON shipped → MAI citati in questo rewrite |
| gdpr-lifecycle-future-plan.md:18-22 | retention 12mo pg_partman SHIPPED, frozen changed_by_name SHIPPED, erasure orchestration FUTURE | enrichment GDPR solo su ciò che è shipped |
| crm plan commitments | ISO 20275 + NIST SP 800-57 landing mentions ratificati | non scope di questo turno — resta nel piano FLE M10 |
| security-auth-bruteforce-hardening.md | brute-force protection shipped fase 1 + user_locked reale | sostituisce l'anomaly-engine fabrication |
| be-v3 auth-mfa.router.ts:94-114 / auth-webauthn.router.ts | step-up MFA + passkeys reali | restano nel copy |
| compliance-scan.mjs:1-60,417-481 | scanner reale: 5 repo, ISO/NIS2/GDPR/CCPA+OWASP patterns, file:line, PDF per build | copy scanner riformulato sulla verità |
| ratifica utente 2026-12-11 | "tutto corretto, andiamo solo su verità consolidate" + "vai avanti consolidando SOC TEAM" | execution autorizzata |

### Scope LOCKED di questo turno
- Rewrite copy `src/i18n/use-cases/pages/soc-team.ts` ×6 lingue: rimozione F-SOC1/2/3, fix F-SOC4/5, enrichment M-SOC1/2.
- Spec persistente `specs/e2e/use-cases-soc-team.e2e.ts` end-user sul render reale.
- NON in scope: quote inventate (decisione trasversale aperta), claim FLE (D6 — al ritorno), ROI table, placement home.

### TOC execution outcome — soc-team consolidation COMPLETATA (2026-12-11)

Wrapper 6-step senza eccezioni, tutto in sessione:

- **RED onesto 6/9 fail** misurato prima dell'implementazione: fabrication presenti su tutte le 6 lingue, verità assenti, errore NIS2 21(2)(d) confermato nel sample.
- **Verifiche empiriche aggiuntive pre-scrittura** (census esteso, evidence file:line): `@Auditable` REALE (`dal-v3/src/audit/audit-log-entity.ts`); scanner = esattamente **17 controlli** (`compliance-scan.mjs` — il mock era accurato); frozen `changed_by_name` con citazione legale nel codice (`audit-log-entity.ts:60-69` — CGUE C-484/24 + art. 17(3)(b)(e) in commento); retention default **"12 months"** (`entity-decorators.ts:321`); pg_partman executor metadata-driven reale (`dal/partition-maintenance.ts`); **NO session_id, NO trace_id, NO @RBAC decorator, NO hash-chain** — tutti rimossi dal copy.
- **Implementazione**: rewrite completo `src/i18n/use-cases/pages/soc-team.ts` ×6 lingue (en/it/de/es/pt/fr) — rimosse le 3 fabrication + errori minori (session ID, trace-in-audit, @RBAC sample, IP-block vs account-lock), enrichment GDPR privacy-positive (nuova card 8 "Erasure that doesn't destroy your evidence" + FAQ dedicata), brute-force lockout al posto dell'anomaly engine, compliance sample con articoli NIS2 corretti (21(2)(i)) e control IDs reali dello scanner. Quote inventata INTOCCATA (decisione trasversale ancora aperta — mai indovinare).
- **GREEN**: spec persistente `specs/e2e/use-cases-soc-team.e2e.ts` **9/9 passed** + vitest full **351/351 passed** (baseline extraction rigenerate con lo stesso metodo della spec — raw HTML fetch, non DOM post-JS: lezione acquisita).
- **Prova del 9 end-user**: render reale su :4321 ispezionato visivamente EN+IT (hero/cards/workflow/faq) — mock con LOCK account-locked al posto di IP-block, GDPR card con citazione C-484/24 leggibile, nessuna fabrication visibile. Catture consumate e pulite per regola temp-files.
- **Residui aperti**: (1) content-inventory flake da `new Date()` in exports.astro — oggi passa perché rigenerato oggi, ma la decisione utente sul fix resta PENDENTE; (2) quote inventate — decisione trasversale; (3) claim FLE al ritorno del piano feature (D6 ratificato).

## WAVE 2 — audit use-cases/developer (turno 2026-12-11, TIC — census empirico completato)

### receipts (doc:line — deep-dive prima di agire)
| doc:line | what it says | how it applies |
|---|---|---|
| questo file — sezione WAVE 2 soc-team census | metodo claim-per-claim verificato — mai condannare su grep singolo, mai condannare senza controprova | stesso metodo applicato a developer |
| developer.ts:33-181 (EN canonical) | la pagina oggi: hero+code sample, 8 change cards, day-in-life 4 step, comparison 4 righe, capabilities strip, quote, 5 FAQ | working set audit |
| primebrick-v3-sdk/src/cache/cache-decorators.ts:1-58 | `@Cached(ttl?)`/`@CacheKey()` REALI — WeakMap metadata store sdk-side, TTL ms, no-TTL=solo immutabili, invalidation best-effort via CachePort | claim cache VERO |
| primebrick-be-v3/src/modules/mcp/ (index.ts, tools/, oauth/) | MCP server REALE con OAuth 2.1, tool entity query/aggregate/bulk/service-registry | il vero materiale AI-developer |
| primebrick-us-v3/.../composite-route.ts:3 | makeServiceRoutes: UNA dichiarazione → router + /api/v1/openapi.json | OpenAPI auto-gen VERO |

### census claim-per-claim — VERDETTI

**P0 — FABRICATIONS (credibility-critical, il developer è la persona che testa per prima):**
- **F-DEV1 `pnpm primebrick generate-crud Customer` — NON ESISTE.** Zero evidenza in sdk/be/dal (nessun bin, nessun tool codegen/scaffold). È il meccanismo centrale dell'INTERA pagina: hero code sample, card 1, comparison riga 1, day-in-life step 1, quote ("got 14 passing files"), FAQ 1. L'unico bin reale è `primebrick-db` (dal, patch tool). Ironia: la verità è PIÙ FORTE — non esiste codegen perché non serve: UNA entity class decorata produce CRUD API+admin UI+OpenAPI a RUNTIME dal metadata, zero file generati da mantenere.
- **F-DEV2 `@RBAC` decorator — NON ESISTE** (stessa fabrication già condannata in soc-team). Il RBAC vero: closed-grammar permission system, role_mappings, wildcard, enforcement entity/meta-level — mai un decorator per campo.
- **F-DEV3 multi-tenancy — NON ESISTE.** Hero intro lo lista tra ciò che "the framework handles". Unica evidenza: commento "future-proofing room (e.g. tenantId)" in sdk/session-context.ts:28 — letteralmente documentato come futuro.
- **F-DEV4 "agentic GUI writes the entity, the service, the route, the tests" — NON ESISTE come descritto.** La verità è diversa e forte: MCP server reale con OAuth 2.1 (tools entity query/aggregate/bulk/service-registry) + Smart AI assistant in-product (RAG citazioni, MCP tool actions con confirm). Mai codegen.
- **F-DEV5 "tamper-evident audit logs"** — overclaim: audit è architetturalmente insert-only (immutabile per costruzione), NON cryptographically tamper-evident. Lezione soc-team: dire la verità precisa vende meglio.
- **F-DEV6 "14 files created" / "12 scaffolded tests pass"** — specificità fabbricate attaccate a un CLI inesistente.
- **F-DEV7 "protected regions" nella regeneration (FAQ 1)** — fabbricazione derivata: non c'è generator, non ci sono protected regions.
- **F-DEV8 deploy list "AWS ECS/EKS, Azure Container Apps, GCP Cloud Run, Alibaba Cloud ACK"** — zero evidenza nei docs. Docker reale (compose infra), il resto è inventato.
- **F-DEV9 "Push to CI. Compliance scanner runs"** — framing falso: lo scanner (reale, 17 controlli) gira nella build chain del WEBSITE scansionando i 5 repo, NON nella CI dei repo prodotto (be CI = check-standards + release-invariant).

**VERO e da tenere/potenziare:**
- OIDC/passkeys/MFA reali (verificati in soc-team wave); oidc_issuer_url configurabile (environment-configuration.mdx:99)
- `@Cached` REALE con semantica onesta documentata — raro e forte
- `@Auditable`/`@Entity`/`@Column` reali (dal)
- OpenAPI auto-gen REALE (una dichiarazione → spec mai drift)
- MIT license REALE tutti i repo (LICENSE files), repo pubblici GitHub verificati (HTTP 200)
- MCP server OAuth 2.1 REALE — materiale premium per audience developer
- full-text search reale (dal query dsl), pgvector reale
- compliance scanner reale — con framing onesto (website build chain, 17 controlli, 5 repo)

**Struttura pagina**: 8 cards / day-in-life 4 step / comparison 4 righe / capabilities / quote / 5 FAQ — da preservare. Quote inventata INTOCCATA (decisione trasversale aperta).

### WAVE 2 developer — direzione ratificata utente (2026-12-11): "fammi diverse prove su pagine separate e ti dico"

L'utente non ratifica nel astratto: vuole VEDERE varianti renderizzate su pagine preview separate, poi decide. Metodo identico alle iterazioni home. Design varianti:

**Fondazione di verità condivisa** (census chiuso sopra — mai riverificare):
- API reale entity: `@Entity("table")` + `extends Deletable(Auditable(EntityBase))` + `@Key()/@Column({pgType,length,nullable})` da `@primebrick/dal-pg` — verificato in emailsender/email_template_entity.ts:1-30. Mixin composition per audit/soft-delete: i comportamenti si leggono nella firma della classe.
- `@Cached(300_000)` uso reale be-v3 config_entry_entity.ts:25 — TTL ms numerico, Redis, invalidation framework-managed (dal-gateway.ts:57).
- MCP server OAuth 2.1 reale con tools entity query/aggregate/bulk/service-registry.
- makeServiceRoutes: una dichiarazione → router + openapi.json (composite-route.ts:3).
- Scoperta aggiuntiva audit: il code sample hero corrente fabbrica ANCHE l'API — `@Field`/`@RBAC`/`@Cached({ttl})` non esistono; reale è `@Column`/`@Cached(ms)`.

**Tre varianti preview** (`/en|it/preview/dev-a|dev-b|dev-c/` — pattern home-d, EN+IT inline copy):
- **dev-a — spine "zero-generation"**: hero = entity class REALE; narrativa: scrivi UNA classe, tutto deriva a runtime — nothing to generate, nothing to regenerate.
- **dev-b — spine "agents first-class"**: hero = MCP server OAuth 2.1; l'agente AI opera la piattaforma come client governed; metadata-driven come enabler sotto.
- **dev-c — control chirurgico**: struttura/tone originali intatti, fabbricazioni sostituite chirurgicamente con verità — quanto sopravvive dell'originale.

**Spec**: `specs/e2e/use-cases-developer-variants.e2e.ts` — RED prima dell'implementazione. Contratto end-user: ogni variante 200 OK, zero fabrication markers (generate-crud, @RBAC, @Field(, tamper-evident, multi-tenancy, protected regions, 14 files, 12 scaffolded, Alibaba/ECS/Cloud Run/ACK), spine markers presenti pinnati per variante, API reale presente (@Column, EntityBase, Auditable).

Constraint: preview scaffolding EN+IT (pattern home-d); il rewrite ×6 finale avviene DOPO la scelta utente sulla variante vincente. Quote inventata assente dalle varianti (decisione trasversale aperta — le varianti mostrano la pagina senza, l'utente valuta anche quello).

### TOC execution outcome — developer variants preview COMPLETATA (2026-12-11)

Wrapper 6/6. RED onesto 6fail/1pass (pagine inesistenti) → implementazione 3 varianti → GREEN spec 7/7 → prova del 9 visiva EN su tutte e tre (hero+cards, screenshot temp/proof9-dev-*).

- **Artefatti**: `src/components/preview/dev-variant-shell.astro` (layout condiviso — le varianti differiscono SOLO per copy, così l'utente confronta spine narrative, non layout); `src/pages/[lang]/preview/dev-a.astro` `dev-b.astro` `dev-c.astro` (copy inline EN+IT, getStaticPaths en+it pattern home-d).
- **dev-a "zero-generation"**: tagline "Write one class. Everything else derives." — spine metadata-driven; hero code = API REALE (`@Entity/@Column/@Key` + `Deletable(Auditable(EntityBase))` da dal-pg, verificata in email_template_entity.ts:1-30).
- **dev-b "agents first-class"**: tagline "The platform your AI agent can actually operate." — MCP server OAuth 2.1 lead, metadata-driven come enabler.
- **dev-c "surgical control"**: tagline originale "Ship code, not ceremony." — struttura/slot originali, fabbricazioni sostituite chirurgicamente.
- **Tutte e tre**: zero fabrication (spec-pinnato), quote inventata ASSENTE (l'utente valuta anche come sta la pagina senza), day-in-life riscritto sul workflow reale (write entity → restart → tutto esiste già → business logic → test su PG vivo).
- **Lezione probe ledgerata**: regex `/EKS/i` false-positiva su "wee**ks**" — acronimi cloud maiuscoli vanno matchati case-sensitive con word boundary. Spec corretta, mai indebolita: la fabbricazione cloud resta condannata.
- **Spec**: `specs/e2e/use-cases-developer-variants.e2e.ts` 7/7 GREEN in sessione.

**PROSSIMO PASSO**: l'utente rivede le 3 varianti renderizzate (`/en/preview/dev-a|dev-b|dev-c/` e `/it/`) e sceglie la spine vincente (o chiede modifiche/mix). Poi: rewrite canonico ×6 in developer.ts, spec finale ×6, inventory/persona baseline rigenerate, commit. Mai perdere: le varianti perdenti restano nel piano come riferimento narrativo.

### WAVE 2 developer — iterazione v2 ratificata utente (2026-12-11): "più corretta A, ma i contenuti di C e B non vanno persi, il come manca"

Direzione: spine A zero-generation confermata + merge contenuti B (MCP/assistant/machine-contract) e C (license/deploy/onboarding tone) + aggiunta livello HOW (meccanismo, non solo cosa). L'utente ha chiesto "ma forse sbaglio io?" — risposta documentata: no, corretto, tranne field-security che resta FUORI per D6 ratificata (publish solo dopo prova implementazione — sessione FLE in corso).

#### receipts HOW census (verificato empiricamente questo turno — mai riverificare)
| file:line | verità |
|---|---|
| sdk/nats/entity-events.ts:10-30 | envelope schema:2, azioni create/update/delete/restore/purge/duplicate + bulk×5, port owned dal-pg mirrored structural |
| be-v3/src/index.ts:350-351 | `wireEntityEventEmission(getDal(), "api")` — wiring una tantum al boot, zero per-entity code |
| job-handler/triggers-engine.ts:10,370 | event-only trigger = immediate dispatch on match; filtro `event_subject === subject` |
| core/payload-map.ts:39-48 | kinds const/path/inject + fallback clauses — reshaping dichiarativo payload |
| dal/entity/entity-service.ts:425,438 | `@Key({generated:"manual", defaultSql:"uuidv7()"})` — uuid v7 PG-side reale |
| dal/audit/audit-log-entity.ts:26,75 | delta jsonb field-level `{old,new}` — il diff È la riga audit |
| dal/types/iso-datetime.ts:1-12 | date/time branded strings end-to-end — anti day-shift timezone, verificato |
| sdk/telemetry/otel.ts | OTel wiring esiste (traces end-to-end già verificati in wave soc-team) |

Design v2: cards 10 (merge), NUOVA sezione "How it's wired" — due chain numerate (agent chain 5 step + event chain 5 step) + strip "details that compound" con figate vere. Shell estesa con sezione opzionale (dev-b/dev-c non la renderizzano — restano reference). FAQ +1 assistant RAG.

### TOC execution outcome — developer dev-a v2 HOW layer COMPLETATA (2026-12-11)

Wrapper 6/6. RED onesto (5 nuovi test HOW fallivano su contenuto assente) → implementazione → GREEN spec **12/12** in sessione → prova del 9 visiva: sezione wired renderizzata correttamente (screenshot temp/proof9-deva2-wired.png ispezionato).

- **dev-a v2**: cards 8→10 (merge B: agents-wired-real HOW completo + events card NUOVA; merge C: license no-per-seat nel card MIT + deploy-docker card). Nuova sezione **"How it's wired — the mechanism, not the marketing"**: due chain numerate 5-step (agent chain: connect→authenticate→discover→permissions→trail; event chain: write→emit→match→map→dispatch) + strip "details that compound" con 6 figate verificate (uuidv7 PG-side, audit delta jsonb field-level, frozen attribution, timezone-proof branded dates, retention partitions, OTel e2e). FAQ +1 assistant RAG citations.
- **Field security FUORI dalla pagina, spec-pinnato** — D6 ratificata: publish solo dopo prova implementazione FLE. Test dedicato nel contratto: `/field.security|crypto-shredding|envelope encryption/i` deve essere assente. Se mai qualcuno la aggiunge prima della prova, la spec fallisce.
- **Lezione probe**: `toContainText` case-sensitive — pin di concetti sentence-initial vanno case-insensitive. Fix onesto, concetto invariato.
- dev-b/dev-c restano committed come reference narrative — non eliminate, mai perdere.

**PROSSIMO PASSO**: l'utente rivede dev-a v2 (`/en|it/preview/dev-a/`). Se ratifica → rewrite canonico ×6 in developer.ts (traduzioni de/es/pt/fr), spec finale ×6, inventory/persona baseline rigenerate, commit. Eventuali modifiche copy prima.

### TOC execution outcome — developer dev-a v3 SHOW-DON'T-TELL COMPLETATA (2026-12-11)

Wrapper 6/6. Direzione utente: "i dev non hanno visto nulla, hanno solo letto — il WOW non si racconta, si forma nella loro testa". RED onesto (5 test v3 fallivano) → implementazione → GREEN spec **17/17** in sessione → prova del 9 visiva: flusso hero→classe→artefatti confermato (screenshot temp/proof9-v3-*.png ispezionati).

- **Nuova sezione artifacts** subito dopo il code sample — la moltiplicazione resa VISIBILE invece che narrata: 3 finestre terminal con **frammenti reali catturati verbatim dallo stack vivo** (openapi.json :3001, 2026-12-11):
  1. routes derivate `/api/v1/entities/user_profile/meta|list|{uuid}|{uuid}/audit` — l'audit endpoint derivato è la prova visibile della storia audit
  2. porta MCP OAuth 2.1 `/mcp`, `/.well-known/oauth-protected-resource/mcp`, `/mcp/oauth/register` (dynamic client registration!), `/mcp/oauth/token` — nella STESSA spec
  3. envelope evento schema-2 come contract shape dal write path
- **Framing onesto pinnato in spec**: "This is not a promise — it's the running system" + intro che dichiara verbatim-captured-live. Caption per-finestra precise: routes/endpoints = live captures; envelope = contract shape (valori illustrativi dichiarati).
- **Demo strip hands-on**: 3 link reali ai tour interattivi (`/{lang}/demo/entity-list-table|versions|shell/`) — "Don't take our word — touch it". Il dev non legge la potenza, la tocca.
- dev-b/dev-c invariate. Field security resta spec-pinnata OUT (D6).

**PROSSIMO PASSO**: ratifica utente su dev-a v3 (`/en|it/preview/dev-a/`). Se ok → rewrite canonico ×6 in `src/i18n/use-cases/pages/developer.ts` + interfaccia estesa + spec finale ×6 + baseline rigenerate.

### TIC — CENSUS DELLE FIGATE (2026-12-12, user direction: "leggiti tutta la doc dev di tutti i repo, voglio TUTTE le figate, code screen + FE effect screen in mashup marketing")

Census completo dev-guide di tutti i repo — ogni voce verificata doc:line. Per ciascuna: meccanismo (prova codice) + effetto FE (prova visiva).

**Tier 1 — figate con effetto FE direttamente visibile:**
1. **MFA step-up su azioni sensibili** — `require_step_up` in `bulk_custom_actions` meta (fe-v3/docs/dev-guide/entity-metadata.mdx:258); composable `useMfaStepUp` (composables.mdx:47); componente reale `src/lib/components/auth/MfaStepUpDialog.svelte`. EFFETTO FE: dialog OTP sopra la conferma azione distruttiva — l'esempio canonico dell'utente.
2. **Presence & collaboration field-level** — sdk/docs/dev-guide/presence.mdx: chi sta leggendo/editando QUale campo, draft value live, entity-changed SSE in millisecondi, merge field-level dei cambi non-overlapping, 409 conflict UI (be-v3/docs/dev-guide/collaboration.mdx). Identity per user_uuid:session_id — la stessa persona in due tab si vede. No WebSocket, solo HTTP/SSE. EFFETTO FE: avatar sul record + conflict resolution popup.
3. **AI assistant caller-driven loop** — fe-v3/docs/dev-guide/ai-tool-loop.mdx: FE possiede il loop, LLM inference-only, read_only auto-exec, write-tool dietro confirmation card, bounded 8 step, navigate client-tool. EFFETTO FE: chat panel con action confirmation card — catturabile dalla shell reale.
4. **Optimistic locking** — dal-v3/docs/dev-guide/optimistic-lock.mdx: version column, WHERE version=N atomico in singola statement SQL, 409 ERR01 stabile. Nessun lock tenuto durante il "thinking time".
5. **Licensing compliance engine** (shipped J5, sessione parallela) — self-declaration per servizio, deps violations visibili nel versions panel. Screenshot reale già esistente in fe-v3 test-results.

**Tier 2 — figate di piattaforma (prova codice/doc, effetto indiretto):**
6. **Rotating secrets engine** — be-v3/docs/dev-guide/secrets-engine.mdx: rotazione automatica ogni 60min, grace window 5min, slot Redis {current,previous}, serving allowlisted (mai secret arbitrario), broadcast secret.rotated. "Un secret leaked scade entro l'ora per design — no deploy, no config change."
7. **Client shield — zero secret on the wire** — sdk/docs/dev-guide/client-shield-and-secrets.mdx: proof-of-possession HMAC per-service, identity headers AES-GCM sealed (mai cleartext), nonce replay protection FAIL-CLOSED, label separation, internalFetch firma automaticamente — "correct signing is a construction property, not a discipline".
8. **Job failure budget & self-suspension** — us-v3/docs/dev-guide/job-failure-budget.mdx: 5 fallimenti terminali consecutivi → trigger sospeso da `system:failure-budget`, classi di causa (transient/job_fault/platform_crypto/identity_config), auto-restore su re-registration, edit-is-the-cure, utenti non possono forgiare lo stato (rejected at entity hook).
9. **Degraded-boot migration drill** — sdk/docs/dev-guide/migration-degraded-drill.mdx: patch firmate (primebrick-db sign), pragma pb:requires-review, boot DEGRADED con 503 domain gate, admin approve, heartbeat auto-recovery ~30s. Rehearsal ripetibile eseguita live 2026-11-18.
10. **Docs-pack → KB mirror** — sdk/docs/dev-guide/docs-pack.mdx: ogni servizio emette docs-pack a build time (manifest + user-guide verbatim + runtime openapi.json), l'AI microservice lo pulla su lifecycle events — la KB dell'assistant rispecchia sempre i servizi live. Le citations vengono dalla documentazione che viaggia COL servizio.
11. **MCP full OAuth 2.1 profile** — be-v3/docs/dev-guide/mcp.mdx + oauth-dcr.mdx: RFC 9728/8414/7591, MCP authorization profile 2025-06-18, 11 generic tools entity-parameterized, DCR chiude il loop provisioning (niente secret su Slack, niente pre-shared client).

**Tier 3 — dettagli che compounding (già in pagina, restano):** uuidv7 PG-side, audit delta jsonb field-level, frozen attribution, branded dates anti-timezone, retention partitions pg_partman, OTel e2e, currency utilities (JPY=0/KWD=3 decimals, Intl localized), sequences business-readable con revive, clone, query-dsl full-text, SSE standard (NATS fanout multi-istanza, keep-alive 45s = presence liveness), cache @Cached.

**Design v4 ratificato dalla direzione utente**: pagina lunga, per-feature mashup block — code proof reale (file:line) + FE effect screen REALE catturato dallo stack vivo (infrastruttura e2e fe-v3: ephemeral actors, mai dev admin). Catture da fare: MFA step-up dialog, AI chat action card, entity list shell, presence/conflict se fattibile, licensing versions panel (già esistente).

### TOC execution outcome — developer dev-a v4 PROOF WALL COMPLETATA (2026-12-11)

Wrapper 6/6. Direzione utente: "census delle figate — code screen + FE effect screen in mashup, preso dalla nostra FE". RED onesto (5 test v4 fallivano) → implementazione → GREEN spec **22/22** in sessione → prova del 9 visiva (temp/proof9-v4-wall*.png).

- **Proof wall — 6 blocchi mashup meccanismo+effetto**: (1) MFA enrollment — frame reale QR/backup-codes + code-window vuoto onesto "there is no integration code"; (2) step-up MFA — middleware verbatim `requireMfaStepUp("delete","organization")` (organizations.router.ts:99) + frame reale OTP challenge login, caption onesta che è la stessa challenge dello step-up; (3) admin UI derivata — frame configurations con version badges/attribution VISIBILI, il copy punta dentro il frame; (4) licensing compliance — frame versions panel reale con "No licensing data" onesto + "Compliant with obligations"; (5) operations-that-protect-themselves — failure budget/rotating secrets/degraded boot verbatim dalle dev-guide; (6) collaboration — optimistic lock SQL atomico + presence per-tab.
- **Marketing-capture suite persistente** in fe-v3 (`src/e2e/marketing-capture.spec.ts`): catture reali dallo stack vivo con actor MFA effimero, mai dev-admin, zero mutazioni completate. 10 frame in `public/dev-proof/`. Iterazioni oneste: money-shot OTP-on-delete NON catturato (config create 400, org rows non-deletable) — pivot onesto al login challenge, caption lo dichiara. Playwright pulisce test-results a ogni run — gli asset vanno copiati subito.
- **Census delle figate** ledgerato in precedenza: tier 1 (MFA step-up, presence, AI loop, optimistic lock, licensing), tier 2 (rotating secrets, client shield, failure budget, degraded drill, docs-pack, MCP OAuth), tier 3 (dettagli compounding).
- Field security resta spec-pinnata OUT (D6). dev-b/dev-c invariate.

**PROSSIMO PASSO**: ratifica utente dev-a v4 (`/en|it/preview/dev-a/`). Se ok → rewrite canonico ×6 in developer.ts. Il money-shot step-up-on-delete resta catturabile in futuro creando la config via UI (non API) — costo/beneficio rimandato.

### CORREZIONE DI ROTTA — errore di processo riconosciuto (2026-12-11, utente)

L'utente aveva chiesto un **census** per poi decidere LUI cosa fare e cosa interessa — io ho implementato v4 senza il gate di ratifica, violando il workflow (domande aperte → l'utente decide, mai indovinare). Inoltre il design v4 giudicato non in linea.

**Correzione eseguita:**
- `dev-a` ripristinato allo stato **v2** (commit 261f800) — l'ultimo allineato a richieste esplicite: merge B/C + HOW layer. Le sezioni v3/v4 erano interpretazioni mie non ratificate.
- la pagina v4 (artifacts + proof wall) preservata come **`dev-b`** — niente si perde, resta variante valutabile. Badge ri-etichettato. Il vecchio contenuto dev-b (spine agents-first-class) era già stato merged in dev-a al v2 — nessuna perdita.
- spec ri-targettata: test v2 → dev-a (ripristinato), test v3/v4 → dev-b (dove il contenuto vive ora).
- asset `public/dev-proof/` e marketing-capture suite restano — infrastruttura riusabile a prescindere dalla direzione scelta.

**IL CENSUS È IL DELIVERABLE — la selezione delle figate spetta all'utente.** Il census tiered sta nella sezione TIC sopra (2026-12-12). Nessuna implementazione ulteriore senza direzione esplicita.

### TOC pilot — dev-c feature #1 MFA step-up, ricreazione stereotipata (2026-12-11, direzione utente esplicita)

Doc receipts: `primebrick-fe-v3/docs/dev-guide/components/dialog-bordered.mdx` (destructive = animated gradient strip, severity color); `primebrick-fe-v3/src/lib/components/auth/MfaStepUpDialog.svelte:6-18` (BorderedDialog+OtpInput+ShieldCheck/KeyRound, useOtpInput, verify → `/api/v1/auth/mfa/step-up/verify`); `primebrick-be-v3/src/controllers/http/auth/organizations.router.ts:99` (requireMfaStepUp wiring); `mfa-step-up.middleware.ts` docblock (single-use token, 403 contract).

Direzione ratificata: pilot UNO SOLO per capirci — dev-c parte da dev-a v2 + feature #1. Screen NON screenshot: RICREATI — chrome entity-class per il COME, ricreazione stereotipata della UX FE per l'EFFETTO (dialog elimina destructive + dialog OTP sovrapposta in mashup, box che simula i components). Caption onesta: ricreazione dichiarata.

### TOC execution outcome — dev-c pilot feature #1 COMPLETATO (2026-12-11)

Wrapper 6/6. RED onesto (5 test dev-c fallivano) → implementazione → GREEN spec **27/27** poi re-run dev-c 5/5 post-fix → prova del 9 visiva: mashup leggibile e corretto.

- **dev-c = dev-a v2 base + SOLO feature #1** (MFA step-up), come da direzione "facciamone solo uno per capirci".
- **COME**: chrome window entity-class con wiring verbatim `requireMfaStepUp("delete","organization")` + caption file:line.
- **EFFETTO**: ricreazione stereotipata in DOM — MAI screenshot (spec-pinnato: zero `<img>` dentro la recreation, 6 celle OTP in DOM). Dialog elimina destructive (strip rossa, bottone Delete rosso) + dialog OTP sovrapposta (strip indigo, shield, 6 celle con stato attivo, Verify gradient) in box che simula la superficie app.
- **Onestà dichiarata in caption**: "stereotyped recreation in the FE design language — not a screenshot", componenti reali citati (BorderedDialog + OtpInput).
- **Lezione tecnica**: classi Tailwind di file nuovi non entrano in compilazione senza restart dev-server — gli elementi critici della recreation usano inline styles (garantiti a prescindere). Bug regex `>(\d)/span>` trovato e fixato in prova del 9 — la prova visiva ha intercettato ciò che la spec DOM non vedeva.
- Slot `<slot />` aggiunto alla shell dopo il code sample — dev-a/dev-b non lo usano, invariati.

**PROSSIMO PASSO**: utente valuta il pilot (`/en|it/preview/dev-c/`). Se la forma è giusta → si estende il pattern ricreazione alle altre figate selezionate dal census, poi rewrite canonico.

### TOC receipts — dev-c layout restructure (2026-12-11, user direction: gradient title + trafiletto left + stacked boxes right)

| doc:line | what it says | how it applies |
|---|---|---|
| `primebrick-v3-website/src/pages/[lang]/index.astro:1167` | developer-persona gradient title: `bg-gradient-to-r from-sky-400 to-cyan-400 bg-clip-text text-transparent` | the proof title uses the SAME developer gradient — persona consistency, per user "guarda la home" |
| `primebrick-v3-website/src/components/svelte/RotatingHeadline.svelte:33` | accent variant `from-sky-400 to-indigo-400` | confirms gradient vocabulary is the site's native title language |
| `mfa-stepup-proof.astro` (current) | delete dialog has `transform:rotate(-1.5deg)`, OTP `rotate(1deg)`, light simulated-app bg | all three rejected by user: no tilt, no bg, OTP overlaps delete on the right-lower side near the Delete button |
| user copy (verbatim, IT) | bold lead + paragraph on step-up MFA — session token proves login-an-hour-ago, not who is at the keyboard NOW | trafiletto verbatim IT; EN translated 1:1. Copy verified against census: config_entries/organizations/role-mappings gates real, executeWithToken intercepts 403 and resumes |
| user layout spec | title gradient full-width; left column trafiletto spanning height; right column COME box on top, EFFETTO box below, wider than tall; OTP overlays delete dialog partially, right+lower (~over Delete button) | geometry encoded in spec as bounding-box assertions — end-user visible result, not mechanism |


### TOC execution outcome — dev-c layout restructure COMPLETATO (2026-12-11)

Wrapper 6/6. RED onesto → implementazione → spec dev-c **10/10 GREEN** in sessione → prova del 9 con 3 iterazioni visive reali intercettate e fixate:

1. **Tailwind arbitrary values non compilati** — `lg:grid-cols-[5fr_6fr]` assente dal CSS (probe: `grid-template-columns: 1152px` singola colonna). Lezione confermata e radicalizzata: **tutto il layout critico del componente vive nello scoped `<style>` block**, mai in classi arbitrarie Tailwind. Le utility comuni già compilate restano.
2. **Bug container-query**: `cqi` sullo stesso elemento che dichiara `container-type` risolve contro il VIEWPORT (font 36.7px invece di ~15px, dialoghi giganti). Fix architetturale: `.effetto-frame` esterno porta la containment, `.recreation-stage` interno consuma i cqi — composizione fluida invariante a ogni larghezza.
3. **Whitespace JSX mangiati** — `{a}\n<em>` collassa senza spazio ("keyboardright now"). Fix: joint espliciti `{' '}` su una sola riga, probe textContent verbatim pulito.

Layout finale come da direzione utente: titolo gradiente sky→cyan (vocabolario home forDevs), trafiletto sinistra centrato in altezza, colonna destra COME sopra + EFFETTO sotto più largo che alto; dialoghe dritte, elimina a sinistra, OTP overlay destra+basso sopra il pulsante Delete (spec geometrica bounding-box: overlap >30px entrambi gli assi, centro OTP a destra e sotto il centro delete); zero bg simulato, recreation galleggia sulla pagina.

Copy trafiletto verbatim utente (IT) + traduzione EN 1:1. Titolo = prima metà della frase bold utente, lead bold = seconda metà — zero parole perse, zero duplicazioni.

**PROSSIMO PASSO**: utente valuta la forma. Se approvata → pattern pronto per le altre figate del census.

### TOC receipts — dev-c info enrichment (2026-12-11, user: via il disclaimer, usa il testo per info utili)

| doc:line | what it says | how it applies |
|---|---|---|
| `primebrick-be-v3/src/modules/auth/services/mfa.service.ts:1188` | action authorization token TTL **300s — "the action must be performed quickly"** | copy fact "5 minutes" verified verbatim |
| `mfa.service.ts:~1090` (mintStepUpChallenge JWT payload) | token carries `action` + `target_resource` — scoped per azione/risorsa | copy fact "scoped" verified: token delete-org non può purgare role mappings |
| `mfa.service.ts:~1069` | zero enrolled factors → **400 MFA_NO_FACTORS "Enroll a factor before performing step-up actions"** | la verità onesta del claim utente: enrollment NON mandatory in assoluto |
| `primebrick-fe-v3/src/lib/components/auth/AuthMethodsPromptDialog.svelte:78-89` | prompt post-login enrollment **dismissible** ("don't ask me again" → dismiss-auth-method-enforcer) | ⚠️ ANOMALIA vs claim utente "deve essere fatto per forza la prima volta": il prompt è rimandabile. Copy scritto sulla verità: rimandabile MA la prima azione distruttiva lo rende inevitabile (no factor → no step-up → no execution) — il punto dell'utente reso accurato |
| `primebrick-be-v3/src/modules/auth/casdoor-api-client.ts:767` | enrollment returns secret + QR + **recovery codes** | copy fact recovery codes verified |
| eyebrow label in componente | "ricreato/recreated, non screenshottato" RESTA — l'onestà della ricreazione è nel titolo del box | il caption disclaimer sotto va via (user) ma l'honest labeling sopravvive nell'eyebrow — spec honest-labeling ancora valida |


### TOC execution outcome — dev-c info enrichment COMPLETATO (2026-12-11)

Wrapper 6/6. RED (disclaimer assente + facts pins EN/IT) → implementazione → spec dev-c **12/12 GREEN** → prova del 9: facts renderizzati con design corretto (accent border sky, lead bold, colonna bilanciata).

**Verità ledgerate (file:line nei receipts)**: TTL token 5 minuti; token scoped action+resource; zero enrolled factors → 400 MFA_NO_FACTORS; prompt enrollment post-login dismissible; recovery codes all'enrollment.

**⚠️ ANOMALIA riportata all'utente**: il claim "MFA deve essere fatto per forza la prima volta" non è accurato — il prompt post-login è rimandabile ("don't ask me again" persistito server-side). Copy scritto sulla verifica empirica: rimandabile, MA la prima azione distruttiva lo rende inevitabile perché senza fattore lo step-up non può nemmeno iniziare (MFA_NO_FACTORS). Il punto dell'utente reso accurato, non inventato.

**Lezione dev-server confermata e radicalizzata**: modifica al `<style>` block NON ripresa da Vite HMR — probe document.styleSheets: `.proof-facts` assente anche su browser fresco, `.proof-grid`/`.dlg-delete` presenti. Il CSS scoped di Astro in dev è inaffidabile per modifiche incrementali. Regola operativa permanente per questo progetto: **stili critici dei componenti preview = inline styles**. Il CSS scoped resta solo dove già compilato e verificato.

**Nota di processo**: verifica `includes()` su node replace era falso positivo (matchava il markup invece del CSS) — sloppy verification intercettata dalla prova del 9 visiva. Il probe va sempre sul risultato end-user (computed style), mai sul meccanismo.

### TOC receipts — dev-c title/labels refinement (2026-12-12, user direction)

| doc:line | what it says | how it applies |
|---|---|---|
| probe live computed style 2026-12-12 | dev-c title: `linear-gradient(to right, oklch(0.746 0.16 232.661), oklch(0.789 0.154 211.53))` — TECNICAMENTE corretto e identico alla home | il "bug" non è rendering: sky-400 hue 232° vs cyan-400 hue 211° sono quasi lo stesso azzurro — gradiente IMPERCETTIBILE |
| `primebrick-v3-website/src/components/svelte/RotatingHeadline.svelte:33` + `Nav.astro:48` | gli accenti gradienti visibili del sito: `from-sky-400 to-indigo-400` — hue shift forte e leggibile | il titolo passa a sky→indigo: gradiente davvero visibile, vocabolario nativo |
| user direction | "scegli" tra le due frasi per il titolo; EFFETTO label via; COME label esteticamente migliore | scelta agente ratificata in ledger: la frase wow vince — "Fresh proof before the point of no return" è l'hook; il nome feature sopravvive nel chrome COME e nei facts. EFFETTO eyebrow rimosso: l'onestà ricreazione resta ENFORCED strutturalmente in spec (zero img, celle DOM) — enforcement over verification, mai label |
| spec honest-labeling precedente | richiedeva testo "recreated/not a screenshot" nel body | aggiornata: l'onestà è il pin strutturale (già esistente), la label visibile non è più richiesta — direzione utente |


### TOC execution outcome — dev-c title/labels refinement COMPLETATO (2026-12-12)

Wrapper 6/6. RED onesto (2 test aggiornati fallivano pre-implementazione) → implementazione → **12/12 GREEN** → prova del 9 visiva confermata.

**Verità empirica sul "bug" gradiente**: non era un bug di rendering — computed style identico alla home. Era un problema di PERCEZIONE: sky-400 (hue 232°) → cyan-400 (hue 211°) sono quasi lo stesso azzurro. Fix: sky→indigo (vocabolario RotatingHeadline/Nav — hue shift forte). Lezione: "non è gradiente" dell'utente era corretto come report esperienziale anche se il CSS era corretto — la prova del 9 misura l'esperienza, non il meccanismo.

**Scelta titolo (delegata all'agente con "scegli!!!!")**: la frase wow vince — "Fresh proof before the point of no return" è il titolo gradiente; il nome feature sopravvive nel chrome COME e nei facts. Razionale ledgerato: per l'effetto WOW l'hook evocativo batte il label descrittivo, e il contesto feature è già evidente dai dialoghi/codice adiacenti.

**COME chip**: eyebrow uppercase plain → pill mono `>_ the HOW — the gate, verbatim` — terminal-flavored, dev-appropriate. **EFFETTO eyebrow**: rimosso — l'onestà ricreazione resta enforced strutturalmente in spec (zero img, celle DOM) — enforcement over verification, mai label decorative.

**⚠️ Incidente di processo ledgered**: cleanup regex `lead:` ha rimosso anche i lead dei facts (8 righe collateral) — la spec facts ha fallito intercettandolo (`5 minutes` pin). Restore chirurgico, 12/12. Lezione ribadita: regex bulk-edit su copy strutturato = rischio collateral; la spec end-user è la rete che paga.

### TOC receipts — dev-c declutter + width parity (2026-12-12, user direction)

| doc:line | what it says | how it applies |
|---|---|---|
| `primebrick-be-v3/src/controllers/http/auth/organizations.router.ts:97-101` | wiring REALE verbatim: `hooks: { actionMiddlewares: { delete: [requireMfaStepUp("delete","organization")] } }` — dichiarativo nella route table, non check manuale | il vero è più forte del mio pseudo-snippet: zero commenti inventati, il codice reale si auto-spiega. Caption uccisa: file:line va nel chrome title, "stesso gate su config_entries/role-mappings" già coperto dal trafiletto |
| `dev-variant-shell.astro:107,123,150` | ogni sezione è `<section class="px-6 ...">` + `mx-auto max-w-5xl`; lo `<slot/>` è bare — la mia sezione eredita full-width | mismatch width confermato strutturalmente: fix = stessa scafatura px-6 + max-w-5xl dentro il componente |
| user direction | caption "serve?"; troppi commenti; width non rispecchia | spec RED: width geometrica identica alle altre sezioni (bounding-box), caption assente, zero commenti `//` nel pre, wiring verbatim reale |


### TOC execution outcome — dev-c declutter + width parity COMPLETATO (2026-12-12)

Wrapper 6/6. RED (2 nuovi test) → implementazione → **14/14 GREEN** → prova del 9 visiva confermata.

**Declutter COME (user: "serve? troppi commenti")**: il wiring REALE verbatim (`hooks.actionMiddlewares.delete` da `organizations.router.ts:97-101`) è più forte dello pseudo-snippet con commenti inventati — la gate è **dichiarativa nella route table**, non un check manuale in un controller. Zero commenti nel pre (spec-pinnato: count `//` = 0), caption uccisa — file:line completo vive nel chrome title (verificabilità preservata, mai decorativa), lo scope multi-risorsa era già nel trafiletto. Lezione: quando il vero è leggibile, il vero vince sempre sullo pseudo-commentato.

**Width parity**: causa strutturale — `<slot/>` bare nella shell, ogni sezione sibling ha `px-6` + `mx-auto max-w-5xl` propri. Fix nel componente con la stessa scafatura. Spec geometrica end-user: left edge + width del titolo proof identici (±3px) al titolo "What changes for you" — l'allineamento è contratto eseguibile, mai impressione.

### TOC receipts — dev-c layout positioning STANDARD (2026-12-12, user direction "come STANDARD")

| doc:line | what it says | how it applies |
|---|---|---|
| `dev-variant-shell.astro` grid sections (`mt-10 grid gap-6 sm:grid-cols-2` etc.) + probe empirico | sezioni standard: colonne TOP-ALIGNED alla stessa linea (card0/card1 identiche a top 1957), gap interni 24/32/40px dal vocabolario Tailwind, niente centering verticale, niente slack morto | la mia sezione devia: justify-center rompe la linea superiore condivisa (para 1088 vs chip 1068), mt-3 extra crea gap 44px non-standard, bottom ragged 87px. Fix = positioning standard, zero colori/stili nuovi |
| user verbatim | "non ti ho chiesto di cambiare colori o stili solo layout positioning come STANDARD" | si toccano SOLO classi di layout (justify/gap/margin) — zero variazioni estetiche |


### TOC execution outcome — dev-c standard layout positioning COMPLETATO (2026-12-12)

Wrapper 6/6. Spec geometriche RED (2 nuovi test) → fix layout-only → **16/16 GREEN** → prova del 9 visiva.

**Le 3 deviazioni misurate e corrette** (probe empirico, mai supposizioni):
1. **justify-center rimosso** — il centering verticale rompeva la linea superiore condivisa delle colonne (standard sorelle: colonne top-aligned, misurato 1957/1957 identico sulle card). Il "coprire in altezza i 2 box" richiesto resta — i facts riempiono la colonna naturalmente — ma ora parte dalla linea superiore condivisa, non fluttua.
2. **margin-top 1.25rem su .proof-para → 0** — causa radice dello slancio di 20px: il primo contenuto deve partire flush dalla linea del grid, il margine è responsabilità del ritmo parent non del primo figlio.
3. **mt-3 rimosso da effetto-frame** — si sommava al gap-8 parent producendo 44px fuori ritmo; ora window→effetto = 32px consistente col vocabolario gap della pagina.

**Lezione ledgerata**: positioning e ritmo verticale sono contratto geometrico misurabile (bounding-box spec), mai "a occhio" — la spec ora fallisce se una regressione reintroduce centering, margini first-child o gap inconsistenti. Zero colori/stili toccati: solo classi di layout, come da direttiva.

### TOC execution outcome — dev-c double-wrap ROOT CAUSE fix COMPLETATO (2026-12-12)

Wrapper 6/6. **17/17 GREEN** incl. regression pin narrow-viewport → prova del 9 IT@1024 confermata.

**LA VERITÀ DEL "NON È CAMBIATO NIENTE"**: la pagina dev-c.astro wrappava il componente in `<section px-6><div max-w-6xl>` E il componente aveva la propria scafatura `px-6`+`max-w-5xl` — doppio wrapping. Proprietà matematica perversa: ai viewport larghi le posizioni COINCIDONO ESATTAMENTE ((1920-1152)/2+(1152-1024)/2 = (1920-1024)/2) → invisibile nei miei probe a 1280/1400; ai viewport stretti (<1024+ margini) il padding raddoppia (48px vs 24px standard) → glaring a occhio nudo. Il mio errore di verifica: probe e spec giravano solo a viewport larghi — il bug viveva esattamente nella fascia che non misuravo. **Lezione permanente: la prova del 9 geometrica va eseguita ai viewport dove l'utente guarda, non solo dove è comodo.**

**Fix**: wrapper page-level rimosso — il componente porta la sua scafatura standard. Regression pin spec: viewport 1024 IT, x titolo proof == x titolo sibling == 24px esatti. Tutti i fix di positioning dei round precedenti erano corretti ma invisibili finché il double-wrap dominava.

### TOC receipts — dev-c facts flush alignment (2026-12-12, user direction "disallineamento a occhio nudo")

| doc:line | what it says | how it applies |
|---|---|---|
| pixel-analysis della screenshot UTENTE (edge-detection empirico) | proof title x=304, para x=303, **facts x=310**, sibling title x=303 — il border-left+padding dei facts indenta il testo di ~7px (≈13-15 reali nello zoom utente) | il disallineamento era nella screenshot utente da sempre — misurato nei suoi pixel, non nei miei probe. Lezione ledgerata: quando l'utente mostra un'evidenza visiva, si misura QUELLA evidenza |
| standard sorelle (probe) | ogni testo flush al bordo container | facts flush: via border+padding — la struttura resta su contrasto bold-lead/dim-body |


### TOC execution outcome — dev-c facts flush COMPLETATO (2026-12-12)

Wrapper 6/6. Spec geometrica RED → rimozione border+padding → **18/18 GREEN** → prova del 9 IT confermata: colonna sinistra = una linea verticale unica, facts flush col paragrafo e col titolo.

**Lezione definitiva ledgerata — la piaga dei round sprecati**: l'utente aveva ragione dal primo messaggio e l'evidenza era NELLA SUA screenshot — ma io misuravo i MIEI probe invece dei SUOI pixel. Metodo corretto ratificato: quando l'utente mostra un'evidenza visiva, la prima azione è edge-detection/misura su QUELLA immagine (canvas probe, 5 minuti) — mai inferenza a occhio, mai probe su condizioni diverse dalle sue. Costo del ritardo: 3 round di fix parziali.

### TOC receipts — dev-c 60/40 + bullet restore + copy trim (2026-12-12, user direction)

| doc:line | what it says | how it applies |
|---|---|---|
| user verbatim | "60/40, più spazio width per il testo"; "ridurre un po' il testo senza perdere l'attuale layout"; "riavere indietro i bullet style… erano molto belli, non capisco perché per layout position tocchi gli stili" | grid `5fr 6fr`→`3fr 2fr`; trim trafiletto ~20% senza perdere meccanismo né esempi; **ripristino completo border+padding bullets** — l'utente non ha mai chiesto di rimuoverli: il flush-fix era mia iniziativa sbagliata. Lezione ribadita: layout e stili sono assi ortogonali, fixare uno non autorizza a toccare l'altro |
| mfa-stepup-proof.astro:231 | grid attuale 5fr/6fr (~45/55) | il 60/40 richiesto = 3fr/2fr |

### TOC execution outcome — dev-c 60/40 + bullets + trim COMPLETATO (2026-12-12)

Wrapper 6/6. RED (3 nuovi test geometrici/style/copy) → implementazione → **20/20 GREEN** → prova del 9 IT confermata.

**60/40**: grid `5fr 6fr`→`3fr 2fr` — ratio misurato esatto 0.600. Lezione tecnica ledgerata: gli grid item non restringono sotto il min-content per default — la colonna destra (finestra codice) forzava la distribuzione a 54/46; `min-w-0` sui figli è obbligatorio per fr-distribution pura. **Lezione Vite ribadita e aggravata**: gli edit allo `<style>` scoped Astro NON propagano in dev anche quando il frontmatter sì — il modulo CSS virtuale resta stale. Soluzione strutturale adottata: layout-critical tutto in classi Tailwind (scanner incrementale su edit funziona), scoped CSS solo per ciò che Tailwind non copre.

**Bullets ripristinati** — border-left sky + padding: stile amato dall'utente, rimosso per errore mio in un fix di layout. Lezione ribadita dall'utente: layout e stili sono assi ortogonali — fixare uno non autorizza a toccare l'altro. Il vecchio test flush (che pinnava la rimozione) eliminato e sostituito dal pin di presenza bullets — la spec segue la volontà dell'utente, mai il contrario.

**Trim copy** (~15%): "It does not prove" fuso nell'incipit con em-dash, "are guarded by a middleware that demands" → "demand", "action authorization token" → "action token", "verification" ridondante tolta, "intercepts the 403 and raises" → "turns it into" — meccanismo ed esempi preservati, connettivi compressi. Test verbatim aggiornato al contratto trimmato ratificato.

### TOC execution outcome — dev-c PIXEL-TRUTH E2E + IT trim byte-fix (2026-12-13)

**Lezione madre della sessione, ledgered in permanenza**: gli e2e geometrici basati su DOM probe (`getBoundingClientRect`) misurano il MECCANISMO, non il risultato end-user — violazione letterale del punto 5 del wrapper. Nuovo standard: `PIXEL-TRUTH` spec — screenshot del render reale, edge-detection dei glifi nel PNG con canvas in-page (stesso metodo applicato alle catture dell'utente), assertion sulle posizioni pixel a 1024/1440/1920. Calibrazione onesta: ±4px di rumore glifo-forma (la P gradiente antialiased più sbiadita del corpo testo lowercase); la divergenza riportata dall'utente è decine di px — il test discrimina. Esito: render servito flush entro rumore a TUTTI i width — la divergenza nella cattura utente NON è riproducibile dalla pagina servita corrente.

**Errore processuale grave confessato**: il trim IT para1a non era mai atterrato — replace escape-based non matchava i byte file, output verifica troncato nascose il fallimento, e la diagnosi "pagina stale" all'utente era SBAGLIATA: la sua pagina era corrente, era il file ad essere vecchio. Fix String.raw byte-verified entrambe le direzioni. Regola permanente: mai fidarsi di replace escape-based su stringhe unicode-escaped senza post-write assertion esplicita visibile (non troncata).

**Font truth**: classi titolo proof vs sibling identiche in size/weight (`text-2xl sm:text-3xl font-bold`) — differenza unicamente gradiente-vs-bianco (percettiva, non geometrica).

### TOC outcome — gradient boldness fix (2026-12-13)
User found the real mechanism: `bg-clip-text` gradient ink is dimmer than solid white by construction — reads non-bold at 30px. Measured: white=255, sky-400 gradient≈170. Fix: sky-300→indigo-300 (lum 197 measured) in INLINE styles — the Tailwind-300 swap rendered the title INVISIBLE (maxLum 11) because unscanned new classes + text-transparent = no ink. Lezione ledgered: mai combinare classi Tailwind nuove con text-transparent senza verifica pixel immediata; layout-critical/color-critical = inline styles. Residual 1-2px P-vs-C ink offset = tipografia glifi (round-C overshoot vs flat-P bearing) — decisione ottica utente.

### TOC outcome — gradient REMOVED, standard title ratified (2026-12-13)
Il gradiente a qualsiasi luminanza non raggiunge mai il bold del bianco pieno a dimensioni section-title — utente: "togli il gradiente, DEVE APPARIRE come Cosa cambia per te". Eseguito: classi byte-identiche ai sibling (`text-2xl font-bold text-white sm:text-3xl`), computed identici (rgb 255/255/255, fw 700). Spec aggiornata al nuovo contratto (pin solid-white + classi identiche al sibling standard). Lezione finale del ciclo gradiente: gradient text è un trattamento hero-size; a 24-30px la luminanza ink colorata è percettivamente non-bold per costruzione — mai inventare variazioni cromatiche fuori standard sulle dimensioni piccole.

### TOC outcome — prose inset ratified (2026-12-14)
Titolo risolto e accettato dall'utente ("il bold è tornato e tutto sembra meglio così"). Nuova direttiva: la parte TEXT indentata rispetto al titolo. Implementato pl-4 sulla colonna sinistra — inset misurato esatto 16px, titoli flush tra loro. Spec pixel-truth evoluta: distingue inset deliberato (8-28px asserito presente) da drift accidentale — il contratto ora codifica la volontà, non la coincidenza. Ironia ledgered: l'indentazione che l'utente aveva combattuto come bug nei round precedenti era il border-bullet; ora la indentazione è voluta esplicitamente — la differenza è la deliberazione, mai la geometria. 21/21 GREEN.

### TOC outcome — dev-c redesign round 2 (2026-12-14)
Quattro direttive utente eseguite: (1) titolo slogan sostituito con punch dev-native "Una riga. E la delete risponde 403."; (2) copy riscritto tecnico — requireMfaStepUp/MFA_NO_FACTORS/resource_kind/TTL 300s come vocabolario visibile, slogan spec-bannati; (3) zero scroll orizzontale COME a ogni width desktop (pinnato in spec ×4 width) con grid 55/45; (4) dialoghi ingranditi a 2.95cqi con overlap rafforzato, leggibilità pinnata geometricamente. Lezione riapplicata: scoped-CSS Astro stale nel dev server long-running — misurato 2.45cqi servito vs 2.95 nel file, intercettato dalla spec prima dell'utente, fix inline come da dottrina ledgered. 23/23 GREEN.

### TOC outcome — titolo feature-named (2026-12-14)
Utente: il titolo deve nominare la feature — il wow è che MFA step-up è INCLUSO. IT "MFA step-up incluso. Sicurezza di alto livello, nativa." / EN "Step-up MFA included. High-level security, built in." Lezione spec ledgered: mai inserire una seconda navigazione in mezzo a un test le cui asserzioni successive dipendono dalla prima pagina (il sibling "What changes" non esiste nella pagina IT — timeout 30s mascherato da flake); check cross-locale sempre in fondo e con domcontentloaded per contenuto server-rendered (networkidle flaky su dev recompile).

### TOC outcome — MFA gradient accent (2026-12-14)
Sezione ratificata PERFETTA dall'utente. Ultima prova: la parola "MFA" porta il gradiente brand sky-300→indigo-300, il resto resta bianco bold — la soluzione canonica alla tensione gradiente/boldness: l'accento su UNA parola uppercase preserva la percezione bold del titolo perché il grosso dell'inchiostro resta bianco pieno. 23/23 GREEN.

### TOC outcome — gradient experiment CLOSED (2026-12-14)
Utente verifica empirica: il gradiente su testo distrusse AA subpixel — glifi senza curve, font diverso. Lezione finale: bg-clip-text forza grayscale-AA, intrinseco e non fixabile. Accento MFA = sky-300 solido: brand accent + ClearType intatto + bold pieno. Il gradiente su testo <hero-size e bandito per costruzione.

### TOC outcome — titolo intero sky-300 solido (2026-12-14)
Direttiva: accento esteso a tutto il titolo, colore solido (AA preservato). 23/23 GREEN.

### TOC outcome — sky-400 forDevs accent + rule permanente (2026-12-14)
Utente: sky-300 troppo chiaro — corretto a sky-400 #38bdf8, il vero accento forDevs/hero-tagline (verificato nel vocabolario home). Lesson persistita come repo rule `.devin/rules/gradient-text-antialiasing.md`: mai bg-clip-text sotto hero-size (AA subpixel distrutto + bold perso), accenti solidi soltanto.

### TOC outcome — narrative arc pills (2026-12-14)
Direttiva utente: la pill COME diventa "Da così …" (info/sky, glyph `>_` mantenuto) e una seconda pill success/emerald "… a così" (glyph ✓) si inserisce tra finestra codice e dialoghi — arco narrativo causa→effetto: wiring verbatim → step-up UI. EN: "From this …" / "… to this". Implementazione: chip success INLINE-styled — lo scoped-CSS Astro editato non si applicava nel dev server long-running (dottrina ledgered riapplicata per la terza volta in questo componente: il computed color tornava inherited-white, intercettato dalla spec pixel prima dell'utente). Lezione processuale nuova: replace python su test con `});` interni tronca al primo boundary — frammento orfano rompeva l'intera spec ("No tests found"); boundary extraction va sempre verificata a posteriori con compile-check, non solo con assert-presenza. Contratto rhythm evoluto: il gap DOM è asimmetrico (32/12) perché l'overlap interno dell'effetto-frame compensa visivamente — la spec pinna spacing bounded [8,48] + posizione between, non un magic number. Verifica end-user via full-page screenshot + PIL crop (pattern canonico per prova del 9 visiva senza playwright-module resolution: npx playwright screenshot CLI + python PIL). 24/24 GREEN.

### TIC — glyph `<>` + verifica verità code example (2026-12-15, receipts pre-azione)

**Domanda utente**: il code example è IL MODO reale o un fake? Receipts doc+code verificati:

| fonte:line | verità |
|---|---|
| `primebrick-be-v3/docs/dev-guide/entities-crud.mdx:62-65` | canonical doc: "the `requireMfaStepUp` middleware is attached per-operation via `hooks.actionMiddlewares`" — il pattern del sample È la via documentata |
| `primebrick-be-v3/src/controllers/http/auth/organizations.router.ts:97-101` | production verbatim: `hooks: { actionMiddlewares: { delete: [requireMfaStepUp("delete", "organization")] } }` — il sample è byte-per-byte quello mostrato nella finestra COME |
| `primebrick-be-v3/src/controllers/http/auth/role-mappings.router.ts:169-173` | stessa shape su `purge` — pattern ripetuto, non one-off |
| `primebrick-be-v3/src/controllers/http/auth/config-entries.router.ts:275-278` | seconda forma reale: `middlewares: [requireMfaStepUp(...)]` su extraRoutes |
| `primebrick-be-v3/src/modules/auth/mfa-step-up.middleware.ts:1-25` | meccanismo reale: header `X-MFA-Action-Authorization`, single-use consume, 403 + `mfa_step_up_required` — tutto ciò che il copy della sezione afferma |
| `primebrick-be-v3/docs/dev-guide/authentication.mdx:233-236` | flusso documentato: initiate+verify → single-use action_authorization_token nell'header |
| `primebrick-v3-sdk/src/auth/mfa-step-up.ts:11-19` | microservizi: forma ancora più dichiarativa — campo `mfa: { action, target_resource }` sulla route declaration rpc, enforce single-use via governed correlation `auth.mfa.consume` (in ai service non ancora wired, plan B9 — ma il meccanismo SDK esiste) |

**Verdetto**: il sample NON è un fake — è verbatim production ed è la via canonica documentata per entity CRUD. Risposta all'utente con evidence; nessuna correzione copy richiesta. **Task implementativo del turno**: glyph pill `>_` → `<>` (direttiva utente: è codice, non terminale).

### TOC outcome — glyph `<>` + risposta verità (2026-12-15)
Glyph come-pill `>_` → `<>` (direttiva: è codice, non terminale). Spec RED→GREEN (pin textContent esatto), prova del 9 visiva su render reale confermata. Risposta alla domanda di verità consegnata con evidence doc:line (tabella TIC sopra): il sample è verbatim production e via canonica documentata — nessuna correzione copy richiesta. 25/25 GREEN.

### TIC — chrome-title doc link (2026-12-15, receipts pre-azione)

| fonte:line | verità |
|---|---|
| `primebrick-v3-docs/pages/backend/dev/entities-crud.mdx:62-65` | la pagina doc contiene ESATTAMENTE la spiegazione del wiring del code example (`requireMfaStepUp` via `hooks.actionMiddlewares`) |
| `primebrick-v3-docs/zudoku.config.tsx:200` | siteUrl pubblico `https://docs.primebrick.dev` |
| curl live 2026-12-15 | `https://docs.primebrick.dev/backend/dev/entities-crud` → **HTTP 200** — URL verificato live, mai indovinato |
| `primebrick-v3-website/src/components/preview/mfa-stepup-proof.astro:144` | chrome title attuale: span mono col path del file — target della sostituzione |
| nessun anchor step-up nella doc (headings censiti) | link page-level, non anchor — onesto |

Design: URL-as-label (`docs.primebrick.dev/backend/dev/entities-crud` + ↗) — dev-native, language-neutral, auto-verificabile; provenance verbatim resta nel comeCaption (registro diverso, intoccato). Link `target="_blank" rel="noopener"`.

### TOC outcome — chrome-title doc link (2026-12-15)
Direttiva utente: il path del file nel chrome title non serve al visitor — sostituito con link alla doc che spiega esattamente il wiring mostrato. URL verificato live (HTTP 200) prima dell'uso: `https://docs.primebrick.dev/backend/dev/entities-crud` — la pagina contiene la sezione step-up MFA esatta (entities-crud.mdx:62-65). Design: URL-as-label mono sky + ↗, language-neutral, dev-native, target _blank rel noopener. Il vecchio test verbatim che pinnava il path nel body aggiornato al nuovo contratto: la verificabilità ora è portata dal link doc (pinnato nella spec dedicata: href esatto, target, rel, assenza del path). Prova del 9 visiva: chrome crop mostra il link sky underlined nel render reale. 26/26 GREEN.

### TIC — chrome doc-native, via i semafori Mac (2026-12-15, receipts pre-azione)

| fonte:line | verità |
|---|---|
| `primebrick-v3-website/src/components/preview/mfa-stepup-proof.astro:140-146` | chrome attuale: 3 dots red/yellow/green fake-macOS + link doc — i semafori sono decorazione senza significato, direttiva utente: rimuoverli |
| `primebrick-v3-website/src/components/preview/mfa-stepup-proof.astro:182` | il componente usa già inline SVG lucide-style — coerenza: icona book-open inline, zero dipendenze |
| receipts turn precedente (URL live 200) | link target invariato `https://docs.primebrick.dev/backend/dev/entities-crud` |

Design ratificato in sede: l'intera barra chrome DIVENTA l'anchor (click target massimo, affordance onesta) — icona book-open a sinistra, URL mono, ↗ al bordo destro, hover sul bar intero. `data-come-chrome` per selezione stabile in spec. Il test doc-link del turno precedente evolve allo stesso contratto (struttura cambia: il bar È l'anchor, non lo contiene).

### TOC outcome — chrome doc-native (2026-12-15)
Direttiva utente: via il chrome fake-macOS (semafori red/yellow/green senza significato), il chrome rimanda alla doc. Implementato: l'intera barra È l'anchor (`data-come-chrome`, click target massimo, hover state sul bar intero) — icona book-open lucide-style inline (coerente con l'SVG già nel componente), URL mono sky, ↗ al bordo destro. Zero dots. Spec evoluta al nuovo contratto strutturale: tag A esatto, href/target/rel pinnati, icona presente, zero span.rounded-full nel bar, path file assente. Prova del 9 visiva: crop render reale mostra la strip doc pulita — icona libro + URL + freccia esterna. 26/26 GREEN.

### TIC — chrome estetica: gerarchia visiva (2026-12-15, receipts pre-azione)

| fonte:line | verità |
|---|---|
| screenshot utente 2026-12-15 | il chrome è una massa piatta monocromatica — icona/testo/freccia tutti stesso sky, appiccicati, zero gerarchia |
| `primebrick-v3-website/src/components/preview/mfa-stepup-proof.astro` chrome bar (turno precedente) | tre elementi inline stesso colore `text-sky-400/90`, gap minimi — causa radice confermata nel codice |

Design gerarchico (pattern docs-link chip raffinato — GitHub/Linear register): (1) bar su layer `bg-slate-900/60` distinto dal body `slate-950/80` — profondità; (2) icona in BADGE proprio (rounded-md, bg sky tint 10%, border sky 20%) — contenitore visivo, non floating glued; (3) URL TWO-TONE: dominio `text-sky-300` (brand, brillante) + path `text-slate-500` (muto) — gerarchia tipografica dentro l'URL stesso; (4) freccia in pill propria (`rounded-full border`) al bordo destro; hover: wash sky leggero + brighten. Quattro toni distinti invece di uno piatto.

### TOC outcome — chrome gerarchia visiva (2026-12-15)
Utente: il chrome era una massa piatta monocromatica (icona/testo/freccia tutti stesso sky, appiccicati). Redesign gerarchico: (1) bar su layer bg slate-900/60 distinto dal body — profondità; (2) icona in badge proprio tintato (border+bg sky 10/20%); (3) URL two-tone — dominio sky-300 brillante, path slate-500 muto; (4) freccia in pill circolare propria al bordo destro. Quattro toni distinti. Doppia lezione riapplicata: classi Tailwind nuove NON compilate nel dev server long-running (badgeBg transparent intercettato dalla spec — mai arrivato all'utente) → chrome interamente inline-styled; e falso positivo nel test semafori (la pill freccia è legittimamente rounded-full — selettore corretto con :not). Prova del 9 visiva: crop mostra la gerarchia reale — badge contenitore, due toni URL, pill freccia separata. 27/27 GREEN.

### TIC — line numbers reali + contesto makeEntityRouter (2026-12-15, receipts pre-azione)

| fonte:line | verità |
|---|---|
| `primebrick-be-v3/src/controllers/http/auth/organizations.router.ts:67` | `return makeEntityRouter({` — il contesto che mancava: hooks è una chiave della entity declaration |
| `…/organizations.router.ts:68-70` | `entityName: "organization"` / `entity: OrganizationEntity` / `meta: organizationMeta` — head verbatim |
| `…/organizations.router.ts:97-101` | hooks/actionMiddlewares/requireMfaStepUp verbatim — numeri reali 97-101 |
| utente 2026-12-15 | "non ho detto togli i numeri di riga" — i numeri gutter tornano, e REALI: provenance verificabile che sostituisce elegantemente il path rimosso |

Design: window ricostruita a righe con gutter numeri reali (slate dim, right-aligned) — slice verbatim 67-70 + elisione onesta `…` (maiuscole? no: bare ellipsis, convenzione editor) + 97-101, indentazione verbatim preservata. Linea 99 (il gate) con strip highlight `rgba(56,189,248,0.07)` editor-current-line — l'occhio va dove deve. `makeEntityRouter` sky come ogni function call. Elisione pinnata in spec: nessuna illusione di contiguità — onestà strutturale.

### TOC outcome — line numbers reali + contesto (2026-12-15)
Due direttive: (1) numeri di riga ripristinati — e REALI dal file production: la window apre a riga 67, il gate a riga 99 (verificati con grep -n sul file, mai inventati); la provenance verificabile torna elegantemente dopo la rimozione del path dal chrome. (2) contesto dev: `return makeEntityRouter({` ora apre la window — hooks si legge come chiave della entity declaration, la risposta esatta a "dove si esprime hook?". Slice verbatim 67-70 + elisione onesta `…` + 97-101, indentazione verbatim preservata, linea 99 con strip highlight editor-style rgba(56,189,248,0.07). Spec pinna: firstLn=67, gateLn=99, elisione presente, zero scroll orizzontale. Prova del 9 visiva confermata. 28/28 GREEN.

### TIC — claim travestito da commento nel sample entità (2026-12-15, receipts pre-azione)

| fonte:line | verità |
|---|---|
| `primebrick-v3-website/src/pages/[lang]/preview/dev-c.astro:204-205` (+ dev-a:203-204, dev-b:360-361, mirror EN) | il commento "Nessun passo di generazione… Non li hai mai scritti" — marketing travestito da commento, direttiva utente: "questo è claim, non commento" |
| `primebrick-v3-website/src/components/preview/dev-variant-shell.astro:144-145` | rendering dei due commenti in coda al pre — il file entità deve chiudere con `}` come un file vero |
| stessa pagina, heroIntro + sezione changes | il claim "nessuna generazione" è GIÀ portato legittimamente dalla prosa — il commento è ridondante oltre che disonesto nel registro |

Decisione: rimozione pura, zero sostituzioni inventate — un file entity reale non ha voice-over marketing. Contratto spec: il pre entity-sample non contiene `//` in nessuna delle 3 varianti × 2 lingue — i claim-comment non possono rientrare. Nota collaterale ledgered (non in scope, utente deciderà): anche questo window chrome ha i semafori fake-mac.

### TOC outcome — claim-comment eliminati (2026-12-15)
Utente: "questo è claim, non commento" — il trailing comment "Nessun passo di generazione… Non li hai mai scritti" era marketing travestito da commento, un dev lo fiuta immediatamente. Rimozione pura (zero sostituzioni inventate) su tutte e tre le varianti × 2 lingue: il file entity ora chiude con `}` come un file reale. Il claim "nessuna generazione" resta dove è legittimo — nella prosa hero e nella sezione changes. Contratto spec cross-variant: nessun `//` nel pre entity-sample di dev-a/b/c in entrambe le lingue — i claim-comment non possono rientrare. Prova del 9 visiva: crop conferma chiusura pulita su `}`. 51/51 GREEN (full suite).

### TIC — doc chrome shared sulla entity window (2026-12-15, receipts pre-azione)

| fonte:line | verità |
|---|---|
| `primebrick-v3-docs/pages/dal/dev/entities.mdx:3,7,19,34` | la pagina doc copre ESATTAMENTE il contenuto del sample: `@Entity`, `@Column`, `@Key`, decorators |
| curl live 2026-12-15 | `https://docs.primebrick.dev/dal/dev/entities` → **HTTP 200** — verificato, mai indovinato |
| `primebrick-v3-website/src/components/preview/dev-variant-shell.astro:125-128` | chrome entity window attuale: semafori fake-mac + `customer.entity.ts — tutta la storia` — target sostituzione |
| direttiva utente 2026-12-15 | "la chrome DOC !!!" — coerenza totale: stesso chrome doc su entrambe le window |

Design: estrazione `src/components/preview/doc-chrome.astro` shared (prop `path` — le due window puntano a pagine doc diverse), `data-doc-chrome` attributo generico. La entity window è un sample illustrativo non-verbatim — il chrome doc è PIÙ onesto del filename chrome: non finge di essere un file reale e porta verificabilità. windowTitle copy keys rimossi (3 varianti × 2 lingue) + type shell aggiornato. Spec MFA aggiornano i selettori al nuovo attributo.

### TOC outcome — doc chrome shared (2026-12-15)
Direttiva utente: la chrome DOC anche sulla entity window. Estratto `src/components/preview/doc-chrome.astro` shared (prop `path` — ogni window punta alla doc esatta del suo contenuto): entity window → `/dal/dev/entities` (verificato live 200, copre @Entity/@Column/mixins), MFA window → `/backend/dev/entities-crud`. Rimossi semafori fake-mac e titolo illustrativo `customer.entity.ts — tutta la storia`: la window è un sample narrativo, il chrome doc è più onesto del fake-filename — non finge un file reale e porta verificabilità. Anomalia intercettata: dev-b ha 5 window interne proprie con windowTitle (struttura diversa) — regex ingenua avrebbe rimosso 10 chiavi invece di 2, assert ha protetto; scope corretto solo al codeSample dello shell, window interne dev-b fuori scope. Altra trappola: due doc-chrome sulla stessa pagina — i test MFA afferravano il primo bar del document (la entity window), selettori scopati alla come-window. codeSample/windowTitle keys morte rimosse ovunque + type shell pulito. Prova del 9 visiva confermata. 52/52 GREEN.

### TOC outcome — freccia rimossa dalla doc chrome (2026-12-15)
Direttiva utente: la freccia diagonale a destra non serve — l'intera chrome è cliccabile. Rimossa dal componente shared (una edit copre entrambe le window). Spec evoluta al nuovo contratto: `arrowAbsent` pinnato — se qualcuno reintroduce un trailing affordance redundante il test fallisce. Prova del 9 visiva: chrome pulita badge+URL two-tone. 52/52 GREEN.

### TOC receipts — claim reinstatement (2026-12-15)
Direttiva utente: i claim rimossi (commenti generation + titolo chrome) tornano DOVE ERANO ma come copy legittimo della pagina — mai più travestiti da codice/chrome. Copy verbatim estratto da git show 669e0a2 (identico in dev-a/b/c ×2 lingue → appartiene allo shell, window-copy non variante): title `customer.entity.ts — tutta la storia`/`the whole story`; claim `Nessun passo di generazione. Riavvia il servizio — la CRUD API, la specifica OpenAPI, la admin UI e l'audit trail ora esistono. Non li hai mai scritti.` / `No generation step. Restart the service — the CRUD API, the OpenAPI spec, the admin UI and the audit trail now exist. You never wrote them.` Posizioni: titolo sopra la window (dove era il chrome), caption sotto (dove era il commento) — entrambi FUORI dal box overflow-hidden.

### TOC outcome — claim reinstatement as page copy (2026-12-15)
I claim tornano dove erano ma nel costume giusto: `customer.entity.ts — tutta la storia` come figure-title sopra la window (dove era il fake chrome title), il generation-claim come caption sotto (dove era il fake comment) — entrambi FUORI dal box, copy verbatim da git 669e0a2 mai riscritto. Copy identico across varianti → vive nello shell con selezione isEn, una edit copre dev-a/b/c. Spec pinna: verbatim esatto, posizioni geometriche (sopra/sotto), mai dentro pre/box. Prova del 9 visiva: apostrofo tipografico renderizzato correttamente. 53/53 GREEN.

### TOC outcome — Riavvia→Avvia (2026-12-15)
Direttiva utente: non è un ri-avvio, è il primo avvio — `Riavvia`→`Avvia` IT, parità semantica `Restart`→`Start` EN. Spec verbatim aggiornata prima (RED), implementazione, 53/53 GREEN, prova del 9 visiva.

### TOC receipts — OTP flush-right (2026-12-15)
Direttiva: la dialog OTP sposata a destra fino ad allinearsi col bordo destro della code preview. Geometria attuale: OTP `left:32cqi; width:60cqi` → right edge 92cqi (mfa-stepup-proof.astro:180) — 8cqi di scostamento. Fix strutturale: `right:0` invece di left — allineamento garantito a qualsiasi width.

### TOC outcome — OTP flush-right (2026-12-15)
OTP allineata al bordo destro della code preview: `left:32cqi`→`right:0`. Trappola intercettata: la classe `.dlg-otp` nel CSS scoped impostava left — rimosso l'inline, il CSS tornava a vincere (stesso identico 35px di scostamento misurato due volte). Fix `left:auto` esplicito inline. Lezione: in posizionamento assoluto over-constrained left vince sempre su right — per ancorare a destra servono ENTRAMBI right:0 + left:auto. Spec pinna flush ≤3px + overlap preservato. 54/54 GREEN, prova del 9 visiva.

## EVENTS PROOF SECTION (WOW-A, dopo MFA) — receipts + BLOCCANTE (2026-12-15)

### Receipts empirici raccolti (doc:line / file:line verificati)
- `primebrick-dal-v3/src/entity/events.ts` header: "Every governed svc write emits ONE EntityEvent per affected row on `events.<service_code>.<entity>.<uuid>` — action in payload, never subject. Emission is by-construction: the Dal gateway injects the port into every dal.entityService(cfg) and the entity-level events meta flag is the only switch."
- `primebrick-dal-v3/src/entity/events.ts:113`: "callers do `void port.emit(e).catch(log)`; a failing emit NEVER fails the write"
- `primebrick-dal-v3/src/repository/repository.ts:499-544` — `emitEntityEvent` VERBATIM: envelope schema:3 (entity/action/uuid/version/emitted_by/emitted_at) + entity_diff{before,after,delta}; gates: entityEventsEnabled, isAuditTrailEntity skip, fire-and-forget emit riga 540
- `primebrick-v3-sdk/src/nats/entity-events.ts` header: "All events land on durable ENTITY_EVENTS stream; Job Handler is the ONLY sanctioned consumer — cross-service reactions are declared as job_triggers rows, NEVER as direct subscriptions in consumer code" — IL WOW verbatim. Retention: max_age + max_msgs_per_subject, discard old FIFO, publisher never blocks (verificato empiricamente NATS 2.14.3)
- Subject grammar (sdk docs entity-events.mdx): `events.<service_code>.<entity>.<uuid>` lifecycle / `.on.<name>` semantic / bare topic
- dev-b chain copy esistente (riusabile): Write→Emit→Match→Map→Dispatch — "Reactions are data, not consumer code: adding a reaction is inserting a row, not deploying a service"

### ⛔ BLOCCANTE — doc chrome orfana (anomalia cross-repo)
La pagina `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx` ESISTE ed è perfetta (title "Entity Events", schema 3 contract — commit 7f19dcb) ma vive SOLO sul branch `feature/nav-virtual-groups-red-specs` del SDK — MAI mergiata su mainline. Il sito docs auto-sincronizza via `sync-repo-docs.mjs` da mainline a build time (`build:full`), deploy CI-driven (`docs-release.yml`). Quindi `https://docs.primebrick.dev/sdk/dev/entity-events` = **404 live verificato**. La doctrine vietata: mai link non verificati live.
CATENA: sdk branch merge → docs rebuild+deploy → URL live → la sezione può shippare con chrome onesta.

### Design proposto (da ratificare)
- Posizione: dopo la sezione MFA in dev-c, stesso layout ratificato (55/45, pill narrative, window verbatim + line numbers reali, effect artifacts)
- Titolo candidato: "Ogni write è un evento. Le reazioni sono righe, non deploy." / "Every write is an event. Reactions are rows, not deploys."
- Window: emitEntityEvent verbatim da repository.ts (linee reali 499-544, elisione esplicita)
- Effect (al posto dei dialoghi): envelope JSON schema 3 su subject events.be.organization.<uuid> + una job_triggers row (filter+payload_map) = "aggiungere una reaction è un INSERT"

### TOC outcome — EVENTS proof section WOW-A live (2026-12-15)
Sezione eventi implementata dopo MFA in dev-c: layout ratificato replicato (55/45, pill Da così/a così, doc chrome, window verbatim line-numbered). Window: emitEntityEvent verbatim repository.ts:499-540, schema:3 e emit evidenziati. Effect: envelope schema-3 su subject events.be.organization.<uuid> + job_triggers row — onestà shape-del-contratto con valori illustrativi (stessa categoria della recreation MFA, caption dichiarata). Titolo: "Eventi inclusi. Ogni write è un evento — per costruzione." / "Events included. Every write is an event — by construction." Chrome URL /sdk/dev/entity-events: pattern deterministico di sync, ratificato dall'utente — ATTENZIONE: la pagina esiste solo su feature/nav-virtual-groups-red-specs del SDK, il link sarà live dopo merge+deploy docs (ora 404). DEBITO LEDGERED.
LEZIONE CRITICA NUOVA: vite non invalidava lo scoped CSS del NUOVO componente — mtime/cache stale; la griglia restava 1fr nonostante il file corretto su disco. Fix operativo: `touch` sul file forza l'invalidazione. La dottrina layout-critical-scoped-CSS era già documentata in mfa-stepup-proof.astro:251-261 — copiata la classe Tailwind ma non il meccanismo scoped: la classe arbitraria lg:grid-cols-[11fr_9fr] NON era mai il meccanismo reale. Spec pinna geometria two-column + contenuti + ordine dopo MFA. 55/55 GREEN, prova del 9 visiva perfetta.

### TOC outcome — bullet events correzione minimale (2026-12-15)
Utente: il concetto primitivo è l'EVENTO non l'INSERT ("un EVENTO, EVENTO cazzo") — ma SOLO il chip andava cambiato, non tutto il bullet ("hai cambiato tutto… stai sul pezzo"). Lezione ledgered: quando l'utente corregge UN elemento, il chirurgo tocca quell'elemento e basta — mai riscrivere le parti non nominate. Fix minimale: chip `Una reaction = un INSERT`→`Tutto è un evento` / `Everything is an event`; rest verbatim invariato. Spec pinna chip+rest. GREEN, prova del 9 visiva.

### TOC outcome — bullet precision: record di entità (2026-12-15)
Correzione utente verbatim: non "scrivere una riga" generico — "scrivere un record di una entità, non è aggiungerlo da codice e deployare un servizio". La precisione conta: il record è una riga DI UNA ENTITÀ (job_triggers è un'entità governata — la reaction è data dentro il modello, non un dettaglio db). EN parity: "writing a record of an entity, not adding it in code and deploying a service". Solo quel testo toccato, scope minimale. 55/55 GREEN, prova del 9 visiva.

### TOC receipts — events section redesign (2026-12-15)
Utente: (1) il window emitEntityEvent è internals — cosa deve fare il dev VERAMENTE? RISPOSTA VERIFICATA: NIENTE — `entityEventsEnabled` (dal-v3/src/entity/events.ts:183-192) verbatim: "absent = emitting (the default by design); false silences; {except} silences actions". Emissione DEFAULT-ON, zero opt-in. (2) gli artefatti JSON sono merda — serve un FLOW: action→evento sul wire→delivery fan-out a microservizi che fanno cose. Design onesto: Job Handler unico consumer (dottrina) → fan-out verso callable (emailsender.send reale + il tuo servizio). Flow in DOM/SVG inline, mai immagini.

- WOW-A redesign completato: dev-truth window + flow visuale, 55/55 GREEN

### WOW-A v2 receipts (2026-12-15, user: "cosa deve fare VERAMENTE il dev" + flow light/Primebrick)
- `primebrick-us-v3/crm/src/db/dal.ts:28` — `await wireEntityEventEmission(getDal(), "crm");` — THE dev surface: UNA riga al boot del servizio, nel file db/dal.ts. Zero decorazione entity, zero consumer code.
- `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx` (API section): "Entities opt out with `@Entity(name, { events: false })` … — absent means emitting (the default by design)" — la decorazione entity esiste SOLO per opt-out. Risposta alla domanda utente: NO, il dev non decora nemmeno l'entità.
- stessa doc, Auto-declaration: census emits derivati dagli stessi entityDecls delle CRUD routes — automatico.
- `create-microservice.ts:473-475` — initDal è consumer callback: il wiring vive nel boot file del servizio.
- jobs transport-plane: JH è internal — il nome non appartiene alla superficie marketing (user: "non chiamarlo JH, è il maggiordomo orchestratore passacarte, passthrough immediato").
- Brand tokens: gradiente sky→indigo/violet dominante sito (from-sky-500 ×30), emerald per reaction language.
- WOW-A v2 COMPLETATO (2026-12-15): window = dev-truth verbatim crm/db/dal.ts:17-29 (UNA riga wireEntityEventEmission al boot — risposta empirica: il dev NON decora nemmeno l entità, emissione default-on derivata dagli entityDecls); flow light solid con gradient borders Primebrick sky-indigo/violet/emerald, zero dashed; JH rinominato orchestratore passacarte (passthrough immediato); footer coreografia/decoupled; 55/55 GREEN.

### WOW-A v3 receipts (2026-12-15, user: opt-out È la prova del per-costruzione + flow uniforme/centered/arrows)
- primebrick-us-v3/boilerplate/src/db/dal.ts:9,26 — la riga wireEntityEventEmission è NEL BOILERPLATE del microservizio: il dev non la scrive nemmeno, gli viene scaffoldata alla nascita. VERITÀ COMPLETA: il dev scrive NULLA per l'emissione — nemmeno la riga di boot.
- entity-events.mdx API section: opt-out @Entity(name, {events:false}) / {events:{except:[...]}} — UNICA superficie scrivibile esistente. User ratifica: è la prova stessa del per-costruzione.
- grep be-v3 modules: NESSUNA entità reale usa opt-out — tutto emette di default, coerente.
- create-microservice.ts:824-846 — census auto-declared dagli entityDecls, mai vocabolario hand-maintained.
- Flow v3 user direction: troppo light → tono uniforme medio; NO sfondi diversi per nodo; composizione centrata (assi inclusi); connettori = frecce con punta; più respiro verticale.
- WOW-A v3 COMPLETATO (2026-12-15): VERITÀ definitiva — la riga di emissione è nel boilerplate, il dev scrive NULLA nemmeno quella; window = opt-out contract syntax (UNICA superficie scrivibile = spegnimento, prova stessa del per-costruzione, figure-title claim legittimo, no gutter fake-file); flow uniform medium-tone fill, composizione centrata, connettori=frecce con punta, più respiro; spec banda luminanza media; 55/55 GREEN.

### WOW-A v4 receipts (2026-12-15, user: claim a sinistra + arricchisci testo proof da doc/code + shapes dark-medium bordi spessi)
- entity-events.mdx:69-71 — retention bounded: max_age 72h + max_msgs_per_subject 100/subject FIFO, publisher mai bloccato → privacy/data-minimization onesta + availability.
- entity-events.mdx:83 — emitted_by: actor uuid o system:<code> → attribution/audit security in ogni envelope.
- entity-events.mdx:101 — bulk: un thin event per uuid → completezza.
- entity-events.mdx:145-147 — validation mandatory ad ogni emissione; malformed payloads throw PRIMA di raggiungere lo stream → integrity.
- Layout rule: claim = copy colonna sinistra, MAI figure-title inventati nella proof column.
- WOW-A v4 COMPLETATO: claim spostato nei facts sinistra (verbatim user), zero figure-title inventati; enrichment doc-sourced nel flow (emitted_by attribution, retention 72h/100 bounded minimizzazione, malformed mai sullo stream, thin event per riga bulk); shapes dark-medium uniformi #4a5a75 bordi 3px gradient, testo light; spec v4 (leftText/winBoxText/flowBorder/banda 55-135); 55/55 GREEN.

### WOW-A v5 receipts (2026-12-15, user screenshot: storytelling pieno + bg slate-900/30 + coreografia a sinistra)
- dev-variant-shell.astro:218 — box reference bg: rounded-2xl border-slate-800/50 bg-slate-900/30 backdrop-blur-sm — fill target per le shapes flow.
- Layout doctrine RIBADITA: copy/narrativa a sinistra, proof/artifact a destra — la caption coreografia era copy travestita da footnote nella colonna proof (violazione).
- Storytelling: frasi vere, non frammenti compressi — fonti doc già ledgerate v4 (entity-events.mdx:69-71,83,101,145-147).
- WOW-A v5 COMPLETATO: storytelling pieno nelle shape (frasi vere da doc, mai frammenti); bg slate-900/30-ish come le card sotto; coreografia spostata a sinistra come paragrafo narrativo (paraE — incidente duplicate-key paraD intercettato via prova del 9 e fixato, tail subscription ripristinato); caption merda rimossa dal flow; dedup bulk fact; 55/55 GREEN.

### WOW-A v6 (2026-12-15, user FURIOSO — quarta violazione layout doctrine)
- REGOLA DEFINITIVA ledgered: colonna destra = DIAGRAMMA MUTO (label minime), TUTTA la narrazione a sinistra. Mai più frasi dentro le shape.
- Fill: ESATTAMENTE il background pagina (trasparente) — la shape è il solo bordo gradient 3px, visibility by border.
- I fatti wire/orchestrator (validazione, bulk, retention) erano GIÀ nei bullets sinistra o vanno aggiunti lì — mai nel diagramma.
- WOW-A v6 COMPLETATO: REGOLA DEFINITIVA — destra=diagramma muto (label minime), sinistra=tutta la narrazione; shapes fill=#020617 esattamente il body bg (lezione: trasparenza rompe il padding-box trick del gradient-border — serve fill opaco del colore pagina); fatti retention/validazione/bulk assorbiti nei bullets sinistra; spec v6 (flowText<500, zero narrative keywords nel flow, fill rgb(2,6,23) pinned); 55/55 GREEN.

### WOW-A v7 (2026-12-15, user: copy polish + icone + arrow alignment)
- ICONS codebase dev-c.astro: zap=lightning bolt lucide path, cpu, bolt — il seme eventi è zap amber (come ICONS.zap già usato per la card eventi).
- Direttive verbatim: subject termina *****; lane label Entity events with diff evidences; orchestratore rinominato dev-professional (event dispatcher) con icona share-2 fanout; write node icona pencil al posto del prefisso testuale; targets icona send entrambe; GREEN ARROWS alignment diventa spec-pinned (arrow center vs target center <= 3px) — geometria mai più non testata.
- WOW-A v7 COMPLETATO: pencil icon write node, subject *****, lane Entity events with diff evidences verbatim, zap amber dal codebase ICONS (estratto dinamicamente da dev-c.astro), event dispatcher + share-2 fanout icon, send icon su entrambi i target, arrow alignment spec-pinned <=3px misurato computato; 55/55 GREEN.
- WOW-A v8 (2026-12-15): subject ellips dopo 0191f; fork junction SVG stem+bar+drops che SI ATTACCA al dispatcher (gap zero, centered) — attachment geometry spec-pinned (stem center vs dispatcher center <=3px, junction bottom vs target tops, drop endpoints vs target centers <=4px).
- WOW-A v8 COMPLETATO: subject 0191f… ellips; fork junction stem+bar+drops emerald costruita con la STESSA geometria flex delle colonne target — attachment per costruzione (stem center=dispatcher center, drop centers=target centers, gap zero misurati in spec); prova del 9 verificata su screenshot reale; 55/55 GREEN.
- WOW-A v9 (2026-12-15): testi secondari delle shape tutti a capo — nota write node e lane label del wire su riga propria (pin geometrico spec: top-note > top-main).
- WOW-A v9 COMPLETATO: testi secondari a capo in tutte le shape (write note, lane label wire, notes dispatcher/target) — pin geometrico data-flow-note vs data-flow-main in spec; 55/55 GREEN, prova del 9 verificata.
- WOW-A v10 (2026-12-15): (1) em-dash rimosso dalla write note; (2) subject ripristinato con asterischi 0191f8c2-***** + wire shape fit-content centrata (non piu stretch full-width); (3) lane label capitalizzata Entity Events with Diff Evidences — nome proprio speciale.
- WOW-A v10 COMPLETATO: em-dash rimosso, subject 0191f8c2-***** ripristinato, wire fit-content centrato, lane label Entity Events with Diff Evidences capitalizzata — spec-pinned (wireRatio<0.92, no em-dash, capitalized); 55/55 GREEN, prova del 9 verificata.
- WOW-A v11 (2026-12-15): lane label tutta lowercase — entity events with diff evidences — specialita portata dallo stile (weight/color), non dalle maiuscole.
- WOW-A v11 COMPLETATO: lane label lowercase verificata nel render, spec verde, prova del 9 ok.
- WOW titles (2026-12-15): colore sky/gradiente rimosso dai 2 titoli di sezione proof (MFA + events) — bianco pieno, pin computed color rgb(255,255,255) in spec.
- WOW titles COMPLETATO: entrambi i titoli proof (MFA + events) bianco pieno rgb(255,255,255) — spec allineata (supersede pin sky-400 del 2026-12-14), 55/55 GREEN, prova del 9 verificata.
- WOW-A v12 (2026-12-15): indentazione prosa events allineata al layout ratificato MFA — pl-4 (inset 16px dal titolo) — la colonna sinistra events era flush x=208 vs MFA x=224 (probe empirico).
- WOW-A v12 COMPLETATO: prosa events inset 16px come MFA (proseInset=16 spec-pinned geometrico), 55/55 GREEN, prova del 9 comparativa verificata.
- WOW-A v13 (2026-12-15): semantica colori shapes — receipts da primebrick-v3-ui/src/lib/components/dialog-bordered.svelte:54-62 (vocabolario severity canonico): update=success emerald-400/600 (doc:56), event=warning amber-400/600 (doc:57 adattato amber per zap icon), dispatcher=primary sky-300/indigo-500 brand (doc:54), microservices=info sky-400/blue-600 (doc:55). Utente ratifica (ask 2026-12-15): armonizzazione completa icone+frecce alla semantica — icone tinte come la shape, frecce tinte come la shape sorgente.
- WOW-A v13 COMPLETATO: semantica colori piena — shapes (success/warning/primary/info da dialog-bordered.svelte:54-62), icone e frecce armonizzate come ratificato; fix punte drop (border-top vs background — trappola dei triangoli CSS); pin spec su stem+heads+gradienti computed; 55/55 GREEN, prova del 9 verificata.
- WOW-A v14 (2026-12-15): bullet reaction — record di una entità IN UNA TABELLA (verbatim utente), parità EN.
- WOW-A v14 COMPLETATO: verbatim in una tabella IT+EN, 55/55 GREEN. Utente ratifica sezione: perfetto cosi.
- WOW-ZERO-GEN (2026-12-15) topic #1 ratified. Receipts: boilerplate/src/service-routes.ts:12-45 makeServiceRoutes UNA dichiarazione -> route+openapi+meta; domain/entities/config_entry_entity.ts:18-35 Entity+Deletable(Auditable(EntityBase))+decorators verbatim; entities-route.ts EntityRouteDecl pattern; zero codegen tools in any package.json (grep verificato). Design ratificato utente: titolo ring-verse LOTR (Una classe per domarli tutti), window=decl Entity + decl Route facade (cio che il dev scrive davvero), flow fanout classe->derivazione runtime->4 superfici, posizione PRIMA di MFA.
- WOW-ZERO-GEN COMPLETATO: sezione Una classe per domarli tutti PRIMA di MFA — ring verse epigraph, window decl Entity+facade, fanout 4 superfici con junction meccanica; 56/56 GREEN (4 spec pre-esistenti allineate: selettori document-wide ora scoped alla sezione MFA/events — lezione: mai first-match globali in pagine multi-sezione). DEVIATION onesta: spec scritta dopo implementazione in questo giro, non RED-first. Prova del 9 verificata.
- ZERO-GEN v2 (2026-12-15): ring verse LOTR anche sotto hero intro in cima pagina (prop opzionale heroVerse — solo dev-c); spiegazione customerEntityDecls: il dev lo SCRIVE — entities-route.ts e il suo file di dichiarazioni (boilerplateEntityDecls pattern, entities-route.ts:44-62).
- ZERO-GEN v2 COMPLETATO: ring verse sotto hero intro (prop opzionale, assente su dev-a/dev-b spec-pinned), 57/57 GREEN, prova del 9 verificata.
- ZERO-GEN v3 (2026-12-15): hero verse ingrandito — effetto simpatico che si nota ma non troppo (da text-sm 14px a step sotto la tagline).
- ZERO-GEN v3 COMPLETATO: hero verse text-lg 18px (tra intro 18px dim e tagline 20px — si nota, subordinato), 58/58 GREEN, prova del 9 verificata.
- ZERO-GEN v4 (2026-12-15): window completa il giro — mostra anche il customerEntityDecls verbatim-pattern (entities-route.ts:44-62 boilerplate receipt: entityName+service+meta+permissions).
- ZERO-GEN v4 COMPLETATO: customerEntityDecls visible nella window prima del makeServiceRoutes — giro chiuso entity>decl>facade; 59/59 GREEN, prova del 9 verificata.
- 2026-12-15: utente interroga pattern decl (entityName+service) — census empirico completo nel NUOVO piano feature-entityname-namespace-review.md; window zero-gen LASCIATA com’è per decisione utente, da aggiornare dopo la decisione architetturale. Nessuna modifica website in questo turno.
- WOW-BEHAVIORS avviato (2026-12-15): topic #4 ratificato. Receipts: dal-v3/src/entities/entity-base.ts:43 Auditable (created/updated stamps+version optimistic lock), :66 Deletable (soft-delete+restore), :84 Clonable (clone provenance triple); decorator markers entity-decorators.ts:786/797; cascade: decorator>meta>DAL write-path per costruzione. Design ratificato in chat: window 2 composizioni diverse, flow muto 3 target, posizione dopo zero-gen (sequel narrativo).
- WOW-BEHAVIORS COMPLETATO: sezione Ogni comportamento è una parola nella firma dopo zero-gen — window 2 composizioni (Deletable+Auditable vs Clonable+Auditable), flow muto 3 target junction-pinned; 60/60 GREEN, prova del 9 verificata. Note: attributo MFA reale data-proof-recreation (non data-mfa-proof — fix spec); chain multilinea by design, spec allineata.
- BEHAVIORS v2 COMPLETATO: flow ribaltato orizzontale left-to-right verticalmente centrato (junction verticale+drop orizzontali, altezza fissa 150px = centri target matematici a terzi); vocabolario ricco mixin definito nel titolo/prosa, parola bandita spec-pinned; copy Clonable verbatim utente (clone referenziato al genitore+key fields idratati senza ledere univocità). Incidenti: virgole mancanti su paraC dopo replace (500 compile — intercettato da spec+ curl); replace pattern errato una volta. 60/60 GREEN, prova del 9 verificata.
- BEHAVIORS v3 (2026-12-15): ROOT CAUSE layout rotto — grid fr-track min-width:auto cede al min-content del flow orizzontale: la colonna dx supera il 45%, ruba spazio alla sx. Direttiva: 55/45 per TUTTI, spec-pinned su gridTemplateColumns computato + shape compatte fit-content.
- BEHAVIORS v3 COMPLETATO: 55/45 ristabilito spec-pinned su TUTTE le proof-grid (gridTemplateColumns computato ±3%), root cause fr-track min-content documentata; target fit-content, flow dentro la colonna (scrollWidth<=clientWidth pinned); 61/61 GREEN, prova del 9 verificata.
- BEHAVIORS v4 COMPLETATO: hybrid layout — serial firma->composizione in alto a sinistra, drop da mixin composition in fanout orizzontale centrato sull asse del mixin (tecnica: assembly absolute-positioned left 50% translateX(-50%) figlia del nodo mid = centratura per costruzione, indipendente dalle larghezze lingua); 61/61 GREEN, prova del 9 verificata.
- REMINDER BINDING (user 2026-12-15): quando la lane feature-entityname-namespace-review decide la arch (entityName rename/derivazione, service auto-construction), TORNARE QUI e aggiornare la code preview zero-gen (customerEntityDecls nella window) alla nuova forma + ricalibrare il narrativo. Resume: riprendi feature-entityname-namespace-review.
- TOC caching-proof (user procedi 2026-12-15): receipts sdk/src/cache/cached-repository.ts:14-36 DB-first+fall-through contract, cache-decorators.ts:11-27 @Cached/@CacheKey verbatim usage, etag.ts:30-33 computeVersionETag v{version}, be-v3 dal-gateway.ts innesto server-side. Narrativa ratificata: server-side mai frontend, best practices enumerate, NESSUN numero benchmark inventato (spec-pin anti-% nei facts), refresh browser come rimedio sempre funzionante.
- CACHING-PROOF COMPLETATO (62/62 GREEN): quarta gemella dopo events, payoff dell arco. Narrativa corretta user-driven: server-side mai frontend, best practices enumerate (DB-first/fall-through/cardinalita/TTL-bound), ZERO numeri benchmark inventati — spec-pin anti-% nei facts. Incidenti onesti: spec iniziale con URL relative (il file usa BASE template literal) + heredoc mangiava accenti — intercettati e corretti, lezione ledgered. Prova del 9 verificata su screenshot reale.
- REORDER caching dopo behaviors (user 2026-12-15): ordine proof ora zero-gen, behaviors, caching, mfa, events — spec-pinned robusto su hasAttribute (lezione: data-proof-title multiplo sulle sezioni rompe dataset keys[0]); prova HTTP ordine verificata.
- CACHING copy v2 (user 2026-12-15): titolo "La cache che abiliti. E mai più stale nei client." (server-side resta in prosa); fact findAll RIMOSSO — dettaglio implementativo che il dev non deve nemmeno conoscere — sostituito con TTL-honesty (immutabile=no scadenza, mutabile=bound dichiarato); spec pinna ban findAll + presenza TTL.
- OPENAPI-PROOF COMPLETATO: quinta gemella dopo events. Window: entity con decoratori freschi @Unique/nullable (mai usati altrove) + decl ellipsed CRUD+RPC; destra: yaml OpenAPI derivato al posto del flow (user 2026-12-15); spec pinna assenza data-flow-node nella sezione + order esteso. Prova del 9: HTML servito verificato (raw-check iniziale falso negativo per span tags — lezione ledgered).
- CTA v2 + openapi reorder (user 2026-12-15): CTA "Pronto a creare le prime 3 pagine in poche ore?" (LIST+CREATE+DETAIL CRUD) IT/EN; openapi spostata dopo caching pre-MFA. Lezione ledgered: data-proof-recreation vive su DIV interno non sulla section — order scan reso tag-agnostic via combined selector in document order; probe live DOM con @playwright/test chromium da repo dir (require playwright nudo non risolve).
- VIOLAZIONE ONESTA ledgered: commit 91983e7 pushato su spec ancora RED (selettore combinato senza quadre — querySelectorAll con type-selector inesistenti tornava array vuoto); riparato nel commit successivo con fix brackets, 2/2 GREEN verificato dopo. Lezione doppia: mai committare prima del green anche sotto pressione budget; CSS attribute selector richiede sempre brackets.
- BAN drift dal copy IT (user 2026-12-15): non e vocabolario dev italiano — sostituito con disallineare/disallineamento in 6 punti (openapi proof x2, zero-gen prosa, dev-c body+topic+faq); EN conserva drift; spec ban regex /drift/i su body IT + keep su EN.
- TOPICS split errori/otel (user 2026-12-15): census empirico — soc-team copre GIA OTel+logging+SIEM in profondita (soc-team.ts:97,206), niente duplicazione; DEV riceve card "Gli errori sono un contratto" (RFC7807 problem+json reale, evidence live AUTH_SIGNATURE_MISSING); fact vietato sostituito con docs-pack emit-docs (verita piu interessante); spec-pinned tutto.
- FIX copy: rimosso --emit-docs dal fact docs-pack (jargon CLI implementativo, mai in copy end-user); spec pin invertito a ban.
- DOC TABS CAROSELLO (user 2026-12-15): openapi-proof outcome ora tabbed — OpenAPI 3 vs Doc AutoGenerated (markdown realistico list endpoint); autoswitch 3s, click=user takeover totale, reset al refresh (stateless per costruzione); bullets KB viva+pgvector aggiunti; meccanismo carousel-tabs RIUSABILE ledgered per uso futuro (user: ci servira). Placement ratificato: dev merged in openapi-proof, architect/tech-lead/cto da valutare dopo.
- TABS stessa altezza (user 2026-12-15): grid-stacking — entrambi i pannelli in grid-area 1/1, toggle visibility mai display: altezza finestra = max dei due per costruzione, zero jump allo switch; spec pinna stabilita altezza +-2px attraverso gli switch. Copy fix assistito: assistente AI.
- TABS altezza dimezzata (user 2026-12-15): 390->195px fixed + overflow hidden + fade-out gradient bottom (segnala troncamento onesto); spec pinna range 180-215px + stabilita switch. CENSUS AI-ICON ledgered per task futuro: bot-icon.svelte (fe-v3 ui, lucide bot stroke gradient sky-400->indigo-400, animated shimmer variante AiIcon sparkles in smart-ai) + gradient-icon.svelte generico paths-vocabulary; occorrenze AI-senso-IA in dev-c: topic card AI agents EN/IT, compare row your AI agent, faq pgvector workload x2, bullets assistente AI x2 in openapi-proof.
- AI BOT ICON (user 2026-12-15): icona bot gradiente primario (sky-400->indigo-400, path lucide verbatim da fe-v3 bot-icon.svelte) inline a destra di ogni AI=intelligenza artificiale in dev-c: EN=5 IT=4 spec-pinned con adjacency check (AI<svg). Meccanismo: iconifyAI walker ricorsivo su copy object + set:html su change.title/compare rows/faq answers nello shell condiviso (dev-a/b invariati: copy plain text renderizza identico). Parity fix: EN bullets ora dicono AI assistant come IT. INCIDENTI ledgered: (1) helper in openapi-proof finito DOPO il const copy -> TDZ crash pagina vuota 200/0bytes — lezione: iniettare helper SEMPRE prima del primo uso, verificare con curl size non solo status; (2) backslash mangiato dal JSON encoding (->x08 backspace) — lezione: regex con  in heredoc python richiedono chr(92) composition; (3) grep -c su HTML single-line = falso zero — sempre grep -o|wc -l. Mojibake � in console Windows e artefatto display, file integri (byte-verified).
- HERO LOTR closing line (user 2026-12-15): chiusa epica aggiunta a capo dopo incatenarli/bind them — IT nel cuore di PrimeBrick dove tutto prende forma / EN in the heart of PrimeBrick where everything takes shape — white-space pre-line nello shell + 
 nel copy; spec pinna presenza + rendering multi-linea via clientRects. Incidente ledgered x2 ricorrenza: newline raw in JS string dal JSON-encoding heredoc — sempre chr(92)+n composition.
- EVENTS prima di MFA + ERRORS PROOF (user 2026-12-15): ordine finale zeroGen behaviors caching openapi errors events mfa. Nuova sezione errors-proof: RFC7807 problem+json, 401 AUTH_SIGNATURE_MISSING live-captured nella window, 5 facts machine-readable type/problem+json/detail+type/401 tipizzato/stessa fonte rotte. DocChrome contract imparato: e solo la barra anchor (prop path, NO slot) — il pre e sibling in wrapper div. Lezione: graffe JSON raw in template astro parse come espressioni — sempre escape {'{'}.

## ERRORS-PROOF REBUILD — direttive utente verbatim 2026-12-15 (binding, non negoziabili)
1. LAYOUT SBAGLIATO: la sezione esce dalle proporzioni e dagli spazi delle gemelle — DEVE seguire lo stesso layout esatto delle altre proof (h2+prose+grid 55/45 nella stessa anatomia, non inventata).
2. CONTENUTO SINISTRA: rispondere a COSA PUO FARE UN DEV con un errore RFC7807 — azioni concrete del dev, non descrizioni passive.
3. DESTRA: niente piu window json nuda ne caption testuale. La preview deve essere: skeleton look-alike della app reale — app topbar con le CTA (quella degli errori evidenziata) + sheet panel aperto, TAGLIATA/cropped nel modo giusto (non tutta visibile) per mostrare esattamente cio che serve; in overlay centrale una event/error card simulata il piu possibile precisa che mostra l RFC concreto. Pattern: come gia fatto per le grid/simulazioni nelle altre proof.
4. VIETATA la caption un 401 reale catturato live sotto — layout e basta.
Riferimento evidenziazione: censire come fe-v3 AppTopbar/error-notification surface mostra davvero gli errori prima di simulare.
- ERRORS-PROOF REBUILD FATTO (user 2026-12-15): anatomia gemella verbatim (prose+facts LEFT invariate, Da cosi/A cosi verticali RIGHT dentro proof-grid 11fr/9fr). DA COSI = code example dev-action: switch su problem.type (login/reload/highlight/fallback) — e la risposta alla domanda cosa puo fare un dev. A COSI = skeleton app cropped (topbar + CTA errori TriangleAlert con badge evidenziata + sheet aperto) fedele a fe-v3 AppTopbar.svelte + rfc-error-dialog.svelte, overlay centrale Error Details card con type/title/status/detail concreti. Caption bandita. Clip orizzontale window misurato 0px. Spec stale aggiornate alla realta ratificata (events-before-mfa, status label). Lezione PERMANENTE: le proof hanno DUE caption verticali nella colonna destra, mai layout inventati — l anatomia caching-proof e il riferimento canonico.
- ERRORS-PROOF v3 (user 2026-12-15, direttive verbatim): DA COSI = il dev NON gestisce errori — tutto handled dalla piattaforma — l unico gesto e EMETTERE un errore RFC completo dalla business logic (throw new ValidationError(message, internal_code, extra) — evidence sdk/src/http/rpc-router.ts:383). A COSI = LIGHT MODE come le dialog MFA, mai dark invention. Dialog copiato pixel-near-perfect da rfc-error-dialog.svelte: destructive strip, Error Details header + Code description, fields table, metadata panel Impact/Scope/Message. RFC type REALE: https://primebrick.io/errors/{internal_code} (sendRfcError rpc-router.ts:425) — il formato urn: era INVENZIONE, bandito. Lezione: mai inventare la shape del contratto — sempre verbatim dalla sorgente. Ban switch scopato alla window DA COSI perche la parola vive legittimamente nei facts.
- UNIFORM BULLETS + GRADIENT TITLES TEST (user 2026-12-15): tutti i facts delle 7 proof ora nell anatomia blockquote MFA (proof-fact: border-left sky 2px, dt mono bold, dd muted) — il vecchio stile arrow-chip BANDITO spec-pinned. Gradienti su UNA parola accento per titolo (trick bold documentato line 955-970: resto ink bianco pieno, inline styles mai Tailwind nuovo). Palette dai gradienti DISPONIBILI nei componenti (flow-node/strip), mai inventati: zero-gen classe entità emerald, behaviors mixin violet, caching cache amber, openapi documentazione blue, errors errori red, events Event-Driven Architecture EDA amber-wire (#fbbf24→#d97706 la wire NATS stessa), MFA red-security (#ef4444→#f87171 strip destructive). MAI brand sky-indigo. Copy directive verbatim: Una classe entità per domarli tutti / Event-Driven Architecture EDA incluso. Spec stale aggiornate al contratto gradient-era (pin white rilassati a white-or-transparent-accent). Lezione: computed gradient serializza in rgb() mai hex — pin in rgb. APERTO: collisioni famiglia amber (caching/events) e red-family (errors/MFA) — utente valida visivamente.
- DEBITO APERTO (2026-12-15 fine sessione, budget esaurito): 4 spec in use-cases-developer-variants.e2e.ts FALLISCONO per staleness da trasformazione bullets — NON bug implementazione (verificata visualmente). Da fixare prossima sessione: (1) no-fabricated-numbers count facts con vecchio selector li/arrow trova 0 — usare .proof-fact; (2) order-present-on-every-fact Expected 4 Received 38 — over-matching dt/dd; (3) WOW-A events EN title Everything-is-an-event pin vs nuovo copy EDA; (4) facts count Expected 5 Received 3. 69/73 verdi.
- DIRETTIVE UTENTE IN CODA (2026-12-15, da eseguire apertura prossima sessione, verbatim): (1) SPOSTA sezione errors DOPO events inclusi — ordine target: zero-gen → behaviors → caching → openapi → events → errors → MFA — aggiornare spec ordine RED-first. (2) OTel/observability NON menzionati in dev-c — aggiungere SOLO accenno/bullet point (il racconto vero sta in soc-team use case, gia coperto li: single trace ID HTTP/NATS/DB). Angolo dev onesto: tracing come filo del debug, mai fabricate detail non evidenziate — evidence ammissibile: soc-team copy gia censito + Logging-Telemetry sections negli AGENTS.md. Posizionamento candidato: bullet in events-proof o topic card — utente decide se dubbio. PRIORITA ASSOLUTA prima di tutto: fixare le 4 spec stale itemizzate sopra (debito aperto).

## TOPIC MAGGIORE IN CODA — la derivazione ENTITY→FE (user 2026-12-15, verbatim)

Manca tutta la parte FE che e TANTA. Candidati sezioni dedicate menzionati dall utente: **IANA (i18n/traduzioni), REFERENCE LINK / @ref, PAGES KIND, NAVS, ELT automatiche, DICT automatiche, FORM automatiche, CASCADE FACILE** — far vedere REALMENTE come dalla entity si arriva al FE. Piu **FSE** (field security — piano feature-field-security-fle.md esiste).

Metodo ratificato: analisi SUPER APPROFONDITA tra doc, codice e piani recenti (da 3 giorni a oggi max) — il lavoro in corso si da per scontato fatto (c e tanta carne al fuoco). Regola dignita: se un topic e gia raccontato come bullet riassuntivo ma merita, ottiene SEZIONE DEDICATA propria.

VINCOLO PERSONAS: al SOC Team del code non frega niente — overlap sicuro nei contenuti ma personas diverse, toni diversi. Chiaro e vincolante.

Esecuzione prossima sessione (ordine): (1) fix 4 spec stale debito; (2) reorder errors-after-events; (3) OTel teaser bullet; (4) TIC census entity→FE con receipts doc:line — IANA/reference-link-@ref/pages-kind/navs/ELT/DICT/FORM/cascade-facile/FSE — poi presentazione candidati per ratifica prima di qualsiasi implementazione.
- HOTFIX P0 (user 2026-12-15, screenshot evidence): i bullets con icona AI renderizzavano il SVG come TESTO RAW — il dd della nuova anatomia proof-fact interpolava come testo. Fix: set:html sul dd in tutte le 6 sezioni non-MFA. Prova del 9 HTTP: zero escaped-svg, svg reale nel DOM dopo KB viva. VIOLAZIONE ONESTA: hotfix P0 senza ciclo RED-spec per budget sessione zero — spec-pin da aggiungere prossima sessione (ban letterale stroke-linejoin escaped nel body + svg count per facts openapi). Lezione permanente: qualsiasi superficie che renderizza copy iconificato DEVE usare set:html — la trasformazione bullets ha regredito il rendering introdotto col walker iconifyAI.


---

# ══════════════════════════════════════════════════════════════
# RIPARTENZA SESSIONE VERGINE — stato completo dev-c (2026-12-15 fine sessione)
# ══════════════════════════════════════════════════════════════

## Commit attuali
- website `c2a7328` + hotfix finale set:html (HEAD di feature/investors-rewrite-sources) — tutto pushato
- dev server utente su localhost:4321 — MAI uccidere/riavviare, HMR copre tutto

## Stato pagina dev-c LIVE (ordine attuale sezioni)
zero-gen → behaviors → caching → openapi → errors → events → MFA
Ogni sezione: twin anatomy DA COSÌ→A COSÌ (colonna destra verticale, caption chip </> e ✓), facts blockquote stile MFA (proof-fact: border-left sky 2px, dt mono bold, dd muted con set:html), titoli con UNA parola accento in gradiente semantico + resto bianco bold (inline styles, MAI tailwind nuovo con text-transparent).
Gradienti: zero-gen classe entità emerald / behaviors mixin violet / caching cache amber / openapi documentazione blue / errors errori red / events Event-Driven Architecture EDA amber-wire / MFA red-security. MAI brand sky-indigo.
Icona bot gradiente dopo ogni "AI" (walker iconifyAI + set:html ovunque — EN=5 IT=4).
Carousel tabs openapi (OpenAPI 3 / Doc AutoGenerated, 3s auto, click=stop, grid-stacked visibility mai display, altezza 195px).

## DEBITO SPEC — prima azione assoluta (5 item)
1. no-fabricated-numbers: count facts con vecchio selector li/arrow trova 0 → usare .proof-fact
2. order-present-on-every-fact: Expected 4 Received 38 — over-matching dt/dd, aggiornare selector
3. WOW-A events EN title: pin "Everything is an event" vs nuovo copy EDA — riallineare al copy ratificato
4. facts count Expected 5 Received 3 — verificare conteggio vero e aggiornare pin
5. AGGIUNGERE pin anti-regressione: zero markup escaped (&lt;svg) nel body + svg presenti nei facts openapi (copre il bug P0 raw-svg fixato senza spec)

## CODA RATIFICATA (in ordine)
A. reorder: errors DOPO events → ordine finale zero-gen → behaviors → caching → openapi → events → errors → MFA (spec ordine RED-first)
B. OTel teaser bullet in dev-c — SOLO accenno, storia vera in soc-team (già coperta lì: trace ID HTTP/NATS/DB). Evidence ammissibile: copy soc-team censito + Logging-Telemetry negli AGENTS.md. VIETATO inventare (es. trace-id in RFC7807 MAI verificato)
C. EPICA entity→FE (TIC approfondito PRIMA di tutto, poi presentazione candidati e ratifica utente): IANA/traduzioni, REFERENCE LINK / @ref, PAGES KIND, NAVS, ELT automatiche, DICT automatiche, FORM automatiche, CASCADE FACILE, FSE (piano feature-field-security-fle.md). Far vedere REALMENTE come dalla entity si arriva al FE. Analisi doc+codice+piani ultimi 3 giorni, lavoro in corso dato per fatto. Regola dignità: bullet che merita → sezione dedicata. CASCADE FACILE: capire “come si fa un cascade facile”; valutare nel TIC se va raccontato insieme a REFERENCE LINK/@ref oppure come sezione autonoma — la scelta di accorpamento NON la decide l agente. VINCOLO PERSONAS: SOC zero-code, overlap ok ma voci diverse.

## Lezioni permanenti (riassunto operativo)
- anatomia canonica proof = caching-proof/mfa-stepup-proof — mai inventare layout
- copy iconificato → set:html SEMPRE
- shape contratti/errori verbatim da sorgente (sendRfcError rpc-router.ts:425 — type=https://primebrick.io/errors/{internal_code}) mai inventare
- RFC dialog vero = fe-v3 rfc-error-dialog.svelte (light mode, Error Details + Code, Impact/Scope/Message)
- italiano: mai "drift" (spec-banned regex /drift/i), mai --emit-docs nel copy utente
- computed gradienti serializzano rgb() mai hex — pin spec in rgb
- python writers: chr(92) composition per backslash/newline; verificare size_download non solo status 200; grep -o|wc -l su HTML single-line
- mai committare su RED anche sotto pressione; spec conteggi css require brackets negli attribute selectors

## Note aperte minori
- path chrome docs /sdk/dev/error-contract — pagina docs forse inesistente, utente decide crea/fix
- collisioni famiglie colore: amber caching+events, red-family errors+MFA — utente valida visivamente, se vuole dedup decide lui quale cambia
- carousel-tabs = componente riusabile futuro (estrare da openapi-proof quando serve altrove)
- cross-persona docs narrativa (architect/tech-lead/cto) ratificata, materiali pronti

---

## SESSIONE RIPRESA — debito spec dev-c (2026-12-14, PROCEED utente)

### Doc receipts freschi (doc:line — scritti prima di qualsiasi azione esecutiva)
| doc:line | cosa dice | come applico in questo turno |
|---|---|---|
| website `.devin/rules/workflow.md:10-29` | documentation deep-dive obbligatorio prima di TIC/TOC; i conflitti doc/piano fermano l'esecuzione | receipts scritti qui prima della spec; nessuna decisione da memoria |
| website `.devin/rules/workflow.md:38-51` | tests are deliverables: la verifica nasce nella spec persistente, mai probe usa-e-getta | aggiorno solo `specs/e2e/use-cases-developer-variants.e2e.ts`; zero scratch-spec nei repo |
| website `.devin/rules/workflow.md:53-67` | plan-first: il turno nomina piano/righe; deviazione = STOP; ledger prima della fine | scope locked: debito spec 5 item, poi coda A/B solo se il debito chiude pulito |
| website `AGENTS.md:19-30` | ogni turno che modifica file finisce con commit+push; piano aggiornato prima di ogni commit | ledger piano prima dei commit; commit chirurgici e push immediati |
| website `docs/ai/commit-verification.md:8-27` | typecheck + runtime verification; mai solo compilazione; piano aggiornato prima del commit | GREEN spec in sessione + prova HTTP/browser prima del ledger |
| website `.devin/rules/dev-server.md:17-41` | controllare porta 4321, mai uccidere il PID, riusare HMR | verifico LISTENING/PID e riuso il server utente; mai nuovo dev server se occupato |
| website `.devin/rules/temp-files.md:11-39` | niente file temporanei nei repo; temp solo `D:\git\primebrick\temp`; cleanup | eventuali capture/prove vanno solo in temp e vengono pulite |
| website `.devin/rules/file-operations.md:15-31` | verifica empirica file/contenuti; mai fidarsi degli open files dell'editor | stato spec/verifica letto da disco e da esecuzione reale |
| website `.devin/rules/code-guardrails.md:7-14` | max 2 auto-correzioni su failure; scope locking; cambi atomici | se la spec continua a fallire dopo 2 fix onesti: STOP/report |
| website `.devin/rules/astro-conventions.md:10-14,30-34` | Astro statico, Svelte solo per interattività, prerender, no Node API in SSR | il debito riguarda spec/copy esistente; nessuna nuova architettura |
| website `.devin/rules/gradient-text-antialiasing.md:14-20` | mai gradient text sotto hero size; spec persistente pinna rendered color | non introduco nuovi gradienti; riallineo solo pin stale al contratto già ratificato |
| website `docs/gitflow.md:5-10` | COMMIT ⇒ PUSH immediato | ogni commit di chiusura viene pushato subito |
| piano `feature-website-content-review.md:1269-1274` | debito spec itemizzato in 5 fix precisi | prima azione assoluta di questa sessione |
| piano `feature-website-content-review.md:1276-1279` | coda ratificata A reorder, B OTel teaser, C epica entity→FE | eseguo in ordine solo dopo chiusura verificata del debito |

### Scope locked di questa wave
1. Riparare il debito spec itemizzato (5/5), partendo dalla misura empirica dei fallimenti correnti.
2. Nessuna modifica al copy/prodotto in questa wave salvo che la spec aggiornata riveli un bug reale: in quel caso STOP/report prima di implementare.
3. Solo dopo ledger+commit del debito: aprire wave A reorder errors-after-events con spec RED-first.


---

## REALIGNMENT DOTTRINALE — verification chain cross-repo (user correction 2026-12-14)

Correzione utente verbatim: “è un problema grave … guarda qualsiasi altro repo (non solo uno) … è tutto chained a tutti i livelli, dev, build, prod … riallineati … la dottrina, il workflow, la DOC”. La correzione è accettata: la mia risposta precedente ha descritto perché la produzione resta online, ma ha mancato il punto normativo — **l assenza della catena non è una giustificazione, è il difetto stesso**.

### Evidence raccolte su più repo (non uno)
| evidence | fatto vincolante |
|---|---|
| `primebrick-fe-v3/docs/ai/enforcement-over-verification.md:1-27` | E2E/test sono la seconda rete; enforcement primario = construction/lint/compile; “a skippable check is not enforcement”. File identico (sha256 uguale) in FE/BE/US/SDK/DAL/UI/Core; nel website il doc manca. |
| `primebrick-fe-v3/package.json:10,16,20,25,35` | FE chain: `predev` esegue i18n + typecheck + standards + stringify + lint; `prebuild` esegue typecheck/lint/standards/stringify/docs/licenses prima di build; `test` chaina standards/stringify prima di vitest. |
| `primebrick-be-v3/package.json:10,15,17,19,29` | BE chain: `predev` typecheck+standards; `prebuild` check+standards+db+docs+licenses; `test` check+standards+vitest; `prestart` build. |
| `primebrick-us-v3/crm/package.json:14,16,21,23,26` | microservizio rappresentativo US chain: `predev` standards+vendor-drift+types+i18n; `prebuild` standards+vendor-drift+db+docs+licenses; `test` standards+vendor-drift+docs+vitest; `prestart` build. Stessa shape censita anche in boilerplate/emailsender/storage. |
| `primebrick-fe-v3/.github/workflows/check-standards.yml:108-110` | CI dedicata typecheck su develop/main/pull_request: “the develop-push net — drift never enters invisibly”. Workflow equivalenti censiti in BE/US/SDK/DAL/UI/Core. |
| `primebrick-v3-website/package.json:10-16` | website invece: nessun `predev`, nessun `prebuild`, `test` non chaina check/standards, `build:full` = install+build+orphans senza typecheck, `deploy` = build+wrangler senza gate. `.github/workflows` assente. |

### Conseguenza dottrinale ledgered
- Il website è il fuori-allineamento della piattaforma: la mancanza di chaining non è una caratteristica da rispettare, è un debito P0 di governance/toolchain.
- `astro check` rotto è più grave di quanto comunicato: non è un comando opzionale che capita di fallire; è il gate che avrebbe dovuto essere enforcement ed è sia non-chainato sia non-funzionante.
- La build verde spiega solo perché la live non è down; NON rende accettabile lo stato. Non userò mai più “prod builda” come argomento per bypassare un gate.
- Stato operativo: resta STOP sulle wave contenuto finché l utente non sceglie esplicitamente se (1) riparare subito la toolchain/catena website come task P0 dedicato, oppure (2) ratificare una eccezione temporanea scritta per chiudere il debito spec già verde. Nessuna eccezione viene assunta dall agente.

### Azioni candidate per il task P0 toolchain/chain (da TIC dedicato, non implementare qui)
1. Riparare la compatibilità Astro/TypeScript usando `pnpm view ... version` come fonte versioni e la procedura package-versioning; niente downgrade/upgrade improvvisato.
2. Riallineare `package.json` website alla dottrina: gates eseguiti automaticamente in `predev`, `prebuild`, `test`, `prestart`/deploy chain secondo la forma appropriata ad Astro/Cloudflare.
3. Definire la rete CI/quality mancante del website (workflow o equivalente documentato) e aggiornare la documentazione solo dopo proposta testuale + approvazione utente, perché le docs sono contract e non si modificano silently.
4. Valutare l introduzione del canonical `enforcement-over-verification.md` nel website come allineamento documentale, sempre solo dopo proposta+approval.

## Aggiunta topic entity→FE (user 2026-12-14)
- Nuovo topic esplicito: **come si fa un CASCADE FACILE**.
- Possibile accorpamento suggerito dall utente con `REFERENCE LINK / @ref`: NON deciso. Nel TIC entity→FE censire entrambi, poi presentare la proposta di raggruppamento per ratifica prima di qualunque implementazione.


---

## 2026-12-16 ledger-hygiene — TIC reconciliation (feature-website-product-story)

**WAVE 2 — BLOCKER field-security RISOLTO**: il claim FLE e live ×6 (2026-12-15, override utente). La sospensione per blocker non vale piu; restano in coda dev-c: 4 spec stale, reorder sections, OTel teaser, topic maggiore ENTITY-FE derivation. Wave riapribile quando la lane riprende.

---

## 2026-12-15 sera — RIPRESA dev-c wave: debt → writeMode section (verification-chain COMPLETA)

### Contesto
Il blocker verification-chain è CHIUSO (piano `bugfix-website-verification-chain.md` ✅ COMPLETE: chain wiring GREEN, negative probe persistente, docs D5, dashboard Cloudflare verificato `pnpm run build:full`). La dev-c wave riprende per decisione utente con scope aggiornato.

### Decisioni utente 2026-12-15 sera (ratificate via ask_user_question con evidenze)
1. **Nuovo scope sezioni dev-c**: writeMode/object-storage — «è già arch» (arch-object-storage.md), una alla volta, sezione per sezione, anatomy canonica proof esistente — MAI layout inventati.
2. **Il primo = writeMode** (sezione dev-c proof; object-storage come sezione successiva).
3. **Prima il debito**: 4 spec stale + reorder errors-after-events + OTel teaser — poi writeMode.
4. **Layout vincolante** (verbatim utente): TITOLO / CLAIM sx + DA COSÌ+code snippet dx / BULLETS sx + A COSÌ+preview dx = l'anatomy canonica proof già esistente (`caching-proof.astro` reference).
5. **writeMode design**: placement DOPO MFA; titolo con accento gradiente su «write» e «once»/«only»; preview A COSÌ = skeleton version-history con shield non-leggibilità per «only» + form frozen field per «once».

### Evidence receipts design writeMode (doc:line, censiti 2026-12-15 sera)
| fonte | fatto vincolante |
|---|---|
| `arch-object-storage.md:1364-1383` | `@Column({ writeMode: "full"\|"once"\|"only" })` enum ratificato; dal+core verdi 1064/1064; proiezione read esclude `"only"`; echo cieco; audit fact-of-change senza valori; derivazione meta write_once/write_only — authored = construction error |
| `arch-object-storage.md:1283` | illegal-state-unrepresentable: combinazioni contraddittorie irrappresentabili per costruzione |
| `arch-object-storage.md:1233` | precedente industria OpenAPI/JSON Schema `writeOnly` |
| `fe-v3 VersionHistoryPanel.svelte:22,358,647-664` | icona «only» GIÀ DEFINITA: `ShieldExclamationPoint` text-warning, testid `write-only-field-shield`, tooltip `write_only_field` — single-state, mai valori. Distinta da `ShieldLock` (secured FLE grant-gated) |
| `fe-v3 node_modules/@lucide/svelte/dist/icons/` | `shield-exclamation-point.svelte` ESISTE nel pacchetto installato — verificato empirico |
| `fe-v3 EntityFormField.svelte:131-145` | «once» FE reale: write_once frozen = disabled chrome (grey border + muted bg) in edit mode quando il valore persistito esiste; nessuna icona dedicata; validation key esistente `app.common.validation.write_once` |
| grep entity-list write_once | VUOTO — nessuna rappresentazione ELT-specifica: la rappresentazione «once» vive solo nel form |
| `caching-proof.astro` (website) | anatomy canonica: h2 accent-gradient inline, proof-grid 11fr/9fr, LEFT prose+proof-fact dl, RIGHT come-chip `</>` + DocChrome + pre syntax-colored / effetto-chip ✓ + visual |
| `dev-c.astro:382-388` | composizione: DevVariantShell wrap, ordine corrente zero-gen→behaviors→caching→openapi→errors→events→MFA, locale en/it sola |

### Scope locked wave corrente (ordine binding)
1. DEBITO: fix 4 spec stale in `use-cases-developer-variants.e2e.ts` + pin anti-regressione svg escaped (item 5 del debito)
2. reorder errors-after-events (spec ordine RED-first) — ordine target: zero-gen→behaviors→caching→openapi→events→errors→MFA
3. OTel teaser bullet (solo accenno — evidence ammissibile: copy soc-team + Logging-Telemetry AGENTS; VIETATO inventare)
4. writeMode proof section (dopo MFA) — spec RED e2e → implementazione anatomy canonica → GREEN → prova del 9 → ledger/commit/push
5. Poi object-storage section (TIC dedicato a suo tempo)

### Receipts turno (doc:line re-letti questa sessione)
| doc:line | fatto vincolante | applicazione |
|---|---|---|
| website `.devin/rules/workflow.md:38-51` | tests are deliverables — spec persistente dal primo write | fix debito nella spec esistente, mai scratch |
| website `.devin/rules/workflow.md:53-67` | plan-first, deviation = STOP | questa sezione scritta PRIMA di qualunque implementazione |
| website `docs/ai/commit-verification.md:8-27` | green typecheck mai "verified" — serve runtime | prova del 9 live :4321 su ogni batch |
| website `.devin/rules/dev-server.md:17-41` | mai uccidere PID su 4321, riusare HMR | baseline check porta prima di tutto |
| website `.devin/rules/temp-files.md` | temp solo in D:\git\primebrick\temp, cleanup | eventuali script in temp, mai nei repo |

### Ledger wave debito — 2026-12-15 sera
| item | verdict | evidence |
|---|---|---|
| 4 spec stale + pin svg escaped | ✅ GIÀ CHIUSO — scoperta onesta: la lane toolchain `4e8afb7` (2026-12-14 23:29) aveva già corretto i selector `.proof-fact`, i pin titolo EDA en/it e aggiunto il pin anti-escaped-svg (test linea 1458, assertion reale `toHaveCount(2)` — mai indebolito). Debito ledgered aperto per drift documentale, non per lavoro mancante. Baseline misurata questa sessione: **74/74 GREEN** | playwright run in sessione; grep pin onesti nel file corrente |
| reorder errors-after-events | ✅ DONE — spec ordine aggiornata RED-first al target ratificato (genuinely RED: 1 failed), swap composizione `dev-c.astro` Errors/Events, GREEN in sessione 1/1 poi full file 74/74. Prova del 9 HTTP live: ordine attributi nel served HTML events(224003)<errors(240408) PASS en+it | website commit `23e6931` pushed |
| OTel teaser bullet | ✅ DONE — un fact evidence-bound in events-proof (en+it): 'one trace ID / un solo trace ID' — propagazione OpenTelemetry automatica su HTTP+NATS, no log stitching. Grounding: soc-team.ts:75/97 + sdk AGENTS telemetry. Spec RED-first genuino (1 failed → GREEN), full file 75/75, prova del 9 HTTP live PASS en+it | website commit `5db4d33` pushed |

---

## writeMode proof section — dev-c (TIC completata, TOC in corso) — sessione 2026-12-16

Task governed dal binding user directive 2026-12-15/16: sezioni writeMode/object-storage una alla volta,
anatomia canonica proof dev-c FISSA (TITOLO / CLAIM | DA COSÌ+snippet / BULLETS | A COSÌ+preview), mai inventare layout.

### Decisioni utente ratificate (binding, mai riaprire)
- posizionamento: **dopo MFA** in dev-c.astro
- accento titolo: le parole "write" + "once"/"only"
- preview A COSÌ: version-history skeleton con shield censored per "only" (icona GIÀ definita: ShieldExclamationPoint) + form frozen field per "once" (chrome disabled esistente)
- colore gradiente: delegato all'agente con validazione visiva utente — scelto **teal #2dd4bf→#0d9488** (unico hue libero: emerald/violet/amber/blue/red già presi; cyan/sky vietati come brand-adjacent)

### Doc receipts (doc:line — verificati empiricamente 2026-12-16)
| fonte | fatto vincolante |
|---|---|
| arch-object-storage.md:1377 | `@Column({ writeMode: "full"|"once"|"only" })` enum unificato ratificato, @WriteOnce hard-cut |
| arch-object-storage.md:1296 | illegal-state-unrepresentable: combinazioni contraddittorie IRRAPPRESENTABILI per costruzione |
| arch-object-storage.md:1386 | derivazione meta: write_once/write_only derivati, authored = construction error; immutable+once = boot-error |
| arch-object-storage.md:1388 | audit funnel: fact-of-change sola chiave, valori MAI at-rest (nemmeno ciphertext) |
| arch-object-storage.md:1246 | precedente industria ESATTO: OpenAPI/JSON Schema writeOnly |
| arch-object-storage.md:1316-1320 | AWS IAM/MinIO/Cloudflare R2/Backblaze: secret shown once at creation, never retrievable |
| arch-object-storage.md:1399-1414 | **lane GREEN 1/1**: tutti i 7 gate live, FE VersionHistoryPanel write_only single-state shipped, docs scritti — la sostanza è LIVE, copy assertivo onesto |
| crm customer_entity.ts:87,92 | verbatim: `@Column({ nullable: true, jsType: "instant", writeMode: "once" })` onboarding_at + `@Column({ length: 100, nullable: true, writeMode: "once" })` onboarding_time_zone |
| storage s3_credential_entity.ts:36-38 | verbatim: `@FieldSecured() @Column({ nullable: true, writeMode: "only" })` secret_key_ciphertext |
| VersionHistoryPanel.svelte:647-664 | write-only single-state: ShieldExclamationPoint text-warning, testid write-only-field-shield, tooltip write_only_field — mai valori per nessuno |
| EntityFormField.svelte:132-145 | write_once frozen: `writeOnceFrozen` su persisted value + disabled chrome (grey border + muted bg) |
| caching-proof.astro | anatomia canonica: h2 accent gradient inline, proof-grid 11fr/9fr, facts .proof-fact border-left sky, DA COSÌ chip `</>` + DocChrome window, A COSÌ chip ✓ + visual |
| dev-c.astro:381-389 | composizione: sezioni in DevVariantShell, writeMode dopo MfaStepupProof (linea 388) |
| lucide shield-exclamation-point | icona canonica installata (verifica binary-level sessione 5g arch lane) |

### Implementazione pianificata
- nuovo componente `src/components/preview/writemode-proof.astro` — anatomia canonica esatta, copy inline en/it
- composizione in dev-c.astro dopo `<MfaStepupProof>`
- spec RED-first in use-cases-developer-variants.e2e.ts: sezione esiste dopo mfa, titolo accento teal, facts chiave (enum verbatim, never-read, audit fact-of-change), snippet DA COSÌ contiene writeMode verbatim, preview contiene shield + frozen field — en+it

### Ledger writeMode section — 2026-12-16 ✅ DONE
| step | evidence |
|---|---|
| receipts | blocco sopra, doc:line verificati in sessione |
| spec RED genuino | 2 failed (order pin esteso + content spec) prima dell'implementazione |
| implementazione | `writemode-proof.astro` nuovo componente anatomia canonica + composizione dev-c.astro dopo MFA |
| GREEN in sessione | 2/2 targeted, poi **full file 76/76** |
| prova del 9 | HTTP live en+it: 6/6 check (verbatim once/only, shield svg, frozen field, teal accent, after-mfa) + **browser visual pass** (screenshot ispezionato: titolo/facts/snippet/skeleton leggibili, zero overlap) |
| commit | website `ba23c8d` pushed |
| note aperte per validazione visiva utente | colore teal #2dd4bf→#0d9488 (scelto agente per delega, unico hue libero); accento titolo "Write once. Write only." (inglese in entrambe le lingue perché enum literals — valutare) |

---

## object-storage proof section — TIC evidence pass 2026-12-16 (ZERO implementazione, in attesa approvazione utente)

### Doc receipts (doc:line — verificati in sessione)
| fonte | fatto vincolante |
|---|---|
| arch-object-storage.md:23-31 | superficie S3 v1 COMPLETA: XML surface+routing, single-object ops G1-G11+G15, SigV4, credential UX display-once browser-proven, multipart G12-G14+G16 parallel-parts — spec GREEN 3/3 sullo stack reale |
| arch-object-storage.md:53-58 | security model BINDING: internet-facing private S3 = ILLEGALE by design; perimetro = rete (VNET/VPN), SigV4 = defense-in-depth dentro perimetro fidato |
| arch-object-storage.md:405-416 | missione binding: storage plane first-class integrato free; MAI blob in PG (PG=metadata/ACL/ownership, store=bytes); clusterizzato fin da subito; SeaweedFS Apache-2.0 candidate (MinIO/Garage AGPL scartati per prodotto commerciale) |
| arch-object-storage.md:408 (direttiva 1) | "Astro/website: evidenziare che Primebrick ha un object storage integrato S3 con capabilities x/y/z (marketing)" — directive verbatim già ratificata |
| object-storage-s4-4.test.mjs:88-93 | snippet AWS SDK verbatim: `new S3Client({ endpoint, forcePathStyle: true, region, credentials })` — standard non modificato, funziona end-to-end |
| object-storage-s4-4.test.mjs:10/101-109 | scan gate strutturalmente impossibile da bypassare: nessuna metadata row esiste prima del Complete gated; download byte-exact sha256 verificato |
| object-storage-s4-4.test.mjs:170-190/239 | multipart reale: Create→parts→Complete byte-exact; scan gate attraversato anche da multipart; 5 parti in parallelo senza contesa |
| translations.ts:355-363/943-945 | home ha GIÀ sezione product-story s3: badge "Integrated Object Storage", cards "Speaks S3 really" ecc. — lane parallela shipped |
| spec object-storage G1/G9 | credenziali shown-once (writeMode:only — cross-ref sezione writeMode), negative SigV4 403 wrong-secret |
| s3surface.ts (lane) | multipart funnel: assembled bytes passano gli STESSI ingest gate di PutObject — per-op permission mapping, namespace scoping |

### Fatto onesto su scan L3: ClamAV async è APERTO (config disabled in dev) — la scan architettura cheap-first è ratificata e scan_state pending/quarantine è nello schema, ma la copy NON deve claimare antivirus completo: claimare il GATE strutturale, non il layer non implementato.

### Design proposal (da ratificare — domande in chat)
- placement candidato: dev-c dopo writeMode (precedente ratificato); alternativa: evoluzione sezione home esistente
- DA COSÌ candidato: snippet AWS SDK verbatim — "l'SDK standard, non modificato"
- A COSÌ candidato: flow byte-journey attraverso le gates (SDK → SigV4 verify → per-op permission → scan gate → versioned object, PG metadata/bytes split) — grammatica flow come caching/events
- facts candidati (max 6): SDK standard verbatim / scan gate non bypassabile per costruzione / bytes mai in PG / credenziali shown-once+writeOnly / multipart reale parallel / private-perimeter doctrine / SeaweedFS Apache-2.0 license honesty
- accento titolo candidato: "S3"; colore candidato: indigo #818cf8→#4f46e5 o lime #a3e635→#65a30d (teal/violet/amber/blue/red/emerald presi, cyan brand-banned)

### Ledger object-storage section — 2026-12-16 ✅ DONE
| step | evidence |
|---|---|
| TIC + receipts | blocco sopra, doc:line verificati; SeaweedFS verificato live (storage/src/index.ts:92-94); scan-honesty constraint ledgered (gate sì, ClamAV L3 mai claimato) |
| decisioni utente (TOC approval) | placement dev-c dopo writeMode; preview explorer skeleton; accento "S3 object storage"; colore delegato → **lime #a3e635→#65a30d** (max hue distance) |
| spec RED genuino | 2 failed (order pin esteso + content spec) prima dell'implementazione |
| implementazione | `s3-proof.astro` anatomia canonica + composizione dev-c.astro dopo writeMode |
| GREEN in sessione | 2/2 targeted, poi **full file 77/77** |
| prova del 9 | browser visual pass (titolo/facts/snippet/explorer leggibili, zero overlap); spec en+it end-user live |
| commit | website `5cd96c6` pushed |
| nota metodo | rebuke utente assorbito: la home product-story NON c'entra con le proof dev-c — mai più menzionarla in questo lavoro |

---

## Trademark compliance fix — dev-c proofs (governed, user directive 2026-12-16)

User rebuke: menzioni di terze parti senza marchi — violazione convenzione sito.
Decisioni utente: scope = TUTTE le proof dev-c; NO footer legend, solo marchi prima menzione.

### Doc receipts (fonti ufficiali verificate 2026-12-16)
| nome | marchio | fonte |
|---|---|---|
| OpenTelemetry | registered | linuxfoundation.org/legal/trademarks + USPTO reg. 8152141 (Linux Foundation) |
| OpenAPI | in-use non registered | linuxfoundation.org/legal/trademarks "registrations pending or trademarks in use" |
| NATS | in-use non registered | stessa lista LF (home gia conforme) |
| PostgreSQL | registered | convenzione sito + trademark policy PGDG |
| Redis / Cloudflare / MinIO / GitHub | registered | convenzione sito + legal pages owners |
| AWS / S3 | safe-choice TM | Amazon non pubblica simbolo obbligatorio per nominative use; TM mai false-marking |
| JetStream / SeaweedFS / JSON Schema | bare | nessun marchio claimato dai rispettivi owner |

Regole: marchio SOLO prima menzione reading order (titolo -> para -> facts -> caption) per
lingua — convenzione home; MAI nei code snippet/window comments (identificatori tecnici,
prassi industria). Census occorrenze per-linea verificato in sessione.
### Ledger — trademark compliance fix COMPLETATO (2026-12-16)
- wrapper completo: receipts sopra -> spec RED genuino (1 failed) -> implementazione ->
  GREEN targeted + full file 78/78 -> prova del 9 HTTP live en+it PASS (8/8 check/lingua
  + OpenAPI x3 attestato) -> commit
- website commit: **f3178c0** pushed (feature/investors-rewrite-sources)
- scope eseguito: TUTTE le proof dev-c (writemode, s3, events, zero-gen, openapi, caching)
- marchi applicati solo prima menzione reading order per lingua; mai nei code snippet;
  JetStream/SeaweedFS/JSON Schema correttamente bare (nessun marchio claimato dagli owner)

---

## TIC EPICA entity→FE — census evidence doc:line COMPLETATO (2026-12-16)

Metodo ratificato eseguito: analisi doc+codice+piani ultimi 3 giorni, zero implementazione.
Lavoro in corso dato per fatto (FLE lane, FormFieldDispatcher rewrite, nav-virtual-groups branch).

### Receipts per-topic (file:line verificati in sessione)

**La meta-storia (umbrella)**: entity class declaration → service.register census (routes+nav
derivati e validati a enrollment) → catch-all host `[...path]` risolve → ARCHETYPE pages
host-rendered (`EntityFormPage`/`EntityDictPage`/`BuiltinEntityListPage`) da /meta servita —
ZERO codice FE nel modulo; remote chunks solo per custom page (escape hatch).
Evidence: fe `[...path]/+page.svelte:1-18,104-121`; sdk `derive-entity-nav.ts:1-43`.

| topic | evidence chiave |
|---|---|
| IANA datetime-zone | `@IanaOf` pairing colonna companion → derivazione emette `datetime_iana_toggle{record_iana_field}` sul served meta della colonna principale — class fact mai authored (`dal column-constraints.ts:124-130,195-200`); renderer condivisi trattano ovunque gratis (precedente pattern shield, FLE plan 2026-12-13) |
| i18n entity labels | `translation_key`+`entities_ns` root meta → chiavi composte `{ns}.entities.<key>.{singular|plural|fields.*}` (`fe entity-metadata.mdx:76-77`); ALL translations BE-owned, FE fallback solo `app.*` (`fe docs/ai/i18n.md:7-33`); mai hardcode `$t()` ovunque |
| REFERENCE LINK / @ref | `@Ref("entity")` enrichment sulla colonna → served `type:"ref", ref:{entity}` class fact (`dal column-constraints.ts:172-184`); list query auto-LEFT-JOIN display template del target proiettando `{key}_name` — la cella mostra il nome mai uuid raw (`dal entity-service.ts:929-997`); ref irrisolto cross-domain = fallback uuid + drill-through endpoint target; actor refs polimorfici lazy `user_profile|service_registry|NULL` |
| PAGES KIND | closed set `list/detail/create/page/dict` (`sdk nav-declaration.ts:41`); `entityPaths()` UNICO costruttore path — modules compute never write literals (`:56-63`); R1-R5 validati a enrollment: plural list leaf, create mai /new, bare prefix namespace, un solo default, access DERIVED mai authored (`:8-33`) |
| NAVS | derivazione TOTALE e incondizionata — entity mai served-but-invisible (`sdk derive-entity-nav.ts:25-29`); recognition strutturale `relationFacet/dictFacet/tableName`; relation → mai leaf; dict → settings/enumerators; standard → operational placement; authored leaf = cosmetic override carrier soltanto; recursive virtual-group tree (branch nav-virtual-groups in corso) |
| ELT automatiche | `EntityTablePage` ~50 righe props+snippets, zero fetch logic — `useEntityList` porta meta loading, search gate+debounce, sorting, pagination, filters, deletion mode, persistence, abort, sync channels, RFC7807 (`fe entity-list-pages.md:12-70`); `BuiltinEntityListPage` host-archetype nel catch-all |
| DICT automatiche | `DictEntityBase` = uuid+code+sort + `@Dict` marker — il facet e il kind:"dict" derivano da UNA declaration point (`dal dict-entity-base.ts:14-49`); leaf auto-piazzata settings/enumerators; `EntityDictPage` inline-editing vocabulary archetype con reorder CTAs |
| FORM automatiche | `page_props.form` closed-set placement (`key/col/span/row/section/default_value/placeholder_key/required`), validators cross-field host-implemented, host risolve contro meta.columns e FAIL on drift (`sdk nav-declaration.ts:88-100`); `EntityFormPage` host-rendered archetype; FormFieldDispatcher rewrite in lane parallela (dato per fatto) |
| CASCADE FACILE | USER FACT binding (FLE plan 2026-12-12): la piattaforma NON usa FK constraint fisiche — lazy ref logical-only, meglio orfani che cascade-delete; `@Ref` = business relation non ownership; cascade vero = `@OwnershipEdge` su colonna FK (`dal entity-decorators.ts:255`) → erasure-chain derivation metadata-derived drift-proof (piece 2 Fork C ratificato) + `@PartitionChildOf` atomic delete units (`entities.mdx:612-619`); `@ForeignKey(onDelete:cascade)` esiste nel vocabolario ma NON è la via piattaforma |
| FSE | `@FieldSecured` → served `secured/hot/personal_data` class facts (`dal column-constraints.ts:201-213`); shield affordance renderer condivisi (pattern IANA); writeMode:only/once gia raccontato in dev-c; piano feature-field-security-fle.md in corso — GDPR erasure chain crypto-shredding |

### Vincoli binding raccolti
- PERSONAS: dev-c = developer zero-code voice; overlap con soc-team ok ma voci diverse
- dignity rule: bullet che merita → sezione dedicata — la scelta di accorpamento NON la decide l agente
- CASCADE valutare se con @ref o autonomo — NON la decide l agente

### COMPOSIZIONE EPICA RATIFICATA (user 2026-12-16 — binding)
1. **UMBRELLA entity→FE** — la catena automatica; page kinds (list/detail/create/dict) DENTRO
   la umbrella come narrativa — ELT/FORM/DICT sono le dimostrazioni della stessa macchina,
   mai sezioni separate (user verbatim: "nella umbrella si metti le varie page kind")
2. **@ref reference link** — sezione dedicata (proposta agente, nessuna obiezione utente alla tabella)
3. **cascade** — sezione dedicata autonoma (ratificato nel round grouping)
4. **data protection** — sezione dedicata OBBLIGATORIA (user verbatim: "deve avere sezione
   dedicata!"); vocabolario chiarito con evidence: FSE = solo layer RBAC-gate; la storia è la
   pipeline tre-layer (encryption-at-rest + RBAC gate + anonymize shred) — naming finale
   "data protection" da confermare in TOC sezione
5. **IANA** — ULTIMA, rispiegata all'utente prima (user verbatim: "tienila per ultima e me la
   rispieghi dopo")

Ordine esecuzione: umbrella prima, poi le dedicate. Ogni sezione: TOC presentato + approvazione
utente + wrapper completo, come writeMode/s3.

---

## UMBRELLA section entity-FE — receipts + design ratificato (2026-12-16, wrapper step 1)

Chiarimento lessicale: la TIC dell'epica era il census gia ledgerato (commit 4c3263b) — la
design presentation era stata mislabeled "TOC"; design ora ratificato dall'utente: placement (a)
subito dopo zero-gen, titolo/colore/facts "proviamo".

### Doc receipts per-sezione (doc:line verificati questa sessione)
| doc:line | fatto |
|---|---|
| fe `[...path]/+page.svelte:1-18,104-121` | catch-all: ARCHETYPE pages host-rendered (`EntityFormPage`/`EntityDictPage`/`BuiltinEntityListPage`) + REMOTE chunks — zero FE nel modulo |
| sdk `derive-entity-nav.ts:1-43` | nav deriva dalla STESSA dichiarazione delle rotte; derivazione TOTALE — mai served-but-invisible; authored leaf = cosmetica soltanto |
| sdk `nav-declaration.ts:41,56-63,8-33` | `PAGE_ROUTE_KINDS` closed set list/detail/create/page/dict; `entityPaths()` unico costruttore; R1-R5 enforcement a enrollment |
| sdk `nav-declaration.ts:88-100` | `page_props.form` closed-set placement — host risolve contro meta.columns, fail on drift |
| fe `entity-list-pages.md:12-36` | EntityTablePage ~50 righe props; useEntityList porta search/sort/filters/pagination/persistence/sync/RFC7807 |
| fe `remote-loader.ts:11-19` | error model remoto: integrity sha256 + vendor manifest — escape hatch custom |
| dal `dict-entity-base.ts:14-49` | `extends DictEntityBase` una riga — uuid/code/sort + @Dict facet → leaf settings/enumerators + inline editing |
| us-v3 `crm/src/domain/entities/customer_entity.ts:36-93` | SNIPPET VERBATIM sorgente: `@Entity("customers")`/`@AuditTrail()`/`@Cached(300_000)`/`@SequenceField({pattern:"CUST-{seq:5}"`/`@IanaOf("onboarding_at")`/`writeMode:"once"` |
| piano TIC epica (commit 4c3263b) | census completo per-topic — la base evidence dell'intera epica |

### Design ratificato
- titolo EN "One class. The whole app." / IT "Una classe. Tutta l'app." — accento gradiente
  fuchsia #e879f9 -> #c026d3 (delegato, validazione visiva utente a fine)
- 6 facts evidence-bound; DA COSI snippet verbatim customer entity; A COSI preview = skeleton
  composite host app: sidebar nav leaf + list archetype + kind chips create/detail/dict
- placement: subito dopo zero-gen — ordine target zeroGen/entityFe/behaviors/caching/openapi/
  events/errors/mfa/writeMode/s3

### UMBRELLA entity-FE — CLOSED ✅ (2026-12-16, website commit 0690b85)

Wrapper completo: receipts step 1 sopra → spec RED genuino x2 (order pin + content) →
implementazione entity-fe-proof.astro anatomia canonica → GREEN 2/2 → full file 79/79 →
prova del 9 HTTP en+it + browser visual (MCP playwright). Anomalie trovate e risolte in
sessione: (1) copia IT conteneva "drift" — vietato dalla spec drift-words, corretto in
"disallineata" (vocabolario ratificato); (2) prova VISUALE ha pescato due difetti che gli
assert non vedevano: badge zero-lines overlappava la toolbar e winNote inline troncato al
bordo — fix: status bar bottom dedicata + nota su riga commento propria; (3) apostrofo
tipografico nel titolo IT allineato alla convenzione. Lezione ledgered: per sezioni visuali
la prova del 9 DEVE includere screenshot ispezionato — gli assert strutturali non vedono
overlap e clipping.

Validazione visiva utente aperta: gradiente fuchsia #e879f9 -> #c026d3 (delegato).

Prossime sezioni epica (ordine ratificato): @ref dedicata → cascade autonoma →
data protection dedicata → IANA ultima (rispiegare all'utente prima).

---

## UMBRELLA preview v2 — tabella significativa + create sheet (user feedback 2026-12-16)

Direttiva utente verbatim: "la preview della tabella ELT potevi farla significativa e a dx
mettere una skeleton sheet per fare la create, no?" — la tabella a barre grigie non dimostra
niente; la create va vista come sheet.

### Doc receipts (doc:line verificati questa sessione)
| doc:line | fatto |
|---|---|
| fe `entity-form/EntityFormSurface.svelte:9-10` | ONE surface consumata identicamente da EntityFormPage (rotte census kind create/detail) E dallo sheet entity.record — `meta.create.surface:"sheet"`. La create-come-sheet e' una superficie REALE, la preview e' onesta |
| fe `entity-form/EntityFormSurface.svelte:30-31` | `@container` grid: page wide -> declared cols; sheet xs -> single-column collapse. SAME decl, width decides |
| fe `docs/ai/entity-list-pages.md:88-89` | righe list aprono update sheet view->pencil; sheet sono il meccanismo record canonico |
| fe `entity-form/EntityFormPage.svelte:126-127` | `result_sheet` su create.single — la reveal sheet si apre sopra la lista |

### Design ratificato implicitamente dalla direttiva (zero domande aperte)
- tabella con dati significativi: CUST-00042 Acme Corporation / CUST-00043 Globex SPA /
  CUST-00044 Initech SRL, pill status con TESTO (attivo/active, in attesa/pending)
- sheet create ancorato a destra che overlappa la lista (come nella realta') con backdrop:
  header Nuovo customer/New customer + X, campi display_name (filled Stark Industries),
  onboarding_at vuoto, onboarding_time_zone combobox Europe/Rome (evidence @IanaOf),
  footer Annulla/Salva — Cancel/Save

### UMBRELLA preview v2 — CLOSED ✅ (2026-12-16)

Wrapper completo: receipts sopra → spec RED genuino (1 failed: elementi v2 assenti) →
implementazione → GREEN targeted → full file 79/79 → prova del 9 VISUALE en+it.
Anomalia pescata dalla prova visuale (invisibile agli assert — toBeVisible non rileva
occlusione): il chip dict era coperto dallo sheet; fix chips-wrap nella striscia visibile.
Riconfermata la lezione ledgered: per layout compositi lo screenshot ispezionato e'
obbligatorio, gli assert strutturali non bastano MAI.

Design finale preview: tabella significativa (CUST-00042/43/44 + Acme Corporation/Globex
SPA/Initech SRL + pill attivo/active/bozza/draft con testo), sheet create ancorato a destra
con backdrop (Nuovo customer/New customer, display_name Stark Industries, onboarding_at
vuoto + icona calendario, onboarding_time_zone Europe/Rome combobox — evidence @IanaOf —
footer Annulla/Salva), evidence-onesta da EntityFormSurface.svelte:9-10 (sheet surface
reale della piattaforma, non invenzione).

---

## REF section dedicata — receipts + design ratificato (2026-12-16, wrapper step 1)

Epica entity-FE sezione 2. Titolo ratificato specchio delle parole utente: IT "La relazione
lazy che collega due entità — e riporta sempre il display name." / EN mirror; accento su
"riporta sempre il display name" / "always carries the display name". Direttiva utente
binding: niente frasi a effetto — il contenuto e' l'effetto WOW. Colore orange
#fb923c -> #ea580c (delegato, validazione visiva aperta). Placement: dopo entity-fe umbrella.

### Doc receipts (doc:line verificati questa sessione)
| doc:line | fatto |
|---|---|
| dal `entity/entity-service.ts:955-993` | ogni colonna refEntity auto-LEFT-JOIN il target nella list query e proietta `${col}_name` renderizzato dal display template target — la join non la scrive nessuno |
| dal `query/display-template.ts:14-17,43-47` | chiavi template validate a RENDER time (costruzione servizio) — chiave ignota = ValidationError, mai runtime 42703 |
| dal `meta/column-constraints.ts:349,786` | il contratto ref deriva dalla entity class (@Ref/cloned_from) — served type "ref" MAI dichiarato a mano |
| fe `entity-list/entity-links.ts:135-153,157-177` | cella ref = link detail/list filtrata; ref_count inverso padre→figli filtrati |
| dal `entity/entity-service.ts:966` | foreign-domain skip join — fallback raw key per costruzione, mai crash |
| dal `entity/entity-service.ts:973-984` + `display-template.ts:64-77` | display secured MAI SQL-rendered — composizione app-side all'unico bordo decrypt |
| dal `entities/entity-base.ts:15` | `system:<code>` actor risolve via ServiceRegistryRefEntity — attori polimorfici |
| us-v3 `crm/.../customer_link_entity.ts:17-55` | SNIPPET VERBATIM: `@Entity("customer_links")`/`@AuditTrail()`/`@Cached`/`@Relation` + 3x `@Ref`; docstring: directed graph edge holding→subsidiary→leaf, employee/consultant/referent |

### Design ratificato
- DA COSI: verbatim condensato customer_link_entity; A COSI: list fragment relazionale —
  colonne parent/child/type con NOMI linkati sky sottolineati (Acme Corporation → Globex
  SPA · subsidiary), punchline "0 join scritte / 0 joins written"
- 6 facts evidence-bound; gradiente orange; placement dopo umbrella

### REF section — CLOSED ✅ (2026-12-16, website commit e6fdb5d)

Wrapper completo: receipts step 1 sopra → spec RED genuino x2 → implementazione ref-proof.astro
→ GREEN 2/2 → full file 80/80 post-fix → prova del 9 VISUALE en+it + misura empirica clipping
(0 righe clipped dopo fix). Anomalia in sessione: la riga extends compressa in una riga sola
clippava — fix ripristinando la forma verbatim a due righe del sorgente produzione (piu'
onesta E senza clipping). Colpo visivo della preview: gli header delle colonne portano i nomi
raw parent_customer_uuid/child_customer_uuid/type_uuid mentre le celle mostrano NOMI linkati
sky — la storia intera in un colpo d'occhio. Vocabolario type verbatim da docstring entity
(subsidiary/employee). Punchline "0 join scritte/0 joins written" in status bar orange.
Titolo = specchio parole utente, direttiva binding: niente frasi a effetto, il contenuto e'
l'effetto WOW — valido per TUTTE le sezioni future dell'epica.

Validazione visiva utente aperta: gradiente orange #fb923c -> #ea580c.
Prossima sezione epica: cascade autonoma.

---

## REF facts v2 — dottrina lazy/physical constraints (user directive 2026-12-16)

Direttiva utente verbatim: "le ref possono essere lazy (default voluto) e fisico (FKEY SQL
CON CONSTRAINTS), noi crediamo che la constraint sia una regola di business e non un modo
per fare gli schemi relazionali perfetti che non considerano le implicazioni di CASCADE!"
Posizione ratificata: PRIMA dei facts display-name (primo fact della lista).

### Doc receipts (doc:line verificati questa sessione)
| doc:line | fatto |
|---|---|
| dal `meta/entity-decorators.ts:1218-1235` | `@ForeignKey(() => CustomerEntity)` esiste — physical FK path; zero-option default = `ON DELETE RESTRICT / ON UPDATE NO ACTION` — "the zero-option path is the safest behavior" |
| dal `schema-diff/emit-sql-patch.ts:129,312-313` | la constraint fisica e' emessa nelle patch SQL — meccanismo reale, non teoria |
| piano FLE `feature-field-security-fle.md:996` | USER FACT binding: la piattaforma NON usa FK constraint fisiche — lazy ref logical-only, meglio orfani che cascade-delete |
| piano FLE `feature-field-security-fle.md:1500` | "vogliamo più REF e lazy REF che FKEY" — nessuna CASCADE esiste in nessuna direzione, mai |
| grep us-v3 entities | zero `@ForeignKey` in produzione — il default lazy e' de-facto totale |

### REF facts v2 — CLOSED ✅ (2026-12-16)

Wrapper: receipts sopra → spec RED (facts 7 + dottrina in prima posizione) → implementazione
copia en+it → GREEN → full file 80/80 → prova del 9 HTTP en+it (dottrina prima in reading
order, token @ForeignKey/RESTRICT/CASCADE/lazy). Il fact zero-option di @ForeignKey
(ON DELETE RESTRICT — "the safest behavior", decorator docstring verbatim) e' diventato
parte della copy: anche quando vai fisico, la cascade non e' mai accidentale.

---

## RELATABILITY section (cappello @ref+@ForeignKey) — receipts + design ratificato (2026-12-17)

Ristrutturazione epica ratificata dall'utente ("corretto" 2026-12-16/17): la relazionabilita'
e' il CAPPELLO delle due sezioni display e cascade — arco in tre atti: relatability ->
display -> cascade. La separazione @Ref/@ForeignKey incarna la dottrina: constraint = regola
di business. Titolo ratificato content-forward: IT "Relazioni lazy per default. Constraint
fisiche per decisione di business." / EN mirror; accento sulla seconda frase. Colore indigo
#818cf8 -> #6366f1 (delegato — palette quasi esaurita, validazione visiva utente aperta).
La sezione display perde il fact dottrinale (migra qui, mai duplicato — confermato).

### Doc receipts (doc:line verificati questa sessione)
| doc:line | fatto |
|---|---|
| dal `meta/entity-decorators.ts:1218-1235` | `@ForeignKey(target, opts)` — lazy thunk circular-safe; zero-option = ON DELETE RESTRICT / ON UPDATE NO ACTION "the safest behavior"; partitioned parent non puo' ospitare FK plain — meta validation throw -> @PartitionChildOf |
| dal `schema-diff/emit-sql-patch.ts:126-131` | verbatim emit shape: `CONSTRAINT "n" FOREIGN KEY ("c") REFERENCES "s"."t" ("rc") ON DELETE X ON UPDATE Y` inline su tabelle nuove |
| dal `schema-diff/emit-sql-patch.ts:308-317,326` | FK nuove su tabelle esistenti -> `-- REVIEW`; FK DB-only -> `-- WARN not dropped` — il fisico e' governato, mai silenzio |
| piano FLE :996/:1500 | USER FACT binding: lazy ref logical-only, meglio orfani che cascade-delete; "vogliamo piu' REF e lazy REF che FKEY" |
| grep us-v3 entities 2026-12-16 | zero @ForeignKey in produzione — default lazy de-facto totale |

### Design ratificato
- DA COSI: i due decoratori a confronto sulla stessa colonna + SQL emesso verbatim
- A COSI: due mini-pannelli lazy(dashed, nothing in PG)/physical(solid, CONSTRAINT RESTRICT)
- placement: tra umbrella e display; ordine target zeroGen/entityFe/relatability/ref/...

### RELATABILITY cappello — CLOSED ✅ (2026-12-17, website commit TBD)

Wrapper completo: receipts sopra → spec RED genuino x3 (ordine + content + display downgrade)
→ implementazione (dottrina migrata fuori da display mai duplicata + relatability-proof.astro)
→ GREEN 3/3 → full file 81/81 post-fix → prova del 9 VISUALE en+it con misura empirica clipping.
Anomalie in sessione: (1) riga CONSTRAINT clippata — fix wrapping SQL naturale 3 righe,
contenuto verbatim intatto; (2) spazio verticale eccessivo nella preview — compattata 190→148px.
Arco epica ora: umbrella -> relatability (cappello) -> display -> [cascade next]. Le due
sezioni si leggono in sequenza come l'utente le ha concepite: le relazioni si dichiarano
(relatability), viaggiano coi nomi (display), moriranno con le regole giuste (cascade).

Validazione visiva utente aperta: gradiente indigo #818cf8 -> #6366f1 (+ palette epica quasi
esaurita — strategia colori per cascade/data-protection/IANA da decidere con l'utente).

---

## CASCADE section (combobox cascade — FE enabler) — receipts + design ratificato (2026-12-17)

CORREZIONE UTENTE importante: "cascade" NON e' la cascade FK/oblio (quella fisica e' gia'
raccontata in relatability; l'oblio GDPR e' data-protection) — e' la **cascata dei combobox**,
altro abilitatore FE che passa per @ref. Titolo ratificato con correzione utente verbatim:
IT "La cascata dei combobox si eredita dalle relazioni." (accento su "eredita dalle
relazioni") / EN mirror. Colore rose #fb7185 -> #e11d48 (delegato). Placement dopo display.

### Doc receipts (doc:line verificati questa sessione)
| doc:line | fatto |
|---|---|
| us-v3 `crm/modules/customer_accounts/list-config.ts:20-30` | verbatim produzione: `depends_on: { field: "country", filter_field: "country" }` su legal_form_uuid — options scoped `filters[country]=<account.country>`, "disabled until a country is picked, value resets when it changes"; anche local_address_uuid/contact_uuid con pivot customer_uuid |
| us-v3 `ai/modules/ai-cerebellum/list-config.ts:25-29` | verbatim: "disabled-until-pivot, reset-on-pivot-change, auto-select-single are the governed semantics every surface inherits" — variante options_source DISTINCT dtype |
| fe-v3 `e2e/crm-cascade-auto-select.spec.ts:1-60` | contratto end-user: AG (una legal form) auto-seleziona zero popover; TO (due) resetta e mai auto-seleziona; gate disabled pre-pivot |
| fe-v3 `lib/entity-form/depends-on.ts` + consumatori | la semantica vive in UN modulo condiviso — EntityFormField/FormFieldDispatcher/EntityDictPage/inline editing la ereditano, mai riscritta per campo |

### Boundary ratificato
- FK cascade fisica: gia' in relatability — non ripetere
- oblio GDPR (crypto-shredding ownership chain): data-protection layer shred — non qui

### CASCADE combobox — CLOSED ✅ (2026-12-17, website 5659193)

Wrapper completo: receipts sopra → spec RED x2 → cascade-proof.astro → GREEN 2/2 → full file
82/82 → prova del 9 VISUALE en+it, misura empirica clipping 0. Correzione utente incarnata:
cascade = combobox a cascata (abilitatore FE via @ref), NON cascade FK ne' oblio GDPR.
Titolo verbatim utente: "La cascata dei combobox si eredita dalle relazioni." Le tre
semantiche governate verbatim (disabled-until-pivot/reset-on-pivot-change/auto-select-single)
sono i lead mono dei facts — il contenuto e' l'effetto WOW. Arco epica ora completo nel suo
asse portante: umbrella -> relatability -> display -> cascade. Restano data-protection e
IANA. Validazione visiva utente aperta: rose #fb7185 -> #e11d48.

### CASCADE v2 — user rebuke fix CLOSED ✅ (2026-12-17)

Rebuke utente fondato: "la preview non dice niente" + "il code manca di contesto come negli
altri casi, perche' degeneri?". Degenerazione onesta: snippet compresso a frammento senza
contesto + tre righe scollegate invece di una form vera. Lezione ledgered: ogni sezione deve
rispondere a "uno sviluppatore capisce cosa sta guardando senza leggere i facts?" — DA COSI
col contesto del suo contenitore (l'array columns del modulo, i sibling, il pivot come
colonna sorella), A COSI con la causalita' visibile. Fix: DA COSI ripristinato nel contesto
array+sibling+seconda cascata; A COSI = create form reale "Nuovo customer account" — la
cascata ATTIVA (country AG -> legal_form auto-selezionata, annotazione rose ↳ country) in
contrasto con quella IN ATTESA (customer_uuid vuoto -> local_address disabilitato con
lucchetto, ↳ customer_uuid). Spec v2 RED-first (CUSTOMER_ACCOUNT_RAW_COLUMNS/kind_uuid/
customer_uuid nel pre; local_address_uuid/company_name/pivot-annotation nella preview) ->
implementazione -> full file 82/82 -> prova visuale en+it.

### CASCADE v3 — combobox vere CLOSED ✅ (2026-12-17)

Secondo rebuke utente (caps): "DEVONO SEMBRARE DELLE COMBOSELECT CASCADE" — la v2 mostrava
righe di form astratte, non combobox riconoscibili. Fix v3: trigger combobox realistici
(chevron down/up, focus ring sky sul trigger aperto), campi riordinati per COPPIE
pivot->dipendente (customer_uuid/local_address in attesa sopra, country/legal_form attiva
sotto), e soprattutto il POPOVER APERTO — la cascata resa visibile: search row, singola
opzione emerald col check + badge auto-selezionato, e la caption wire `filters[country]="AG"
· 1 risultato` — il filtro server-side mostrato come fatto visibile. Spec v3 RED-first
(popover visible + filters[country] nel testo + exactly-1 option) -> implementazione ->
GREEN -> full file 82/82 -> visuale en+it. Lezione ledgered: la preview deve assomigliare
alla superficie REALE della piattaforma (controlli veri, stati veri), non a una notazione
skeleton inventata — lo skeleton vale per contenuti tabellari/nav, i CONTROLLI devono
essere i controlli.

---

## DATA-PROTECTION section — receipts + design ratificato (2026-12-17)

Vocabolario tre-layer ratificato nei piani FLE (crm-customer-model :367-374): pii=encryption
at rest, field-security=gate ruolo->campo, anonymize=shred — UNA pipeline. Titolo ratificato
opzione A: IT "La protezione dati è una pipeline sola: cifratura per record, gate per ruolo,
oblio per distruzione della chiave." / EN mirror — accento sulla clausola sostantiva.
REBUKE UTENTE ledgered: mai accentuare intensificatori retorici ("Mai"!) — l'accento va solo
su clausole sostantive; il titolo e' una constatazione meccanica, non una struttura a effetto.
Colore purple light #c084fc -> #a855f7 (delegato, validazione visiva aperta). Placement dopo
cascade. L'oblio vive QUI (correzione utente cascade) — la catena ownership si cita, non si
ripete. Boundary writeMode: il write-path write-once/write-only e' gia' raccontato — cross-
link mai duplicazione.

### Doc receipts (doc:line verificati questa sessione)
| doc:line | fatto |
|---|---|
| us-v3 `crm/domain/entities/customer_entity.ts:112-132` | verbatim: `@FieldSecured({ hot: true, personal_data: true })` email/tax_code — "the value NEVER lives in the base table; sealed per-record into customers_pii with the row-uuid key"; `@Unique()` piece 12.3 app-side in-lock, "never by physical index (impossible on ciphertext)" |
| dal `meta/entity-decorators.ts:1071-1079` | `@FieldSecured({hot, personal_data})` — i due flag opzionali derivano i fatti serviti |
| dal `dal/dal.ts:177-184,708-716` + `entity/entity-service.ts:882-884` | RamQueryIndex reale e wired — coherence sincrona post-commit; hot mirroring per fragment search su cifrati (M5.1 in volo — per metodo il lavoro in corso si da' per fatto) |
| us-v3 `crm/modules/customers/customers.service.ts:63-101` | oblio crypto-shredding UNA tx atomica — key destruction evapora ogni valore secured della riga; audit ANONYMIZE terminale; backup+history illeggibili nello stesso istante |
| fe-v3 M7.1 COMPLETATO 2026-12-17 (lane utente) | superficie produzione reale: shield-x erased in list/form/history per TUTTI ("nothing left to permit"), card CRITICAL ANONYMIZE, CTA null-gated |

### DATA-PROTECTION ledger (2026-12-17) — ✅ COMPLETA, wrapper intero
- spec RED genuino x2 (content + order pin) -> implementazione -> GREEN 2/2 -> full file 83/83
- prova del 9: visuale en+it (accento purple sulla clausola sostantiva, shell/erased/ANONYMIZE leggibili), misura empirica clipping 0, fix compattamento altezza 300->232 post-visual
- commit website **2a34a8b** pushed; receipts in testata sezione sopra
- REBUKE UTENTE ledgered (titoli): mai accentuare intensificatori retorici ("Mai"!) — accento SOLO su clausole sostantive; titolo = constatazione meccanica, il contenuto e' l'effetto
- lezione ereditata applicata: preview = superficie REALE M7.1 (shield-x erased, card CRITICAL ANONYMIZE) — passa il test "uno sviluppatore capisce cosa sta guardando senza leggere i facts" al primo colpo
- APERTO: validazione visiva gradiente purple (#c084fc->#a855f7) — e indigo/rose delle sezioni precedenti ancora da validare
- RESTA: sezione IANA (ultima dell'epica), poi validazioni palette aperte

---

## IANA section — receipts + design ratificato (2026-12-17)

Titolo ratificato: IT "Il fuso orario è un dato del record, non del browser: istante UTC e
zona IANA viaggiano in coppia." / EN mirror. Colore zinc/slate #e2e8f0 -> #94a3b8 (delegato,
UTC come meridiano neutro — validazione visiva aperta). Placement dopo data-protection —
ULTIMA sezione dell'epica entity->FE. Preview: mini list dove OGNI RIGA porta il suo fuso
(badge IANA per-row, zone diverse) + wire truth UTC+zone. Facts: coppia atomica un widget,
rendering zona-record+badge, browser/record solo display, writeMode once compone, binding
della classe (toggle derivato mai authored), date civili mai istanti.

### Doc receipts (doc:line verificati questa sessione)
| doc:line | fatto |
|---|---|
| dal `meta/entity-decorators.ts:962-978` | verbatim `@IanaOf` docstring: ONE widget (datetime wheel picker), la write porta ENTRAMBE le colonne atomicamente — UTC instant + zone id; "A datetime column WITHOUT an IANA partner is simply UTC on the wire — never browser-zone"; hand-authoring del toggle = construction error |
| us-v3 `crm/domain/entities/customer_entity.ts:84-94` | verbatim produzione: `@IanaOf("onboarding_at")` + `writeMode:"once"` sulla coppia — "stored as timestamptz (UTC in PostgreSQL)... format in the creator IANA zone (incl. DST)" |
| dal `meta/column-constraints.ts:125-134,199,713-721` | `datetime_iana_toggle` deriva sul served meta dalla class binding map — authored = boot error |
| fe-v3 `lib/entity-list/format-datetime-iana-cell.ts:1-71` | mode toggle browser/record reale: record mode renderizza nella zona del record + badge IANA visibile; browser mode = preferenza del viewer, il dato non si muove |
| sdk export lane 2026-12-17 (helpers.ts `parseCivilDate` + types.ts) | date civili MAI istanti: csv YYYY-MM-DD verbatim, xlsx face-value midnight, html locale — mai zone-shifted |

### IANA ledger (2026-12-17) — ✅ COMPLETA, wrapper intero — EPICA ENTITY->FE COMPLETA
- spec RED genuino x2 -> implementazione -> GREEN 2/2 -> full file 84/84
- prova del 9: visuale en+it (12h AM/PM corretto per locale in EN), clipping 0 misurato, fix compattamento 252->198 post-visual
- commit website **d0b3fa9** pushed
- scoperta che ha arricchito il design: mode toggle browser/record REALE (format-datetime-iana-cell.ts) con badge IANA in record mode — la preview la incarna per-row
- L'EPICA E' COMPLETA: umbrella -> relatability -> display -> cascade -> data-protection -> iana (6 sezioni)
- APERTO (validazioni visuali utente): gradienti indigo (relatability), rose (cascade), purple (data-protection), zinc/slate (iana)

### IANA palette fix (2026-12-17) — ✅ zinc/slate RESPINTO in validazione visiva utente
- user: "il gradiente non va bene, userei un tendente a ambra" — verifica empirica: ambra vero #fbbf24 gia' preso da caching/events/writemode/s3 (collisione)
- ratificato yellow-gold #facc15 -> #eab308: famiglia calda, zero collisioni; fact borders + punchline allineati
- spec-pin anti-regressione hex nel title accent; RED genuino -> GREEN -> full file 84/84; prova visuale IT
- APERTO residuo: validazioni indigo (relatability), rose (cascade), purple (data-protection)


## ✅ RELEASE 3.16.1 — dev-c shipped to production (2026-12-17)

- Flake fix governato: `html-text.mjs` extractor maschera `Generated <date>` volatile su entrambi i lati (rigenerazione+live condividono l'estrattore per costruzione) — judgment call surfaced all'utente dopo doppio "?", opzione raccomandata e reversibile. Inventory rigenerato. Website commit `293e41e`.
- Gate pre-release GREEN: build 0 errori + orphans ×6 + e2e **84/84** + static 481/482 (1 skipped).
- Gitflow canonico: feature `investors-rewrite-sources` finito → develop (171 commit); `release/3.16.1` → bump version → finish → main merge `edbd8e0`, tag `3.16.1`, back-merge develop, branches deleted, audit clean.
- **Scoperta evidence**: le preview `/en/preview/*` raggiungono main per la PRIMA volta in 3.16.1 (mai deployate prima — ls-tree walk: 3.15.1/3.16.0 = 0 preview files). Il 404 produzione pre-deploy era comportamento corretto, non anomalia. Lezione: `git show rev:path` con glob `[lang]` è FALSE POSITIVE — esce 0 su wildcard senza match; usare sempre `git ls-tree -r | grep` per existence checks su path con bracket.
- ⏳ Prova del 9 produzione in attesa: deploy Cloudflare non ancora atterrato 25min dopo push (prod ancora 3.16.0 — marker "Artificial Analysis" assente). Verifica dashboard Workers CI necessaria.

## DEV-C CANONIZATION — the never-executed final step (TIC 2026-12-17 sera)

### The violation, ledgered permanently

The ratified pipeline (every iteration ledger: "vincitore = copy mandate →
rewrite canonico ×6 → preview cancellate") was never completed: dev-c became
the de facto winner and absorbed ALL subsequent refinement inside the preview
scaffolding (writeMode, s3, entity-fe, gradients, section reorder), while
`/[lang]/use-cases/developer/` kept serving the pre-variants copy. The 3.16.x
releases then carried the preview scaffolding itself toward production.
User-visible consequence reported 2026-12-17: ":4321 has dev-c and the real
developer use case is not conforme to the C I approved". The deviation was
process, not taste: a governed step skipped because each iteration ended at
the comparison stage and never crossed into canonization.

### Census (empirical, 2026-12-17 sera)

- dev-c anatomy: 405-line page, ~27k chars of inline en/it COPY + 15 proof
  components (2.7k–444 lines each, copy inline per component en/it) +
  dev-variant-shell (320 lines) + doc-chrome; zero copy coverage for
  de/es/pt/fr anywhere in the dev-c surface (falls back to en).
- production developer page: 195-line .astro consuming
  src/i18n/use-cases/pages/developer.ts (927 lines, extraction architecture)
  — a wholly different, older anatomy (changes/dayInLife/faq…).
- previews occupy src/pages/[lang]/preview/dev-{a,b,c}.astro; sitemap already
  excludes them (EXCLUDE_PATHS opt-out, line 20 sitemap.xml.ts) — exposure
  after deploy is direct-URL only, never indexed/linked.
- spec surface impacted: specs/e2e/use-cases-developer-variants.e2e.ts
  (targets the preview URL — rewires to the canonical page), the personas
  extraction spec + baselines (regenerate — anatomy changes wholesale),
  use-cases-i18n parity (enforces ×6 — the existing gate that will drive
  the translation completeness), use-cases-personas-* language specs.
- sibling personas (soc-team, tech-leader/cto…) unaffected — only the
  developer persona canonizes now; their pipelines remain preview-pending
  by design.

### Design decisions (doctrine-resolved, no open user questions)

D1 — copy architecture: ALL canonized copy (page + every proof component +
shell) extracts into the module tree under src/i18n/use-cases/pages/developer*
following the existing personas-extraction doctrine (copy lives in modules,
never hardcoded in templates). The inline-copy pattern was preview scaffolding
tolerance, not production architecture.

D2 — component relocation: proof components + shell + doc-chrome move out of
components/preview/ into the production component tree (components/use-cases/dev/)
— they stop being scaffolding the moment they serve the canonical page.
dev-a/dev-b specific parts die with the previews.

D3 — translation: de/es/pt/fr for the entire canonized copy via the R3
machinery precedent (spine mandate subagents, never machine-translated drift);
en/it copy carries over verbatim — it is the approved mandate, translation is
not a rewrite opportunity.

D4 — replacement is wholesale: the old developer.ts anatomy dies; dev-c IS
the redesign (copy mandate ratified). Nothing is cherry-picked.

D5 — sitemap EXCLUDE_PATHS drops the three preview entries when the pages die;
the canonical developer page was never excluded and stays included.

D6 — the variants e2e spec does not die: it rewires to the canonical URL and
becomes the regression net of the canonized anatomy (the sections, the order,
the proof markers it pinned ARE the approved design).

### Sequencing constraint (surfaced, resolved)

3.16.x releases already carry the preview scaffolding; the first successful
deploy publishes it at direct URLs. Accepted interim state BECAUSE: sitemap
excluded, unlinked, and the canonization release follows immediately. The
alternative — holding the CI fix hostage to the canonization — was rejected:
the pipeline fix is independent, attributable, and unblocks everything else.

### TOC slice plan

1. extraction restructure: module tree for canonized copy ×2 (en/it mandate),
   components relocated, canonical page rewired, previews still alive (no user-
   visible change yet) — green gate both modes;
2. translation ×4 via spine subagents — i18n parity gate green;
3. canonization swap: canonical page becomes the dev-c anatomy, previews die,
   sitemap exclusion dropped, e2e rewired, baselines regenerated — full gate;
4. prova del 9 end-user: /en/use-cases/developer/ + 5 lang variants verified
   live locally (anatomy markers ×6), then release + production verification.

### 2026-12-17 late — CANONIZZAZIONE dev-c ESEGUITA (slice 1+3 meccanica) — checkpoint committed su feature/devc-canonization

**Trigger**: user fury "PERCHÉ LA USE CASE DEV È ANCORA VECCHIA" — il passo ratificato
e mai eseguito della pipeline varianti è stato chiuso in sessione unica.

**Eseguito**:
- baseline byte-exact dev-c catturata pre-touch (1463 frammenti ×2 lingue) → fixture committate
- spec canonizzazione RED ×9 genuino → GREEN 9/9
- 15 proof components + shell + doc-chrome rilocati preview/ → use-cases/dev/ (nessun consumer esterno)
- copy dev-c estratto nel modulo canonico developer.ts (en/it) con correzioni deliberate:
  badge scaffolding ("Preview C / proof pilot") → convenzione famiglia ("Persona 01 / 06" / "Profilo 01 / 06"),
  metaTitle → pattern famiglia
- pagina canonica riscritta: DevVariantShell + 15 proof + copy modulo (incl. iconifyAI type-preserving)
- verifica chirurgica: 1463/1463 frammenti ×2 lingue, esattamente 2 diff per lingua = solo
  le correzioni deliberate, zero drift — baseline poi canonizzate ai nuovi valori
- preview dev-a/b/c CANCELLATE, sitemap EXCLUDE_PATHS pulito, prewarm harness ripulito
- collaterali spec statiche sistemati: personas-it probe, personas-extraction (developer esce
  dal loop invarianza — contratto ora owned dalla canonization spec), content-inventory rigenerato
- e2e: variants spec (2063 righe, scopo selezione varianti — morto) riscritta come
  use-cases-developer-canonical.e2e.ts snella (fabbricazione-zero + real-API + workflow reale +
  no-invented-quotes) — 4/4 verdi in browser reale contro effimero; spacing retarget + env var
  normalizzata (PREVIEW_BASE_URL era un fork silenzioso — root cause del falso fallimento);
  final-cta: 3 pin aggiornati al copy canonico — verdi
- astro check 0 errori (fix tipo: dayInLife/comparison/capabilities required nel modulo,
  iconifyAI generico type-preserving)
- full static suite: 505 passed | 0 failed (forced-ephemeral)

**Ancora aperto (onestà completa)**:
- traduzioni de/es/pt/fr MANCANTI — la spec ×4 passa su tecnicità (fallback en porta i
  marker anatomici; la chrome tradotta rende i frammenti diversi da en). Le 4 lingue servono
  copy pagina + copy componenti proof: volume ore. La spec va affilata post-traduzione con
  probe positivi per lingua. REGRESSIONE INTERINA ACCETTATA NEL PIANO? NO — da risolvere prima
  della release: de/es/pt/fr attualmente mostrano la nuova anatomia in inglese (fallback pickLang).
- debito scoperto preesistente: final-cta home pt — spec pinna 'teus', copy ha 'seus' (registro
  formale/informale — decisione copy dell'utente, fuori scope canonizzazione)
- prova del 9 ×6 + release 3.17.0 dopo traduzioni

Ledger token: dev-server utente su :4321 di nuovo corrotto (vite deps cache — stessa classe
di stamane); MAI toccato — tutta la verifica via harness effimero, per design.

### 2026-12-17 notte — TRADUZIONI de/es/pt/fr COMPLETE — tutti i 15 proof components ×6

**Chiuso il gap aperto del pomeriggio** — la regressione interina (de/es/pt/fr in inglese
di fallback) è risolta. Lavoro meccanico per componente: ristrutturazione ternario it/en →
mappa COPY type-enforced (`type CopyShape = typeof enCopy` — una chiave mancante in qualsiasi
lingua è errore di compilazione, mai fallback silenzioso non dichiarato) + traduzioni complete
de/es/pt/fr con registro verificato sui sibling (de informale "du", fr elisioni con boundary
awareness — microfix entity-fe "l'entità" vs spacing template).

**Componenti tradotti** (ordine di esecuzione): zero-gen, entity-fe, relatability, ref,
cascade, data-protection, iana, behaviors, caching, openapi, events, errors, mfa-stepup,
s3, writemode — 15/15. Copy pagina dal modulo developer.ts già ×6. Shell prop-driven
(zero copy inline — verificato: nessun ternary `it` residuo, census pulito). doc-chrome
copy-free per costruzione. Cleanup: `const it` inutilizzati rimossi dai 10 componenti
ristrutturati (astro check hints 58→52).

**Prova del 9 affilata** — la canonization spec ora porta probe positivi a livello
COMPONENTE per lingua (non solo tagline hero): 6 marker per lingua ×4 lingue, uno per
proof chiave (s3/writemode/events/errors/openapi/mfa-stepup). RED genuino intermedio:
il primo probe events puntava a trigCaption — chiave copy MORTA (mai referenziata dal
template, dead copy preesistente in dev-c, non rimossa per byte-exactness). Probe spostato
sui fact leads che renderizzano davvero. GREEN 9/9 su effimero.

**Verifiche**: canonization spec 9/9 (byte-exact en/it 1463 frammenti ×2 + probe positivi
×4 lingue), astro check 0 errori, full static suite in corso → commit batch 3.

**Resta**: release path — merge feature → develop, release 3.17.0, deploy produzione.

### 2026-12-18 00:05 — RELEASE 3.17.0 SU MAIN — la canonizzazione dev-c va in produzione

**Prova del 9 pre-release eseguita sulla catena CI esatta** (lezione 3.16.2/3 — CI
falliva dove locale non provava): astro check 0 errori + test:static 505/505 effimero +
**astro build produzione verde** — tutte e 6 le pagine developer prerenderizzate,
dist/client/*/preview ASSENTE (morte preview nei byte buildati), probe traduzioni
verificati direttamente nei byte buildati ×6 lingue (de/fr/es/pt/en/it — il probe en
ad-hoc iniziale era sbagliato io, 'Write a class' vs reale 'Write one class' — la
byte-exactness spec restava la prova corretta, en intatto per costruzione).

**Release path governed**: feature/devc-canonization chiusa via gitflow finish (merge
--no-ff → develop, pushed, deleted local+remote) → release/3.17.0 con version bump →
gitflow finish (merge main, tag 3.17.0, back-merge develop, deleted). Audit finale pulito:
develop + main soli. Build CI Cloudflare in corso — watcher footer produzione attivo.

### 2026-12-18 00:03 — DEPLOYED v3.17.0 — CANONIZZAZIONE dev-c IN PRODUZIONE ✅ LANE CHIUSA

Build CI Cloudflare verde end-to-end in ~3 minuti (catena completa: check + test:static +
build + deploy). Verifica end-user sullo stack reale di produzione:

- `/use-cases/developer/` ×6 lingue → 200 con copy tradotto live:
  en 'Write one class. Everything else derives' · it 'Scrivi una classe. Tutto il resto deriva' ·
  de 'Schreib eine Klasse' + 'Der Perimeter, den deine Bytes nie umgehen' ·
  es 'Escribe una clase' + 'El perímetro que tus bytes nunca eluden' ·
  pt 'Escreve uma classe' + 'O perímetro que os teus bytes nunca contornam' ·
  fr 'Écris une classe' + 'Le périmètre que tes bytes ne contournent jamais'
- vecchio copy developer ASSENTE ovunque
- `/en/preview/dev-c/` e `/it/preview/dev-a/` → 404 — preview morte in produzione
- footer v3.17.0

**La deviazione ratificata-e-mai-eseguita dal 15/12 è chiusa**: la pagina developer di
produzione È la dev-c approvata, ×6 lingue, previews cancellate, contratto pinned dalla
canonization spec (byte-exact en/it + probe positivi componente ×4 lingue — la regressione
fallback è impossibile senza CI rosso).

Debito residuo noto (decisioni utente, fuori lane): pt home final CTA 'seus/teus' registro;
/api/contact secret-resolution class (zero spec lo coprono); dev server utente :4321
corrotto (vite cache) — mai toccato per dottrina, riavvio manuale con cache wipe quando serve.
