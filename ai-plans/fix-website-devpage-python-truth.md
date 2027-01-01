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
