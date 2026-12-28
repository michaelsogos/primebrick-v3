#!/bin/sh
# dmz-proxy entrypoint — certs are born here, never in git, never on host.
# First boot mints the self-signed pair into the named volume; restarts
# reuse it (volume persistence), so clients see a stable certificate.
set -e
if [ ! -s /certs/key.pem ] || [ ! -s /certs/cert.pem ]; then
  openssl req -x509 -newkey rsa:2048 -nodes     -keyout /certs/key.pem -out /certs/cert.pem     -days 3650 -subj "/CN=primebrick-dmz-proxy"
fi
exec bun /app/proxy.js
