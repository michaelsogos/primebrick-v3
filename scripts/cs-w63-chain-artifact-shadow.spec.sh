#!/usr/bin/env bash
# cs-w63-chain-artifact-shadow.spec.sh — the definitive spec of the artifact-shadow wave.
# End-user outcome: the lane agent runs the cs library chains WITHOUT writing
# build artifacts through the virtiofs wall onto the Windows filesystem.
# Mirror of rs-w62-chain-target-shadow.spec.sh adapted to the dotnet shape:
# obj/bin are per-project scattered (never one target/), redirected via
# UseArtifactsOutput conditioned on CS_ARTIFACTS_ROOT.
# RED before implementation, GREEN after — executed in-session both times.
set -u
PASS=0; FAIL=0
ok()  { PASS=$((PASS+1)); echo "  PASS $1"; }
bad() { FAIL=$((FAIL+1)); echo "  FAIL $1"; }

HOST_CS="${HOST_CS:-/d/git/primebrick/_lanes/cs}"
[ -d "$HOST_CS" ] || HOST_CS="D:/git/primebrick/_lanes/cs"

CHAIN_REPOS="primebrick-v3-core-cs primebrick-v3-dal-cs primebrick-v3-sdk-cs"
ALL_REPOS="primebrick-decimal-cs primebrick-v3-core-cs primebrick-v3-dal-cs primebrick-v3-sdk-cs"

echo "R1 — governed container entrypoint exists per chain repo and AGENTS.md points to it"
for repo in $CHAIN_REPOS; do
  if [ -f "$HOST_CS/$repo/scripts/chain-container.sh" ]; then ok "$repo chain-container.sh exists"; else bad "$repo chain-container.sh MISSING"; fi
  if grep -q "chain-container.sh" "$HOST_CS/$repo/AGENTS.md" 2>/dev/null; then ok "$repo AGENTS.md documents the governed entrypoint"; else bad "$repo AGENTS.md still documents the raw unshadowed invocation"; fi
done

echo "R2 — chain.sh enforces a native artifacts root outside the repo tree when in-container"
for repo in $CHAIN_REPOS; do
  if grep -q "CS_ARTIFACTS_ROOT" "$HOST_CS/$repo/scripts/chain.sh" 2>/dev/null; then ok "$repo chain.sh enforces CS_ARTIFACTS_ROOT"; else bad "$repo chain.sh leaves obj/bin in the repo tree"; fi
done

echo "R2b — Directory.Build.props carries the conditioned redirection in ALL FOUR repos (cross-repo ProjectReference coherence)"
for repo in $ALL_REPOS; do
  if grep -q "CS_ARTIFACTS_ROOT" "$HOST_CS/$repo/Directory.Build.props" 2>/dev/null && grep -q "UseArtifactsOutput" "$HOST_CS/$repo/Directory.Build.props" 2>/dev/null; then ok "$repo props redirect conditioned on CS_ARTIFACTS_ROOT"; else bad "$repo props lack the conditioned redirection — the perimeter leaks through ProjectReference"; fi
done

echo "R3 — host-tree artifact dirs carry ZERO build files after a chain run (the end-user outcome)"
total=0
for repo in $ALL_REPOS; do
  n=$(find "$HOST_CS/$repo" -type f \( -path "*/obj/*" -o -path "*/bin/*" \) ! -name "*.cs" 2>/dev/null | wc -l)
  total=$((total+n))
  if [ "$n" -eq 0 ]; then ok "$repo host obj/bin empty (0 artifact files)"; else bad "$repo host tree carries $n artifact files on the Windows fs"; fi
done

echo "R4 — positive evidence: the named volume physically carries the redirected artifacts (anti-vacuity)"
vn=$(MSYS_NO_PATHCONV=1 docker run --rm -v primebrick-cs-chain-artifacts:/cs-artifacts primebrick-v3-dal-cs:dev sh -c 'find /cs-artifacts -type f 2>/dev/null | wc -l' 2>/dev/null || echo 0)
if [ "${vn:-0}" -gt 100 ]; then ok "volume carries $vn artifact files — the redirection physically happened"; else bad "volume carries ${vn:-0} files — either no chain ran through the wrapper or the redirection is vacuous"; fi

echo
echo "═══ $PASS PASS, $FAIL FAIL"
[ "$FAIL" -eq 0 ]
