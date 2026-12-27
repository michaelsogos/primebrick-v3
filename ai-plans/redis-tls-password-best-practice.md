# Redis TLS + password best practice

## Status: 🔵 TIC

Decision (Michael, 2026-12-26): PrimeBrick is a premium product; the Redis
best practice is TLS + password everywhere — supplied, BYO default,
development and the Windows Docker stack. No separate "enterprise" tier:
PrimeBrick already is the enterprise version.

## Doctrine

1. TLS + password — best practice default, everywhere.
2. TLS without password — not recommended.
3. No TLS + no password — developers only, strongly discouraged,
   not acceptable for the product. The installer does not offer
   unencrypted Redis connections.
4. mTLS — not supported.

## Verified empirically (2026-12-26, disposable pod on Debian lab)

- TLS + password: PONG.
- TLS + wrong password: WRONGPASS.
- TLS + no password: NOAUTH.
- Plain port: connection refused (port 0, TLS only).
- Redis defaults to mTLS (`tls-auth-clients yes`): must set
  `tls-auth-clients no`, otherwise clients without a client certificate
  are refused. Cloud managed Redis (ElastiCache, Azure, Memorystore,
  Upstash) uses TLS + password/token, not mTLS.

## Current status quo (to fix)

- Baseline compose: `redis-server --appendonly yes`, no password, no TLS.
- SDK default `redis_url`: `redis://redis:6379` (config, not env).
  The SDK client already supports `rediss://` and user/password in URL.
- Casdoor: `redisEndpoint: "redis:6379"` plain. TLS support TESTED
  2026-12-26 against disposable containers on Michael's Windows machine
  (Casdoor 3.118.0 + Redis 8.8.0 TLS-only + requirepass):
  `redisEndpoint=host:6380,100,<password>` fails, connection reset by
  peer, Casdoor falls back to in-memory device store and panics on
  session store. The redisEndpoint format is
  `host:port[,poolSize[,password[,db]]]` — password supported, no TLS
  option. Casdoor cannot talk to a TLS-only Redis today.
- Windows Docker stack: same plain Redis.

## Work split

### Installer side (Muse, this thread)

- [x] BYO Redis screens: host, port, security question
      (TLS + password default / TLS without password not recommended),
      password subordinate. Unencrypted not offered, stated on screen.
- [x] Screenshots of the new screens for Michael's judgment (2026-12-26).
- [x] Real BYO test at protocol level (2026-12-26): installer does
      TLS + AUTH + PING; wrong password stops with "Password not
      correct". Against Michael's Windows Redis via plain rebait proxy
      6380->6379 it fails TLS, as expected: his Redis is still plain.
      Proxy doctrine: PostgreSQL TLS terminated by the lab proxy;
      NATS and Redis are plain rebait only, TLS terminated by the
      service itself.
- [ ] Supplied Redis in run phase: generate password + certificate,
      `tls-auth-clients no`, plain port disabled.
- [ ] Secret placement per env doctrine: the only env var is
      `DATABASE_URL`; everything else lives in PrimeBrick config
      (`config_entries`). The Redis password reaches the bricks inside
      the seeded `redis_url` config value (`rediss://...`), not via
      Kubernetes env. A Kubernetes Secret is only the delivery vehicle
      for the Redis server pod itself (requirepass + TLS cert/key),
      never the bricks' config channel. Seed mechanics at apply time
      still to be designed with Michael.
- [ ] BYO credentials never in installer JSON; they end in the seeded
      config the same way.

### PrimeBrick side (Michael, parallel plan)

- [ ] Baseline compose: Redis TLS + requirepass, certs mounted,
      `tls-auth-clients no`, plain port off.
- [ ] Config seed/default `redis_url` → `rediss://` with password.
- [ ] Casdoor: TLS unsupported (tested 2026-12-26, see above).
      Decision needed from Michael: (a) Casdoor keeps a plain Redis
      port/instance inside the private network only, bricks use TLS;
      (b) Redis serves both plain 6379 (private network, Casdoor) and
      TLS 6380 (bricks/BYO), password on both; (c) drop Redis session
      store for Casdoor (file sessions, single replica).
- [ ] Windows Docker stack aligned to TLS + password.
- [ ] Development workflow: certs/password available locally so dev
      runs the same best practice, no plain fallback.

## Resume point (2026-12-26, end of night)

- Installer BYO Redis security screens implemented locally in
  `installer/src/index.ts` (host/port, security question, password
  subordinate); screenshots still to capture/show Michael tomorrow.
- Next: screenshots, then real BYO protocol test, then continue
  Modules one by one (SeaweedFS S3, Casdoor, ClamAV).
- Michael starts a parallel plan to bring PrimeBrick itself to the
  TLS + password best practice; he will update this plan if needed.
