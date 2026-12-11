# Feature — Field-Level Encryption + Field Security (FLE) — "the definitive field security approach"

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

## 🔁 RETURN-TO REMINDER — OBBLIGATORIO, NON NEGOZIABILE

> **Quando questo piano è 🟢 DONE si torna IMMEDIATAMENTE alla wave website
> sospesa in `feature-website-content-review.md` (sezione "🔴 WAVE 2 SOSPESA —
> BLOCKER field-security")**: lo stato esatto di ripresa è ledgerato lì
> (census verdicts completato, findings ratificati in direzione, domande aperte).
> NON SI LASCIA INDIETRO NESSUNO — la chiusura di questo piano INCLUDE lo
> sblocco di quella wave: il claim field-security (draft verbatim utente sotto)
> diventa copy vero solo perché questo piano lo ha reso vero.
> Il piano CRM `crm-customer-model-local-address.md` step 8/9/10 viene
> assorbito qui: completato questo, là si marca lo step coperto (mai doppio lavoro).

## 📣 USER COPY DRAFT — VERBATIM, DA NON PERDERE (2026-12-11)

> "Field-Security Included (for real!), the definetive field secuirty approach,
> that doesn't care just SECURITY but EVEN GDPR, assuring that sensitive fields
> (field secured by definition) never survive on backup and never will be
> exposed if RBAC doesn't allow it, and all this without loose performance
> thanks cache technique that never keep sensiteve plain data on disk, but
> only in memory!"

Vincoli utente: prosa sistemabile, formato anche a elenco, **zero perdita dei
concetti** — (1) included/for-real, (2) security AND GDPR insieme, (3) mai
sopravvive nei backup, (4) mai esposto se RBAC non lo abilita, (5) zero perdita
di performance grazie a cache in-memory, (6) plaintext mai su disk.
Placement: "se vuoi nella home, vedi tu" — delega all'agente con vincolo
leggibilità-neighborhood (guardare il vicinato prima di decidere la forma).
**La copy finale si scrive nella wave website al ritorno — non in questo piano.**
Nota utente: "dallo per scontato (è una mezza verità, tra 2 giorni è su)" —
la pubblicazione del claim resta comunque vincolata alla prova end-to-end di
questo piano (M10): la mezza verità diventa verità prima che il sito la dica.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| crm-customer-model-local-address.md:289-356 | design canon FLE: vertical split `<entity>_pii` ext + `_pii_hot` RAM-tablespace, TWO tiers only (`encrypted`, `encrypted+hot`), no approximate/blind indexes (user veto: deterministic only), decrypt-in-projection tier documentato ma non v1 | M1-M5 transcribe this — mai riprogettare |
| crm-customer-model-local-address.md:385-406 | anonymize = crypto-shredding: DEK per subject AES-256-GCM, KEK outside DB, wrapped DEKs in `crypto_keys` table, self-describing ciphertext `enc:v1:<subject>:<b64>` → `[[erased]]` sentinel senza update, destroy DEK + DELETE hot rows immediato, step-up MFA + permission + audit, NIST SP 800-57 | M7 |
| crm-customer-model-local-address.md:367-374 | three-layer vocabulary NON conflated: `pii`=encryption at rest · field-security=role→field gated decrypt · anonymize=shred — one pipeline | vocabolario normativo del piano |
| crm-customer-model-local-address.md:315-336 | materialized view REJECTED as disk object — tmpfs/RAM tablespace è la versione corretta: plaintext mai su media persistente, rebuild at boot, dual-write write-path, dedicated PG role, honest exposure window documentata | M5 |
| crm-customer-model-local-address.md:357-365 | docs/website commitments già ratificati: ISO 20275 + NIST SP 800-57 on landing, dev-guide FLE, user-guide GDPR, honest limits documented | M10 + wave website ritorno |
| crm-customer-model-local-address.md:430-457 | execution order originale: step 8 = FLE infra "largest chunk, likely its own feature branch" — questo piano È quel branch; step 9 = field security; step 10 = docs+website | scope di questo piano |
| field-security-design.md (whole) | design masking role→field del 2026-11-03 — PARTE SUPERATA dalla direttiva utente 2026-12-11: no array `field_security` separato, la gate vive nei permission namespaces RBAC; restano validi B2/B3 (superfici da coprire, request-time mechanics) | M6 — riprogettare solo la where-the-flag-lives, riusare il resto |
| be-v3 AGENTS.md §RBAC Permission System | permission structure = closed grammar — la shape field-level DEVE rispettarla | M6 TIC verification |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-11 | grep encrypt/decrypt/cipher dal-v3+be-v3+us-v3+sdk src | implementation FLE = ZERO | solo: AES-256-GCM TOTP secrets (`be-v3/src/modules/auth/crypto-helpers.ts`), fabric NATS encryption + vault rotazione chiavi (`sdk/src/secrets/secret-vault.ts`), source-resealer job payloads | tutto da costruire — pre-TOC confermato |
| 2026-12-11 | grep secured/field_security/materializ tutti i repo | zero implementazione field-security | unico hit non-test: `sdk/src/http/openapi.ts:163` (commento generico) | — |
| 2026-12-11 | lettura crm plan + field-security-design | design canon COMPLETO e ratificato | sections citate nei receipts sopra | TIC gap analysis sotto |

## Status: 🟠 WIP — Plan date: 2026-12-11 / created same day

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC — census crypto assets esistenti + doc deep-dive obbligatorio (dal entity-meta/write-path/read-path, be RBAC grammar, schema-diff patch-gen, docker PG tmpfs) | ⏳ not done | — | receipts obbligatori doc:line |
| 2 | TIC — chiudere le 6 open decisions con l'utente (sezione sotto) | ⏳ not done | — | mai indovinare |
| 3 | M1 — envelope crypto core: DEK/KEK machinery, `crypto_keys` table+patch, key cache in-memory, self-describing format `enc:v1:<subject>:<b64>`, `[[erased]]` sentinel render | ⏳ not done | — | casa: sdk o be — decisione D1 |
| 4 | M2 — entity-meta `pii` tier declaration su MetaColumn + census builder + schema-diff generazione patch ext/hot tables | ⏳ not done | — | vertical split canon |
| 5 | M3 — DAL write-path routing: ciphertext→ext, plaintext→hot dual-write in un flow; strip/403 write su campi non granted | ⏳ not done | — | |
| 6 | M4 — DAL read-path: app-decrypt per ruolo granted + query-plan join hot SOLO quando pii in projection/predicate | ⏳ not done | — | cost isolation è il trick performance |
| 7 | M5 — RAM tablespace provisioning (tmpfs nel container PG docker) + boot rebuild da ciphertext + resilience derived-only + dedicated PG role | ⏳ not done | — | Windows dev: PG è in docker — verificare /dev/shm nel container in TIC |
| 8 | M6 — field-security RBAC guard pre-response: permission namespace field-level nella closed grammar; masked/absent wire contract; `x_field_secured` in meta | ⏳ not done | — | direttiva utente: namespace, NON array separato |
| 9 | M7 — anonymize op: step-up MFA + permission + audit, destroy DEK + DELETE hot rows immediato, `[[erased]]` ovunque incl. backup | ⏳ not done | — | NIST SP 800-57 cryptographic sanitization |
| 10 | M8 — first consumer end-to-end: CRM customers pii columns (email/tax_code census dal plan CRM) + migration plaintext esistente | ⏳ not done | — | prova del 9 definitiva qui |
| 11 | M9 — FE contract: masked cells, locked editors, hint "insufficient field access" — un decorator condiviso, mai per-pagina | ⏳ not done | — | FE non decifra MAI — tutto precotto dal BE |
| 12 | M10 — docs (dev-guide FLE+meccanica, user-guide GDPR explainer, honest limits) + **RETURN-TO website wave** + ledger CRM plan step 8/9/10 assorbiti | ⏳ not done | — | vedi RETURN-TO REMINDER in testa |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — Perché questo piano esiste (2026-12-11)

L'utente ha richiesto un claim website su field-security+encryption. La verifica
empirica ha trovato **zero implementazione** ma **design completo ratificato**
nel piano CRM (step 8/9/10 mai partiti — pre-TOC). Decisione utente: **la
feature DEVE esistere — si costruisce ora**, la wave website è sospesa con
stato ledgerato, questo piano porta il reminder di ritorno. Il claim sarà vero
perché il codice lo rende vero — questa è la differenza con le fabrication
trovate nell'audit soc-team.

## Part B — Design canon: DOVE sta la verità di design (citations, never duplication)

Il design dettagliato NON viene riscritto qui — è già ratificato e questo piano
lo TRASCRIVE in TOC. Fonti normative in ordine:

1. **crm-customer-model-local-address.md:289-356** — storage layout, tiers,
   RAM-tablespace cache, cost isolation, honest exposure windows.
2. **crm-customer-model-local-address.md:385-406** — envelope encryption,
   crypto_keys, anonymize, costi onesti (µs/field decrypt + cached DEK;
   costo vero = RAM footprint + boot rebuild + KMS ops; bulk export caps).
3. **field-security-design.md Part B2/B3** — superfici da coprire per il
   masking (list/detail/write/search/filter/meta/events/audit) e request-time
   mechanics — la tabella superfici resta valida; la sola parte superata è
   B1 (where the flag lives): la direttiva utente 2026-12-11 è permission
   namespace, non array separato.
4. **User memory 2026-12-11** (input di design da verificare in TIC, mai
   assunto): decoratore opt-in su entity field; DAL autoriconosce al WRITE
   path, cifra, manda a PG cifrato; materializzazione PG-time della proiezione
   plain che vive in memory per costruzione; read-path JOIN+proiezione plain;
   GUARD pre-response verifica allowed; FE mai decifra — tutto precotto dal BE.
   **Questa memoria combacia 1:1 col design canon** — verifica in TIC, poi
   diventa specifica.

## Part C — Open decisions (utente decide — MAI indovinare)

| # | decisione | opzioni | raccomandazione |
|---|-----------|---------|-----------------|
| D1 | KEK v1 storage | (a) env service secret pragmatico, interfaccia KMS-ready · (b) KMS/HSM integrato subito | (a) — la forma a interfaccia lascia KMS come drop-in; il piano canon già dice "KMS/HSM/service secret" |
| D2 | RAM tablespace in dev | PG gira in docker (be AGENTS.md) → `/dev/shm` esiste NEL CONTAINER anche su Windows host — verificare empiricamente in TIC; fallback documentato per PG nativi | docker tmpfs se la probe lo conferma |
| D3 | permission namespace shape field-level | es. `<domain>.<entity>.field.<col>.read` dentro la closed grammar esistente — verificare la grammatica in TIC e proporre UNA forma | dipende dalla grammatica — TIC |
| D4 | primo consumer oltre customers | solo customers in v1 vs customers+contacts | customers solo — blast radius minimo, census canon già pronto |
| D5 | tier iniziale per colonna | il census CRM suggerisce email/tax_code — `encrypted` vs `encrypted+hot` per ciascuna | hot solo dove la UX cerca davvero frammenti (email sì, tax_code forse) — decidere col census |
| D6 | copy website pubblicata solo dopo M10? | (a) sì — mezza verità diventa verità prima della pubblicazione · (b) pubblicare subito perché "tra 2 giorni è su" | (a) — coerente con "solo verità consolidate" ratificato nella stessa conversazione |

## Part D — Rischi e honest-costs già noti (dal canon — non riscoprire)

- Boot rebuild cost = decrypt+load volume pii — misurabile, da documentare.
- RAM footprint hot table — sizing onesto nei docs.
- Live-DB exposure window: chi ha SELECT sul hot tablespace legge plaintext —
  mitigato da dedicated PG role; documentato, mai nascosto.
- Bulk export caps obbligatori.
- Backup story onesta: ciphertext-only nei backup è vero SOLO se il KEK vive
  fuori dal backup stesso — la catena custodia KEK va documentata nella
  user-guide (altrimenti è la prossima fabrication).
- `db_decrypt` tier: documentato come NON v1 — niente scope creep.

## Part E — Verification strategy (end-user, mai mechanism-proxies)

- Ogni M chiude con spec persistente nel repo competente + prova del 9 sullo
  stack reale (dev-server utente MAI toccato — porta 3001 be / 5173 fe).
- Prova del 9 definitiva (M8): scrivere un customer con email da FE →
  verificare in PG che `customers_pii` contiene ciphertext `enc:v1:…` e la
  colonna base NO → leggere da utente granted → plaintext → leggere da utente
  non-granted → masked/absent → `pg_dump` ispezionato a mano: zero plaintext →
  anonymize → `[[erased]]` ovunque, backup incluso. QUESTA è la prova che
  rende il claim website vero.
- Lezione permanente dalla wave website: mai testare il meccanismo al posto
  del risultato — la spec finale interroga PG e HTTP come farebbe un attacker
  e un auditor, non il DOM.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
