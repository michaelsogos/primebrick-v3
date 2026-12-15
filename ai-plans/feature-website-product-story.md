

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
| <fill at activation> | | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 | TIC census ~287 piani | ✅ completata | sonde grep + letture mirate + conteggi empirici su translations.ts — tabella census sotto | utente decide maturity gates C/D, poi PROCEED |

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
