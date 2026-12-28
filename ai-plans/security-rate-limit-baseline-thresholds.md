
## Slice 5 — authed calibration — STATO 2026-12-28T10:30 — bloccata a un passo dal verde, causa misurata

- Spec `spec-authed-harness.mjs` scritta, RED onesto catturato (5 fail: harness produceva solo misura auth-public).
- Implementazione authed completata e committata (0ee98c8): modalità `--mode authed`, attore effimero via machinery `test-auth-actor.mjs` di develop, raffiche su letture list paginate, cleanup ledgered.
- **BLOCCO misurato, non teorizzato**: `readVaultSecretsThroughCustody` in develop ha coordinate sonda HARD-CODED pre-DevStack (`primebrick-avalon-dev` + path checkout macchina) — quel nome container non esiste più (riname DevStack: container ora `<brick>`). Risultato: mappa vuota, machinery fallisce onesta "idp_client_secret unavailable".
- **Prova del 9 eseguita**: la STESSA catena custody girata dentro bedivere-security (mount lane + sdk link presenti) restituisce SECRET:PRESENTE — il vault ha il segreto, la catena è sana, è solo la sonda che punta a un container inesistente.
- **La compliance lane ha già la riparazione** nel proprio branch non mergiato: versione env-aware (VAULT_PROBE_CONTAINER/WORKDIR) dello stesso file — loro spec la usano e passano 6/6.
- Escalato all'utente con opzioni (patch minimale portata da noi / coordinamento scritto compliance / attesa merge).
