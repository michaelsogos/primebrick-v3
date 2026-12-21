# buildbox — the containerized prod-build machine (arch-dynamic-port-fabric
# R.20, user decision 2026-12-19 opzione 1). The prebuild chain boots the
# brick for db:check, and brick config rows are container-shaped by design —
# the only correct place to run a prod build is INSIDE the infra network.
#
# Toolchain mirrors the host contract: node 24 (engines), pnpm 9.15.9
# (packageManager pinned in the workspace), bun (db:check / standards /
# licensing steps invoke it directly).
#
# Build:  docker build -f primebrick-workspace/scripts/buildbox.Dockerfile -t primebrick-buildbox:dev primebrick-workspace/scripts
FROM node:24-bookworm-slim

# bun — same VERSION as the fleet runtime, but the DEBIAN build: the alpine
# (musl) binary does not execute on this glibc base — measured 2026-12-21
# ("exec: no such file or directory" at runtime). Never copy from alpine here.
COPY --from=oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 /usr/local/bin/bun /usr/local/bin/bun

# pnpm at the workspace-pinned version — corepack is the node-native path.
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

# git: version-sync and licensing steps shell out to it.
RUN apt-get update && apt-get install -y --no-install-recommends git openssh-client ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /ws
