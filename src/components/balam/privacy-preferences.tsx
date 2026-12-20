"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { analyticsConfigured, cleanPageLocation, consentCookie, gaId, readAnalyticsChoice, type AnalyticsChoice } from "@/lib/analytics";
import p from "./privacy-preferences.module.css";

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; }
}

function privacySignal() {
  return navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}
function removeAnalyticsCookies() {
  const names = document.cookie.split(";").map(value => value.trim().split("=")[0]).filter(name => name === "_ga" || name.startsWith("_ga_"));
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, index) => parts.slice(index).join(".")).filter(domain => domain.includes("."))];
  for (const name of names) for (const domain of domains) document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ""}${location.protocol === "https:" ? "; Secure" : ""}`;
}

export function PrivacyPreferences() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<AnalyticsChoice | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [signal, setSignal] = useState(false);
  const initialized = useRef(false);
  const lastPath = useRef("");

  useEffect(() => {
    if (!analyticsConfigured) return;
    const blocked = privacySignal();
    const saved = readAnalyticsChoice(document.cookie);
    setSignal(blocked); setChoice(blocked ? "denied" : saved); setOpen(saved === null && !blocked); setReady(true);
    const show = () => setOpen(true);
    window.addEventListener("balam:privacy-settings", show);
    return () => window.removeEventListener("balam:privacy-settings", show);
  }, []);

  useEffect(() => {
    if (!ready || choice !== "granted" || signal || initialized.current) return;
    initialized.current = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer!.push(arguments); };
    window.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    window.gtag("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    window.gtag("js", new Date());
    window.gtag("config", gaId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: cleanPageLocation(location.origin, location.pathname), page_referrer: "", cookie_expires: 15552000, cookie_update: false, cookie_flags: "SameSite=Lax;Secure" });
    const script = document.createElement("script");
    script.id = "balam-google-analytics"; script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    script.onload = () => setLoaded(true);
    document.head.appendChild(script);
  }, [ready, choice, signal]);

  useEffect(() => {
    if (!loaded || choice !== "granted" || signal || lastPath.current === pathname) return;
    lastPath.current = pathname;
    const pageLocation = cleanPageLocation(location.origin, pathname);
    window.gtag?.("set", { page_location: pageLocation, page_referrer: "" });
    window.gtag?.("event", "page_view", { page_location: pageLocation, page_path: pathname, page_title: document.title, page_referrer: "" });
  }, [loaded, pathname, choice, signal]);

  function select(next: AnalyticsChoice) {
    const previous = choice;
    (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = next !== "granted";
    document.cookie = `${consentCookie}=${next}; Max-Age=15552000; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    setChoice(next); setOpen(false);
    if (next === "denied") {
      removeAnalyticsCookies();
      // Reload only on revocation, to unload an already-authorized Google library.
      if (previous === "granted") location.reload();
    }
  }

  if (!analyticsConfigured || !ready || !open) return null;
  return <aside className={p.notice} aria-labelledby="privacy-preference-title"><h2 id="privacy-preference-title">Tú eliges cómo navegar.</h2><p>La analítica de Google es opcional. Solo se carga si la aceptas; puedes rechazarla y seguir usando la web. Guardamos tu elección durante 180 días.</p>{signal && <p>Tu navegador ha solicitado no ser medido. Respetaremos esa preferencia.</p>}<p><Link href="/cookies">Cookies y analítica</Link><span> · </span><Link href="/privacidad">Privacidad</Link></p><div><button type="button" onClick={() => select("denied")}>Rechazar analítica</button><button type="button" disabled={signal} onClick={() => select("granted")}>Aceptar analítica</button></div></aside>;
}

export function PrivacySettingsButton() {
  if (!analyticsConfigured) return null;
  return <button className={p.settings} type="button" onClick={() => window.dispatchEvent(new Event("balam:privacy-settings"))}>Preferencias de privacidad</button>;
}
