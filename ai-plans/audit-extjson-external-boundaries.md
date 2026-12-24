# Audit ext-json external boundaries — bigint hydration traps

> Lane: rs-lane (branch feature/rs-lane). Opened 2026-12-24.
> Trigger: incidente passkey login (expires_in bigint × 1000) — l'utente
> ratifica verifica approfondita ED EMPIRICA della classe intera.
> Scope: ogni sito dove `extJsonParse` idrata payload di sistemi ESTERNI,
> più ogni consumo non coercitato di interi idratati in aritmetica /
> serializzazione plain / API number-only.

## Doc receipts (letti questa sessione)

- `primebrick-v3-sdk/docs/dev-guide/ext-json.mdx:40` — "every integer is
  bigint, every float is number" — anche gli interi piccoli (non solo >2^53)
- `ext-json.mdx:100-103` — asimmetria by-design: number integer del sender
  diventa bigint al receiver — vale ANCHE per payload di sistemi esterni
  che bigint non conoscono affatto (Casdoor: 3600 number → bigint nostro)
- `ext-json.mdx:109-112` — la dottrina ratificata: "Coerce at the consumption
  boundary, never weaken the codec" — il fix login è la forma sanctionata
- `ext-json.mdx:13-15` — raw JSON.parse banned tranne boundary esterni
  dichiarati in allowPaths — i boundary esterni legittimi ESISTONO come
  categoria governed
- `ext-json.mdx:46-55` — extJsonParse è strict 3-stage: validate/materialize/
  restore — il restore converte OGNI numero intero in bigint
- `ext-json.mdx:161-163` — NATS usa ext-json internamente: il mesh interno
  è simmetrico per costruzione — il perimetro del rischio è FUORI dal mesh

## Frame dell'audit (ipotesi da verificare empiricamente)

Il mesh interno (NATS/HTTP inter-servizi) è simmetrico: bigint entra, bigint
esce, la coercizione è responsabilità del consumatore secondo dottrina.
I boundary ESTERNI sono asimmetrici: il sistema terzo (Casdoor, provider
mail, API AI, S3, webhook inbound, risposte OAuth) emette interi pensandoli
number; il nostro parse li idrata bigint; ogni consumo non coercitato è una
mina latente. CLASSI DI MINA:
  M1 aritmetica mista bigint×number (TypeError — il crash login)
  M2 JSON.stringify plain su oggetto contenente bigint (TypeError)
  M3 API number-only: new Date(x), Math.*, zod z.number() (TypeError/fail)
  M4 passthrough verso FE che si aspetta number (corruzione silenziosa? —
     NO: il serializer ext-json simmetrico li gestisce — verifica empirica)

## census-closure (in corso — popolato durante il censimento)

fonti lette: ext-json.mdx integrale (doc canonico). Segue censimento siti.
