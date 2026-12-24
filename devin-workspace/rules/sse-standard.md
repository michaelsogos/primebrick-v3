# Devin Rule: SSE (Server-Sent Events) Standard

## Trigger
- Applies whenever an AI agent creates or modifies SSE endpoints, SSE clients,
  or event-streaming infrastructure across any Primebrick repo (BE, FE, SDK).

## Architecture

SSE replaces polling for data that changes event-driven. The flow is:

```
Microservice → NATS → BE (all instances) → local SseEventBus → SSE clients
```

- **NATS** is the fanout mechanism for multi-instance BE deployments.
- **Redis pubsub is NOT used** for SSE — Redis is cache-only in Primebrick.
- **SSE endpoints default to the BE** — it is the public attack surface.
  A microservice MAY expose SSE only as a documented, justified exception
  (e.g. the `ai` service's chat token stream). The rule is **no SSE abuse**,
  not an SSE ban: streaming belongs where the data lives when proxying it
  through the BE would add latency without adding safety.
- The **SDK** provides `createSseWriter`, `createSseEventBus`, and
  `bridgeNatsToSse` (in `@primebrick/sdk` `src/sse/`).

## BE rules

### URL convention
```
GET /api/v1/<module>/<resource>/events
```
Each SSE endpoint is specific to a resource. There is no generic event hub.

### Auth and RBAC
Reuse the same middleware as regular REST endpoints: `rbacHandler([Permission.X])`.
Cookie-based auth (`credentials: 'include'`) works with SSE.

### Response headers
Use `createSseWriter(res)` from `@primebrick/sdk` — it sets the correct headers:
- `Content-Type: text/event-stream; charset=utf-8`
- `Cache-Control: no-cache, no-transform`
- `Connection: keep-alive`
- `X-Accel-Buffering: no`
- `X-Content-Type-Options: nosniff`

### Event format (W3C EventSource)
```
id: <event-id>
event: <event-type>
data: <json-single-line>

```
- `id`: Unique, deterministic where possible. Used for `Last-Event-ID` on reconnect.
- `event`: Type in dot notation (e.g. `service.heartbeat`, `snapshot`).
- `data`: Single-line JSON via `extJsonStringify` (BigInt-safe).

### Snapshot on connect
Immediately after connection, send a `snapshot` event with the current state.

### Keep-alive (liveness tick)
For streams backing a TTL'd resource, the keep-alive tick IS the liveness
mechanism (it refreshes the TTL server-side — no client heartbeat needed
while the stream is open). Approved TTL → keep-alive scales:

| Resource TTL | Keep-alive tick |
|--------------|-----------------|
| 30s | 20s |
| 60s | 45s |

Any other scale requires explicit owner approval. Streams with no TTL-backed
state (pure fanout) use a 15s transport keep-alive: `writer.comment("keep-alive")`.

### Connection lifecycle
1. Connect: auth → `createSseWriter` → send `snapshot` → subscribe to bus
2. Stream: forward bus events + keep-alive per the approved scale
3. Disconnect (`req.on('close')`): unsubscribe, clear keep-alive, close writer
4. Graceful shutdown (SIGTERM): emit `error` event with `{ type: "server_shutdown" }`,
   close all connections, close bus

### Server timeout
Set `server.timeout = 300_000` (5 minutes). This is a socket inactivity timeout
that resets on every `res.write()`. Active SSE connections with keep-alive
never hit it. **Never set `server.timeout = 0`** — zombie accumulation.

## FE rules

### Client library
Use `@microsoft/fetch-event-source` (NOT native `EventSource`) for control over
reconnection, backoff, and headers (cookies via `credentials: 'include'`).

### SSE connection utility
Use `createSseConnection()` from `$lib/sse/create-sse-connection.ts`:
- Exponential backoff: 1s → 2s → 4s → 8s → 16s → 30s (cap)
- Visibility-aware: pauses when tab is hidden, resumes when visible
- Cookie auth: `credentials: 'include'`

### Deserialization
The FE MUST use `extJsonParse()` (from `$lib/api-ext`) to parse SSE event data
— never native `JSON.parse()`. This preserves BigInt values across the wire.
Use `parseSseData()` from `$lib/sse/create-sse-connection.ts`.

### SvelteKit hooks.server.ts
SSE endpoints (paths ending in `/events`) must be streamed without buffering.
The `hooks.server.ts` proxy detects `/events` paths and pipes the upstream
response body through as a `ReadableStream`.

### Vite proxy config
The Vite dev proxy must set `timeout: 0` and `proxyTimeout: 0` for `/api` to
prevent the proxy from closing idle SSE connections during development.

## Forbidden
- ❌ Using native `EventSource` (no custom headers, no credentials)
- ❌ Using `JSON.parse()` for SSE event data (loses BigInt precision)
- ❌ Using Redis pubsub for SSE fanout (NATS is the backbone)
- ❌ Exposing SSE endpoints on microservices without a documented
  justification (default: BE only — the `ai` chat stream is the current
  documented exception)
- ❌ Setting `server.timeout = 0` (zombie connections)
- ❌ Buffering SSE responses in `hooks.server.ts` (must stream)
- ❌ Creating a generic event hub endpoint (per-resource endpoints only)

## Enforcement
- AI agent MUST use `createSseWriter` from `@primebrick/sdk` for BE SSE endpoints.
- AI agent MUST use `createSseConnection` from `$lib/sse/create-sse-connection.ts`
  for FE SSE clients.
- AI agent MUST use `parseSseData` (extJsonParse) for SSE event deserialization.
- AI agent MUST send a `snapshot` event on SSE connect.
- AI agent MUST implement keep-alive at the approved scale (see table above)
  and cleanup on disconnect.
- AI agent MUST NOT introduce new TTL→keep-alive scales without explicit
  owner approval.
- AI agent MUST set `server.timeout = 300_000` when SSE endpoints are present.
- AI agent MUST stream SSE responses in `hooks.server.ts` (no buffering).
