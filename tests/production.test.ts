import assert from "node:assert/strict";
import test from "node:test";
import { bookingOriginAllowed, bookingRateLimit } from "../src/lib/request-security";
import { validateProductionEnvironment } from "../src/lib/production-env";

test("production requires a public HTTPS origin and refuses incomplete live booking settings", () => {
  const env: NodeJS.ProcessEnv = { NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://balam.example.com", BOOKINGS_ENABLED: "false" };
  assert.doesNotThrow(() => validateProductionEnvironment(env, false));
  for (const site of ["", "http://balam.example.com", "https://user:secret@balam.example.com", "https://balam.example.com/path", "https://balam.example.com?key=value"])
    assert.throws(() => validateProductionEnvironment({ ...env, NEXT_PUBLIC_SITE_URL: site }, false));
  assert.throws(() => validateProductionEnvironment({ ...env, BOOKINGS_ENABLED: "yes" }, false));
  assert.throws(() => validateProductionEnvironment({ ...env, BOOKINGS_ENABLED: "true" }, false));
  assert.throws(() => validateProductionEnvironment({ ...env, BOOKINGS_ENABLED: "true" }, true));
  assert.doesNotThrow(() => validateProductionEnvironment({ ...env, BOOKINGS_ENABLED: "true", SMTP_HOST: "smtp.example.com", SMTP_FROM: "BALAM <booking@example.com>" }, true));
});

test("booking origin uses the public domain behind Docker rather than the internal URL or spoofed headers", () => {
  const request = (origin?: string) => new Request("http://app:3000/api/bookings", { headers: { ...(origin ? { origin } : {}), "x-forwarded-host": "evil.example", host: "evil.example" } });
  assert.equal(bookingOriginAllowed(request("https://balam.example.com"), "https://balam.example.com", true), true);
  assert.equal(bookingOriginAllowed(request("https://evil.example"), "https://balam.example.com", true), false);
  assert.equal(bookingOriginAllowed(request(), "https://balam.example.com", true), false);
  assert.equal(bookingOriginAllowed(request(), undefined, false), true);
});

test("booking throttle blocks repeated attempts, isolates clients and expires its window", () => {
  const request = (ip: string) => new Request("http://app:3000/api/bookings", { headers: { "x-forwarded-for": ip } });
  for (let index = 0; index < 10; index++) assert.equal(bookingRateLimit(request("192.0.2.1"), 1000).allowed, true);
  assert.equal(bookingRateLimit(request("192.0.2.1"), 1001).allowed, false);
  assert.equal(bookingRateLimit(request("192.0.2.2"), 1001).allowed, true);
  assert.equal(bookingRateLimit(request("192.0.2.1"), 601001).allowed, true);
});
