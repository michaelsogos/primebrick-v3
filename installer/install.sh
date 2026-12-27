#!/bin/sh
# PrimeBrick installer bootstrap — Linux + macOS.
# Usage: curl -fsSL https://primebrick.dev/install.sh | sh
set -eu
REPO="michaelsogos/primebrick-v3"
OS="$(uname -s)"
ARCH="$(uname -m)"
case "$OS" in
  Linux) os="linux" ;;
  Darwin) os="darwin" ;;
  *) echo "Unsupported OS: $OS" >&2; exit 1 ;;
esac
case "$ARCH" in
  x86_64|amd64) arch="x64" ;;
  arm64|aarch64) arch="arm64" ;;
  *) echo "Unsupported architecture: $ARCH" >&2; exit 1 ;;
esac
ASSET="primebrick-installer-${os}-${arch}"
URL="https://github.com/${REPO}/releases/latest/download/${ASSET}"
TMP="$(mktemp -d)"
echo "Downloading ${ASSET}..."
curl -fL --progress-bar "$URL" -o "$TMP/primebrick-installer"
chmod +x "$TMP/primebrick-installer"
exec "$TMP/primebrick-installer" "$@"
