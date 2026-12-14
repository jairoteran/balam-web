import assert from "node:assert/strict";
import test from "node:test";
import { legalSettings, legalReviewReady, validateLegalReview, type LegalSettings } from "../src/lib/legal-config";
import { bookingRequestSchema } from "../src/lib/booking-validation";
import { PRIVACY_NOTICE_VERSION } from "../src/lib/legal-version";
test("live bookings remain blocked by the incomplete legal configuration", () => {
  assert.equal(legalSettings.approved, false);
  assert.equal(legalReviewReady(), false);
  const incomplete = { ...legalSettings, approved: true };
  assert.equal(validateLegalReview(incomplete), false);
});
test("the operational gate requires identity, retention and every recorded review", () => {
  const complete: LegalSettings = {
    approved: true, approvedAt: "2026-12-13", controllerName: "Titular ficticio de pruebas", controllerTaxId: "0000000000000", controllerAddress: "Domicilio ficticio de pruebas",
    bookingRetentionDays: 30, technicalLogRetentionDays: 0, providers: [],
    reviewed: { providers: true, rightsProcedure: true, securityAndIncidents: true, healthServices: true, reservationTerms: true, imageRights: true, accessibility: true },
  };
  // This tests completeness, not the truth or legal validity of these fictitious details.
  assert.equal(validateLegalReview(complete), true);
  assert.equal(validateLegalReview({ ...complete, controllerName: "" }), false);
  assert.equal(validateLegalReview({ ...complete, bookingRetentionDays: null }), false);
  assert.equal(validateLegalReview({ ...complete, reviewed: { ...complete.reviewed, healthServices: false } }), false);
  assert.equal(validateLegalReview({ ...complete, providers: [{ name: "Ejemplo", purpose: "Correo", country: "Ecuador", role: "encargado", reviewed: false }] }), false);
});
test("booking acknowledgement records the current notice and cannot be replaced by generic consent", () => {
  const request = { requestId: "4d41e833-9d71-4846-8f2b-926ff82b4aec", serviceId: "unas-soft-gel", professionalId: "prueba", date: "2026-12-14", time: "10:00", name: "Persona ficticia", phone: "0000000000", email: "prueba@example.com" };
  assert.equal(bookingRequestSchema.safeParse({ ...request, consent: true }).success, false);
  assert.equal(bookingRequestSchema.safeParse({ ...request, privacyAcknowledged: false, privacyNoticeVersion: PRIVACY_NOTICE_VERSION }).success, false);
  assert.equal(bookingRequestSchema.safeParse({ ...request, privacyAcknowledged: true, privacyNoticeVersion: "anterior" }).success, false);
  assert.equal(bookingRequestSchema.safeParse({ ...request, privacyAcknowledged: true, privacyNoticeVersion: PRIVACY_NOTICE_VERSION }).success, true);
});
