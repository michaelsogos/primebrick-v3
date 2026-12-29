# IAM — MCP OAuth facade migration OFF casdoor (seed plan)

> Seed creato 2026-12-29 per direttiva utente testuale: "lo facciamo dopo ma
> aggiungi le evidenze nel suo piano per non perderle" (risposta Q3 TIC R3).
> Questo piano NON e' in esecuzione — e' il contenitore delle evidenze per la
> wave dedicata che verra'. Non iniziare lavoro da qui senza TIC proprio.

## Perche' questo piano esiste

Il facade OAuth che serve i client MCP (claude.ai e simili) vive in Lancelot
ma il suo token endpoint e' ancora cablato su **casdoor** — la migrazione a
ory non l'ha mai toccato. Funziona oggi solo perche' casdoor e' ancora vivo
in coesistenza nel dev estate. Quando casdoor morira', questo facade morira'
con lui se non migrato. E' superficie di migrazione reale, non debito
teorico.

## Evidenze censite (perimetro: lane iam, 2026-12-29)

### Il coupling misurato

- `lancelot/src/controllers/http/mcp/oauth-public.routes.ts` (556 righe):
  - :261 — il token endpoint fa proxy del grant a
    `${cfg.idp_endpoint}/api/login/oauth/access_token` (casdoor)
  - :294-306 — le credenziali usate sono `cfg.oidc.client_id/client_secret`
    casdoor, sia per authorization_code che per refresh_token grant
  - :281 — la transazione di autorizzazione e' legata al client MCP
  - :220-221 — traffic keying per client_id da body/query
- Il facade implementa oggi: dynamic client registration (DCR), authorize,
  token proxy, consent flow con schermata propria (esiste gia' il consent
  screen per user-delegation MCP — verificato in sessione census).

### Vincoli di spec che la migrazione deve assorbire (web, ultimi 6 mesi)

- **MCP spec 2025-11-25** (corrente): i client MCP DEVONO implementare RFC
  8707 Resource Indicators; i server DEVONO validare che il token sia emesso
  per loro come audience — la validazione audience non e' opzionale.
- **SEP-1046 Final (2025-07-23)**: client credentials flow per
  machine-to-machine MCP — JWT assertions RFC 7523 raccomandate, client
  secrets ammessi; i client M2M sono PRE-REGISTRATI out-of-band, il DCR NON
  si usa in quel flusso (contrasto col flusso user-delegated dove DCR resta).
- **R-IAM-7** (ratificato 2026-12-26 nel piano iam-ory-replaces-casdoor):
  audience injection al consent-accept + enforcement audience-resource
  intrinseco in Lancelot — MAI implementato (misurato: nessuna traccia in
  middleware/superficie MCP). R3 implementa l'enforcement per il piano
  generale; la parte injection-al-consent e' di QUESTO piano.

### Fatti di piattaforma rilevanti

- hydra supporta sia client_secret che private_key_jwt con jwks/jwks_uri
  (misurato live 2026-12-29) — nessun limite idp per la migrazione.
- hydra client model: metadata libero, audience per-client,
  token_endpoint_auth_method per-client.
- Il piano macchina R3 (gemello, in esecuzione): identita' machine in
  `machine_profiles`, credenziali client_credentials hydra — i client MCP
  machine-pure ricadono li'; QUESTO piano copre il facade utente-delegato
  piu' la superficie OAuth pubblica.

## Scope previsionale (da raffinare in TIC proprio)

DENTRO: token endpoint su hydra · authorize/consent contro hydra · audience
injection al consent-accept (R-IAM-7) · DCR verso hydra per client
user-delegated · migration path dei client registrati esistenti · retirement
del proxy casdoor.
FUORI: il piano macchina (e' R3) · il piano webhook static-key (resta kay).

## Stato: SEED — nessun task attivo
