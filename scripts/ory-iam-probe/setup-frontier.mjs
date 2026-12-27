#!/usr/bin/env node
/**
 * setup-frontier.mjs — idempotent bootstrap of the probe OAuth client in hydra.
 * Dev-only fixed credentials, same class as primebrick_dev — probe assets.
 * Run: node scripts/ory-iam-probe/setup-frontier.mjs
 */

const HYDRA_ADMIN = 'http://localhost:4445';
const CLIENT_ID = 'probe-machine';

const desired = {
  client_id: CLIENT_ID,
  client_secret: 'dev-only-probe-machine-secret',
  client_name: 'Probe machine client (frontier spike)',
  grant_types: ['client_credentials'],
  response_types: ['token'],
  scope: 'probe:echo',
  audience: ['https://probe.primebrick.local/mcp'],
  token_endpoint_auth_method: 'client_secret_post',
};

const existing = await fetch(`${HYDRA_ADMIN}/admin/clients/${CLIENT_ID}`);
if (existing.status === 200) {
  const res = await fetch(`${HYDRA_ADMIN}/admin/clients/${CLIENT_ID}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(desired),
  });
  console.log(`client updated: ${res.status}`);
} else {
  const res = await fetch(`${HYDRA_ADMIN}/admin/clients`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(desired),
  });
  const body = await res.text();
  console.log(`client created: ${res.status} ${res.status >= 400 ? body.slice(0, 200) : ''}`);
}
