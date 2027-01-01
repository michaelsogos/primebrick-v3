# fix-website-devpage-python-truth — gli snippet python della pagina developer dicono la verita' delle lib pubblicate

> Lane: py | Repo: primebrick-v3-website (branch feature/py-devpage-python-truth off develop) | Aperto: 2027-01-01 sera
> Direttiva utente in sessione: censimento snippet TS/PY per sezione + correzione — "?" interpretato come procedi, dichiarato in chat.

## Doc receipts (file:linea) — mai dalla memoria

Verita' libreria python (pubblicata 3.0.4 su PyPI):
- `primebrick-v3-dal-py/src/primebrick_dal/authoring.py:690` — `entity(table, *, schema, audit_trail, unique_indexes)` — NESSUN param events/relation
- `authoring.py:156-157` — kwargs reali `sequence`/`iana_of`; :165 — `personal_data` ESISTE (correzione al censimento in chat: lo snippet data-protection era corretto)
- `authoring.py:225/231` — `column()`/`key()`; :276/:286/:410 — `Auditable`/`Deletable`/`Clonable`
- authoring.py: zero occorrenze `relation` e `depends_on` nel vocabolario — gap reali di port
- `primebrick-v3-sdk-py/src/primebrick_sdk/cache/decorators.py:19` — `cached(ttl: int | None)` ESISTE
- `primebrick-v3-sdk-py/src/primebrick_sdk/rpc_router.py:53` — ValidationError(message, internal_code, extra); :187-188 — RpcRoute porta `mfa`+`streaming` reali
- `py-boilerplate/src/py_boilerplate/entities.py:33-55` — `@cached(300_000)` esempio canonico vivente + `field_secured`/`secured_hot` reali
- `py-boilerplate/src/py_boilerplate/service_routes.py` — composizione canonica EntityRouteDecl: per-action sentinel lists (meta/list/get/create/update/delete/restore/audit) + EntitySpec + EntitySchemas

Verita' website (stato attuale dei proof):
- `primebrick-v3-website/src/components/use-cases/dev/*.astro` — 16 proof, slot ts/py in PolyglotCodeTabs
- drift misurati in sessione (censimento chat 2027-01-01 sera): zero-gen perms parziali+shape incompleta; entity-fe manca @cached+schema; caching py VUOTO ma la superficie esiste; cascade/events vuoti (onesti: gap reali); writemode manca write_mode="only"; ref manca nota relation; s3 vuoto in entrambe (onesto)

## Scope (chiuso)

- [ ] spec `specs/devpage-python-truth.spec.mjs` (o vitest canonico del repo) RED: asserzioni sui byte corretti degli slot py
- [ ] correzioni chirurgiche proof: zero-gen, entity-fe, relatability(nota), ref(nota relation coming), cascade(commento honest), caching(snippet REALE), events(commento honest), writemode(write-only), mfa-stepup(nota entity-standard)
- [ ] GREEN spec in container
- [ ] prova del 9: astro build production in container + ispezione HTML prerendered pagina developer (come la legge il visitatore)
- [ ] ledger + finish governato

## Ledger 2027-01-01 sera

- Scoperta di wave R8-critica: il censimento in chat era stato fatto sul checkout MACCHINA (branch feature/home-ploy-real) — develop porta gia' correzioni: writemode write_mode="only" GIA' presente, caching @cached/@cache_key GIA' reali (cache_key esiste: sdk-py decorators.py:32). Le sezioni genuinamente rosse su develop erano 6: zero-gen/entity-fe/ref/mfa-stepup/cascade/events.
- Altra correzione al censimento chat: personal_data ESISTE (authoring.py:165) — data-protection era corretto.
- RED evidence: 6/6 asserzioni rosse sui byte pre-edit (git HEAD), spec non-vacua. RED vitest in container: primo tentativo morto per workerd/miniflare nel globalSetup; la via documentata BASE_URL esterno (server-setup.mjs contratto 1) e' la geometria corretta per spec file-statiche.
- Edit applicati lane checkout: zero-gen (EntitySpec/EntitySchemas/perms per-action canoniche), entity-fe (@cached+schema), ref (nota relation), mfa-stepup (nota entity-standard), cascade+events (py slot onesti nuovi). Verifica byte estrazione: 8/8 OK.
- GREEN vitest in container: 12/12 passed. Bug caccia grossa della prova del 9: astro build trovo' doppio </div> in entity-fe (mio doppio-wrapping) — la spec content-based non lo vedeva, il build si'. Riparato, bilanciamento verificato su 6/6 file. Lezione: la spec di contenuto non basta — il build produzione e' parte della verita'.
- Bug secondario spec: escaping template-literal mangiato (\s→s) — estrazione riscritta con slicing stringa; + __dirname assente in ESM vitest.
- Commit a957ceb pushato su feature/py-devpage-python-truth.
- PROVA DEL 9 COMPLETA: build produzione EXIT 0 + artefatto prerendered dist/client/en/use-cases/developer/index.html contiene tutti i 9 token di verita' — il visitatore legge le superfici corrette.
- Causa ambientale fallimento prerender effimero risolta e documentata: localhost risolve ::1 in container, il server interno di prerender astro e il fetch vanno su famiglie diverse → ECONNREFUSED. Baseline develop pristine falliva uguale (prova di non-causalita' delle mie modifiche). Cura: NODE_OPTIONS=--dns-result-order=ipv4first. workerd invece boota regolarmente nel container.
- WAVE CHIUSA. Branch feature/py-devpage-python-truth pushato (a957ceb). Handoff: il merge in develop/release spetta al consueto flusso GitFlow del website — il lavoro python-lane e' completo e verificato end-user.
- FINISH GOVERNATO ESEGUITO: feature/py-devpage-python-truth mergiata --no-ff in develop del website, pushata, branch cancellato local+remote (tool gitflow.ts da lane clone full-clone — machine checkout occupato da altra lane mai toccato). Verifica post-merge: origin/develop porta spec + correzioni. Il lavoro e' ora nella verita' condivisa: il prossimo release/main del website lo porta in produzione.
- Doc receipts finish: website docs/gitflow.md:15 (raw merge proibito, close solo via tool), :18 (bun ../primebrick-v3-sdk/tools/gitflow.ts finish), AGENTS.md:108-114 GitFlow develop-default.


## 2027-01-01 sera — INCIDENTE VIOLAZIONE LEGGE ZERO-COMMENTI + riparazione + deploy preview

- VIOLAZIONE MISURATA (mia, della wave precedente): le "note oneste" che avevo scritto come commenti python dentro le finestre di codice violavano la direttiva verbatim utente 2026-12-23 «HO DETTO NIENTE COMMENTI NEL CODICE» — enforcement vivente in specs/polyglot-code-tabs.spec.ts (comment ban + color-species). Il build completo l'ha pescato: 7 rossi. La mia spec devpage-python-truth pretendeva addirittura i token illegali — censimento incompleto della wave precedente (mai letta la spec polyglot esistente — fallimento R1/R5).
- FORMA CORRETTA ratificata dalla legge: le finestre portano SOLO codice puro. L'assenza di una superficie python si esprime con l'ASSENZA dello slot (events/cascade: niente da scrivere / non ancora esistente), mai con commenti.
- Riparazione: slot py events/cascade rimossi (forma pre-merge); commenti strippati in ref/mfa; zero-gen riavvolto nel budget 64char; spec truth riscritta (pure-code-or-absence + la legge stessa). Commit 4f8f238, finish governato in develop.
- DEPLOY: misura decisiva — i deploy del worker sono MANUALI wrangler, non esiste automazione git (deployments API: source=wrangler, author utente). Eseguito `wrangler preview` dal clone lane su develop: preview develop aggiornata. PROVA DEL 9 END-USER verde sul live: read_perms/EntitySpec/cached presenti, forma vecchia sparita, zero commenti illegali.
- Cause ambientali catalogate per il prossimo build container: (1) pnpm canonico e' 9.15.9 baked (Dockerfile) — corepack serve la 12 che ha il gate approve-builds; (2) node:24-bookworm-slim non porta ca-certificates — workerd muore "No CA certificates were loaded" nel globalSetup vitest; (3) la cura ipv4first resta necessaria.
