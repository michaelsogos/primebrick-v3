# Vault & KMS — consolidamento secret su object storage, root anchor, BYOK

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

## ⚠️ COLLISION RULES (binding — sessioni parallele attive)

- Questo file è di QUESTA lane sola — nessun'altra sessione lo edita.
- `arch-object-storage.md` appartiene alla lane object-storage: MAI editarlo da qui. Si legge, non si scrive.
- `feature-field-security-fle.md` appartiene alla lane FLE: read-coordination sola — la lane FLE decide i suoi pieces; qui si ledgerano solo touchpoint.
- Staging sempre path-scoped su QUESTO file solo: `git add ai-plans/arch-vault-kms.md` — mai `git add ai-plans/` intero (incidente reale 2026-12-14: commit cff00a5 di lane website ha inglobato modifiche object-storage).
- Workspace ledger rule binding (da arch-polyglot §13.24.0): commit sul branch correntemente aperto, qualunque esso sia — mai chiedere, mai secondo branch.

## RESTART BRIEF — leggere per primo in sessione vergine

> Lane nata 2026-12-14 come spin-off dedicato della analisi vault di arch-object-storage.
> **CONTESTO COMPLETO CONSOLIDATO in `arch-object-storage.md` sezione "📦 S4.2 UX DESIGN STATE"** — leggerla INTERAMENTE prima di qualsiasi lavoro: contiene genesi (S3 nato da KMS), two-tier classification ratificata, candidati A-E evidence-cited, turtle problem, BYOK binding, fork aperti.
> Fase corrente: **analisi pura — zero implementazione autorizzata**. Deliverable della lane: design ratificato dal utente di (1) perimetro migrazione secret user-facing al vault, (2) root anchor strategy per classe di chiavi, (3) BYOK custody model, (4) relazione con KMS FLE/OpenBao endgame, poi slice plan implementation-grade.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| — | lane mai iniziata — primo TIC riempie | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-14 | seed lane creato da lane object-storage per raccomandazione agente approvata con "procedi" | ⚪ seed | tutto il contesto consolidato in arch-object-storage.md §S4.2 UX DESIGN STATE — mai duplicarlo qui, citarlo | primo TIC: census empirico per-candidato approfondito |

## Status: ⚪ TODO — analisi mai iniziata — Plan date: 2026-12-14

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC census empirico candidati: `system.secret_vault_generations` usage reale (chi legge/scrive, hot-path esatto), `config_entries` type secret (usage census: quali entry, quali consumer, boot-path), FLE `crypto_keys` shape + kms-provider interface, s3_credentials | ⏳ not done | — | evidence file:line, mai memoria |
| 2 | Analisi perimetro vault: classificazione finale per-candidato vault-vs-infra con utente (baseline two-tier già approvata in arch-object-storage — qui si raffina il perimetro migrazione) | ⏳ not done | — | |
| 3 | Root anchor analysis: turtle problem — passphrase/split-knowledge vs BYOK custodia cliente vs KMS esterno; quale ancora per quale classe di chiavi; recovery machinery | ⏳ not done | — | intersezione FLE pieces 10-13 — coordination, mai decisioni unilaterali |
| 4 | BYOK custody model: import path, use/read/rotate semantics, rotation acceptance (cliente ruota, noi accettiamo versione), export mai possibile per costruzione | ⏳ not done | — | |
| 5 | Fork ereditati da object-storage lane: config_entries migration shape (piena vs vault_ref); scan su file secret-class; circular-dependency boundary preciso | ⏳ not done | — | testo verbatim in arch-object-storage §S4.2 |
| 6 | Vault entity/UX design: secret-class namespace pipeline ridotta (no public asset enforced; scan fork-2 dipendente), dict-flat UX, versioning=rotation | ⏳ not done | — | |
| 7 | Slice plan implementation-grade + spec RED end-user + wrapper completo | ⏳ not done | — | solo dopo ratifica design completa |

---

## Contesto puntatore (NON duplicare — leggere la fonte)

- **Fonte consolidata**: `arch-object-storage.md` §"📦 S4.2 UX DESIGN STATE" — genesi, two-tier, candidati, turtle anchors, BYOK, fork aperti. Citare come `arch-object-storage.md:<line>` nei receipts.
- **SecretVault design ratificato**: `arch-nats-durability-campaign.md` A5/P1 (~:775-810) — `system.secret_vault_generations` shape, MAI-CRUD vincolo, crypto_scheme 'raw-v1' con nota KMS-endgame.
- **Internal trust/vault HMAC derivation**: `arch-internal-trust-and-transports.md` — per-service signing keys derivate dal vault material; demolition WP-5 (shield morto).
- **FLE machinery**: `feature-field-security-fle.md` pieces 1-9 ratificati + `sdk/src/crypto/` (kms-provider.ts, crypto-keys.ts, field-crypto.ts, field-crypto-service.ts) + OpenBao candidato adapter esterno.
- **Object storage contract T3**: `primebrick-workspace/scripts/object-storage-contract/` — schema/contract/rbac/alerts artifacts; s3_credentials KMS-encrypted binding.
