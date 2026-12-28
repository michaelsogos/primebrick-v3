
## Slice 5 — authed calibration — STATO 2026-12-28T10:30 — bloccata a un passo dal verde, causa misurata

- Spec `spec-authed-harness.mjs` scritta, RED onesto catturato (5 fail: harness produceva solo misura auth-public).
- Implementazione authed completata e committata (0ee98c8): modalità `--mode authed`, attore effimero via machinery `test-auth-actor.mjs` di develop, raffiche su letture list paginate, cleanup ledgered.
- **BLOCCO misurato, non teorizzato**: `readVaultSecretsThroughCustody` in develop ha coordinate sonda HARD-CODED pre-DevStack (`primebrick-avalon-dev` + path checkout macchina) — quel nome container non esiste più (riname DevStack: container ora `<brick>`). Risultato: mappa vuota, machinery fallisce onesta "idp_client_secret unavailable".
- **Prova del 9 eseguita**: la STESSA catena custody girata dentro bedivere-security (mount lane + sdk link presenti) restituisce SECRET:PRESENTE — il vault ha il segreto, la catena è sana, è solo la sonda che punta a un container inesistente.
- **La compliance lane ha già la riparazione** nel proprio branch non mergiato: versione env-aware (VAULT_PROBE_CONTAINER/WORKDIR) dello stesso file — loro spec la usano e passano 6/6.
- Escalato all'utente con opzioni (patch minimale portata da noi / coordinamento scritto compliance / attesa merge).

## CENSUS post-DevStack-rename (direttiva utente 2026-12-28 ~10:45) — censimento chiuso, ricevute inline

**censimento completo: si** — perimetro: flotta docker integrale, registry PG, spec canonica devstack-uat 25/25,
probe inter-brick dalla fabric, grep fossili su workspace/scripts + sdk/tools+src + us-v3 scripts+src, config_entries DB.

1. Flotta UAT completa e conforme: 10 brick bare-named, spec canonica 25/25 GREEN (B1-B6,C1-C2,D1,E1,L1-L5) eseguita
   in sessione. Prima run 21/25 = artefatto di invocazione (cwd scripts/ → doppio scripts\scripts) — stessa lezione rs-lane.
2. Inter-brick reachability misurata da dentro la fabric (vantage lancelot): 200 kay/chancellor/crm/herald/avalon/blaise/
   bedivere/galahad; lancelot sano su 3001 (mia probe su 3000 = artefatto); nimue 503.
3. ANOMALIA nimue DOPPIA misurata: (a) onnxruntime-node glibc-linked non caricabile su Alpine/musl — embedding pipeline
   rotta in production-shape, 0 chunks embedded; (b) health check llm ECONNREFUSED — primebrick-ai-llm exited da 8 giorni.
4. boilerplate UAT presente+healthy a inizio census, rimosso DURANTE il census — rs-lane attiva in parallelo
   (rs-boilerplate-rs Up 2 minuti) — moving target concorrente, non difetto misurato.
5. CLASSE FOSSILE censita — pattern docker exec primebrick-<brick>-dev + path /mnt/host macchina, rotta in due coordinate
   (nome inesistente E zero-mount UAT): vault-custody-read.mjs (VIVA, blocca security-lane), fabric-instance-pin/job-pin
   (spec vive regression, hardcoded herald-dev), avalon-rename.test (one-shot), avalon-mint-credential/publish-email-assets
   (ops manuali, docs invocazione stantie), machine-download.mjs (zero consumer nel perimetro blaise — fossile),
   scaffold-proof/chancellor-docker-dev/config-heal-proof (prove one-shot — fossili per costruzione).
6. Zero fossili in runtime src/ (sdk+us-v3) e zero in config_entries DB — la rottura e' confinata a test/harness machinery.
7. Registry: multi-istanza per codice conforme alla ratifica; fossili avalon_drivex (forma suffissata ILLEGALE ratificata —
   drivex non convergente, gia' ledgered in dottrina) e stale accumulati — GC registry S-D debito noto.
