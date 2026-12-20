import assert from "node:assert/strict";
const base = (process.argv[2] || "http://127.0.0.1:3101").replace(/\/$/, "");
const get = path => fetch(base + path, { signal: AbortSignal.timeout(15000) });
const health = await get("/api/health");
assert.equal(health.status, 200);
assert.deepEqual(await health.json(), { status: "ok", bookingMode: "demo" });
for (const path of ["/", "/servicios", "/novias", "/contacto"]) {
  const response = await get(path);
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.ok(response.headers.get("content-security-policy"));
}
const catalog = await (await get("/api/catalog")).json();
assert.equal(catalog.demo, true);
assert.equal(catalog.services.length, 57);
assert.ok(catalog.services.every(service => service.category !== "unas"));
const blocked = await fetch(base + "/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
assert.equal(blocked.status, 503);
console.log("Production smoke test passed: pages, headers, database health and demo booking guard.");
