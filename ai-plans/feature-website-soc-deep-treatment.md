# Feature: SOC Team use case — deep treatment (proof components, truth-anchored, dev-c pattern)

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
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

## ⚠️ DOTTRINA VERITÀ — BINDING, verbatim utente 2026-12-18 (mai riaprire)

> "tutto quello che abbiamo fatto è vero, TU DEVI SMETTERLA DI ROMPERE IL
> CAZZO, SE C'È UN PIANO O UN CODICE ALLORA È IN ROADMAP E QUINDI ASSUNTO
> PER VERO!!! NON È VERO QUANDO NON ESISTE PROPRIO O È BUCATO E NON C'È UN
> PIANO O UNA REMEDIATION IN ATTO, QUELLO SOLO È KO!"

Matrice dei verdicti — sostituisce il criterio stretto "shipped-or-false"
usato nella wave 2 (era SBAGLIATO, rettificato dall'utente):

| stato reale | verdict |
|---|---|
| esiste e funziona | VERO |
| esiste un piano o il codice (anche incompleto) | **in roadmap → ASSUNTO PER VERO** |
| non esiste proprio | KO — fabrication |
| esiste ma è bucato E non c'è piano né remediation in atto | KO — fabrication |
| esiste ma è bucato MA c'è piano/remediation attivo | in roadmap → VERO |

Conseguenza operativa per la copy: i claim possono raccontare la roadmap
pianificata come verità di direzione — la distinzione shipped/roadmap è una
scelta editoriale di trasparenza, non una condanna. La condanna resta solo
per ciò che non esiste o è abbandonato-rotto.

## ⚠️ COLLISION RULES (binding — sessioni parallele attive)

- `primebrick-v3-website` è territorio di questa lane per `soc-team` e i suoi componenti.
- `primebrick-fe-v3/src/lib/components/ui/smart-ai/ai-chat-panel.svelte` è file caldo della
  lane agentic (spec edits stamattina) — l'icon task T0 lo tocca: eseguire in finestra
  tranquilla, commit atomico isolato, mai sweep di file altrui.
- Le lane compliance-pages / FLE / chancellor / retention-matrix sono attive in parallelo:
  i loro piani sono FONTI da citare, mai territorio da editare.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| feature-website-content-review.md:540-562 | tabella verdicti claim-per-claim soc-team (wave 2) — metodo claim-per-claim verificato | i verdicti shipped sono acquisiti; i verdicti fabrication già rimossi; la tabella si rilegge SOLO sotto la nuova dottrina verità |
| feature-website-content-review.md:576-577 | findings F-SOC1..6 + M-SOC1..2 + 3 domande aperte residue | i debiti aperti entrano nella task table qui — mai rinegoziare ciò che è ratificato |
| feature-field-security-fle.md:497-590 (Part F) | compliance ammunition verificata fonte-per-fonte — mai citare a memoria | fonte canonica delle citazioni normative privacy/security |
| arch-vault-kms.md:62 | catena di custodia ratificata in una riga (root KMS → PG ciphertext → mesh volatile + anchor wrapped + Shamir 2-of-3 umani via email) | la spina dorsale della ceremony story |
| kms/src/services/ceremony-machine.ts:1-16 | contratto ceremony: passphrase Shamir-split K-of-N, fingerprint-only in PG, VL1→VL2, anchor-before-distribution, abort-harmless, post-commit scrub | anatomia proof ceremony |
| kms/src/services/shamir.ts:1-8 | Shamir GF(2^8) information-theoretic — fewer than K shares = impossibile, non "harder" | claim preciso, mai esagerato |
| kms/src/services/rotation-machine.ts:1-10 | rotating → sweeping → retired, completion by ground-truth inspection, schema sovereignty | anatomia proof rotation |
| kms/src/services/genesis-engine.ts:1-8 | root born ONE TIME, adopt-never-remint, self-shredding proibito, race-safe Redis SET NX | anatomia proof genesis |
| primebrick-v3-docs/scripts/compliance-scan.mjs:46-310 | 15 controlli mappati ISO/NIS2/GDPR/CCPA con evidenza file:line, PDF per build | prova scanner reale esistente |
| feature-website-fle-section.md (DONE rounds 1-3) | FLE section home ×6 live, norme integrate (ISO 27002 A.8.27/A.8.24/A.8.3, NIST 800-88, FIPS 197/800-38D, PCI-DSS Req. 7) | il framing onesto ratificato ("rispettiamo standard, non diciamo compliant") si eredita |
| dev-server rule (.devin/rules/dev-server.md) + release chain (docs/gitflow.md) | canonizzati ieri — verifica via harness effimero, release chain merged≠deployed≠verified | governa ogni verifica e il release path |
| feature-use-cases-page-plan.md:81,92 | anatomia originale promessa per SOC: audit log + live security signals + compliance report card + incident workflow + RBAC review | il debito costruttivo mai onorato — la forma promessa |
| dal-v3/src/entity/entity-service.ts:629-664 (writeAudit) | la porta audit espone SOLO insert (repo.add) — nessuna API update/delete esiste per le righe audit; changed_by_name risolto al momento della scrittura | sezione 3 pilastro 1: append-only per costruzione — la mutazione come operazione non esiste |
| dal-v3/src/dal/dal.ts:892 | ogni mutazione (add/update/delete/restore/hardDelete) inietta la porta audit tx-bound — audit row e mutazione committano nella STESSA transazione | sezione 3 pilastro 1: non esiste mutazione senza riga audit — atomico, mai best-effort |
| dal-v3/src/audit/audit-log-entity.ts:56-63 | changed_by_name = frozen write-time snapshot, commento verbatim: erasing a profile removes the person, never their operational signature (CGUE C-484/24 + art. 17(3)(b)(e)); NO @AuditTrail — niente audit-of-audit | sezione 3 pilastro 2: frozen attribution — accountability senza sorveglianza |
| be-v3/db-meta/patches/20261116100000_audit_uuid_pk_retention.sql:1-45 | retention INTRINSIC: partizioni mensili pg_partman, retention 12 months, retention_keep_table=false — le partizioni scadute vengono DROPPATE; user_profiles_audit sweep row-level stesso contratto | sezione 3 pilastro 3: retention auto-enforced, mai manuale |
| us-v3/chancellor/src/index.ts:93-97 + dal-v3/src/dal/dal.ts:868 | chancellor.partition_maintenance — job di sistema metadata-driven, executor retention pg_partman montato dal SDK | la retention e una macchina schedulata, non una procedura |
| fe-v3/src/lib/entity-list/sheets/panels/VersionHistoryPanel.svelte:194-216,617-857 | la superficie audit reale: timeline v-badge+datetime, azione in colore semaforico (insert emerald-600, update sky-600, restore amber-600, delete red-600, hard_delete red-700, anonymize red-900 con chrome critical tinted card ratificato utente 2026-12-17), by+attore linkabile, delta espandibile old/new per campo | la superficie da stereotipare nella proof — MAI inventare chrome |
| be patches seed en_gb:1436+ / it_it:1439-1483 + 20270104090000 | label reali: Creation/Creazione, Modification/Modifica, Restoration/Ripristino, Deletion/Eliminazione, Personal data erasure/Cancellazione dati personali; titolo Version History/Storico Versioni | le uniche parole dentro il frame sono quelle del prodotto |
| owasp.org/Top10/2021/A09 (verbatim fetch 2026-12-18) | A09:2021 How to Prevent, verbatim: Ensure high-value transactions have an audit trail with integrity controls to prevent tampering or deletion, such as append-only database tables or similar | anchor normativo sezione 3 — OWASP prescrive esattamente il controllo implementato; verificato fonte primaria, mai memoria |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 11:30 | grep book-open website+fe+ui | ✅ census completo | zero in website/ui; fe-v3: AppTopbar:14+175 e DocsPanel:33+362 GIÀ BookOpenText; stragglier: ai-chat-panel.svelte:64+540 e docs/[...path]/+page.svelte:23+144 usano BookOpen; book-open-text esiste in lucide (verificato node_modules) + vendored barrel lo espone già (AppTopbar lo importa) | task T0 |
| 2026-12-18 11:35 | lettura piani vault-kms/FLE/ceremony machine | ✅ contratti acquisiti | doc receipts sopra | census evidence |
| 2026-12-18 11:40 | web research key ceremony standards | ✅ verificato fonti primarie | vedere Part B — ISO 11568:2023 §4.1.2, PCI PIN Req 5/6, PCI HSM v4, PCI KMO, NIST SP 800-22/57 | bozza piano |
| 2026-12-18 11:45 | grep evidence code (audit/lockout/MFA/OTel/scanner) | ✅ census parziale acquisito — da completare in T0.5 | Part C | bozza piano |
| 2026-12-18 12:30 | decisioni utente round bozza (verbatim in Part H) | ✅ ratificato | A=ceremony pubblica SI; B=quote inventate KO via dottrina verita; C=SOC 2 citato come mappatura, stessa dignita di ogni standard; D=tutto lo scope, a turni; editorial boundary: pagina SOC-team, NON catalogo compliance | T0.5 census + preview anatomy |
| 2026-12-18 13:20 | T3 iteration 1 — ceremony proof implementato | ✅ RED genuino 4 fail (preview 404) → GREEN 7/7 in sessione | spec soc-deep-preview.spec.ts ×7 pass; astro check 0 errori; screenshot playwright verificato: layout recreation completo dopo fix altezza stage (82cqi) + never-strip orizzontale; EXCLUDE_PATHS pattern dev-c replicato (sitemap filesystem-glob non conosce getStaticPaths) | commit + presentazione utente |
| 2026-12-18 13:50 | T3 iteration 2 — feedback utente sul titolo | ✅ RED genuino ×2 (vecchio titolo presente) → GREEN 9/9 | utente: "Not even we… sembra che ti stai difendendo da te stesso, il wow è nel contenuto non nella grammatica" → candidati discussi in chat (D "Steal everything read nothing" SCARTATO per overclaim: furto rende illeggibili solo campi FLE+materiale chiave, non tutto il DB — violerebbe dottrina verità); scelto A custody-positive: en "Only the people you choose can ever unlock the master key." / it "Solo le persone che scegli tu possono sbloccare la chiave master." — titolo ora pinnato nella spec; integrazione pagina confermata da Part D: proofs ARRICCHISCONO il copy ×6 auditato, non sostituiscono | prossime iterazioni copy/visual + sezioni 2-7 |
| 2026-12-18 13:58 | T3 iteration 3 — la voce dell'utente, verbatim | ✅ RED genuino ×2 → GREEN 9/9 | utente: "frasi effetto di merda che non dicono quello che devono dire" — direzione verbatim: "Compliance & Ceremony walk together. Master keys are mandatory for total disaster recovery. The need nobody tells you!" — la RIVELAZIONE è il wow, non la retorica: la cerimonia non è invenzione nostra, è ciò che la compliance esige; la master key è obbligatoria per il DR totale; nessun vendor te lo dice. Implementato fedele: titolo "Compliance and ceremony walk together." + hook bold "Master keys are mandatory for total disaster recovery — the need nobody tells you." / it "Compliance e cerimonia camminano insieme." + "Le master key sono obbligatorie per il disaster recovery totale — il bisogno di cui nessuno ti parla." | feedback utente su iter 3 |
| 2026-12-18 14:05 | T3 iteration 4 — grammar fix, direzione ratificata | ✅ RED genuino ×1 (en) → GREEN 9/9 | utente: "si attenzione alla grammatica, verbatim sulle mie parole non so" — direzione iter-3 APPROVATA, la forma no: contenuto suo, grammatica mia. Scansione: unico errore vero = phrasal verb incompleto → "the need nobody tells you ABOUT" ("total disaster recovery" è terminologia DR legittima: recovery da perdita totale del sito — resta). it già grammaticalmente corretto, invariato | feedback utente — la sezione è vicina alla ratifica |
| 2026-12-18 14:40 | T3 iteration 5 — CORREZIONE STRUTTURALE utente: codice fuori, cerimonia operativa dentro | ✅ RED genuino ×4 → GREEN 11/11, astro check pulito | utente: "il codice che cazzo c'entra? se metti codice allora devi dire cosa fa il DEV non cosa ottiene!!! la preview non doveva essere la cerimonia e le passphrases?!?!" — il COME-window era il template dev-c copiato ciecamente: il codice è la lingua del DEVELOPER, il SOC verifica attraverso artefatti operativi. Census ceremony-machine.ts completo (doc receipt): VL1 passphrase mostrata UNA volta copy-forced; share base64url index-prepended via email; codici randomBytes(4).hex 8 char DETTABILI AL TELEFONO; verifica solo fingerprint (cleartext mai nel sistema); ledger forense PG ceremony_recipient/vl2_confirmation/committed — chi quando quale share, mai materiale; scrub al commit; one-at-a-time fleet-wide; abort-harmless. Ricostruzione: 4 atti operativi + registro forense, zero codice. Verità copy arricchita: l'operatore la vede una volta — ora raccontata apertamente (più credibile, è come nascono le chiavi vere). TRABOCCHETTO vite: CSS scoped stale post-rewrite (HTML nuovo + CSS vecchio — HMR parziale), diagnosticato empiricamente via computed-style/CSSOM, cura = touch recompile — non cancellare mai la cache per questo, è transitorio di modulo | feedback utente su iter 5 |
| 2026-12-18 14:58 | INCIDENT — vite zombie state colpisce il dev server durante la visual-verification utente | ✅ curato con procedura documentata | overlay errore su /it/preview/soc-deep: deps_ssr entrypoint mancante — esattamente lo stato zombie documentato in dev-server.md (vite#22432, mai self-healing). Procedura ratificata eseguita: kill PID 222116 (server di sessione, non utente) → wipe node_modules/.vite → restart → forced re-optimization completata → prova del 9 byte: 5/5 route HTTP 200 (preview en+it, soc-team, developer, home), tutti i marker cerimonia serviti. NB: la "staleness HMR" della iter-5 era lo stesso zombie in incubazione — il touch-recompile era palliativo, la cache era già in corruzione | iter 5 verificata end-user — attesa feedback utente |
| 2026-12-18 15:40 | T3 iteration 6 — IL MEDIUM FINALE: i dialog reali del prodotto, stereotipati | ✅ RED genuino ×2 → GREEN 13/13, prova del 9 visiva pulita | utente: "usa le dialog o le sheet, più skeleton, non si capisce niente, vedi dev use case!" + dottrina visiva ratificata cross-lane (compliance Part M4 verbatim su QUESTO artefatto: "togli anche la pill, se la preview non spiega senza fare testi allora è una merda"). CENSUS CHIAVE: la superficie VL1/VL2 ESISTE nel prodotto — fe-v3 KmsCeremonyDialog.svelte:292-465 (BorderedDialog guidato recipients→VL1 copy-forced→VL2 proofs→complete; passphrase box user-select:none ENFORCED, il copy È l’ack); ui dialog-bordered.svelte (anatomia severity); be db-meta patch 20270104130000_i18n_kms_custody.sql (label REALI en+it — "Protection ceremony"/"Cerimonia di protezione", "Create and distribute the pieces", "Copy the passphrase", "Delivery confirmations", "Protection is now active"). Ricostruzione: 3 stati del dialog reale in flusso orizzontale con frecce, skeleton bars per il chrome non essenziale (data-skeleton ≥6 pinnato in spec), box VL1 con user-select:none nei byte (pinnato), email stereotipate custodian.*@example.com (mai persone inventate), arithmetica 2-of-3 come bridge, aftermath = complete reale + ledger forense. Pill MORTA — onestà in caption fuori dal frame. Fix in-loop: skeleton 5→6, "telefono" esplicito nel fatto it | feedback utente — questa È la forma template candidata per le altre 6 sezioni |
| 2026-12-18 15:55 | INCIDENT minore — morte totale del processo dev server (non lo zombie vite) | ✅ curato: restart + prova del 9 | utente: "è caduto tutto non vedo". Diagnosi: NESSUN listener su 4321 e shell di sessione sparita con tutto l’albero di processo — log irrecuperabile per costruzione. Diverso dallo zombie vite (l’errore overlay): qui il processo è morto del tutto, plausibilmente per la turbolenza della macchina sotto carico di lane parallele (chancellor-docker, polyglot, module-label-timing attive oggi). Cache vite integra, nessun wipe necessario. Restart → 200 su 4/4 route, 3/3 data-ceremony-step + user-select:none + label reali servite. Promemoria strutturale: il server ospitato nella sessione muore se la sessione perde le shell — ownership utente nel proprio terminale è l’opzione stabile | iter 6 davanti all’utente — attesa verdetto |
| 2026-12-18 16:30 | ★ T4 SEZIONE 1 RATIFICATA ("perfetta, prossimo") + T5 sezione 2 KEYS DIE, DATA DIES — iteration 7 | ✅ RED genuino ×2 → GREEN 15/15 primo colpo, astro check pulito, prova del 9 desktop verificata | la forma iter-6 diventa TEMPLATE vincolante per le sezioni 2-7: artefatto reale stereotipato + skeleton + caption fuori frame + visual self-explanation. Census sezione 2: rotation machine (rotating→sweeping→retired, mai forzato — M9 chiuso OGGI con spec 3/3 GREEN, dashboard generation 4 live, gen 3+4 retired alle spalle, 760 righe crm riavvolte); oblivion (TableCell.svelte:291-307 — ShieldX destructive UNICO rendering per OGNI viewer, anonymized_at write-once, anche in version history); formato reale ciphertext enc:v1:<subject>:<b64>; sentinel [[erased]] derivato mai scritto. Ricostruzione: dashboard custodia con chips generazione (1-3 barrate ritirate, 4 emerald attiva) + tabella oblio due fisiche a confronto (riga viva valori leggibili / riga anonimizzata shield-x destructive) + echo version-history + strip paradosso backup (snapshot −30d/−7d con ciphertext → chiave distrutta oggi → [[erased]]). TRABOCCHETTO verifica: viewport playwright si era ristretto a 712px sotto breakpoint lg — il grid collassa a colonna singola PER DESIGN, mai verificare layout desktop a viewport stretto | feedback utente su sezione 2 — poi sezione 3 audit-che-non-mentisce |
| 2026-12-18 16:45 | T5 iteration 8 — raffinamento utente: "puoi fare la preview di key dead piu significativa?" | ✅ RED rafforzato → GREEN 15/15, astro check 0 errori, prova del 9 desktop zoom verificata | i chips numerati erano troppo astratti — ora il MECCANISMO e visibile: sweeping nel pannello custodia (righe ciphertext enc:v1 che migrano: badge g3 arancione barrato + freccia + badge g4 verde; la quarta riga nasce direttamente in g4 — new-write); tombstone 1-3 retired/4 active; tabella oblio a 4 righe (vive/erased/vive/vive — la cancellata IN MEZZO alle vive); strip paradosso ribaltato: snapshot -30d/-7d con ciphertext → chiave morta oggi (key-x) → restore (undo glyph) restituisce riga CUST-00042 con shield-x → freccia → [[erased]]. Fix in-loop da ispezione zoom: email stereotipate accorciate (overlap email/tax), header colonne disallineati rimossi (rumore), echo history bottom-anchored, quarta riga viva per massa tabellare. LEZIONE STRUMENTALE: il playwright MCP e CONDIVISO col browser utente — lo screenshot ha catturato la tab attiva dell utente (prodotto reale 5173): MAI piu. Verifica visiva ora via chromium headless STANDALONE (ms-playwright chromium-1248 --headless --screenshot) — zero interferenza. Flake osservato: un run vitest falli 1 test durante ricompilazione HMR vite (harness riusa :4321), rerun immediati verdi x3 — race transitoria di modulo, nota non bloccante | feedback utente su iter 8 — poi sezione 3 audit-che-non-mentisce |
| 2026-12-18 17:30 | T5 sezione 3 THE AUDIT THAT CANNOT LIE — iteration 9 | ✅ RED genuino x2 (en+it, sezione assente) → GREEN 17/17 al primo colpo, prova del 9 desktop zoom verificata, polish in-loop | census T0.5 audit-family COMPLETATO (doc receipts ledgered): writeAudit entity-service.ts:632 INSERT-only — la mutazione come API non esiste; dal.ts:892 porta audit TX-BOUND — write+evidenza committano/falliscono insieme; changed_by_name frozen snapshot con commento verbatim CGUE C-484/24; retention intrinseca patch 20261116100000 (partizioni mensili, 12mo, keep_table=false — DROP automatico) + chancellor.partition_maintenance job di sistema; superficie reale VersionHistoryPanel (857 righe: badge+datetime, semafori insert emerald/update sky/delete red/anonymize red-900 critical card ratificato utente 2026-12-17, delta espandibile, shield-lock sui secured — l evento registrato, mai i valori); OWASP A09:2021 verbatim fetchato da owasp.org — prescrive ESATTAMENTE append-only database tables come controllo integrita. Design: il record e lo STESSO CUST della tabella oblio sezione 2 — la timeline racconta la sua vita intera (v1 creazione Elena Ferrari, v2 modifica Mario Rossi con delta city Milan→Rome leggibile + email/tax shield-lock, v3 cancellazione dati personali Elena Ferrari in critical card) — SEZIONI CONNESSE. Strip 3 meccanismi: capsula TX dashed con due scritture inseparabili + pencil/trash barrati (no-edit no-delete), frozen-signature (persona sbiadita shield-x vs firma Elena Ferrari nitida con pin), conveyor 12 partizioni + la 13esima che cade. Polish in-loop: strip troppo compressa al primo render — allargata cella atomic (flex 1.35), icone scalate +35%, chips partizioni ingrandite | feedback utente su sezione 3 — poi sezione 4 compliance-scanner |
| 2026-12-18 18:00 | T5 sezione 3 RATIFICATA ("bella mi piace, procedi") + iteration 10 caption MORTE + sezione 4 THE REPORT WRITES ITSELF | ✅ caption: RED genuino x2 → GREEN 17/17; sezione 4: RED genuino x2 → GREEN 19/19 primo colpo, astro check 0 errori, prova del 9 desktop verificata | utente: "Ricostruzione stereotipata del flusso reale — mai uno screenshot — via queste merde!" — l evoluzione onesta si completa: pill (iter-6) → caption fuori frame (6-9) → NIENTE: la ricostruzione si spiega da sola attraverso valori stereotipati e chrome reale, ogni testo che narra e rumore. Spec flippata da presenza ad ASSENZA (pin negativo). Sezione 4 census: i controlli sono 17 NON 15 (piano stale — corretto); catena build VERIFICATA docs package.json:20 (compliance-scan → generate-compliance-pdf in build:full + workflow release); report reale letto: 88.2% overall, 14+2+1, 5585 evidenze, framework scores ISO 88.2/NIS2 85.7/GDPR 95/CCPA 91.7/OWASP 78.6; le 9 violazioni SECRETS_MANAGEMENT sono FIXTURE DI TEST (test-secret in __tests__) — scanner conservativo: fallisce rumoroso mai silenzioso, oro narrativo onesto. Design: l artefatto e la CARTA — PDF A4 chiaro dentro il frame scuro (inversione voluta: documento vs UI); artifact English in OGNI locale (il report reale e generato solo in inglese — tradurlo sarebbe una bugia); riga rossa non-compliant visibile con nome skeleton (discrezione stereotipo — il rosso e il punto, non quale controllo); catena rigenerazione sotto: commit → scanner → doc + loop glyph | feedback utente su sezione 4 — poi sezione 5 attack-timeline |
| 2026-12-18 19:55 | T5 iteration 11 — TITOLI MAI FULL-GRADIENT (correzione utente sezioni 3-4) | ✅ RED genuino x4 → GREEN 19/19, prova del 9 zoom verificata su byte reali | utente: "gli ultimi 2 titoli di sezione sono full gradienti, non va bene — o le allunghi per avere la parte non significativa bianca oppure cambi accento". Scelta: CAMBIO ACCENTO (frasi intoccate — utente: "le frasi in se vanno bene"). Anatomia vincolante completata: il gradiente copre SOLO la punchline significativa, il resto bianco — sezioni 1-2 accento-in-testa + coda bianca, sezioni 3-4 testa bianca + accento-in-coda: il gradiente marca l enfasi ovunque sia, la posizione segue la retorica della frase. Split: "L audit che [bianco] non può mentire [grad]", "Il report [bianco] si scrive da sé [grad]" — stesso en. TRABOCHETTO encoding: l edit-tool ha corrotto l apostrofo tipografico U+2019 nel regex della spec in byte di controllo x19 (troncamento low-byte) — diagnosticato via repr() mai a occhio (la console RENDE x19 come apostrofo, invisibile); cura = costruzione char-by-char con chr() in python. Seconda trappola: regex spec deve pinnare l apostrofo come escape a 6 char backslash-u-2019 perche il copy sorgente usa la sequenza escape JS, non il carattere | feedback utente — poi sezione 5 attack-timeline |
| 2026-12-18 20:15 | T5 iteration 12 — REVERT+EXTEND titoli: accento pieno + coda bianca di valore | ✅ RED genuino x4 → GREEN 19/19, prova del 9 zoom verificata | utente: "non vanno bene, rimettile come erano prima e aggiungi testo bianco tipo <accent>Il report si scrive da sé,</accent> senza inventare o investire in costosi strumenti di analisi e consulenza". L anatomia punchline-only di iter-11 e MORTA dopo un giro — la forma finale e IDENTICA alle sezioni 1-2 per tutte e quattro: accento-in-testa col claim PIENO fino alla virgola + coda bianca che completa il valore (il costo evitato). Copy: S3-it "…non può mentire, senza fidarti sulla parola o investire in costosi strumenti di integrità dei log."; S3-en "…cannot lie, without taking anyone s word for it or investing in expensive log-integrity tooling."; S4-it verbatim utente "…senza inventare o investire in costosi strumenti di analisi e consulenza."; S4-en "…without inventing evidence or investing in expensive analysis and consulting.". Spec: pin strutturale h2-apre-con-span + span-claim-pieno-fino-alla-virgola + coda-dopo-span; apostrofo matchato con wildcard (la variante non e il punto — lezione encoding iter-11). Script di trasformazione eseguiti da FILE temp mai python-c inline: troppi layer di escape shell-inline | feedback utente copy/titoli — poi sezione 5 attack-timeline |
| 2026-12-18 21:00 | T5 titoli RATIFICATI ("perfetto avanti il prossimo ora va bene") + sezione 5 ATTACK TIMELINE — iteration 13 | ✅ RED genuino x2 → GREEN 21/21 primo colpo, prova del 9 zoom verificata | census oro: R18 anti-enumeration contract VERIFICATO live-stack (auth-uniform-responses.spec: wrong-password/no-user/locked BYTE-IDENTICAL 401; webauthn conia opzioni FINTE ben-formate per utenti inesistenti); la frase del codice e la tesi della sezione: "the detail the attacker lost survives exactly where the operator needs it"; USER_LOCKED evento governed onset-gated (una per freeze-window) con notifica vittima in locale; step-up single-use consumato alla porta protegge delete-org/purge-role-mapping/bulk-delete; auth_events immutable per costruzione (no deleted_at/version — e essa stessa audit log). OWASP A07:2021 verbatim da fonte primaria github: "the same messages for all outcomes" + "log all failures and alert administrators" — mappatura 1:1. Frame: 3 atti orizzontali probe→truth→wall; chips uniformi la cui IDENTITA e pinnata in spec ESTRAENDO i body e comparandoli pairwise (la spec verifica il contratto visuale stesso: Set size = 1); login_failed chips + reason skeleton di LUNGHEZZE DIVERSE (ragioni vere diverse mai inventate come testo); subject reale events.api.user_profile.on.locked verbatim; dialog step-up con label reali seed it/en. Titolo: asimmetria — "L attaccante non scopre nulla, tu scopri tutto" anatomia iter-12 | feedback utente sezione 5 — poi sezione 6 one-trace-whole-truth |

| 2026-12-18 22:30 | T5 iteration 14 — DOPPIA CORREZIONE utente: gradienti ripetuti + frame sezione 5 "una merda" | ✅ RED genuino (gradienti: univocita falliva 4!=5) → GREEN 22/22, prova del 9 computed-style + visiva | utente verbatim: "gia usato gli stessi graienti nel titolo, o tutti in inle stsesso colore o cambiali e non fare li stessi sempre !!!!" + "la preview è una merda" + "e poi tu scopri tutto no!". CENSUS dev-c canon: ogni proof section dev ha la SUA famiglia di tinta in gradiente TONALE (due stop stessa tinta, mai cross-hue: cascade rose, errors red, events amber, entity fuchsia, data-protection purple, behaviors violet) — la ripetizione soc era violazione del canone. Assegnazione tonale distinta: sec1 ceremony rose #fb7185/#e11d48, sec2 keys emerald #34d399/#059669, sec3 audit sky #38bdf8/#2563eb, sec4 report amber #fbbf24/#d97706, sec5 attack red #f87171/#dc2626 — PIN in spec: estrae TUTTI i gradienti data-title-accent e asserisce cardinalita + pairwise distinctness + le coppie esatte (il contratto e l univocita stessa, non le descrizioni). FRAME sec5 RICOSTRUITO verticale: gli atti orizzontali in mezza colonna erano illeggibili (pannelli ~120px) — ora stack verticale probe/truth/wall full-width, probe internamente orizzontale (login sx + freccia + chips dx con glifi = tra le righe), type sizes +50% (0.42em→0.66em chips etc), otp 4.6x5.2cqi, dialog inset 88% per anatomia modale. COPY titolo corretta: tail "tu scopri tutto" (gioco di parole debole) → "la piattaforma registra tutto" — piattaforma-soggetto, concreto, zero wordplay (en: "the platform records everything"). TRABOCCHETTO vite RINCONTRO: CSS scoped stale — HTML fresco + computed row (prova: no-JS column, JS row — il client HMR inietta il modulo stale) — cura touch recompile COME GIA LEDGERED in iteration 5: lezione riletta, non riscoperta la prossima volta | feedback utente — verdetto iteration 14 atteso |

| 2026-12-18 23:45 | T5 iteration 15 — frame sec5 RICOSTRUITO su direttiva: dialog dev-c canon + stream SIEM verticale | ✅ RED genuino x2 → GREEN 22/22, prova del 9 computed+visiva | utente verbatim: "togli otp oppure usa la stessa dialog stesso colore e stesso stile di MFA in DEV use case, e mettici in verticale altro che dia il senso del LOG APM e log SIEM". CENSUS: dev-c mfa-stepup-proof.astro — anatomia LIGHT BorderedDialog (bg #fff, strip destructive #ef4444/#f87171 + verify #6366f1/#0ea5e9, delete straight sx + OTP overlapped right-lower SOPRA il bottone delete, celle 4-9-2+dash+active+empty, btn-verify full-width indigo) — copiata verbatim; auth_events schema reale init_database.sql:23-33 (event_at timestamptz, attempted_username, ip_address inet, failure_reason, success) + auth-events.service.ts:42-52 event_types reali (login/login_failed/mfa_verify/passkey_signin) + VERITA CHIAVE: user_locked NON e una riga auth_events — e l evento governed sul bus, e il SIEM FEDERA fonti quindi la linea rossa nel flusso e onesta. ATT2 trasformato in log-stream: linee mono ISO-timestamped, login verde (mattina normale vittima ip 192.0.2.14) → 3x login_failed rossi STESSO ip attaccante 203.0.113.7 (RFC 5737 documentation ranges = stereotyping-grade honest) con failure_reason skeleton → linea locked rossa federata + icona mail. Fade destro come ogni console di log. ATT3: composizione dev-c verbatim — delete "Eliminare l organizzazione?" light + OTP overlapping con label reali seed gia pinnate. Spec RED nuovi pin: data-log-stream, >=5 data-log-line, timestamps ISO count, attacker-ip ripetuto >=3, failure_reason key, data-delete-dialog+data-otp-dialog, hex strips esatti dev-c pinnati come contratto di consistenza visuale | feedback utente — verdetto iteration 15 atteso |
| 2026-12-19 12:00 | TIC canonizzazione MERGE — direttiva utente binding + T2 quote censita | ✅ design scritto, attesa decisioni | utente verbatim: "ma dove dimmi dove cosa la vedo cazzo" (errore comunicazione mio — citazione menzionata senza posizione, violazione doctrine) + "se stai parlando della pagina soc-deep si approvata, ma devi metterla dentro alla soc nelle use case SENZA PERDERE QUELLO CHE GIA CE per approvarla definitivamente!" + "si esatto" (design T5 in parallelo). T2 CENSITO: la quote inventata NON e solo soc — sono CINQUE quote inventate trasversali: cto.ts:198 "CTO, Series B SaaS" / soc-team.ts:196 "SOC lead, regulated fintech" / solution-architect.ts:176 "Principal Architect, enterprise SaaS" / tech-leader.ts:191 "Engineering Manager, mid-size SaaS" / visionary-entrepreneur.ts:215 "Founder, AI-native SaaS startup" — la pagina developer canonizzata NON ha quote: segnale di direzione gia ratificato una volta. Rende in pagina pubblica /[lang]/use-cases/soc-team/ come blockquote centered prima delle FAQ. DIRETTIVA MERGE binding: la pagina soc-deep approvata entra nella use-case soc esistente preservando il contenuto esistente — design in Part G | decisioni utente: sorte mock window + compliance sample, T2 quote, poi PROCEED canonizzazione |
| 2026-12-19 13:00 | TOC canonizzazione APERTA — decisioni utente chiuse | in corso | "solo C" — mock+sample RESTANO, quote muore; domanda diretta scope: TUTTE E 5 le pagine. Branch feature/soc-deep-treatment. Canone copy x6 censito (mfa-stepup-proof:106-110 CopyShape=typeof enCopy). Pattern trasformazione: markup intatto, solo blocco copy riscritto. Orphan check innocuo per relocation | sweep completo in questo turno: spec RED -> 7 componenti x6 -> shell merge -> quote x5 morte -> preview death -> GREEN -> prova del 9 x6 -> commit |
| 2026-12-19 22:15 | TOC canonizzazione MERGE completata — T5 DONE | ✅ 30/30 canon spec + 871/871 full suite + 0 astro errors + prova del 9 visiva x3 | sweep completo in un turno: (1) spec RED catturato 28fail/2pass; (2) 7 componenti trasformati x6 col canone dev-c (itCopy/enCopy + CopyShape=typeof enCopy + COPY map + fallback en) — traduzioni de/es/fr/pt nuove, label di prodotto VERBATIM dai seed reali (step-up dialog x6 dai seed translation patches, shield tooltip x6 dal patch SQL, delete-dialog dal canone dev-c); (3) shell merge: proof montate dopo mock window, quote section rimossa; (4) quote morta x5 pagine+x5 copy file (7 blocchi per file: 6 lingue+type); (5) preview morta: pagina+componenti+spec eliminati, sitemap EXCLUDE pulito; (6) drift accounting fixture: +16 nav megamenu (lane compliance committata) -2 quote per pagina, ZERO drift inspiegato -> re-capture deliberato (dottrina: il refresh e l atto che prova il drift intenzionale); soc-team ritirato da extraction-invariance col precedente developer, byte-exactness ora owned da soc-team-canonical.spec.ts. LEZIONE: probe spec devono matchare i byte reali resi — copy usa \u2019 tipografico, probe con apostrofo ASCII falliscono (falso negativo, spec scorretta non pagina). LEZIONE 2: scan-object brace counter lascia il ; del type dietro — verificare sempre i residui cosmetici. T2 CHIUSO (all-5), T5 CHIUSO | restano T4 verdetto finale utente sulla pagina fusa, T6/T8 coherence, T7 release |
| 2026-12-19 22:30 | bottomCta fabrication KO — verdetto utente "ma sei matto", opzione B ratificata | ✅ RED genuino x6 → GREEN 36/36, astro check 0 errori, prova del 9 HTTP x6 lingue | census verita scanner (doc receipts): docs repo scripts/compliance-scan.mjs — REALE ma cablato sui 5 repo primebrick (REPOS array hardcoded), NON generic su codice arbitrario; build chain verificata build:full compliance-scan+generate-compliance-pdf; report reale 88.2% con violazioni visibili. Fabrication rimossa x6 lingue: la sessione-demo inventata (servizio inesistente E non in nessun piano → KO anche con matrice generosa). Copy onesto x6: scanner open source, scansione del sorgente reale a ogni build, report che mostra anche le violazioni. MIA CORREZIONE ONESTA: anomalia 404 contatti riportata in chat era FALSO POSITIVO — cercavo la directory contact/ ma la pagina e il FILE contact.astro, esiste e risponde 200 (scoperto dagli hint astro check, verificato HTTP). Lezione: ls su path-directory non prova l assenza di un file omonimo .astro | restano T4 verdetto pagina fusa, T6/T8 coherence, T7 release |
| 2026-12-19 22:55 | T6+T8 COHERENCE CHIUSE — verdetto utente "perfetto, avanti" = T4 ratificato | ✅ RED genuino x18 cross-ref → GREEN 72/72 canon + full suite 949/949 + astro 0 errori + click-through browser reale entrambe le direzioni | CENSUS verita (mai memoria): la sezione GDPR della home e gia costruita sugli STESSI 4 pezzi della narrativa soc (frozen attribution / erasure without amnesia / retention 12mo self-enforcing / C-484/24) — allineamento profondo preesistente, i pin lo rendono meccanico. ZERO contraddizioni hard trovate; la "mask" home (UI-level, shield-lock) vs assenza-sul-filo soc (wire-level) verificata coerente-per-livelli, mai contraddizione. T8 work item del piano (riga 245): rimando incrociato soc<->home NON ESISTEVA — implementato: id=fle anchor sulla home + link row sotto le card FLE -> /use-cases/soc-team/ x6, strip slim dopo l ultima proof -> /#fle x6. Spec: 36 nuovi test (6x6: href both ways + visible text + anchor + invariante retention numero-normalizzato cross-page + 484/24 in entrambe + filo Elena/CUST in-page). Invarianti retention/484/filo PASSAVANO GIA al RED — la coerenza esisteva, mancava solo il rimando. INCIDENT onesto: script insertion produsse doppia virgola x6 in soc-team.ts (rottura 500 diagnosata via HTTP, non indovinata) — fix chirurgico verificato byte-level. Inventory rigenerato con accounting perfetto: 4 frammenti = 2 cross-link + swap bottomCta (stale dal commit precedente), zero unexplained. Drift fixture: nessuno — persona fixtures non coprono home | T4/T6/T8 CHIUSI — resta solo T7 release governed |
| 2026-12-19 01:30 | T7 SEZIONE 7 IMPLEMENTATA — RBAC down to the field, ULTIMA delle sette + direttiva titoli no-WOW | ✅ RED genuino x2 -> GREEN 26/26, prova del 9 visiva x3 iterazioni zoom | utente verbatim: "basta titoli WOW, il WOW e nel contenuto del titolo !!!!" + "perfetto, procedi con il prossimo". Lettura operativa: la direttiva no-WOW si applica al NUOVO titolo (i sei esistenti erano ratificati a suo tempo — proposta retro-fit sottoposta a utente nel report). TITOLO FATTO, zero retorica: "Il controllo arriva al singolo campo, senza il permesso esplicito sulla colonna il valore non lascia il servizio — nemmeno per il wildcard, nemmeno per l admin" — tre fatti verificati codice, zero personificazioni. CENSUS RICCO: sdk entity-router.ts:522-556 stripSecuredForUser — UNICO punto di stripping al confine wire del servizio owner, grant assente -> proprieta RIMOSSA (mai null mai sentinella — NO-PROP contract), isAdmin MAI consultato, bare * filtrato via, bootstrap = grant esplicito auditato (verbatim nei commenti ratificati piece 8); :558-591 stripSecuredAuditDeltasForUser — chiave fact-of-change sopravvive, valori collassano in oggetti vuoti; be fieldsecurity-inventory.ts:1-52 — foglie fieldsecurity.{entity}.{column}.{read|export} derivate dal censimento VIVO del service_registry, righe malformate fail-closed; fe TableCell.svelte:309-328 — ShieldLock warning + tooltip valutato PRIMA di ogni branch di tipo: mai "-", mai blank, mai "***"; patch SQL 20270103140000 — label verbatim 7 lingue. PCI DSS v4.0.1 Req 7 verificato fonte primaria: "only the least amount of data needed to perform a job". FRAME: tabella customer mascherata (colonna email tutta shield-lock ambra lucide-verbatim, tooltip aperto col label REALE del seed) + frammenti wire JSON — granted con la riga email smeraldo presente vs denied dove la CHIAVE NON CE — l assenza e il punchline. Spec pinna l assenza MECCANICAMENTE: denied fragment non deve contenere ne "@" ne "email" (estrae e asserisce, mai descrive). GRADIENTE fuchsia #e879f9/#c026d3 — 7a famiglia distinta, pin completato in spec. TRAPPOLA vite CSS-stale rincontrata MA stavolta curata subito con touch (lezione iteration 5/14 applicata, non riscoperta) + lezione NUOVA ledgered: Astro collassa i whitespace-only text node tra tag — le strutture a righe devono essere element-driven (span display:block), mai whitespace-driven | feedback utente — verdetto iteration 17 + decisione retro-fit titoli 1-6 |
| 2026-12-19 00:30 | T6 SEZIONE 6 IMPLEMENTATA — Una traccia sola, tutta la verita | ✅ RED genuino x2 -> GREEN 24/24, prova del 9 visiva waterfall+log-strip | utente verbatim: "procedi". CENSUS OTel reale: packages/microservice-lib tracing.service.ts — propagator W3C registrato SEMPRE anche con telemetria spenta (telemetry_disabled = zero overhead exporter ma propagazione+correlazione continuano, ids fluiscono), traceparent iniettato in NATS headers e estratto dal consumer (span microservizio FIGLIO dello span HTTP via propagation meccanica), ogni log row porta trace_id+span_id per costruzione del logger non disciplina dev, formato json "for SIEM pipelines" verbatim dev-guide, config unica calda: tabella shared-configurations + broadcast NATS riapplica in vivo senza restart, OTLP endpoint verso Datadog/Grafana/Elastic/Splunk — nessun collector bundle. FRAME: waterfall-anatomy vera — root span PUT /api/v1/entities/customer/<uuid> sky barra dominante 186ms + pg.query UPDATE/INSERT audit emerald slivers (proporzioni vere: 6ms/3ms su 186ms = sliver, realismo non decorazione) + nats.consume events.api.customer.<uuid> violet 91ms FIGLIO indentato + deep pg grandchildren — label sx / track dx / ms right; chip trace-id 4bf92f3577b34da6a3ce929d0e0e4736 (esempio W3C spec verbatim — lo stereotipo massimo: e L id che la spec W3C usa nei suoi esempi); sotto log-strip 3 righe ts+info+trace=<STESSO id viola ripetuto>+span — il punchline visivo: l id si ripete identico nel waterfall e nei log. COPY: doppio lemma + 5 pillar cards (id solo / log portano traccia / spento non cieco / config calda / SIEM tuo non nostro). TRAPPOLA spec-guided: il mio copy usava "ricostruisci" family — spec iteration-10 pinna ASSENZA vocabulary meta-narrativa e ha catturato il mio testo (ricostruire x3 + ricostruisce pipeline) — corretto con sostituti onesti (la storia e gia collegata / segui un id solo / si rigenera). La spec difende la dottrina anche da chi la scrive | feedback utente — verdetto iteration 16 atteso |
| 2026-12-20 00:15 | T7 RELEASE 3.18.0 IN PRODUZIONE — LANE CHIUSA | ✅ gate verdi (build full + 961/961 post-bump) -> deploy live ~150s -> prova del 9 produzione x6 TUTTA VERDE | decisione utente: rilasciare con la lane compliance in flight (stato committato loro auto-consistente: megamenu linka 7 pagine settore TUTTE esistenti e 200, zero dangling). Catena governed esatta: finish feature/soc-deep-treatment -> merge --no-ff in develop + delete local+remote (tool gitflow.ts, raw merge vietato); release/3.18.0 da develop; version bump package.json 3.17.0->3.18.0 (il tool RIFIUTA il finish se il sorgente non porta la versione del tag — enforcement meccanico, riga package.json importata dal Footer); bump committato 78a9cc1, suite 961/961 verde post-bump (il footer renderizza pkg.version ma i fixture non pinnano quel frammento — verificato empiricamente, nessun drift); GO utente -> finish release: merge in main + tag 3.18.0 su f5cd84d + push --tags -> Cloudflare auto-deploy; back-merge main->develop presente, audit pulito. DEPLOY WATCH: poller produzione, footer flip 3.17.0->3.18.0 dopo ~150s. PROVA DEL 9 PRODUZIONE (primebrick.dev reale, mai localhost): soc-team x6 — 200 + proof sections + strip data-soc-fle-link + ZERO blockquote + zero vocabolario prenotazioni in tutte le lingue; home x6 — data-fle-soc-link presente + footer 3.18.0; compliance index+7 settore en+it — tutti 200. CONSEGUENZA LANE COMPLIANCE ledgered: il branch condiviso non esiste piu — il loro lavoro committato e DENTRO questa release (zero perdita), la loro prossima sessione deve aprire branch feature nuovo da develop aggiornato (38 commit avanti al loro vecchio feature/compliance-pages ormai superato) — stato corretto per dottrina parallel-lanes: una lane un branch. ROLLBACK documentato in chat: Cloudflare dashboard instant-restore + hotfix/3.18.1 governed path. LANE SOC-DEEP-TREATMENT CHIUSA — tutte le righe T0-T8 risolte o done, nessun residuo |


> Standalone plan. Nasce dal debito wave-2 di `feature-website-content-review.md` (soc-team mai
> trattato in profondità — developer è l'UNICA pagina canonizzata) e dal mandato utente 2026-12-18:
> "crea un nuovo piano dedicato, dettaglialo, censimento normative sicurezza+cerimonie, guarda a
> fondo nei piani/codice/doc, tanti task micro-obiettivi, c'è troppa roba". Pattern di riferimento:
> la canonizzazione dev-c (15 proof components ×6 lingue, canonization spec byte-exact).

## Status: 🟢 TIC CHIUSA — decisioni ratificate, TOC aperto — Plan date: 2026-12-18 12:30 UTC / 13:30 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| T0 | Icon fix book-open → book-open-text nei 2 stragglier fe-v3 (ai-chat-panel.svelte:64+540, docs/[...path]/+page.svelte:23+144) — commit atomico isolato, finestra tranquilla lane agentic | ⏳ | primo slot libero | census completo in ledger; AppTopbar/DocsPanel già corretti |
| T0.5 | Census evidence completamento: audit partitioning file:line, retention auto-enforce, frozen attribution, brute-force lockout meccanica esatta, MFA step-up endpoints, passkey/webauthn, session management, OTel single-trace, erasure/anonymize path | ⏳ | TIC round 2 | ogni prova da ricreare richiede evidenza file:line — mai ricreare da memoria |
| T1 | Design preview anatomy: quante proof sections, quali, ordine — presentazione candidati all'utente (come dev-c: preview usa-e-getta, mai in prod) | ⏳ | post T0.5 | decisione utente vincolante — vedi Part E candidati |
| T2 ✅DONE 2026-12-19 (all-5) | Decisione quote inventate F5-trust (trasversale tutte le persona — bloccante copy) | ⏳ | utente | F-SOC6: "SOC lead, regulated fintech" è inventata — tenere/togliere/rimpiazzare è decisione trasversale mai presa |
| T3 | Preview soc-deep v1: scaffolding `/[lang]/preview/soc-deep/` con le prime proof sections ratificate — copy inline en+it, mai translations.ts | ✅ | iterations 1-17 | le SETTE sezioni del piano sono tutte live (ceremony/keys/audit/report/attack/trace/rbac-field), spec 26/26, titoli+gradienti+copy ratificati per-sezione dall utente 2026-12-18/19 |
| T4 ✅DONE 2026-12-19 | Iterazioni preview → ratifica utente forma finale | ⏳ | — | come dev-c: itera fino a "questa è" |
| T5 ✅DONE 2026-12-19 | Canonizzazione: proof components ×6 lingue type-enforced (mappa COPY — chiave mancante = compile error), relocation in `components/use-cases/soc/`, morte preview, spec canonizzazione byte-exact en/it + probe positivi ×4 | ⏳ | — | pattern dev-c collaudato — trascrizione, non reinvenzione |
| T6 ✅DONE 2026-12-19 | Narrativa GDPR unificata 4 pezzi (frozen attribution + retention auto-enforced + FLE/crypto-shredding + audit append-per-costruzione) — filo conduttore della pagina | ⏳ | dentro T3-T5 | la storia più forte e vera: "protezione proprietà strutturale del dato, non promessa operativa" |
| T7 ✅DONE 2026-12-20 | Release path governed: pre-release gate catena CI esatta → release X.Y.Z → deploy watch → prova del 9 produzione ×6 → ledger closure | ✅ | — | RELEASED 3.18.0: tag f5cd84d su main, deploy Cloudflare live ~150s, prova del 9 produzione ×6 verde |
| T8 ✅DONE 2026-12-19 | Wave-4 coherence check cross-page: la storia security/GDPR raccontata qui vs home FLE section vs soc-team copy attuale — zero contraddizioni | ⏳ | pre-T7 | coherence matrix, mai silenzio su drift |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped -->

---

## Part A — Perché questa lane esiste

La pagina soc-team è oggi **copy-only** (`src/components/use-cases/` contiene solo `dev/` —
verificato 2026-12-18): le prove dei claim sono card di testo, non evidenza ricreata. Il copy
è stato truth-consolidato l'11/12 (fabrication rimosse), ma la pagina non ha mai ricevuto il
trattamento profondo che developer ha avuto con dev-c. Nel frattempo la piattaforma è cresciuta
enormemente: KMS con cerimonie Shamir, rotation machine, FLE live con 3 rotation, compliance
scanner reale — il divario tra ciò che la pagina racconta e ciò che il sistema SA FARE è il
più grande di tutte le pagine persona. Il vantaggio strategico: quando soc-team fu auditata
metà dei claim erano aspirazionali; oggi sono realtà verificabile file:line.

VINCOLO PERSONAS (binding, content-review:1246): al SOC Team del code non frega niente —
overlap sicuro nei contenuti con dev ma personas diverse, toni diversi, voci diverse. Il SOC
compra **fiducia verificabile**: audit, controlli, norme, cerimonie, evidenza da portare al
proprio auditor. Mai snippet di codice come protagonisti (al massimo come marginalia) — i
protagonisti sono i meccanismi di prova.

## Part B — Census normative sicurezza + cerimonie (verificato 2026-12-18, fonti primarie)

### B.1 Key ceremony / key management — il cuore della richiesta

| riferimento | cosa dice | mapping sul sistema reale | livello verifica |
|---|---|---|---|
| **ISO 11568:2023** (Financial services — Key management retail) — §4.1.2 letteralmente "Dual control and split knowledge of secret or private keys" | copre tutte le fasi del ciclo di vita delle chiavi: generazione, distribuzione, uso, archivio, sostituzione, distruzione + logging/auditing degli eventi di key management | la ceremony machine implementa esattamente dual control+split knowledge: Shamir K-of-N in mani umane, nessun singolo attore ha mai la chiave; rotation machine copre sostituzione+distruzione; ogni transizione è loggata | ✅ fonte primaria (iso.org/standard/73993 + ANSI preview TOC) |
| **PCI PIN Security Requirements** — Req 6: "Compromise of the key-generation process must not be possible without collusion between at least two trusted individuals"; Req 6-1.2: "no point in the process where a single individual has the ability to determine, obtain, or ascertain any part of a clear-text key or all the components" | la dottrina delle cerimonie nel mondo payments: nessun individuo singolo, mai | genesis: la root nasce in memoria, mai persisted in cleartext; la passphrase esiste solo Shamir-split — NESSUNO, nemmeno l'operatore che avvia la cerimonia, vede mai il materiale intero. Mappa 1:1 | ✅ fonte primaria (PCI PIN v2 pdf) |
| **PCI HSM Security Requirements v4** — "The device will not output any clear-text key except under dual control" | gli HSM hardware non fanno uscire chiavi in chiaro se non sotto controllo duale | il nostro KMS software va OLTRE: la root non esce MAI in chiaro, sotto nessun controllo — esiste solo nel mesh volatile e wrapped. Onestà: non siamo un HSM FIPS-validated — ma il principio è ereditato e indurito | ✅ fonte primaria (PCI HSM v4 pdf) |
| **PCI KMO (Key Management and Operations)** — standard PCI per l'intero ciclo vita chiavi incluse implementazioni remote/as-a-service | il riconoscimento che la key management moderna è anche software/cloud | il KMS è un servizio mesh — il framing PCI KMO legittima la key custody distribuita software | ✅ fonte primaria (pcisecuritystandards.org/kmo) |
| **NIST SP 800-57** (key management, parts 1-3) | il riferimento base del ciclo di vita chiavi — già canon nel design FLE | envelope encryption DEK/KEK, rotation, crypto-period | ✅ già verificato in FLE Part F.4 |
| **NIST SP 800-22** — randomness certification per key generation | la qualità del random è il requisito PCI PIN Req 5 | la root nasce da `randomBytes` node:crypto (CSPRNG del sistema) — il claim onesto è CSPRNG, mai "certified" | ✅ fonte primaria citata in PCI PIN |
| **Shamir, "How to share a secret" (1979)** — il paper accademico | K-of-N threshold: meno di K share = zero informazione (information-theoretic, non computazionale) | shamir.ts lo implementa verbatim su GF(2^8) — il claim "impossibile, non più difficile" è matematicamente esatto | ✅ contratto nel codice (shamir.ts:1-8) |
| **ANSI X9.24 / ISO 11568 key blocks** | formati di chiave wrapped per il trasporto sicuro | l'anchor seal è un envelope wrapped con AEAD intrinseco — stessa famiglia concettuale, implementazione propria (mai claimare conformità X9) | ⚠️ da trattare come famiglia concettuale, mai citazione diretta |

### B.2 Sicurezza/privacy — già verificata in FLE Part F (fonte canonica, mai ri-verificare)

GDPR Art. 32(1)(a)/34(3)(a)/25/17/5(1)(f)/35/Recital 83 + CGUE C-484/24 · NIS2 Art.
21(2)(h/i/j/c) + Implementing Reg. 2024/2690 + ENISA crypto guidance giu 2025 cap. 9
(key management completo: generazione/storage/distribuzione/rotazione/distruzione — mappa
1:1 sul ciclo DEK/KEK+vault) · ISO 27002:2022 A.8.24/A.8.11/A.8.10/A.8.12/A.8.13/A.5.15/
A.8.2/A.8.3/A.8.15/A.8.16 (tre NUOVI 2022 — gli auditor li cercano attivamente) · OWASP
A02:2021 · NIST 800-88/800-63B/800-38D · FIPS 197 · PCI-DSS Req. 7.

### B.3 Sicurezza aggiuntiva — il lato audit/monitoring della storia SOC

| riferimento | pertinenza | livello verifica |
|---|---|---|
| **OWASP Top 10 A09:2021 — Security Logging and Monitoring Failures** | la categoria canonica: audit insufficiente = failure. L'audit append-per-costruzione + partizionato + retention risponde esattamente | ⚠️ da verificare verbatim in T0.5 (mai citato prima) |
| **ISO 27002 A.8.15/A.8.16** (logging/monitoring) | già in F.3 — audit trail + monitoring signals | ✅ Part F |
| **NIST SP 800-92** (Guide to Computer Security Log Management) | il riferimento classico log management/SIEM | ⚠️ da verificare in T0.5 — valutare se citare o no |
| **SOC 2 Trust Services CC7.x** (monitoring) | il framework US più riconosciuto in procurement SaaS | ⚠️ pertinente ma attenzione framing: mai "siamo SOC2" — al massimo "i controlli che SOC2 auditano" |
| **GDPR Art. 30** (records of processing) | l'audit come evidenza di accountability | ⚠️ da verificare in T0.5 |
| **NIS2 Art. 21(2)(b)** — incident handling | la storia incident-response workflow | ✅ scanner già lo mappa (compliance-scan.mjs:48) |

### B.4 Framing vincolante ereditato (ratificato, mai deviare)

"rispettiamo uno standard, non diciamo di essere compliant" (FLE round 3, utente). Le norme
si citano come **mappatura di controllo** ("il controllo X dello standard Y è implementato
così"), mai come certificazione posseduta. PCI-DSS entrò per Req. 7 con questa esatta formula.

## Part C — Census evidenze reali ricreabili (probe 2026-12-18 — da completare in T0.5)

### C.1 KMS/ceremony family — le prove più forti, mai raccontate

| meccanismo | evidenza reale | forma di proof candidata |
|---|---|---|
| **Genesis** — root born ONCE, adopt-never-remint, self-shredding impossibile, race-safe | genesis-engine.ts contratto + Redis SET NX | "the key is born once — and even we can't read it" visual |
| **Anchor ceremony** — passphrase Shamir 2-of-3, VL1→VL2 threshold, fingerprint-only, anchor-before-distribution, abort-harmless, post-commit system-forgets | ceremony-machine.ts:1-16 contratto completo + wedge fix di stamane (state machine idle-only) | ricreazione della timeline cerimoniale: shares distribuite → conferme umane → il sistema dimentica |
| **Shamir information-theoretic** — fewer than K = impossibile, matematica non marketing | shamir.ts GF(2^8) | visual split: 3 share, 2 aprono, 1 non dice NULLA |
| **Rotation machine** — rotating→sweeping→retired, ground-truth completion, schema sovereignty, 3 rotation già eseguite live (gen 4/5/6 rewrap, census FLE di stamane) | rotation-machine.ts + kms.rotation rows reali | timeline rotation reale: il dato at-rest sopravvive alla morte delle chiavi vecchie |
| **Anchor seal AEAD** — verifica intrinseca, zero hash/verifier della passphrase ovunque | anchor-seal.ts:1-8 | micro-proof: "non esiste nulla da rubare per verificare la passphrase" |
| **Crypto-shredding** — la chiave muore = il dato muore ovunque (backup inclusi) | FLE pieces + rotation retirement | il paradosso backup-vs-oblio risolto — la storia Art. 17 |

### C.2 Audit/monitoring family

| meccanismo | evidenza | proof candidata |
|---|---|---|
| audit append-per-costruzione, partizionato, retention auto-enforced (pg_partman 12mo) | da completare T0.5 file:line | audit log panel reale ricreato (entry UPDATE/RBAC/MFA) |
| frozen attribution — audit senza sorveglianza (CGUE C-484/24) | canon gdpr-lifecycle | la storia privacy-positive |
| OTel traces end-to-end single trace ID HTTP/NATS/DB | sdk/telemetry/otel.ts + copy soc-team già censito | trace waterfall ricreata |
| compliance scanner REALE — 15 controlli × ISO/NIS2/GDPR/CCPA con evidenza file:line, PDF ogni build | compliance-scan.mjs:46-310 (15 controlli censiti) | compliance report card — il deliverable che il SOC porta all'auditor |
| health checks/monitoring fleet | scanner control 14 + service registry | signal panel |

### C.3 Access-security family

| meccanismo | evidenza | proof candidata |
|---|---|---|
| brute-force/lockout con evento user_locked seedato | auth-credentialed.routes.ts + auth_event_entity.ts | timeline attacco→lockout reale |
| MFA step-up su operazioni sensibili (anonymize inclusa) | auth mfa routers + FLE canon | step-up challenge visual |
| passkeys/WebAuthn shipped | auth-webauthn router | — |
| RBAC field-level + masking wire contract | FLE live — customer email masked ×3 rotation | masked/absent cell visual (già provato in FLE M4 shield-lock) |
| erasure/anonymize orchestration | da verificare T0.5 stato reale | la storia Art. 17 completa |

### C.4 Vincolo evidence (binding)

Ogni proof ricrea SOLO ciò che esiste file:line — la regola dev-c: verbatim dalle fonti reali,
mai inventato, elisioni oneste con `…`. Il compliance ammunition si cita da Part F FLE /
Part B qui — mai a memoria.

## Part D — Stato pagina attuale + debiti ereditati

- copy ×6 truth-consolidato (11/12) — base narrativa sana, non si riscrive da zero: si ARRICCHISCE
- zero proof components — il gap centrale
- debito quote inventata (T2 — trasversale)
- domanda placement field-security RISOLTA dai fatti (FLE section home live ×6 — resta il
  rimando incrociato soc↔home da curare in T8 coherence)
- anatomy promessa originale (use-cases-page-plan:81,92): audit panel + live signals +
  compliance card + incident workflow + RBAC review — la checklist di copertura

## Part E — Candidati proof sections (ipotesi per T1 — l'utente decide selezione/ordine)

1. **The ceremony** — la storia mai raccontata: la chiave nasce una volta, si spezza in mani
   umane, il sistema la dimentica. Nessun singolo essere umano — nemmeno noi — può mai leggerla.
   (C.1 completo — il differenziatore assoluto: nessuna piattaforma della classe racconta questo)
2. **Keys die, data dies** — rotation reale + crypto-shredding + Art. 17 backup paradox
3. **The audit that can't lie** — append-per-costruzione + frozen attribution + retention
   auto-enforced (con A09:2021 come framing)
4. **Compliance evidence every build** — lo scanner reale: 15 controlli, file:line, PDF —
   "the report you hand your auditor"
5. **Attack timeline** — brute-force → lockout reale + step-up MFA sulle operazioni sensibili
6. **One trace, whole truth** — OTel single trace HTTP/NATS/DB (teaser: il racconto profondo
   è dev, qui il taglio SOC = evidenza forense)
7. **RBAC down to the field** — masking wire contract live + PCI Req. 7 need-to-know

La narrativa GDPR unificata (T6) è il FILO, non una sezione: ogni proof porta il suo pezzo.

## Part F — Metodo vincolante

1. Preview scaffolding usa-e-getta come dev-c — mai copy in translations.ts durante iterazione
2. Spec RED end-user prima di OGNI implementazione; prova del 9 browser/HTTP reale
3. Canonizzazione ×6 type-enforced — pattern dev-c trascrizione pura
4. Una proof section alla volta — micro-obiettivi, commit cadence per turno
5. Release solo con chain completa (gitflow.md release verification chain)
6. Citazioni normative SOLO da Part B qui / Part F FLE — verificate, mai memoria
7. Dottrina verità in cima al file — i verdicti si danno sulla matrice ratificata

## Part G — Domande aperte per l'utente (discussione bozza)

1. Selezione/ordine delle proof candidate (Part E) — tutte? subset? priorità?
2. Quote inventate F5-trust: decisione trasversale finalmente? (blocca il copy definitivo)
3. SOC 2 come riferimento: citarlo come framework-o-nota-o-niente? (US procurement lo riconosce,
   ma il framing deve restare onesto: nessuna certificazione posseduta)
4. La ceremony story rivela dettagli operativi (Shamir 2-of-3 via email): è un claim da
   raccontare pubblicamente con orgoglio o troppa superficie operativa esposta? (la risposta
   onesta "non esiste nulla da rubare" è già difesa, ma la decisione è tua)
5. Il compliance scanner PDF: il report reale è artefatto CI interno — proof ricreata statica
   o campione reale scaricabile come asset? (dev-c usava ricreazioni fedeli, mai file reali)

## Part H — Decisioni utente ratificate (2026-12-18 12:30, verbatim)

> "A. si — B. ok — C. assolutamente si e SOC ha la stessa dignità di tutti gli altri,
> nessuna differenza! — D. tanto andiamo a turni che ti frega, facciamo tutto.
> Questa pagina è la più importante di tutte, non è non dire la verità la verità è
> che se non è oggi è domani, siamo pronti a breve nei fatti su tutto! il fatto è
> proprio di non tralasciare niente che sia nei meriti di SOC, il resto borderline
> diamogli la giusta casa, non è la pagina delle compliances ma del SOC TEAM,
> giusto perché so che il confine è sottile."

Interpretazione ledgered onestamente (l'utente corregge se sbaglio):

1. **A — ceremony pubblica SI**: la storia Shamir/ceremony si racconta con orgoglio,
   principio Kerckhoffs (la segretezza sta nelle chiavi, mai nel design).
2. **B — quote inventate**: la dottrina verità risponde da sé — una persona inventata
   "non esiste proprio" → KO. Le quote finte escono da TUTTE le persona (trasversale,
   non solo SOC — ma l'esecuzione sulle altre pagine è lane separata, qui si applica
   a SOC). Se una quote reggeva peso narrativo, il contenuto sopravvive come voce
   prodotto non attribuita.
3. **C — SOC 2 citato** come mappatura controlli con la STESSA dignità di ISO/NIST/
   PCI/GDPR — nessuna gerarchia tra standard, mai "siamo certificati".
4. **D — scope completo**: tutte le proof sections, a turni.
5. **Editorial boundary (vincolante)**: questa è la pagina del SOC TEAM — verità
   operativa, evidenza, audit, monitoring, cerimonie. NON il catalogo compliance
   (quello è la lane compliance-pages parallela). Le norme si citano quando servono
   la narrativa operativa; il contenuto borderline trova casa nelle compliance pages.
6. **Truth standard rafforzato**: "se non è oggi è domani, siamo pronti a breve nei
   fatti su tutto" — la roadmap è verità; il vincolo è non TRALASCIARE niente che
   sia nei meriti del SOC.

## Part G — Design canonizzazione MERGE (TIC 2026-12-19, direttiva utente binding)

### G.1 DOC RECEIPTS (doc:line)

| doc:line | what it says | how it applies |
|---|---|---|
| `src/pages/[lang]/use-cases/soc-team.astro:57-205` | la pagina esistente: hero(57-71) + mock window(73-108) + what-changes cards(110-123) + workflow 5-step(125-139) + compliance sample mono(141-149) + capabilities chips(151-160) + quote(162-168) + FAQ(170-185) + persona-nav(187-200) + footer | TUTTO il contenuto esistente mappato — la direttiva "senza perdere quello che gia ce" vincola ogni sezione |
| `src/pages/[lang]/use-cases/developer.astro:1-76` | il canone dev-c: pagina thin — shell + proof components come children, copy per-page module | la forma della trascrizione — mai reinvenzione |
| `src/components/use-cases/dev/dev-variant-shell.astro:105-151` | la shell: hero + intro section + `<slot/>` (proofs) + sezioni copy DOPO gli slot | le proof si inseriscono tra hero-intro e le sezioni copy — ordine canonico |
| `src/components/use-cases/dev/mfa-stepup-proof.astro:1-60` | proof component canonico: copy INLINE nel componente, tutte le lingue nello stesso file (`itCopy` + sorelle) | il copy dei 7 proof soc si migra inline-per-component ×6 — chiave mancante = compile error |
| `src/i18n/use-cases/pages/soc-team.ts:194-197` | la quote inventata EN + posizione rendering (blockquote pre-FAQ) | T2 — la decisione e dell utente, con posizione esatta nota |
| `src/components/use-cases/dev/mfa-stepup-proof.astro:24-273` | il canone copy x6: `const itCopy`/`const enCopy` + `type CopyShape = typeof enCopy` + `const COPY: Record<string, CopyShape> = { en, it, de, es, pt, fr }` + `const copy = COPY[lang] ?? COPY.en` | la forma della trasformazione — verbatim, mai reinvenzione. `typeof enCopy` rende la shape un contratto di compilazione: chiave mancante/diversa in una lingua = errore ts |
| `src/components/preview/soc/*.astro` (7 file, 3576 righe) | copy pattern uniforme `const copy = it ? {...} : {...}`, ZERO ternari inline nel markup — il markup consuma solo `copy.*` | la trasformazione e confinata al blocco copy del frontmatter: markup e stili si muovono invariati |
| `scripts/check-orphans.mjs:1-10` | postbuild SEO check sulla link-graph di dist — non flagga componenti src non referenziati | la relocation non rompe il gate orphan |
| `package.json` scripts | `prebuild` = `check && test:static` — la spec RED non puo essere committata rotta; il ciclo e RED-catturato-in-sessione poi GREEN prima del commit | caduta libera vietata: un solo commit al termine del sweep GREEN |
| le 5 pagine persona + 5 copy file | quote rendering: cto.astro:157-158, soc-team.astro:165-166, solution-architect.astro:141-142, tech-leader.astro:149-150, visionary-entrepreneur.astro:183-184; copy `quote` in ogni `src/i18n/use-cases/pages/<persona>.ts` per lingua | la morte della quote = rimozione section markup x5 pagine + chiavi copy x5 file x6 lingue + type key dalla interface |
| decisione utente 2026-12-19 | "solo C" + conferma esplicita all-5 via domanda diretta | mock window RESTA, compliance sample RESTA, quote muore in tutte e 5 le pagine |

### G.2 La mappa di fusione — ogni sezione esistente, il suo destino

| sezione esistente | destino proposto | perche |
|---|---|---|
| hero (badge/h1/tagline/CTA) | RESTA invariata | identita della pagina, copy x6 gia esistente |
| **mock window** (browser-chrome con log rows + signals + compliance card, 73-108) | **RESTA — decisione utente 2026-12-19 ("solo C")** | l utente ha deciso: si perdono solo le quote. Il mock resta nella posizione esistente dopo la hero |
| what-changes cards (110-123) | RESTANO — si spostano DOPO le proof (canone dev) | narrativa di valore, nessuna contraddizione |
| workflow 5-step (125-139) | RESTA, dopo what-changes | idem |
| **compliance sample mono block** (141-149) | **RESTA — decisione utente 2026-12-19 ("solo C")** | resta dopo il workflow come oggi |
| capabilities chips (151-160) | RESTANO | copy x6 esistente |
| **quote inventata** (162-168) | **MUORE IN TUTTE E 5 LE PAGINE — decisione utente 2026-12-19** | confermato esplicitamente via domanda diretta: la citazione inventata muore in soc-team, cto, solution-architect, tech-leader, visionary-entrepreneur — copy keys + section markup rimossi |
| FAQ (170-185) | RESTANO | copy x6 esistente |
| persona nav + footer | RESTANO | struttura condivisa |

### G.3 Ordine finale proposto della pagina fusa

1. hero (esistente)
2. intro-strip adattata — se il mock muore, una striscia di incipit minima o niente (le proof aprono subito)
3. **LE 7 PROOF SECTIONS** — cerimonia, chiavi, audit, report, attacco, traccia, rbac-campo — stesso ordine della preview (il filo narrativo e gia quello ratificato)
4. what-changes cards
5. workflow 5-step
6. capabilities chips
7. (quote — se sopravvive alla decisione T2)
8. FAQ
9. persona nav + footer

### G.4 Il lavoro meccanico — slices in ordine

1. **S1 — relocation + x6 copy**: ogni proof component `preview/soc/*.astro` -> `use-cases/soc/*.astro`; copy it/en esistente migrato nella forma per-componente + traduzione de/es/fr/pt per OGNI chiave (il grosso del lavoro — meccanico ma volume alto: 7 componenti x ~20 chiavi x 4 lingue nuove). Chiave mancante = compile error per costruzione type-enforced.
2. **S2 — shell merge**: la pagina soc-team.astro ristrutturata sul canone dev — le sezioni esistenti conservate, i proof componenti inseriti come children nella posizione slot. Eventuale estrazione copy esistente resta dove sta (gia in i18n/use-cases/pages/soc-team.ts — gia type-enforced x6).
3. **S3 — morte preview**: `/[lang]/preview/soc-deep/` eliminata, spec preview ritirata, nuova spec canonizzazione byte-exact en/it + probe positivi x4 (de/es/fr/pt) + pin strutturali (assenza quote se decisa, presenza sezioni esistenti, ordine proof).
4. **S4 — verifiche finali**: spec GREEN + prova del 9 browser x6 lingue + coherence T6/T8.

### G.5 Decisioni — CHIUSE 2026-12-19 (utente)

1. mock window: **RESTA**
2. compliance sample mono: **RESTA**
3. T2 quote: **muore in tutte e 5 le pagine persona** (confermato via domanda diretta — scope all-5)
4. PROCEED canonizzazione: **confermato** ("devi metterla dentro alla soc nelle use case senza perdere quello che già c'è per approvarla definitivamente")

