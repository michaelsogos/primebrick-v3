// nimue-embedding-health.spec.mjs — contratto end-user della cura glibc di nimue.
//
// La ferita (misurata 2026-12-30): nimue e' l'UNICO brick flotta con una
// dipendenza nativa glibc-only (@huggingface/transformers → onnxruntime-node,
// censimento fleet-wide in arch-compliance-center-document-generation.md) e
// onnxruntime-node non pubblica prebuild musl — su oven/bun:alpine l'addon
// non si carica per costruzione. Risultato end-user: la ricerca semantica
// dei documenti e' morta (embedding pipeline in errore continuo, ingestion
// "0 chunks embedded") e il container e' unhealthy per la piattaforma.
//
// Verita' end-user misurate qui — mai il meccanismo:
//   N1 il container nimue e' healthy per il segnale di salute della piattaforma
//   N2 zero errori glibc nei log freschi dal boot corrente
//   N3 la ricerca semantica documenti risponde 200 — la pipeline onnx esegue
//      (embeddare la query e' il carico vero: un 200 prova il caricamento
//      dell'addon e l'inferenza, mai solo la rotta)
import { test, describe } from 'bun:test';
import assert from 'node:assert';
import { loginActor } from './test-auth-actor.mjs';

const GW = process.env.BE_BASE_URL ?? 'http://127.0.0.1:3001';

function dockerExec(args) {
  const r = Bun.spawnSync({ cmd: ['docker', ...args], stdout: 'pipe', stderr: 'pipe' });
  return { code: r.exitCode, out: r.stdout.toString().trim(), err: r.stderr.toString().trim() };
}

async function api(path, { cookie, method = 'GET', body } = {}) {
  const res = await fetch(`${GW}${path}`, {
    method,
    headers: { 'content-type': 'application/json', cookie },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: await res.json().catch(() => null) };
}

describe('nimue-embedding-health — la ricerca semantica documenti vive', () => {
  test('N1 — il container nimue e' + "'" + ' healthy per il segnale della piattaforma', () => {
    const r = dockerExec(['inspect', 'nimue', '--format', '{{.State.Health.Status}}']);
    assert.equal(r.code, 0, `docker inspect fallito: ${r.err.slice(0, 120)}`);
    assert.equal(r.out, 'healthy',
      `nimue health status: ${r.out} — l'embedding pipeline muore su musl per costruzione ` +
      `(onnxruntime-node non ha prebuild musl): la cura e' la base glibc digest-pin dottrinale`);
  });

  test('N2 — zero errori glibc nei log dal boot corrente', () => {
    // --since 0h non esiste in docker logs: si misura il timestamp di avvio
    // e si contano le righe glibc successive — finestra del boot corrente.
    const started = dockerExec(['inspect', 'nimue', '--format', '{{.State.StartedAt}}']).out;
    const logs = dockerExec(['logs', 'nimue', '--since', started, '--tail', '4000']);
    const glibcLines = (logs.out + logs.err).split('\n').filter((l) => l.includes('linked against glibc'));
    assert.equal(glibcLines.length, 0,
      `${glibcLines.length} errori glibc dal boot ${started} — l'addon onnxruntime ancora non si carica`);
  });

  test('N3 — la ricerca semantica documenti esegue (200, mai 5xx)', { timeout: 120_000 }, async () => {
    const username = process.env.P11_ACTOR_USERNAME;
    const password = process.env.P11_ACTOR_PASSWORD;
    assert.ok(username && password, 'P11_ACTOR_USERNAME/PASSWORD richiesti (attore pooled)');
    const cookie = await loginActor({ username, password });
    const res = await api('/svc/nimue/api/v1/actions/ai_docs_search', {
      cookie, method: 'POST', body: { query: 'translation integrity', limit: 3 },
    });
    assert.equal(res.status, 200,
      `ai_docs_search → HTTP ${res.status} — la ricerca semantica non esegue: ` +
      `embeddare la query richiede onnxruntime, che non si carica su musl`);
    assert.ok(res.json && typeof res.json === 'object', 'risposta search non JSON — contratto rotto');
  });
});
