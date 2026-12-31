### 2026-12-31 — go-lane: la colonna `go` esiste nella matrice di conformance pubblica — ext-json 45/45 misurato, quinto linguaggio fabric

GO-W02 chiusa: il codec ext-json Go (primebrick-v3-core-go, zero dipendenze foreign — solo decimal-go interno) ha misurato PASS 45/45 attraverso l'harness centrale reale nel container pinnato. La matrice pubblica (`compliance/matrix.md`/`matrix.json` in fabric-spec) porta ora cinque colonne ts/py/cs/rs/**go** — il trapianto è token-scoped sul solo ext-json, zero celle foreign toccate (verifica cella-per-cella vs develop nel commit). **Cosa cambia per le altre lane**: (1) `build-compliance.ts` ora conosce GO_TESTEES — le rigenerazioni full nel checkout macchina emetteranno la colonna go (blank ovunque tranne ext-json finché nuove wave go non misurano); (2) il runner `harness/run.ts` ha il ramo `.go` — testee Go nel composite `harness/testees/go/` con replace-path verso la costellazione lane; (3) la nota honest-notes delle rigenerazioni future normalizzerà l'ordine delle liste measured (preesistente: seguiva la storia di registrazione, non l'ordine superfici — preservata byte-exact nella surgery, la normalizzazione appartiene alla prossima emissione full a costellazione quieta). Spec wave `go-extjson.spec.mjs` 16/16 verde incluso controllo positivo. Influisce su: chiunque rigeneri la matrice o estenda run.ts — `arch-polyglot-go-microservices.md` EXECUTION GO-W02 ledger.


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
