# glitchtip-translator

OTLP/JSON logs → Sentry-envelope bridge. The single infrastructure point where
the vendor shape exists — bricks emit standard OTel logs only (ratified
constraint: zero vendor coupling in application code).

## What it does

The otel-collector pipeline `logs/glitchtip` (severity >= 17 filtered) exports
to this service with `encoding: json`. Every error-class log record becomes a
Sentry envelope posted to GlitchTip `/api/1/envelope/` — which is what makes
errors aggregate into **Issues** (grouping, counts, regression workflow)
instead of flat rows in the org logs view.

## Deploy (from Windows workstation)

```
scp translator.py k8s.yaml deploy.sh pb-srv:prime-infra-observability/glitchtip-translator/
ssh pb-srv "cd ~/prime-infra-observability/glitchtip-translator && sed -i 's/\r$//' deploy.sh k8s.yaml translator.py && bash deploy.sh"
```

NOTE: the `sed -i 's/\r$//'` step is mandatory when copying from Windows —
the repo checkout carries CRLF endings and bash chokes on them. The python
and yaml parsers tolerate CRLF but the deploy script does not.

The deploy script: ships the source as configmap `glitchtip-translator-src`,
applies Deployment+Service, backs up the collector configmap to
`~/otel-collector-config.bak-<timestamp>`, repoints exporter
`otlphttp/glitchtip` at the translator, restarts the collector.

## Rollback

```
ssh pb-srv
export KUBECONFIG=$HOME/.kube/config
kubectl apply -f ~/otel-collector-config.bak-<timestamp>   # pre-repoint config
kubectl rollout restart deployment/otel-collector -n prime-infra-observability
# optionally: kubectl delete -f k8s.yaml
```

## Verification

`node --test primebrick-workspace/scripts/glitchtip-issues-e2e-proof.test.mjs`
— fires a genuine error in bedivere and asserts the aggregated Issue, the
intact exception, the trace correlation tags, and the OpenObserve regression.

Operational health: `kubectl logs -l app=glitchtip-translator` — every batch
lines as `batch: N envelopes posted, M failed`; `/healthz` exposes counters.
