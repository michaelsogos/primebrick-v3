# dmz-proxy — the DMZ publication point of the dev-machine-as-production
# simulation (arch-prime-infra.md; doctrine iam-ory plan: PERMANENT
# infrastructure, topological role). Image-carried code, zero host mounts:
# the proxy script is baked in, certificates are self-generated at first
# boot into the named volume — never committed, never host-mounted.
FROM oven/bun:1.5.0-alpine@sha256:7e147893b5d516a55e86dddb9e2613c9ff255533f43d88ae870f5fc86e897645

# openssl is needed ONLY at first boot to mint the self-signed pair into the
# certs volume — doctrine: encrypted channel, no CA verification, self-signed
# accepted by construction (iam-ory mesh TLS posture, ratified verbatim).
RUN apk add --no-cache openssl

WORKDIR /app
COPY proxy.js /app/proxy.js
COPY entrypoint.sh /app/entrypoint.sh

ENTRYPOINT ["/bin/sh", "/app/entrypoint.sh"]
