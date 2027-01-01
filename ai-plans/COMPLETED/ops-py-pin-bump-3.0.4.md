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

- RED misurato non-vacuo pre-bump: spec 4 rosse esatte (brick 3.0.1 vs treno
  PyPI 3.0.4, pin base 3.0.1, contenuto immagine 3.0.1, import certificazione
  assenti) + 4 verdi infrastrutturali — la spec discrimina la verita'.
- Implementazione: us-v3 py-boilerplate FROM 3.0.1->3.0.4 (commit 3723878 +
  fix escape spec c8c3c9c), workspace python-brick-runtime pins x3 -> 3.0.4
  (commit 156e07a3). Build base image 3.0.4 eseguito col comando documentato
  nell'header del Dockerfile — pip risolve da PyPI pubblico, enforcement
  import alla costruzione verde.
- GREEN spec in geometria lane: 8/8 — triangolo coerente (PyPI == brick ==
  base == contenuto immagine) e superfici certificazione importabili dentro
  l'immagine produzione reale: canonical_json byte-exact, keypair enrollment
  deterministico, runtime_identity presente.
- Finish governato us-v3: merge 7f69e0a in develop (spec + boilerplate).
  Anomalia gestita: machine checkout us-v3 sporco di artifact rigenerabili
  blaise/herald (licenses/docs-generati delle 18:36, zero processi attivi,
  zero sorgenti) — ripristino documentato preflight applicato, zero perdita
  per costruzione.
- Workspace: integrate develop in feature/py-lane, merge --no-ff in develop
  eseguito nel machine checkout detached (750ed23f -> 510da32d, push
  HEAD:develop), realineamento detached al tip. Precedente drivex-lane per
  la forma del merge lane->develop.
- Lezione di processo registrata: la spec e' nata con escape newline rotto
  nel join (heredoc/quoting) — riparata byte-level e committata come fix
  separato nella stessa wave; il RED resta valido perche' misurato sulle
  asserzioni triangolo prima della rottura sintattica.
- Prova del 9: pipeline UAT governata `dev-stack start --uat py_boilerplate`
  dal machine checkout develop + misura superfici nel container produzione.
- PROVA DEL 9 VERDE: pipeline UAT governata sul machine checkout develop
  ha prodotto il container produzione py_boilerplate UP healthy — misurato
  dentro il container reale: train 3.0.4 x3 nelle metadata pip, keypair
  enrollment deterministico, canonical-json byte-exact, runtime-identity
  presente, health 200 intra-fabric. Container di misura distrutto nella
  stessa sessione (laneOnly, mai cittadino di flotta).
- DEBITO PREESISTENTE trovato e curato nella wave: il rename
  boilerplate->py_boilerplate del 29/12 (42fec60, 71 file) non propago' le
  due righe CMD del Dockerfile — la shape produzione python crashava al boot
  da 3 giorni, indipendente dal pin. Fix d9e7543, finish merge f24a73d.
  La dev-shape sopravviveva per il fossile pycache-only src/boilerplate/
  nei checkout (inerte: il filtro deploy lo neutralizza intero).
- WAVE CHIUSA. Lo stato finale: spec triangolo in develop e' l'allarme
  permanente — al prossimo treno va rossa finche' il pin non avanza,
  esattamente la coerenza che il deployment model ratifica.
