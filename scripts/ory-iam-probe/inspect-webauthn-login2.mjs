const PUB = 'http://localhost:4433';
const j = { Accept: 'application/json' };
const lf = await (await fetch(`${PUB}/self-service/login/browser`, { headers: j, redirect: 'manual' })).json().catch(() => null);
for (const n of (lf?.ui?.nodes ?? [])) {
  const v = typeof n.attributes?.value === 'string' ? n.attributes.value.slice(0, 240) : n.attributes?.value;
  console.log(`${n.group}/${n.attributes?.name ?? n.type} [${n.attributes?.type}] value=${v ?? '(none)'}`);
}
