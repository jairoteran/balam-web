export const gaId = process.env.NEXT_PUBLIC_GA_ID || "";
export const analyticsConfigured = /^G-[A-Z0-9]{5,20}$/.test(gaId);
export const consentCookie = "balam_analytics_v1";
export type AnalyticsChoice = "granted" | "denied";
export function readAnalyticsChoice(cookie: string): AnalyticsChoice | null {
  const value = cookie.split(";").map(part => part.trim()).find(part => part.startsWith(`${consentCookie}=`))?.split("=")[1];
  return value === "granted" || value === "denied" ? value : null;
}
export function cleanPageLocation(origin: string, pathname: string) {
  // Search text, fragments, form values and booking references never become page URLs.
  return new URL(pathname.split(/[?#]/)[0], origin).href;
}
