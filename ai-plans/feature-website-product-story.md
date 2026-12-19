

# ============================================================
# RESTART BRIEF — LEGGERE PER PRIMO (aggiornato 2026-12-16 fine sessione)
# ============================================================

## Lane discipline
- website repo: primebrick-v3-website, branch feature/investors-rewrite-sources
- dev server :4321 e dell'utente — mai killare, HMR attivo, prova del 9 sempre HTTP live
- MAI toccare: specs/toolchain-chain.spec.ts (8 fail = lane parallela RED-first), specs/e2e/use-cases-developer-variants.e2e.ts (lane dev-c)
- script temp solo in D:/git/primebrick/temp via write tool — MAI regex/backtick inline in bash (lezione reincarnata 3 volte)
- workflow: receipts -> spec RED -> implement -> GREEN -> prova del 9 live -> ledger+commit+push; domande aperte = utente decide

## PRIORITÀ ORDINATA (utente 2026-12-16)

### P0 — VISIBILITÀ: le sezioni enterprise e postgres devono ESISTERE in home
Utente: 'non le vedo'. Fatto TIC: le chiavi enterprise.* e postgres.* esistono in translations.ts x6 ma NON sono
renderizzate in index.astro (grep t.enterprise=0, t.postgres=0). Sono PRODOTTO (redis enterprise, postgres story).
TASK: rendere le due sezioni in home con anatomia standard (badge chip + gradient + sticky + card/copia esistente).
Verificare prima QUALI chiavi esistono (enterprise.cards? postgres.cards?) — la copy x6 c'e' gia', e solo markup astro da scrivere.
Placement candidato: postgres vicino a s3/kms (arco infrastruttura), enterprise/redis nel cluster infrastruttura — proposta all'utente prima di implementare.
ATTENZIONE: la copy replaceability redis/PG ora vive in multicloud.text — se le sezioni tornano, valutare rilocazione inversa.

### P1 — V4 replaceability invisibile
Utente: 'no lo vedo'. E rendered ma sepolta nei paragraph. DOMANDA APERTA forma visiva (riga BYO / mini-card) — utente decide.
Se P0 rende enterprise+postgres, le righe replaceability trovano casa naturale nelle loro sezioni.

### P2 — visual defects V1-V3 (receipts completi nella sezione VISUAL DEFECTS BATCH sotto)
V1 badge chip mancanti multicloud+modularity (copy x6 da scrivere)
V2 2 pill collaboration -> card descrittive x6
V3 icone fingerprint/triangle-alert = path lucide VERBATIM da lucide.dev (i miei erano troncati — mai inventare path)

### P3 — bricks title: utente deve scegliere A/B/C/D
A 'Ogni brick, un infrastruttura intera.' / B 'Le fondamenta sono gia costruite.' / C 'Un brick per ogni cosa che non vuoi costruire.' / D tieni attuale

## Stato suite al momento del handoff
361 passed / 8 failed (toolchain-chain = lane parallela, NON nostri) / 8 skipped di 377.
specs di questa lane tutte verdi: home-polish-batch 32/32, i18n-parity 13/13, home-production 29/29, inventory INVENTORY_OK.
Ultimi commit: website 7776e9a, workspace a04d50f (+questo).

# Feature Plan: product-story surface — presentare la sostanza matura della piattaforma su primebrick.dev

> Status: TIC COMPLETA — awaiting user approval (keyword `PROCEED`)
> Nato 2026-12-16 dalla direttiva utente: "in giro per i vari piani recenti abbiamo lasciato indicazioni
> per astro, presentazione di KMS, di S3 e molto altro — trovali tutti, solo quelli che non abbiamo fatto
> o meritano nota". Census esteso su ~287 piani workspace completato in TIC.

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.
8. Wrapper binding: receipts → spec RED end-user → implement → GREEN in session →
   prova del 9 sullo stack reale → ledger+commit+push. Stop-gate su 2/4/6.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-website/AGENTS.md:3-10` | docs are the contract; code is only the proof | P0 parte da doc/piano, poi verifica empirica di markup/copy |
| `primebrick-v3-website/AGENTS.md:19-30` | ogni turno con modifiche finisce commit+push; piano aggiornato prima del commit | chiusura solo con ledger+commit+push allineati |
| `primebrick-v3-website/AGENTS.md:121-124` | dev server Astro porta 4321, mai seconda istanza | riuso del server utente già live; niente kill/restart |
| `.devin/rules/workflow.md:10-29` | documentation deep-dive obbligatoria prima di TIC/TOC | receipts documentali ricaricati in questa sessione prima di qualunque implementazione |
| `.devin/rules/workflow.md:38-51` | le verifiche comportamentali sono spec persistenti fin dal primo write | P0 avrà spec end-user persistente in `specs/`, mai probe usa-e-getta |
| `.devin/rules/workflow.md:53-67` | plan-first: il piano è ledger of record; deviation = STOP | scope corrente = righe P0/P1/P2/P3 del restart brief; domande aperte all'utente |
| `.devin/rules/dev-server.md:17-26` | controllare PID su 4321 e riusare il dev server esistente via HMR | PID 131404 verificato come `astro dev` di questo repo; lo riuso |
| `docs/ai/commit-verification.md:12-22` | typecheck/test non bastano: serve runtime verification del path modificato | prova del 9 solo HTTP/browser live su `:4321` |
| `docs/ai/commit-verification.md:23-27` | piano aggiornato prima di ogni commit | ledger del piano prima del commit website |
| `docs/gitflow.md:5-10` | ogni commit deve essere pushato immediatamente | commit website seguito subito da push sul branch corrente |
| `docs/gitflow.md:156-162` | trailer modello obbligatorio nei commit agent | commit finale con trailer Devin/SWE-2.1 Max |
| `.devin/rules/astro-conventions.md:9-14` | Astro per contenuto statico, Svelte solo per interattività | le sezioni enterprise/postgres sono markup Astro statico |
| `.devin/rules/astro-conventions.md:26-34` | Tailwind CSS 4, niente CSS-in-JS | markup con classi Tailwind esistenti, niente nuovi runtime |
| `.devin/rules/gradient-text-antialiasing.md:15-20` | mai `bg-clip-text`/`text-transparent` sotto hero size | vincolo vincolante da verificare prima del markup: niente gradient-text vietato nei titoli di sezione |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 | TIC census ~287 piani | ✅ completata | sonde grep + letture mirate + conteggi empirici su translations.ts — tabella census sotto | utente decide maturity gates C/D, poi PROCEED |
| 2026-12-15 | `pnpm exec vitest run specs/home-infrastructure-story.spec.ts` | ✅ RED genuino prima dell'implementazione | 56/56 failed: sezioni P0 assenti, BYO assenti/sepolti, V1/V2/V3 aperti, bricks title ancora attuale | implementare P0/P1/P2/P3 secondo decisioni utente |
| 2026-12-15 | implementazione P0/P1/P2/P3 + dedupe `moreDbs` | ✅ completata | sezioni PostgreSQL/Enterprise dopo S3; BYO rows salienti; multicloud badge; collaboration 6 card; icone Lucide verbatim; bricks title B x6 | GREEN/prova del 9 |
| 2026-12-15 | `pnpm exec vitest run specs/home-infrastructure-story.spec.ts` | ✅ GREEN | 56/56 passed — x6 locale, ordine S3→PostgreSQL→Enterprise→openSource, SQL vector proof, BYO labels/text, V1/V2/V3, bricks B | baseline mirata |
| 2026-12-15 | `home-infrastructure-story` + `home-production` + `home-polish-batch` + `i18n-parity` | ✅ GREEN | 130/130 passed dopo dedupe copy PostgreSQL | inventory regeneration |
| 2026-12-15 | `node scripts/extract-content-inventory.mjs` + `specs/content-inventory.spec.ts` | ✅ GREEN | inventory live regenerated: `/en/` 364 fragments; spec 4/4 passed | full suite/build |
| 2026-12-15 | `pnpm run build` | ✅ GREEN | `BUILD_EXIT:0` dopo la modifica finale | full suite |
| 2026-12-15 | `pnpm test` | ⚠️ lane-parallela sola residua | 451 passed / 8 failed / 8 skipped di 467; gli 8 fail sono esclusivamente `specs/toolchain-chain.spec.ts` (lane parallela RED-first, mai toccata); nessun fail website/product-story | prova del 9 live |
| 2026-12-15 | `pnpm run check` | ⚠️ debito preesistente, non regressione | astro check resta rosso per debito demo (`versions-scroll` ecc.): 370 errors su 123 file contro baseline 402 su 121; zero errori nei file toccati (`index.astro`, `translations.ts`, spec) | ledgered, non scope product-story |
| 2026-12-15 | prova del 9 browser live `:4321` | ✅ GREEN | EN e FR renderizzati in browser reale: sezioni presenti, ordine corretto, SQL visibile, BYO x-section, 4 card enterprise, collaboration 6 card; screenshot ispezionati; artifact Playwright creati dalla sessione rimossi | ledger+commit+push |

---

## CENSUS COMPLETO — direttive website trovate nei piani (TIC 2026-12-16)

### ✅ GIÀ FATTE — ledger aggiornato nei piani sorgente, nessun lavoro residuo

| fonte | direttiva | evidenza empirica done |
|---|---|---|
| `docs-redis-cache-layer.md` Phase 2 | sezione landing "optimized for enterprise and high traffic" (Redis cache) | `enterprise` ×31 in translations.ts |
| `fe-testing-stack-vpat-plan.md` Phase 4 | 3 sezioni landing: accessibility + security + security posture | WCAG ×30, VPAT ×24, securityPosture ×6 |
| `feature-ai-chat-plan.md` Fase 2.9 | AI section update: privacy on-premise, RAG, Qwen3, OpenAI-compat | Qwen ×24, mistral ×12, RAG ×12, on-premise ×5 (forma driftata in narrativa E, sostanza presente) |
| `feature-thankyou-page-plan.md` | thank-you page credits OSS | `src/pages/[lang]/thank-you.astro` esiste |
| `feature-field-security-fle.md` RETURN-TO | claim FLE su home | sezione live ×6 — 6 concetti + 7 norme, spec-pinnata |

### 🔴 RESIDUI — il lavoro di questo piano

| item | fonte:line | direttiva verbatim/senso | stato sito | maturity |
|---|---|---|---|---|
| **A. ISO 20275 + NIST SP 800-57** | `crm-customer-model-local-address.md:357-365` | "ISO 20275 (GLEIF ELF) + NIST SP 800-57 mentioned on landing site — standards/compliance section" (commitment ratificato) | **0 occorrenze entrambi** | ✅ PRONTO — FLE/KMS substance live, commitment binding. ISO 20275 = Entity Legal Forms (CRM); NIST SP 800-57 = key management (FLE/KMS). Nota: ISO 20275 acknowledgment line anche su thank-you.astro |
| **B. MFA claim completion** | `feature-mfa-2fa-plan.md:328-344` | tre framework NIS2 + ISO/IEC 27001 + **CISA ZTMM**, "aligned with" mai "certified", passkey phishing-resistant tier Optimal | NIS2 ×18, ISO27001 ×18 — **CISA ×0, phishing-resistant ×0** | ✅ PRONTO — la feature MFA è shipped da mesi, il claim è ratificato verbatim |
| **C. KMS presentation** | `feature-field-security-fle.md:879` (ratificato 2026-12-12) | "citare normative/compliance privacy+security re KMS e vantaggi; KMS integrato a costo zero quasi prodotto-a-sé, reliable, cerimonioso nel recovery totale; **costa zero perché sempre spento grazie alla mesh** (up solo quando serve); posizionamento best-in-class" | KMS ×0, Vault ×0 | ⚠️ **MATURITY GATE — utente decide**: KMS a M2 completato (thin service, ConfigLoader boot); M3+ write-path interception aperto; scale-to-zero è design ratificato. Precedente FLE: utente decise "è già matura perché tutto nel piano" |
| **D. S3 object storage** | `arch-object-storage.md:158` | "Astro/website: evidenziare che Primebrick ha un object storage integrato S3 con capabilities x/y/z (marketing)" | S3 ×0, object storage ×0 | ⚠️ **MATURITY GATE — utente decide**: S4.2 CRUD namespaces done end-to-end da UI reale; S4.3 byte-path PARZIALE con blocker aperto (download anonimo murato 401 edge). Claim prematuro rischia mezza verità |
| **E. Licensing compliance presence** | `licensing-website-compliance-presence.md` (piano dedicato) | certificazioni/compliance story pubblica — SPDX ISO/IEC 5962, OpenChain ISO/IEC 5230, MIT-native | — | 🚫 **HARD GATE non eleggibile**: activation precondition = engine artifacts reali (licensing-compliance-engine.md H.3). Resta FUTURE nel suo piano — qui solo cross-link |

### Fuori scope ma ledgered
- **Wave-2 dev-c queue** (`feature-website-content-review.md`): 4 spec stale, reorder, OTel teaser, ENTITY→FE derivation — lane separata, blocker FLE risolto e ledgered, ripresa quando l'utente decide.
- Polyglot/cerebellum/nats-durability/ianaof/metadata-page-system: **nessuna direttiva website trovata** — verificato a census, non dimenticati.

---

## DESIGN DI LAVORO (da ratificare col PROCEED)

Metodo per OGNI item: TIC neighborhood → spec RED ×6 end-user in `specs/` → implementazione →
GREEN in sessione → prova del 9 HTTP/browser live :4321 → ledger+commit selettivo+push.
Ordine proposto: A+B insieme (piccoli, pronti) → C → D secondo maturity decision.

### Item A — ISO 20275 + NIST SP 800-57 (small)
- NIST SP 800-57 (key management) va nella sezione FLE esistente — cite naturale accanto a 800-88
  sulla card crypto-shredding/key lifecycle.
- ISO 20275 (GLEIF Entity Legal Forms) NON è crypto — è la codelist legal-forms del CRM.
  Placement da TIC: o nella sezione compliance/data-model o acknowledgment su thank-you.astro
  come già previsto dal commitment ("ISO may get an acknowledgment line, not an OSS credit").
  Decisione placement proposta all'utente col TIC evidence.

### Item B — MFA claim completion (small)
- Verifica TIC di cosa dicono oggi le security/compliance sections ×6, poi completamento col
  terzo framework CISA ZTMM + phishing-resistant passkey — verbatim claim ratificato :329-336,
  vincolo binding: "aligned with" MAI "certified".

### Item C — KMS presentation (SE maturity ratificata)
- Concetti inviolabili dal verbatim: norme/compliance privacy+security re KMS; integrato costo-zero
  quasi prodotto-a-sé; reliable + cerimonioso nel recovery totale; **sempre spento grazie alla mesh**
  (scale-to-zero, costo marginale zero vs KMS esterni always-on); best-in-class.
- Honesty gate: cosa è implementato OGGI vs design — il claim scale-to-zero richiede verifica
  empirica dello stato M2 prima di qualsiasi prosa (mai design-as-built senza prova).
- Placement candidato: sezione dedicata dopo FLE (continuum security) o dentro FLE — TIC neighborhood decide.

### Item D — S3 object storage (SE maturity ratificata)
- Verbatim: "object storage integrato S3 con capabilities x/y/z". Le capabilities reali vanno censite
  dagli artefatti T3/S4 (proxy/shield BE, scan avscan, notification rules polimorfe, public perimeter).
- Honesty gate BLOCCANTE nota: byte-path anonimo ha blocker aperto (401 edge) — il claim pubblico
  deve aspettare la chiusura O essere scoped a ciò che è vero oggi. Utente decide.

## DECISIONI UTENTE 2026-12-16 (verbatim: "3. escludi per ora il resto ok")
- Q3 ISO 20275: ESCLUSO per ora — item A ridotto al solo NIST SP 800-57 (key management, FLE)
- resto ok: T1 (A-reduced + B) eseguito; C/D maturity riproposta al completamento T1 (mai indovinare)

## DOC RECEIPTS T1 (translations.ts census stessa sessione)
| target | evidence |
|---|---|
| FLE card2 cite x6: 'Art. 17 (GDPR|DSGVO|RGPD) · NIST SP 800-88 cryptographic erase' | sede naturale 800-57: crypto-shredding = fase distruzione del key lifecycle — 800-57 e IL standard key management |
| MFA/security sections x6 | TIC sotto — census stringhe NIS2/ISO27001 esistenti |

## DOMANDE APERTE PER L'UTENTE (decidere al PROCEED)
1. **Item C maturity**: KMS presentabile ora (precedente FLE: "tutto nel piano") o wait M3+?
2. **Item D maturity**: S3 presentabile ora scoped-to-truth, o wait chiusura byte-path blocker?
3. **Item A placement ISO 20275**: sezione landing vs solo thank-you acknowledgment line?
4. Ordine: A+B prima (confermato?) — C/D subito dopo o lane dedicate?

## TASK TABLE
| # | task | stato | evidence |
|---|---|---|---|
| T0 | TIC census + reconciliation piani sorgente | ✅ done 2026-12-16 | 9 piani aggiornati, questo piano creato |
| T1 | Item A(reduced)+B | ✅ DONE 2026-12-16 — website 9ddfd94 | RED x2 genuino, GREEN 11/11, prova del 9 x6 live: 800-57/CISA/phishing-resistant/Optimal presenti in ogni lingua. Nota ledgered: toolchain-chain.spec 8 red = lane parallela 4e8afb7 RED-first in corso, non scope T1 |
| T2 | Item C KMS sezione dedicata | ✅ DONE 2026-12-16 — website 2242766 | 6 card x6, blue/indigo, scale-to-zero+ceremony+custody+zero-hardcoded, spec-pinned |
| T3 | Item D S3 sezione dedicata | ✅ DONE 2026-12-16 — website 2242766 | 6 card x6, teal/cyan, capabilities oneste alla sostanza provata S4.1/S4.2, spec-pinned |
| T4 | Item E licensing | 🚫 hard-gated altrove | — |

## T1 CLOSEOUT 2026-12-16 — decisioni pendenti riproposte
- ISO 20275: ESCLUSO per ora (utente) — riapribile quando CRM legal-forms matura
- C KMS maturity: RATIFICATO 2026-12-16 — "KMS e S3 meritano sezione dedicata in home, sono prodotto" — SEZIONE DEDICATA, non card dentro altre sezioni
- D S3 maturity: RATIFICATO 2026-12-16 — idem, sezione dedicata
- FORMA: due sezioni home nuove, anatomia vicinato (badge+gradient title+intro+card grid come gdpr/fle)
- HONESTY GATE binding: claims = verita verificata dai piani (KMS: custody+scale-to-zero design ratificato, mesh RAM, cerimonia; S3: S4.1/S4.2 provati live — CRUD browser-verified, scan, notification rules, SeaweedFS cluster, mai blob in PG)

## T2/T3 CLOSEOUT 2026-12-16
- KMS+S3 sezioni dedicate live x6 dopo FLE — arco promise->mechanism->custody->bytes completo
- incident ledgered: la spec parity ha pescato la MIA copy de ('governt') prima del GREEN — enforcement funziona
- residui piano: ISO 20275 (escluso per ora), licensing (hard-gated), wave-2 dev-c (lane separata)

## HOME POLISH BATCH — direttiva utente 2026-12-16 (TIC empirica eseguita)

Receipts (index.astro + translations.ts census):
1. bricks title alternativa — DOMANDA APERTA: proposte in report finale, utente sceglie (mai indovinare gusto)
2. badge/gradient mismatch VERIFICATO: security amber-badge vs red/rose-gradient, posture red-badge vs yellow/amber,
   compliance violet/purple, modularity sky vs cyan/teal ecc. — fix meccanico: badge hue = primo hue gradiente, script
2b. sticky: solo alcune sezioni (258,281,302,353,593) — fix: uniform sticky su tutte le card-grid sections
3. chips-in-card: gdpr/fle/kms/s3 — fix markup-only: cite resta come small-text sobrio (niente chip UI), norme preservate — FLAG utente
4. security/posture/compliance cards SENZA icone (bricks le hanno) — fix: icon map per card
5. compliance title violet/purple — utente vuole rosso SECOPS/AUTH — fix: red-500/rose-500
6. replaceability honesty framing per componente:
   - KMS: porta KmsProvider DESIGNED per esterni (Azure Key Vault, Google Cloud KMS) — adapters future, mai claim implemented
   - S3: superficie standard S3 API — exit/interop trivial, mai lockin
   - Redis: optional layer, qualsiasi Redis-compatible (Valkey, Azure Cache, ElastiCache)
   - Casdoor: federation upstream OIDC vera oggi (Entra, Keycloak) — Casdoor feature reale
   - PG: qualsiasi PostgreSQL managed (Azure/RDS/CloudSQL) o self-hosted — vero oggi
   + dettaglio in sezione multicloud
7. openSource: +link thank-you page con cuoricino x6
| # | task | stato |
|---|---|---|
| H1 | spec RED polish batch | ✅ 26/26 RED genuine |
| H2 | DONE website 624fa14 — fix badge-alignment + sticky + icons + gradient compliance (astro markup) | ⏳ |
| H3 | DONE website 624fa14 — chips-in-card removal (markup-only) | ⏳ |
| H4 | DONE website 624fa14 — copy replaceability x6 + heart link x6 | ⏳ |
| H5 | DONE website 624fa14 — GREEN + prova 9 + ledger/commit per turno | ⏳ |

## POLISH BATCH CLOSEOUT 2026-12-16 — website 624fa14
- badge/gradient alignment meccanico x11 sezioni; sticky uniforme x9 header; icone security/posture/compliance
- compliance gradient red-500/rose-500 (SECOPS/AUTH) come da direttiva
- chips-in-card rimossi gdpr/fle/kms/s3 — norme preservate come cite sobria inline (card-cite)
- replaceability honesty x6 RENDERED: KMS(Key Vault/Cloud KMS) auth(Entra/Keycloak/OIDC) s3(AWS interop no-lockin framing)
- ANOMALIA ledgered: enterprise+postgres NON renderizzati in home — copy rilocata in multicloud.text (sede reale)
- S3 framing onesto: interop/no-lockin — il backend-swap diretto AWS NON e verificato, mai claimato. DOMANDA APERTA utente
- heart link thank-you x6 live; spec home-polish-batch.spec.ts 26/26; inventory INVENTORY_OK
- DOMANDA APERTA: bricks title alternativa — proposte in report, utente sceglie

## HEARTLINK LABEL FIX — decisione utente: opzione C (ibrido esplicito)
receipts: translations.ts thankyou.title='Thank You'/'Grazie' — pagina = Primebrick ringrazia l'ecosistema OSS.
Slug thank-you CORRETTO, niente rename. Fix solo label x6: direzione noi->open-source esplicita.
HEARTLINK DONE — website commit; label x6: en Our thanks to open source / it Il nostro grazie all'open source / de/es/pt/fr; spec 32/32 pinned; prova live x6.

## VISUAL DEFECTS BATCH — TIC 2026-12-16 (restart-proof, budget esaurito prima del fix)

### Receipts empirici (rendered /it/ localhost:4321)
| # | difetto utente | evidenza TIC | fix prescritto |
|---|---|---|---|
| V1 | multicloud + modularity sticky nudi | sticky presente ma ZERO badge chip — uniche 2 sezioni senza | aggiungere badge key x6 + markup standard chip; hues: multicloud=cyan (gradient cyan/teal), modularity=verificare gradient |
| V2 | chips-in-content ancora visibili | ESATTAMENTE 2 pill nel render, entrambe in collaboration bottom (Stack real-time + decorator) | convertire in 2 card descrittive nella grid — copy x6 necessaria; direttiva originale era piu ampia dei soli cite-chips (errore mio di scoping, ledgered) |
| V3 | icone fingerprint/triangle rotte | path PRESENTI in html (7.778/18.944/M12 10a2 yes) ma rendering visivo rotto — fingerprint = path lucide TRONCATO a mano (mia colpa), triangle = da censire dove vive | PRIMA MOSSA prossima sessione: ispezione browser visiva; sostituire fingerprint con path lucide VERBATIM da lucide.dev; triangle-exclamation = lucide triangle-alert verbatim |
| V4 | replaceability invisibile | E RENDERED (Key Vault/Entra/Valkey yes in html) ma sepolta nei paragraph text — salienza visiva zero | DOMANDA UTENTE: vuole elemento visivo distinto (es. riga BYO piccola sotto intro o mini-card)? non indovinare |

### stato wrapper: TIC fatta, spec RED NON ancora scritta — ripartire da spec RED (step 2) su V1-V3, V4 dopo decisione utente

## RESUME DECISIONS — utente 2026-12-15 (raccolte via ask_user_question)

TIC empirica di riattivazione:
- `/it/` live `:4321` status 200; `enterpriseRendered=false`, `postgresRendered=false`, `multicloudReplaceability=true`
- baseline mirata prima del batch: `home-production` + `home-polish-batch` + `i18n-parity` = 74/74 passed
- copy x6 confermata: `postgres` = badge/title/text/codeTitle/codeLines/moreDbs; `enterprise` = badge/title/text/4 cards

Decisioni binding:
1. **P0 placement = B — dopo S3 esistente**: `GDPR → FLE → KMS → S3 → PostgreSQL → Enterprise/Redis → openSource`.
2. **Title style = Gradient home**: per questo batch le nuove sezioni seguono l'anatomia home corrente e la spec persistente esistente; il conflitto con `.devin/rules/gradient-text-antialiasing.md` resta ledgered come debito documentale/decisione separata, non risolto silently.
3. **P3 bricks title = B**: “Le fondamenta sono già costruite.” (copy da localizzare x6, non solo IT).
4. **P1 forma delegata all'agente**: replaceability come riga/mini-card “Bring your own” visivamente saliente dentro PostgreSQL ed Enterprise/Redis, riposizionando la copy Redis/PG oggi sepolta in `multicloud.text`.

Scope batch esecutivo ordinato: P0+P1 prima; poi V1/V2/V3; poi P3 se il batch resta verde. Ogni modifica resta governata dalla stessa spec RED end-user persistente prima dell'implementazione.

## PG-BOXES BATCH — direttiva utente 2026-12-15

Verbatim: "via la chrome codice per PG !!!! e mettici dei box sensati, UUID 7, VECTOR, e tutte le figate che incontri, lascialo BYO ma come box sibling degli altri".

### doc/code receipts (doc:line)
| fonte | fatto vincolante |
|---|---|
| `primebrick-dal-v3/src/types/uuid.ts:1-30` | UUID branded type con version nibble 7 — uuidv7 generato nativamente dalla piattaforma, mapping automatico a colonna `uuid` |
| `primebrick-dal-v3/src/types/vector.ts:1-16` | classe `Vector` runtime-identifiable → colonne pgvector `vector(N)`, binding letterale `[v1,v2,…]` |
| `primebrick-dal-v3/src/types/pg-column-type.ts:1-32` | vocabolario chiuso `PgColumnType`: jsonb, tsvector, citext, inet/cidr, array `T[]`→base[], enforce compile-time |
| decisione utente | copy feature boxes delegata all'agente ("tutte le figate che incontri") — grounded SOLO su evidenza code receipts |
| forma vincolante | BYO resta invariato ma diventa box SIBLING nella stessa grid delle feature — niente chrome/terminale codice |

### TASK TABLE batch
| # | task | stato |
|---|---|---|
| PG1 | spec RED: no terminal, 5 feature boxes x6, BYO sibling in grid | ✅ 12/62 RED genuini (2 test x6) |
| PG2 | implementazione translations x6 + markup astro | ✅ terminal rimosso, grid data-pg-grid 6 card (5 feature + BYO sibling) |
| PG3 | GREEN + inventory + build + prova del 9 + ledger/commit/push | ✅ evidence sotto |

### PG-BOXES CLOSEOUT 2026-12-15
- **risultato end-user**: chrome/terminale SQL eliminato dalla sezione PostgreSQL; al suo posto grid 3-col con 5 feature box grounded su code receipts dal (`UUIDv7 keys`, `pgvector inside`, `JSONB documents`, `Full-text search`, `The full type vocabulary` x6 lingue) + BYO PostgreSQL come 6° box sibling nella stessa grid, copy BYO invariata come da direttiva.
- **copy keys rimosse**: `postgres.codeTitle`/`codeLines` x6 eliminate (dead copy); aggiunta `postgres.features` x6 (5 items).
- **verification**: spec dedicata 62/62 GREEN; lane mirata+inventory 78/78 GREEN; build exit 0; full suite 457 passed / 8 failed solo toolchain-chain parallela / 8 skipped di 473.
- **prova del 9 browser live :4321 EN**: `terminalGone=true`, gridChildren=6, `byoInGrid=true`, titoli renderizzati esatti — screenshot ispezionato, artifact sessione rimossi.
- **nota spec-tech**: probe anti-terminal corretto da `'embedding'` (falso positivo sul testo pgvector) a `'embedding <=>'` — nessuna assertion end-user indebolita, la parola embedding resta legittima nella copy.

## PRODUCT-STORY BATCH CLOSEOUT 2026-12-15

- **P0 done**: `PostgreSQL` e `Enterprise/Redis` sono sezioni prodotto renderizzate in home dopo S3 e prima di openSource, con anatomia sticky/badge/gradient coerente con la home e ordine spec-pinnato x6.
- **P1 done**: replaceability spostata fuori dal paragrafo multicloud e resa saliente come mini-card BYO dentro le due sezioni: `Bring your own PostgreSQL/cache` x6, con copy Redis/Valkey/ElastiCache e PostgreSQL/Azure/RDS/Cloud SQL preservata. Multicloud conserva solo il framing generale “ogni pezzo è sostituibile” e riceve badge chip cyan x6.
- **P2 done**: collaboration ha 6 card descrittive (le due pill bottom sono state convertite e rimosse); fingerprint usa il set Lucide completo a 9 path; triangle alert usa il path Lucide verbatim.
- **P3 done**: bricks title opzione B x6.
- **polish in-sessione**: rimossa la duplicazione visiva `moreDbs` nel paragrafo PostgreSQL — la frase resta una sola volta come riga evidenziata sotto il testo.
- **verification**: spec dedicata 56/56 GREEN; lane mirata 130/130 GREEN; inventory rigenerata e 4/4 GREEN; build exit 0; full suite 451 passed / 8 failed solo toolchain-chain parallela / 8 skipped; prova del 9 browser live EN+FR superata.
- **nota spec-tech**: la spec è stata corretta solo per normalizzare entity HTML (`' → &#39;`) nelle posizioni delle stringhe renderizzate; nessuna assertion end-user indebolita.
- **debito ledgered non risolto**: `pnpm run check` resta rosso per debito preesistente nei demo scripts.

## GRADIENT CONFLICT CLOSEOUT 2026-12-15 — decisione utente definitiva

L'utente ha ratificato (già in RESUME DECISIONS, confermato in chat 2026-12-15 con richiamo al workflow): **la home tiene i titoli gradient** — è identità visiva deliberata, spec-pinnata in `home-production.spec.ts`. Il conflitto con `.devin/rules/gradient-text-antialiasing.md` si risolve NON toccando la home ma **emendando la rule con scope exception esplicita**: la proibizione resta in vigore ovunque (use-cases, demo, ogni altro contesto sotto hero size), la home narrative è eccezione documentata con riferimento alla decisione e alla spec che la pinna. Trade-off antialiasing accettato sulla home per decisione utente — mai risolto silently, ora chiuso in entrambe le direzioni: rule emendata + questo ledger.

## KMS-SECRETS-STANDARDS BATCH — direttiva utente 2026-12-15 sera

Verbatim: "Ma non rompere il cazzo, è vero tra pochi giorni" — la sostanza secrets-mai-retrievable atterra in questi giorni nella lane parallela FLE slice 4 (`feature-field-security-fle.md`: audit wire tri-stato, ciphertext mai sul wire, export leaf enforcement — RED spec già eseguita in quella lane). La copy sito va live ORA con framing assertivo, per decisione utente esplicita. Il sito cita norme come giustificazione di design reale — stessa dottrina dei cite esistenti.

Contesto dalla sessione analysis riportata dall'utente: la piattaforma separa per design chi amministra i segreti da chi li consuma; i servizi consumano via automated delivery; l'accesso umano diretto è ristretto/auditato; la gestione (rotate/revoke/expire) non richiede mai rivelazione. Questo è esattamente il perimetro delle quattro norme da citare.

### doc/code receipts (doc:line)
| fonte | fatto vincolante |
|---|---|
| `primebrick-v3-website/src/i18n/translations.ts:313-348` | anatomia sezione KMS EN: badge/title/text + 6 cards {title,cite,text} — array plain |
| `primebrick-v3-website/src/i18n/translations.ts:306` | precedente cite multi-ref: `Art. 17 GDPR · NIST SP 800-57 key management · NIST SP 800-88 cryptographic erase` — il separatore `·` multi-norma è grammatica esistente |
| `primebrick-v3-website/src/pages/[lang]/index.astro:51` | `kmsCards = t.kms.cards` renderizzato genericamente — aggiungere una card all'array non richiede alcuna modifica di markup astro |
| census grep 2026-12-15 | assenze verificate su tutto translations.ts: `27002 5.17`=0 come controllo citato (A.8.x presenti), `800-53`=0, OWASP Secrets Management=0, GDPR art. 5(2)=0 — le quattro referenze della sessione analysis non sono sul sito |
| `feature-field-security-fle.md` slice 4 (lane parallela IN CORSO) | la sostanza: ciphertext mai sul wire, valori assenti per non-granted, decrypt seam role-independent, export leaf enforcement — RED spec `crm-customer-fieldsecurity-audit.spec.ts` già eseguita in quella lane (7 test, F1/F2 leak catturati) |
| decisione utente 2026-12-15 sera | framing assertivo ratificato — la verità di prodotto atterra a giorni, la copy non aspetta |

### Le quattro referenze da portare in superficie (verbatim dalla sessione analysis utente)
1. **ISO/IEC 27002:2022 controllo 5.17** — authentication information incluse cryptographic keys: allocation controllata, trasmissione protetta, record eventi significativi; la rivelazione non è mai richiesta dalla gestione
2. **NIST SP 800-53r5 IA-5(g)** — protecting authenticator content from unauthorized disclosure: gestione (revoke/rotate/expire) separata dal contenuto (protetto sempre)
3. **OWASP Secrets Management** — separazione ruoli admin-piattaforma vs consumer; accesso umano diretto ristretto e auditato, preferenza automated delivery
4. **GDPR art. 32 + 5(2)** — misure tecniche appropriate al rischio + accountability: secret mai retrievable = blast radius minimizzato dimostrabile

### Forma vincolante
- **una nuova card nella sezione KMS** (casa naturale — la custody story), array append: titolo story-first end-user, cite multi-ref con la grammatica `·` esistente, testo che racconta la proprietà prodotto (mai elenco di norme)
- copy ×6 lingue, norme mai tradotte (nomi standard restano verbatim), tono coerente col registro delle card esistenti
- spec RED prima: estensione `home-infrastructure-story.spec.ts` — card presente ×6, le quattro referenze renderizzate ×6, zero regressione sulle 62 assertion esistenti

### TASK TABLE batch
| # | task | stato |
|---|---|---|
| KS1 | spec RED: card secrets-standards presente x6 + 4 referenze visibili x6 | ✅ 12/74 RED genuini (2 test x6) |
| KS2 | implementazione translations x6 (array append KMS card) | ✅ card x6 in locale corretta, positional verify OK |
| KS3 | GREEN + inventory + build + lane + prova del 9 live :4321 | ✅ evidence sotto |
| KS4 | ledger + commit + push | ✅ questo closeout |

### KMS-SECRETS CLOSEOUT 2026-12-15 sera
- **risultato end-user**: la sezione KMS chiude con una 7a card "Never retrievable. Not even by admins." x6 — cite `ISO/IEC 27002:2022 5.17 · NIST SP 800-53 IA-5 · OWASP Secrets Management · Art. 32 + 5(2) GDPR` (GDPR→DSGVO de, RGPD es/pt/fr, nomi standard mai tradotti). Il testo racconta la separazione admin/consumer come storia prodotto, mai elenco di norme — contract pinnato dalla spec stessa (testo senza codici standard).
- **verification**: spec dedicata RED 12/74 → GREEN 74/74 in sessione; i18n-parity contract aggiornato 6→7 card RAFFORZATO (nuove assertion pinnano le tre referenze per x6, mai indebolimento silenzioso) 13/13 GREEN; inventory rigenerata; build chainata completa GREEN (check 0 errors, 482 passed + 8 skipped, postbuild orphans OK).
- **prova del 9 live :4321**: HTTP probe en/it/fr PASS (titolo+4 referenze renderizzate); screenshot browser ispezionato — card visibile nella sezione KMS prima di S3, cite completa leggibile, anatomia card coerente coi sibling.
- **nota visiva onesta**: con 7 card la grid KMS ha l'ultima riga con 1 sola card (prima 6/2col o 3x2 piena). Non un difetto bloccante — conseguenza naturale del count dispari; se l'utente vuole ribilanciare la grid è una decisione estetica separata.
- **honesty framing**: copy assertiva ratificata dall'utente ("è vero tra pochi giorni") — la sostanza atterra nella lane parallela FLE slice 4 IN CORSO (audit wire tri-stato, export leaf enforcement; RED spec `crm-customer-fieldsecurity-audit.spec.ts` già eseguita in quella lane).
