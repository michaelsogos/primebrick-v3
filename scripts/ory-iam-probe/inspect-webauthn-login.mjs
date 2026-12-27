const PUB = 'http://localhost:4433';
const j = { Accept: 'application/json' };
const lf = await (await fetch(`${PUB}/self-service/login/browser`, { headers: j, redirect: 'manual' })).json().catch(() => null);
console.log('login browser groups:', [...new Set((lf?.ui?.nodes ?? []).map(n => n.group))]);
for (const n of (lf?.ui?.nodes ?? []).filter(n => n.group === 'webauthn')) {
  console.log(JSON.stringify({ name: n.attributes?.name, type: n.attributes?.type, value_shape: typeof n.attributes?.value === 'string' ? n.attributes.value.slice(0, 300) : n.attributes?.value }, null, 1));
}
