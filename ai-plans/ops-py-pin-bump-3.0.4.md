# ops-py-pin-bump-3.0.4 — pin produzione python al treno 3.0.4

> Wave operativa py-lane: la base image e il boilerplate avanzano al treno
> pubblicato — un mattone python nato in produzione porta le superfici di
> certificazione (enrollment, runtime identity, canonical-json).

## Doc receipts (lette in sessione, mai memoria)

- `primebrick-workspace/scripts/python-brick-runtime.Dockerfile:1-41` — la
  base image: python:3.13-slim + le tre lib pip exact-pinned; il pin avanza
  col treno "in the same governed motion"; build documentata nell'header.
- `primebrick-us-v3/py-boilerplate/Dockerfile` FROM line — il brick dichiara
  `FROM primebrick/python-brick-runtime:3.0.1` = sorgente di verità pin.
- `primebrick-workspace/scripts/dev-stack-uat.mjs:425-444` — la pipeline UAT
  legge il pin dal FROM del brick e costruisce la base image se mancante:
  la coerenza è enforcement di machinery, la wave è due edit + build.
- DECISIONS [2027-01-01] treno 3.0.4 — "chi pinna il treno valuti il bump
  3.0.3→3.0.4 nella propria wave con verifica pipeline": questa è quella wave.
- Misura in sessione: `pip list` dentro `python-brick-runtime:3.0.1` =
  core/dal/sdk 3.0.1 — due treni indietro rispetto al pubblicato 3.0.4.

## Scope

1. Spec triangolo-verità `py-pin-triangle.spec.mjs` (us-v3/scripts): PyPI
   latest == pin brick == pin base-image == versioni dentro l'immagine +
   superfici certificazione importabili dentro l'immagine produzione.
2. RED misurato sullo stato attuale (3.0.1 vs treno 3.0.4).
3. Bump: `python-brick-runtime.Dockerfile` pins + `py-boilerplate/Dockerfile` FROM.
4. Build base image 3.0.4 + GREEN spec.
5. Finish governato us-v3 + workspace; prova del 9 = pipeline UAT governed
   sul brick boilerplate (fotocopia develop) con misura superfici nel
   container produzione.

## Ledger

- (in corso)
