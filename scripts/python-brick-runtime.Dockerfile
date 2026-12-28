# python-brick-runtime — the base image every python brick starts FROM
# (deployment model ratified: installer → docker base image
# primebrick/python-brick-runtime with runtime + libs pip — the brick on top
# carries only its own code).
#
# What this image IS: python:3.13-slim + the three published product
# libraries pip-installed from PyPI, exact-pinned. What it is NOT: a brick —
# no service code, no ports, no healthcheck. The brick Dockerfile layers
# src/, db-meta/, fe/ on top.
#
# The pins move with the release train: when the libs publish a new version,
# this file's pins advance in the same governed motion (train-integration
# debt registered in arch-polyglot-python-microservices.md — until then the
# advance is manual and the uat-python spec's truth triangle measures the
# coherence).
#
# Build:  docker build -f primebrick-workspace/scripts/python-brick-runtime.Dockerfile -t primebrick/python-brick-runtime:3.0.1 primebrick-workspace/scripts
FROM python:3.13-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

# NODE_ENV is a platform env var — supplied at image level (the brick images
# inherit it; containers are production-shaped even in dev by doctrine).
ENV NODE_ENV=production

# The product libraries — pip resolves the transitive closure (psycopg,
# nats-py, cryptography, tzdata, openpyxl, redis) from the packages' own
# declared dependencies. Exact pins mirroring the published release: the
# image is the physical proof that `pip install primebrick-sdk` suffices —
# the open-source promise, enforced at construction.
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install \
      "primebrick-core==3.0.1" \
      "primebrick-dal==3.0.1" \
      "primebrick-sdk==3.0.1"

# Enforcement at construction: a base image whose libraries do not import
# must never exist — the build dies here, never the brick boot. redis is
# probed explicitly: it is the transitive dependency an author hits first
# on the FLE boot wiring (the missing-declaration class must never regress).
RUN python -c "import primebrick_core, primebrick_dal, primebrick_sdk, redis; print('python-brick-runtime OK')"
