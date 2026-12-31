import { destroyEphemeralActor } from './test-auth-actor.mjs';
import { readFileSync, rmSync } from 'node:fs';
const { username } = JSON.parse(readFileSync(new URL('./.browser-actor.json', import.meta.url), 'utf8'));
await destroyEphemeralActor(username);
rmSync(new URL('./.browser-actor.json', import.meta.url), { force: true });
console.log(`attore ${username} distrutto`);
