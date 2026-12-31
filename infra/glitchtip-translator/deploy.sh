#!/usr/bin/env bash
# glitchtip-translator deploy — run ON the obs server (pb-srv) or via ssh.
# 1. ships the python source as a configmap (never baked into an image —
#    the stock python image needs no build pipeline)
# 2. applies deployment+service
# 3. repoints the collector exporter (otlphttp/glitchtip) at the translator
#    with encoding: json — the step that activates the translation path
#
# Rollback: kubectl apply the collector configmap backup created in step 3
# and restart the collector deployment.
set -euo pipefail
export KUBECONFIG="${KUBECONFIG:-$HOME/.kube/config}"
NS=prime-infra-observability
cd "$(dirname "$0")"

kubectl create configmap glitchtip-translator-src \
  --from-file=translator.py=translator.py \
  -n "$NS" --dry-run=client -o yaml | kubectl apply -f -

kubectl apply -f k8s.yaml

echo "── waiting for translator rollout"
kubectl rollout status deployment/glitchtip-translator -n "$NS" --timeout=90s

BACKUP="$HOME/otel-collector-config.bak-$(date +%Y%m%d-%H%M%S)"
echo "── repointing collector exporter (backup at $BACKUP)"
kubectl get cm otel-collector-config -n "$NS" -o yaml > "$BACKUP"
kubectl get cm otel-collector-config -n "$NS" -o json \
  | python3 -c "
import json, sys
cm = json.load(sys.stdin)
cfg = cm['data']['config.yaml']
old = '  otlphttp/glitchtip:\n    endpoint: http://glitchtip-web.prime-infra-observability.svc.cluster.local\n    headers:\n      X-Sentry-Auth: \"Sentry sentry_version=7, sentry_key=c0558dfcfccc4d5f90e88f2699f6c404\"'
new = '  otlphttp/glitchtip:\n    encoding: json\n    endpoint: http://glitchtip-translator.prime-infra-observability.svc.cluster.local:8080'
assert old in cfg, 'collector config shape unexpected — aborting without changes'
cm['data']['config.yaml'] = cfg.replace(old, new)
json.dump(cm, sys.stdout)
" | kubectl apply -f -

echo "── restarting collector to pick up the repointed exporter"
kubectl rollout restart deployment/otel-collector -n "$NS"
kubectl rollout status deployment/otel-collector -n "$NS" --timeout=120s
echo "DEPLOY-OK"
