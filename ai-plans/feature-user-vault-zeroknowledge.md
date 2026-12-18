# FEATURE — Vault prodotto zero-knowledge: password manager utente/org con ACL hidden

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

> Piano FIGLIO di `feature-drive-and-vault-user-spaces.md` (radice programma —
> decisioni fork ratificate lì, mai riaprire qui).
> Seed creato 2026-12-18 per direttiva utente verbatim: "VAULT - spiega
> meglio, merita piano separato dedicato!"
> **La TIC profonda si esegue all'apertura, mai in anticipo.**

## La missione e le ratifiche binding

- **F1 = B — ZERO-KNOWLEDGE end-to-end** (verbatim: "F1 - B, ma guarda
  attentamente quello che già facciamo e non inventiamo machinery nuove dove
  non serve!"): il server conserva SOLO ciphertext opaco che non può
  decifrare — tutta la crittografia del vault utente avviene nel browser.
  Nemmeno la piattaforma può leggere i segreti degli utenti.
- **Brick proprio** (F7: "si, è sua dignità e dominio!") — servizio vault
  con schema PG proprio, separato sia da storage che dal vault_entries
  operativo piattaforma (che resta della lane arch-vault-kms, mai migrare
  qui: quello è infrastructure-custody, questo è prodotto zero-knowledge —
  due mondi che non si toccano crittograficamente)
- **ACL read/write/hidden ben studiati** (missione utente originaria)
- **Browser extension: NO** (F6) — il vault è copy-paste/reveal nel browser
  della piattaforma, mai autofill nei siti esterni

## Cosa GIÀ facciamo che questo piano RIUSA (census 2026-12-18 — la risposta
## alla direttiva "non inventare machinery nuove dove non serve")

| machinery esistente | dove | come la riusa il vault zero-knowledge |
|---|---|---|
| **WebAuthn/passkey ceremonies complete** | `be-v3 webauthn.service.ts`, `user_passkey_entity`, FE `PasskeyEnrollment.svelte` | le cerimonie browser-authenticator esistono e girano; Bitwarden usa l'estensione PRF di WebAuthn per derivare chiavi vault da passkey — la TIC verifica se il nostro stack può estendersi (PRF è browser+authenticator side, il server vede solo il credential) |
| **MFA/TOTP step-up** | be-v3 mfa service | operazioni sensibili (reveal, export, recovery) possono richiedere step-up — machinery esistente |
| **Audit trail governato** | `@AuditTrail` partizionato 12mo su ogni entity | chi ha rivelato/copiato cosa quando — gratis per costruzione; il ciphertext in audit è SICURO qui perché è zero-knowledge ciphertext (il server non potrebbe decifrarlo comunque) |
| **Revision/rotation semantics** | vault_entry_entity.ts (lane vault-kms): rotation = nuova row revision+1, mai update-in-place, unique composto race-guard | il modello storia segreti è già progettato e provato — si traspone la FORMA (non la custody, che qui è client-side) |
| **ACL doppia asse RBAC+row-grants** | storage-contract acl_model ratificato: capability RBAC + grants user/org/role × rights | il vocabolario vault nasce da questo precedente + la semantica hidden nuova |
| **Herald email engine** | lane notification-system GREEN | inviti condivisione vault, alert accessi |
| **AES-256-GCM idioms** | sdk message-envelope (iv 12B random, tag 16B, base64url wire) | stessi primitive — e WebCrypto browser li supporta NATIVAMENTE (AES-GCM, RSA-OAEP, PBKDF2): zero librerie crypto esterne necessarie, la TIC lo verifica con probe |
| **nav kind:"page" + component_url** | sdk nav-declaration, precedente jobs pilot | la vault UX è un unico kind page UI-component-based come il drive explorer — stessa dottrina |

## Cosa è NUOVO per forza (zero-knowledge lo impone — non è invenzione gratuita)

1. **Key derivation nel browser**: master password → KDF (PBKDF2/Argon2 — la TIC verifica cosa WebCrypto supporta nativamente: PBKDF2 sì, Argon2 NO nativo → decisione con evidenza) → chiave utente. Passkey-PRF come alternativa passwordless.
2. **Coppia RSA per utente** per la condivisione org: la chiave del vault condiviso viene cifrata con la chiave pubblica di ogni membro (modello Bitwarden org — documentato nel loro whitepaper, fonte nella radice).
3. **Crypto service browser-side** nel FE: il modulo che cifra/decifra — il server non vede MAI plaintext né le chiavi.
4. **Recovery machinery**: zero-knowledge significa che chi perde la chiave perde tutto — il modello enterprise (Bitwarden) è: admin org con recovery-key può resettare. Decisione di design TIC, mai indovinata.

## ACL read/write/hidden — la semantica da studiare bene (missione utente)

- **hidden**: non vedi nemmeno che la entry/vault esiste — enforcement a
  query-layer server-side (il server sa CHI sei e filtra le righe, anche se
  non può decifrarle): default-deny = invisibile, mai solo nascosta nel FE
- **read**: decifri localmente (la chiave vault ti è stata cifrata per la tua
  chiave pubblica) — reveal/copy auditati
- **write**: modifichi/ruoti/elimini entry — il ciphertext nuovo lo produci tu browser-side
- **share** (da valutare in TIC se è un diritto separato): puoi cifrare la
  chiave vault per altri membri = invitare
- Domande TIC: grant per-vault vs per-entry (costo/UX), ereditarietà, ruoli
  org come grantee, revocation semantics (re-encryption on member removal —
  il problema classico dei password manager zero-knowledge: chi esce ha già
  visto i segreti, la revocation è forward-only)

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `feature-drive-and-vault-user-spaces.md` sezione F | F1-B zero-knowledge + F7 brick separati binding | perimetro non negoziabile |
| Bitwarden security whitepaper + `contributing.bitwarden.com/architecture/security/principles/servers-are-zero-knowledge` | reference architecture: master key da password+KDF, user symmetric key, org sharing RSA-OAEP per-member wrapping, server mai in grado di decifrare né iniettare item | il modello di riferimento — la TIC lo studia a fondo, mai lo copia ciecamente |
| `storage/src/domain/entities/vault_entry_entity.ts` | revision semantics, write-once, race-guard unique — la FORMA storia segreti | transposizione forma, mai custody |
| `scripts/object-storage-contract/storage-contract.json` acl_model | grantee user/org/role/module × rights read/write/delete/share, no implicit admin bypass | precedente ACL ratificato — hidden è l'estensione nuova |
| `be-v3/src/modules/auth/services/webauthn.service.ts` + `user_passkey_entity.ts` | passkey enrollment/auth ceremonies esistenti e provate | riuso direttiva utente F1-B |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 | seed da radice post-ratifiche | ⚪ seed | decisioni trascritte | TIC all'attivazione |
| 2026-12-18 | census riuso machinery (direttiva "non inventare") | ✅ completato | tabella sopra con file:line — passkey PRF mai usata oggi (grep vuoto), WebCrypto native primitives da probe-are | TIC |

## Status: ⚪ SEED — da attivare per direttiva utente — Plan date: 2026-12-18

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Seed + census riuso + ratifiche | ✅ done | 2026-12-18 | questo file |
| 2 | TIC: key derivation probe (WebCrypto PBKDF2 nativo vs Argon2 wasm), passkey-PRF support reale browser/authenticator, studio profondo modello Bitwarden org-sharing + recovery, ACL hidden query-enforcement shape, data model brick vault | ⏳ not done | — | spec/probe persistenti mai usa-e-getta |
| 3 | TIC-2: UX vault design (unico kind page, reveal/copy auditato, generator, import CSV/Bitwarden/1Password/KeePass) + spec RED | ⏳ not done | — | — |
| 4 | TOC slices + prova del 9 browser reale (end-user: creo segreto, server vede solo ciphertext, condivido, hidden enforcement) | ⏳ not done | — | — |
