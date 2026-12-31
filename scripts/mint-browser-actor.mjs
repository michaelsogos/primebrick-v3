// mint-browser-actor — mints an ephemeral admin and prints creds+json paths
// for a manual/driven browser session. Destroy with destroy-browser-actor.mjs.
import { mintEphemeralAdminActor, loginActor } from './test-auth-actor.mjs';
import { writeFileSync } from 'node:fs';

const actor = await mintEphemeralAdminActor();
const token = await loginActor(actor);
writeFileSync(new URL('./.browser-actor.json', import.meta.url), JSON.stringify({ username: actor.username }, null, 2));
console.log(`USERNAME=${actor.username}`);
console.log(`PASSWORD=${actor.password}`);
console.log(`TOKEN_LEN=${token.length}`);
