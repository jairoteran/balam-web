import assert from "node:assert/strict";
import test from "node:test";
import { cleanPageLocation, readAnalyticsChoice } from "../src/lib/analytics";
import { pageMetadata, publicPaths } from "../src/lib/seo";
import { bookingRequestSchema } from "../src/lib/booking-validation";
import { PRIVACY_NOTICE_VERSION } from "../src/lib/legal-version";

test("analytics preference accepts only explicit choices and strips potentially personal URL data", () => {
  assert.equal(readAnalyticsChoice(""), null);
  assert.equal(readAnalyticsChoice("balam_analytics_v1=maybe"), null);
  assert.equal(readAnalyticsChoice("other=1; balam_analytics_v1=denied"), "denied");
  assert.equal(readAnalyticsChoice("balam_analytics_v1=granted"), "granted");
  assert.equal(cleanPageLocation("https://balam.example.com", "/servicios?buscar=persona@example.com#reserva"), "https://balam.example.com/servicios");
});
test("SEO public URLs are unique and exclude drafts, thank-you, legacy and disabled categories", () => {
  assert.equal(publicPaths.length, new Set(publicPaths).size);
  for (const path of ["/gracias", "/privacidad", "/esencia", "/servicios/unas"]) assert.equal(publicPaths.includes(path), false);
  const metadata = pageMetadata("Servicios", "Cuidados de BALAM en Ambato.", "/servicios");
  assert.equal(metadata.title, "Servicios");
  assert.equal(metadata.alternates?.canonical, "/servicios");
});
test("booking validation rejects filled spam traps and punctuation-only phone numbers", () => {
  const request = { requestId: "4d41e833-9d71-4846-8f2b-926ff82b4aec", serviceId: "faciales-limpieza-facial-profunda", professionalId: "prueba", date: "2026-12-14", time: "10:00", name: "Persona ficticia", phone: "+593 999999999", email: "  PRUEBA@example.com ", privacyAcknowledged: true, privacyNoticeVersion: PRIVACY_NOTICE_VERSION };
  const valid = bookingRequestSchema.safeParse(request);
  assert.ok(valid.success);
  assert.equal(valid.data.email, "prueba@example.com");
  assert.equal(bookingRequestSchema.safeParse({ ...request, website: "https://spam.invalid" }).success, false);
  assert.equal(bookingRequestSchema.safeParse({ ...request, phone: "-------" }).success, false);
});
