# PIANO SEED — Bundling, Packaging & Publishing dei Brick (provenienza installazioni)

> **STATO: SEED — nessun design avviato, nessuna ratifica, nessun censimento.**
> Creato il 2026-12-30 su direttiva utente durante il design di
> `arch-module-certification.md` (punto 10/WS5). Si attiva con una sessione
> dedicata: questo file conserva il seme verbatim perche' non vada perso.

## GENESI — direttiva utente verbatim (2026-12-30)

"aggiungi per un futuro piano che faremo di BUNDLING e PACKAGING e PUBLISHING,
che per le installazioni dei Brick, e rendere piu' sicura e certa la
provenienza dei brick, faremo in modo che la chiave pubblica sia mezza nel
package di installazione (o sito pubblico) e mezza recuperabile tramite email
tipo product key [...] il resto mettilo in questo futuro piano spiegato bene
con le 2 journals, CREARE BRICK e INSTALLARE BRICK e AVVIARE BRICK"

## IL SEME — chiave pubblica dimezzata su due canali

Idea utente da esplorare quando il piano si attiva (NON ratificata come
design — seme di direzione):

- meta' della chiave pubblica dell'autore/brick vive nel package di
  installazione (o pubblicata sul sito pubblico dell'autore);
- l'altra meta' arriva al cliente per email, nella forma di un "product key"
  — familiare, copiabile, verificabile;
- l'installazione e' possibile solo ricomponendo le due meta': il canale del
  pacchetto e il canale mail devono concordare, e nessuno dei due da solo
  basta a installare.

Note di analisi preliminare (da verificare al design, non assumere):
- la dimezzatura rende attivo e obbligato il canale secondario per TUTTI i
  brick, non solo per i terzi — il fattore umano passivo e' eliminato per
  costruzione perche' senza la meta' mail l'installazione non parte;
- da risolvere al design: relazione con la chiave vendor embedded (i brick
  ufficiali dovrebbero restare zero-cerimonia? o anche loro dimezzati?),
  rotazione/revoca, formato del product key, lunghezza/copiabilita',
  compatibilita' con la verifica crittografica di firma (la chiave pubblica
  ricomposta deve essere quella che verifica la firma sull'artifact);
- la sfida tecnica vera: la chiave pubblica deve essere byte-exact per
  verificare firme — una meta' "product key" corta e leggibile non puo'
  portare entropia sufficiente da sola; le forme possibili (fingerprint
  parziale + lookup, key splitting vero, product key come segreto di
  sblocco simmetrico del download) vanno valutate al design con le
  proprieta' di sicurezza di ciascuna scritte esplicitamente.

## I TRE JOURNAL — scheletro degli scenari end-to-end da scrivere al design

Il piano, quando attivato, si scrive come tre journal narrativi completi —
il percorso reale dell'attore dall'inizio alla fine, ogni passo con cio'
che vede e cio' che il sistema fa:

### JOURNAL 1 — CREARE BRICK
(da scrivere: dalla creazione del progetto alla pubblicazione — keygen,
firma, artifact, formati pacchetto per-linguaggio, canale di pubblicazione)

### JOURNAL 2 — INSTALLARE BRICK
(da scrivere: dal download al censimento — product key, ricomposizione,
verifica firma, enrollment, pagina admin, errori e rigetti)

### JOURNAL 3 — AVVIARE BRICK
(da scrivere: dal boot alla prova runtime — chiavi runtime, volume,
challenge-response, scale-up, riavvii, aggiornamenti)

## RELAZIONI

- `arch-module-certification.md` — il piano gemello attivo: certificazione
  runtime, trust store, chiavi runtime. Questo seed eredita da li':
  algoritmo pinned, chiavi private mai in viaggio, verifica attiva mai
  passiva, dev=prod.
- Il rilascio/bundling oggi non esiste come macchinario: da censire cosa
  c'e' (build immagini, npm/pip publish) quando il piano si attiva.

## VISIONE PACCHETTO — verbatim utente 2026-12-30 (dal round wave-2 certification)

"Quello che mi immaginavo io era di fare un semplicissimo pacchetto zip. Questo pacchetto
zip contiene tutto quello che serve, artefatti gia' buildati e compilati ovviamente, tutto
quello che serve per farlo partire: ci sara' Dockerfile, ci saranno i file readme.md che
servono, i file compilati ovviamente che servono, i file di frontend nella gestione
cartelle e tutto quanto, ci sara' anche il file license della famosa distribuzione, firmato
e controfirmato. Noi siamo la chiave privata nostra a casa nostra per firmarli, siamo
l'autore, ma serve quella pubblica per verificarli."

Contesto ratificato nello stesso round: il brick e' SEMPRE container docker (mai installato
su macchina); l'installazione di un brick passa per engine docker sempre; per sviluppare
serve l'infrastruttura dev ("il banco di prova"); il tool di firma vive dentro il dev-kit,
nessuna distribuzione separata. Il brick-manifest.json firmato (wave-2 certification) sta
DENTRO lo zip e lega la chiave autore ad ogni file dell'albero — zip assembly consuma il
formato, non lo ridefinisce.
