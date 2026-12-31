# FIX — git-guard heredoc/quote-aware calibration

> Lane: py-lane (direttiva utente 2026-12-29: "ripara punto 2 fase tic").
> Territorio: `devin-workspace/hooks/git-guard.mjs` — enforcement trasversale,
> casa canonica su develop del workspace repo. Debito origine:
> `tech-debt-register.md` item 12, incidenti ledgered in
> `COMPLETED/enforcement-home-migration.md` (:246-249).
> Stato: TIC — HALT per PROCEED.

## Doc receipts (misurate in sessione, file:linea)

| doc:line | cosa dice | come si applica |
|---|---|---|
| devin-workspace/hooks/git-guard.mjs:10-13 | la limitazione è ledgered nel file stesso: la regex scansiona il TESTO del comando — heredoc che citano comandi git producono falsi positivi | il difetto è noto e accettato provvisoriamente: la wave è la sua riparazione pianificata |
| devin-workspace/hooks/git-guard.mjs:41-59 | `addRe`/`commitRe` su testo grezzo; segmentazione solo per `;`/`&&`/pipe | il punto esatto dell'intervento: il testo va filtrato per stato shell prima delle regex |
| devin-workspace/hooks/git-guard.mjs:63-72 | output blocco = JSON stdout `{"decision":"block","reason":…}`; exit sempre 0; hook failure mai blocca | il contratto output resta INVARIATO — la calibrazione è interna, zero impatto sul harness |
| devin-workspace/hooks.v1.json:21-22 | git-guard registrato PreToolUse su `^exec$`, timeout 5s | budget confermato: scanner single-pass O(n) — costo trascurabile |
| devin-workspace/DECISIONS.md:213-216 | dottrina emendamenti: branch off develop, merge --no-ff, push, pull copia di servizio; MAI edit su branch di lane | la forma di chiusura della wave — la copia servita dalla junction si aggiorna solo a merge avvenuto |
| devin-workspace/hooks/enforcement-home.spec.mjs:1-30 | pattern spec permanente: check id-marchiati, exit 1 mai vacuo, esecuzione attraverso path reali | la spec della wave segue lo stesso pattern, canonica in `devin-workspace/hooks/` |
| us-v3 docs/ai/workflow.md:111-120 | censimenti e pseudo-codice in TIC; spec definitiva nella locazione canonica fin dall'inizio | questo piano porta scanner pseudo-codice + tabella vettori completa |
| COMPLETED/enforcement-home-migration.md:246-249 | incidenti misurati: due falsi positivi su stringhe git dentro heredoc/test | la fonte dei vettori di regressione |

## census-closure

Fonti lette integralmente: git-guard.mjs (intero, 78 righe), enforcement-home.spec.mjs
(header + harness), hooks.v1.json (registrazione), DECISIONS.md dottrina emendamenti,
ledger incidenti EH. **censimento completo: sì** per il perimetro del difetto.

### INCIDENTE LIVE di questa stessa sessione TIC (2026-12-29) — evidenza fresca

Mentre scrivevo QUESTO PIANO via heredoc shell, il git-guard ha bloccato la
scrittura: la tabella vettori qui sotto cita letteralmente i pattern vietati
(`git add -A`, `git commit -a`) dentro il corpo heredoc — testo mai eseguito,
bloccato comunque. Il difetto si è riprodotto dal vivo durante la sua stessa
analisi, davanti all'utente. Terzo incidente misurato (dopo i due del 24/12),
e il primo con evidenza testuale integrale preservata nella risposta del tool.
Il piano è stato poi scritto col tool write — che non attraversa exec — ma
questo non è una soluzione: i commit con messaggi documentali (forma canonica
coi trailer) passano tutti per heredoc shell.

### Censimento degli input realistici (perimetro dichiarato)

Classi di input che il guardiano riceve nella pratica (perimetro: comandi exec
delle lane osservati in due settimane di ledger — non completezza universale):

1. comandi git diretti multi-segmento (`cd x && git add file && git commit …`) — il caso normale;
2. commit con messaggio heredoc — la forma canonica coi trailer: è QUI che vivono
   le citazioni (il messaggio documenta i comandi);
3. heredoc di scrittura file/ledger — compreso il piano di enforcement stesso;
4. citazioni in quote singole/doppie one-line;
5. command substitution e backtick — eseguono DAVVERO nella shell corrente.

### Correzione onesta (R8/R2)

Nella spiegazione in chat del 2026-12-29 avevo affermato che il falso positivo
"era successo anche a me in questa sessione" — affermazione non verificata
quando la scrissi. Si è ora AUTENTICATA per incidente reale (sopra), ma la
forma resta violata: l'evidenza è arrivata dopo l'affermazione, non prima.

## Il design (pseudo-codice completo — TOC è trascrizione)

**Principio governante**: il guardiano scansiona ciò che la shell corrente
eseguirebbe davvero e ignora ciò che la shell tratterebbe come dati. Linea di
demarcazione precisa:

- **VIVO** (scansionato): testo shell nudo, contenuto di `$(…)` e backtick
  (eseguono in questa shell — nessuna nuova superficie d'elusione);
- **DATI** (saltato): corpi heredoc (mai eseguiti per costruzione), stringhe
  singolo/doppio apice (per la shell sono argomenti, mai comandi), commenti `#`.

**Residuo accettato, ledgered in design**: `bash -c "…"`, `eval`, script-file
scritti e poi eseguiti, python/docker — le vie d'indirezione sono infinite e
preesistenti; il guardiano è rete di attrito contro gli incidenti, non confine
di sicurezza. I risultati reali (staging/commit illeciti) restano territorio
del backstop filesystem allo stop-gate — la calibrazione non apre alcun buco
che non esistesse già.

### Scanner (stato-macchina, single-pass, ~120 righe node zero-dep)

```
scanLive(cmd) → stringa dei soli segmenti vivi
stati: LIVE | SQUOTE | DQUOTE | HEREDOC(delims[]) — fallback-raw
LIVE:
  '         → entra SQUOTE
  "         → entra DQUOTE (ma dentro: $(…) e backtick rientrano LIVE — ricorsione)
  ` / $(    → ricorsione LIVE nel contenuto (esegue davvero)
  <<[-]?['"]?WORD['"]?  → accoda WORD ai delimiti heredoc pendenti;
              il RESTO DELLA RIGA resta LIVE (pipe e ; dopo l'operatore sono veri);
              al primo \n entra HEREDOC
  # a inizio parola → salta a fine riga
HEREDOC: salta righe intere finché riga == delimiti[0] (TAB iniziali ammessi se <<-) →
         pop, torna LIVE; delimiti multipli si chiudono in ordine di apertura
SQUOTE/DQUOTE: salta fino all'apice di chiusura (in DQUOTE: intercetta $( e ` )
FALLBACK: qualunque stato non chiuso a fine stringa (input malformato) →
          scansiona il testo grezzo integrale (comportamento attuale — fail-safe:
          mai un buco nuovo, al massimo il falso positivo di sempre)
```

Le regex `addRe`/`commitRe` esistenti girano INVARIATE sull'output dello scanner.

## Spec definitiva — `devin-workspace/hooks/git-guard.spec.mjs` (locazione canonica)

Harness: spawn node git-guard.mjs con stdin `{"tool_input":{"command":…}}`,
assert su stdout (block/pass) — mai vacua: ogni caso verifica la presenza o
assenza positiva della decisione attesa. Vettori (RED prima dell'implementazione):

| # | input | atteso | perché |
|---|---|---|---|
| V1 | wholesale add flag `-A` | BLOCK | violazione diretta — comportamento immutato |
| V2 | wholesale add dot | BLOCK | idem |
| V3 | commit con flag `-am` | BLOCK | idem |
| V4 | `cd r &&` + wholesale add | BLOCK | multi-segmento |
| V5 | commit heredoc il cui messaggio cita i pattern wholesale | **PASS** | il vettore di regressione — incidente live di oggi |
| V6 | `-m "fix: stop wholesale-add usage"` (citazione in doppio apice) | PASS | citazione in doppio apice |
| V7 | `echo` + citazione in apice singolo | PASS | citazione in apice singolo |
| V8 | pipe dopo operatore heredoc + violation sulla stessa riga | BLOCK | la riga dell'operatore è VIVA |
| V9 | violation sulla riga DOPO la chiusura heredoc | BLOCK | dopo la chiusura il vivo riprende |
| V10 | `<<-EOF` con delimitatore tab-indented + citazione nel corpo | PASS | variante tab-strip |
| V11 | delimitatore quotato + citazione | PASS | variante quoting |
| V12 | violation dentro `$(…)` | BLOCK | command substitution esegue davvero |
| V13 | heredoc non terminato contenente la violation | BLOCK | fallback fail-safe su input malformato |
| V14 | heredoc multi-linea senza pattern git | PASS | non-vacuità incrociata con V1-V4 |
| V15 | due heredoc sulla stessa riga, citazione nel secondo corpo | PASS | delimiti in coda |

(I pattern letterali nei vettori sono descritti per nome per non auto-innescare
il guardiano durante la stesura — nella spec saranno stringhe reali costruite
per concatenazione, mai letterali nudi: la spec stessa viaggia via heredoc.)

Prova del 9 end-user (l'utente qui è l'agente/lane che subisce il blocco):
dopo merge e pull della copia di servizio, attraverso la junction live:
(1) commit reale con messaggio heredoc che cita i pattern — passa senza blocco;
(2) tentativo reale di staging wholesale — bloccato.

## Esecuzione (forma — dottrina emendamenti DECISIONS.md:213-216)

1. clone scratch usa-e-getta del workspace repo in `_lanes/py/_scratch-enf/`,
   branch `feature/git-guard-heredoc-calibration` off origin/develop;
2. spec RED eseguita lì (i casi PASS-attesi falliscono sui byte attuali);
3. implementazione scanner in git-guard.mjs + spec GREEN 15/15;
4. regressione enforcement-home.spec.mjs attraverso la junction (invariata);
5. merge --no-ff su develop, push, `git pull` nella copia di servizio
   `_platform/workspace-develop` — attivazione live;
6. prova del 9 attraverso la junction + cancellazione scratch clone;
7. nota cross-lane in DECISIONS.md (macchinario condiviso — ogni modifica è
   tracciata pubblicamente) + chiusura debito item 12 nel registro.

## Tabella stato

| task | stato |
|---|---|
| TIC: censimento + design + spec definita + incidente live ledgered | ✅ questa sessione |
| TOC: esecuzione (passi 1-7) | ⏳ attende PROCEED |

## Ledger TOC — wave eseguita 2026-12-29 (PROCEED utente)

### Scoperte in RED che hanno cambiato il design (R8 — prominenza piena)

La RED (9/15) ha misurato due fatti mai ledgered che hanno FATTO EVOLVERE il
design dalla scansione-filtro alla tokenizzazione strutturale:

1. **Buco preesistente di evasione, non solo falsi positivi**: `echo $(git add -A)`
   NON era bloccato dal guardiano vecchio — la regex catturava `-A)` con la
   parentesi e il confronto esatto falliva. La scansione per-testo era rotta
   in ENTRAMBE le direzioni. Lo stesso artefatto spiega il pass accidentale
   di V7 in RED (l'apice nel token).
2. **`git add "-A"` evade per costruzione**: virgolettare il flag non lo cambia
   per la shell — serviva un tokenizer che unquota, non un filtro che scarta.
   Aggiunti vettori V16-V19 alla spec PRIMA dell'implementazione (spec-first
   mantenuto: la spec finale è stata completata prima di toccare il guardiano).

### Esecuzione (trascrizione del piano, deviazioni ledgered)

- Spec RED 9/15 poi implementazione tokenizer in scratch clone indipendente
  (`_lanes/py/_scratch-enf/` — usa-e-getta, cancellato a fine wave).
- **Deviazione 1**: la prima stesura del tokenizer lasciava le parole delle
  sostituzioni nel comando esterno — individuata rileggendo il mio stesso
  codice PRIMA dell'esecuzione, corretta con context-stack per frame.
- **Deviazione 2 (fallimento mio)**: byte NUL letterali nel file scritto —
  git lo trattava come binario. Riparato con escape `\x01` sorgente in commit
  separato `52ada14` (mai riscritta la storia pushata). Blob HEAD verificato:
  0 NUL, ASCII puro.
- GREEN: spec 19/19 exit 0 reale nella sessione.
- Regressione: hardening 32/32, doc-first verde, consolidation 11/13 — i due
  FAIL (B6, B8c) provati PREESISTENTI sui byte serviti pre-merge (stessa
  esatta coppia, misura speculare): B6 = drift reale hooks-userlevel risorto
  in develop per la wave drivex (segnalato in DECISIONS, non scope di questa
  wave — i fix icase sono già nel canone); B8c/A6 = il checkout macchina
  occupato, residuo ratificato EH-2.
- Chiusure governate: `gitflow finish` ×2 nel scratch (feature calibration →
  merge develop `14b080c`; feature note DECISIONS → merge `a589846`), branch
  cancellati local+remote, pull copia di servizio eseguito entrambe le volte.

### Prova del 9 end-user (junction live, non il meccanismo)

- spec 19/19 GREEN eseguita attraverso `D:/git/primebrick/.devin/hooks/` — il
  path di consumo reale di ogni lane;
- citazione heredoc canonica (la forma esatta dei 4 incidenti): **PASSA**;
- violazione nuda: **BLOCCATA**; flag quotato (buco nuovo chiuso): **BLOCCATO**.
- Quarto incidente live durante la wave stessa: il guardiano vecchio ha
  bloccato la sonda di prova perché citava il pattern come dato — ultima
  evidenza della classe che questa wave elimina.

### Tabella stato finale

| task | stato |
|---|---|
| TIC: censimento + design + spec definita + incidente live ledgered | ✅ 2026-12-29 |
| TOC: esecuzione completa, spec GREEN, prova del 9, chiusura governata | ✅ 2026-12-29 |
| Debito tech-debt-register item 12 | ✅ chiuso |
| Residuo accettato (indirezione bash -c/eval/script) | ledgered — classe preesistente, territorio backstop |
