import settingsFile from "./legal-settings.json";
export type LegalSettings = {
  approved: boolean;
  approvedAt: string;
  controllerName: string;
  controllerTaxId: string;
  controllerAddress: string;
  bookingRetentionDays: number | null;
  technicalLogRetentionDays: number | null;
  providers: { name: string; purpose: string; country: string; role: "encargado" | "responsable"; reviewed: boolean }[];
  reviewed: { providers: boolean; rightsProcedure: boolean; securityAndIncidents: boolean; healthServices: boolean; reservationTerms: boolean; imageRights: boolean; accessibility: boolean };
};
export const legalSettings: LegalSettings = settingsFile;
export function validateLegalReview(value: LegalSettings) {
  return value.approved && /^\d{4}-\d{2}-\d{2}$/.test(value.approvedAt) &&
    value.controllerName.trim().length > 2 && /^\d{13}$/.test(value.controllerTaxId) && value.controllerAddress.trim().length > 5 &&
    Number.isInteger(value.bookingRetentionDays) && (value.bookingRetentionDays ?? 0) > 0 &&
    Number.isInteger(value.technicalLogRetentionDays) && (value.technicalLogRetentionDays ?? -1) >= 0 &&
    Object.values(value.reviewed).every(Boolean) && value.providers.every(provider =>
      provider.name.trim() && provider.purpose.trim() && provider.country.trim() && ["encargado", "responsable"].includes(provider.role) && provider.reviewed);
}
// An operational readiness check, not a legal certification.
export function legalReviewReady() { return validateLegalReview(legalSettings); }
