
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
