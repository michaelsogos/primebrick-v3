// attack driver minimo per GREEN emissione SIEM — gesti reali dell'attaccante
// attraverso il gateway: spraying (6 username distinti, stesso IP marcatore TEST-NET)
const BE = "http://localhost:3001";
const TS = Date.now().toString(36);
const SPRAY_IP = "198.51.100.80";
const users = Array.from({ length: 6 }, (_, i) => `siemgreen4-${TS}-${i + 1}`);
console.log("[attack] spraying 6 username distinti da", SPRAY_IP);
for (const u of users) {
  const res = await fetch(`${BE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": SPRAY_IP, "user-agent": "siemgreen4-driver/1.0" },
    body: JSON.stringify({ username: u, password: `wrong-${TS}` }),
  });
  console.log(`[attack] ${u}: ${res.status}`);
  await new Promise((r) => setTimeout(r, 400));
}
console.log("[attack] done — marker:", `siemgreen4-${TS}`);
