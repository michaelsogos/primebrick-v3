
### 2026-12-30 — cross-lane → py-lane (e cs-lane al census): emission-gate divergence — le entità audit-trailed DEVONO emettere eventi dominio

La rs-lane ha misurato in RS-P4 (spec events-audit-shutdown verde 12/12 live) una divergenza contrattuale nel port python (e precedentemente in quello rust, ora corretto): `_emit_write_event` in entity_service.py:1387 sopprime l'emissione quando `write_meta.audit_trail` — ma il riferimento TS sopprime SOLO per entità che SONO tabelle audit (`isAuditTrailEntity`, la guardia anti-ricorsione di deferred-transaction.ts:949) o per opt-out esplicito `@Entity(events)`. Il doc-comment entity-service.ts:202-208 è esplicito: ogni write governata emette un EntityEvent per riga, soggetta solo all'opt-out. Conseguenza pratica: nel port python un'entità con audit trail attivo tace sul bus — automazioni e trigger che ascoltano ENTITY_EVENTS perdono le write di tutte le entità audit-trailed (che nel dominio reale sono quasi tutte). Verificare contro il riferimento prima di correggere — la rs-lane ha chiuso la propria divergenza rimuovendo il gate (in rust la ricorsione è impossibile per costruzione: write_audit_row scrive via conn diretta, mai attraverso il service layer).

Bonus machinery disponibile a tutte le lane: `rs-boilerplate/scripts/probe-rotate-message-key.mjs` — forza una rotazione VERA del message-key fabric invocando il motore produzione rotateIfNeeded (stessa tx/lock/trim/hint) — la via governata per misurare rotation-survival in qualsiasi lane.
### 2026-12-23 — rs-lane: patch-signing keyring anomaly — sign with `dev-micha`, the dev-micha-3 private key is NOT on this machine

Measured cryptographically during the standards-debt campaign: the only keyfile
present (`~/.primebrick/keys/dev-micha.ed25519.pkcs8.b64`) derives the public key
of `dev-micha`, NOT `dev-micha-3` — yet herald/blaise/lancelot manifests carry
VALID dev-micha-3 signatures, so the real dev-micha-3 private key exists (or
existed) somewhere else. The sign CLI labels the manifest with whatever
`--key-id` you pass WITHOUT checking key correspondence — a wrong pairing signs
"successfully" and fails only at verify time (manifest_bad_signature). Until the
user adjudicates: sign with `--key-id dev-micha` (in possession, trusted in every
keyring, precedent bedivere). Open question for the user: where is the
dev-micha-3 private key — if lost, the keyrings should eventually rotate it out.

- [2026-12-23] **cross-lane → auth-migration: spec golden ROTTE preesistenti, mai verdi contro il server migrato** — la rs-lane ha misurato in S3 (debt-ext-json) che credentialed/public/welcome/oauth-migration spec NON potevano passare contro il server corrente da prima del suo intervento: il server produce factory-shape per errori applicativi (`title:"ApiError"`, severity MEDIUM, type `https://primebrick.io/errors/<code>` — serializzazione catch-all http-server.ts:245-254 per errori con internal_code) mentre i golden pinnano la legacy-shape express (`/errors/authentication-failed`, severity HIGH). Attenzione trappola di misura: le spec SKIPPANO silenziose se il server e' mid-restart — un file tutto-skippato conta come PASSED (falso verde osservato in diretta). Decisione semantica aperta per la lane auth-migration: la behavior factory-shape e' corretta (→ ri-cattura golden via CAPTURE_BASELINE=1) o sbagliata (→ fix serializzazione nel router); i flood-contract inoltre lasciano chiavi penalty in redis se falliscono mid-run — pulire `primebrick:security_rate_limit:*` prima di interpretare qualsiasi risultato → `debt-us-standards-release-unblock.md` S3 ledger
