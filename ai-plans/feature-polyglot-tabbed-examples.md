# Feature — Polyglot tabbed code examples (dev-c / use-case pages)

> **Status**: 🟠 EVIDENCE PACK — lane parcheggiata in attesa di parity DSL py/cs
> **Created**: 2026-12-17 — evidence verification session (prova del 9 esterna)
> **Blocking question risolta**: gli esempi PY/C# NON possono essere prodotti onestamente
> oggi eccetto zero-gen python — la mappa sotto è il constraint della lane.

## Direttiva utente (verbatim 2026-12-17)

"ogni esempio codice deve essere tabbato per anche PY e c# (ora è TS), le libs ci sono,
verifica se sei in grado di produrre il relativo corretto esempio, ma non inventare"

## Verdetto verificato (file:line, sessione 2026-12-17)

### PYTHON — reale e profondo, ma per-superficie

| evidence | fatto |
|---|---|
| `primebrick-v3-sdk-py` repo | sibling python di `@primebrick/sdk` — polyglot program `arch-polyglot-python-microservices.md`: 29 superfici conformance `+`/`+` contro oracle TS (389/389 spec, 7937 expects, 347 casi matrix) |
| sdk-py `src/primebrick_sdk/` | create_microservice, entity_router ("meta assembly with derived actions"), entity_meta, openapi, rbac, nats_events, export_engine, secret_vault, mfa_step_up — REALI |
| us-v3 `py-brick-test/src/py_brick_test/entities.py` | microservizio funzionante: entity dichiarate **data-not-ceremony** — `WriteEntityMeta`/`WriteColumn` + `ENTITY_REGISTRY` |
| sdk-py AGENTS.md | dottrina verbatim: "Entity declarations are data, not ceremony — the entity model mirrors the reference semantics in pythonic form" |
| grep depends_on/iana/secured/write_mode su sdk-py/src | **VUOTO** eccetto consumo wire export (entity_export.py) — i vocabolari AUTHORING dell'epica non sono portati |

### C# — scaffold

| evidence | fatto |
|---|---|
| `primebrick-v3-core-cs`, `dal-cs`, `sdk-cs` | un solo commit "Initial commit" 2026-12-16; `src/` contiene solo `Marker.cs` — zero superficie API |
| `primebrick-decimal-cs` | lib aritmetica decimal scorrelata — non entity surface |

### Mappa fattibilità per sezione epica dev-c

| sezione | TS | PY onesto? | C# onesto? |
|---|---|---|---|
| zero-gen (entity → whole app) | ✅ | ✅ SÌ — `WriteEntityMeta`+registry+`create_microservice` bootano l'entity nel mondo governed (CRUD/meta/openapi/events/rbac/export) | ❌ scaffold |
| relatability (`@Ref`/`@ForeignKey`) | ✅ | ❌ vocabolario authoring assente | ❌ |
| display (auto-join/display name) | ✅ | ❌ | ❌ |
| cascade (`depends_on` list-config) | ✅ | ❌ | ❌ |
| data-protection (`@FieldSecured`) | ✅ | ❌ | ❌ |
| iana (`@IanaOf`/`writeMode`) | ✅ | ❌ solo consumo export-side | ❌ |

## Opzioni oneste per quando la lane riparte (utente decide)

1. **Tab asimmetrica** — PY solo su zero-gen (storia potente: il brick python è
   indistinguibile da uno TS nel mondo governed); resto TS-only. Incoerente visivamente.
2. **Parity prima** — portare i vocabolari authoring in dal-py/sdk-py e costruire i DSL
   cs (lane WP4/W5 polyglot), poi gli esempi derivano file:line dai repo, mai inventati.
3. **Tab onesta sullo stato** — es. C# "in costruzione": scelta di marketing frame, utente decide.

## Vincoli permanenti della lane

- mai inventare sintassi: ogni esempio tab deriva file:line dal repo della lingua
- la fabbricazione è la colpa che la pagina stessa condanna — la tabbatura non può
  violare la dottrina che celebra
- wire-level è language-neutral: esempi di consumo REST (`filters[country]=AG`,
  istanti UTC+zone) possono essere onesti in qualsiasi lingua con HTTP+JSON plain
