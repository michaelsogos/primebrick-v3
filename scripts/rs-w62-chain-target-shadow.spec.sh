#!/usr/bin/env bash
# rs-w62-chain-target-shadow.spec.sh — the definitive spec of the surgical fix.
# End-user outcome: the lane agent runs the library chains WITHOUT writing
# build artifacts through the virtiofs wall onto the Windows filesystem.
# RED before implementation, GREEN after — executed in-session both times.
set -u
PASS=0; FAIL=0
ok()  { PASS=$((PASS+1)); echo "  PASS $1"; }
bad() { FAIL=$((FAIL+1)); echo "  FAIL $1"; }

RS=/mnt/host/d/git/primebrick/_lanes/rs
# host-side mirror for filesystem assertions when run in git-bash:
HOST_RS="${HOST_RS:-/d/git/primebrick/_lanes/rs}"
[ -d "$HOST_RS" ] || HOST_RS="$RS"

echo "R1 — governed container entrypoint exists per lib repo and AGENTS.md points to it"
for repo in primebrick-v3-core-rs primebrick-v3-dal-rs primebrick-v3-sdk-rs; do
  if [ -f "$HOST_RS/$repo/scripts/chain-container.sh" ]; then ok "$repo chain-container.sh exists"; else bad "$repo chain-container.sh MISSING"; fi
  if grep -q "chain-container.sh" "$HOST_RS/$repo/AGENTS.md" 2>/dev/null; then ok "$repo AGENTS.md documents the governed entrypoint"; else bad "$repo AGENTS.md still documents the raw unshadowed invocation"; fi
done

echo "R2 — chain.sh enforces a native target outside the repo tree when in-container"
for repo in primebrick-v3-core-rs primebrick-v3-dal-rs primebrick-v3-sdk-rs; do
  if grep -q "CARGO_TARGET_DIR" "$HOST_RS/$repo/scripts/chain.sh" 2>/dev/null; then ok "$repo chain.sh enforces CARGO_TARGET_DIR"; else bad "$repo chain.sh leaves target in the repo tree"; fi
done

echo "R3 — host-tree artifact dirs carry ZERO build files (the end-user outcome)"
total=0
for repo in primebrick-v3-core-rs primebrick-v3-dal-rs primebrick-v3-sdk-rs; do
  n=$(find "$HOST_RS/$repo/target" -type f 2>/dev/null | wc -l)
  total=$((total+n))
  if [ "$n" -eq 0 ]; then ok "$repo host target empty (0 files)"; else bad "$repo host target carries $n artifact files on the Windows fs"; fi
done

echo
echo "═══ $PASS PASS, $FAIL FAIL"
[ "$FAIL" -eq 0 ]
