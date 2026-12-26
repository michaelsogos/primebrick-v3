// Echo upstream — the probe's terminal consumer of the frontier contract.
// Answers every request with the headers exactly as received, so the spec
// and the operator can see WHAT the edge actually forwarded: the frontier
// JWT in place of the user token, never the original credential.

const server = Bun.serve({
  port: 8080,
  hostname: "0.0.0.0",
  fetch(req) {
    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
      headers[key] = value;
    });
    return new Response(
      JSON.stringify(
        {
          method: req.method,
          url: req.url,
          headers,
        },
        null,
        1,
      ),
      { headers: { "content-type": "application/json" } },
    );
  },
});

console.log(`echo upstream listening on ${server.port}`);
