import type { Metadata } from "next";
import "./globals.css";
import { indexingEnabled, siteUrl, pageMetadata } from "@/lib/seo";
import { BalamShell } from "@/components/balam/balam-shell";
import { DM_Sans, Instrument_Serif } from "next/font/google";

const textFont = DM_Sans({ subsets:["latin"], display:"swap", variable:"--font-balam-text" });
const displayFont = Instrument_Serif({ subsets:["latin"], weight:"400", style:["normal","italic"], display:"swap", variable:"--font-balam-display" });

export const metadata: Metadata = {
  ...pageMetadata("Inicio", "Medicina estética y cosmetología en BALAM, Ficoa, Ambato.", "/"),
  metadataBase: siteUrl,
  robots: { index: indexingEnabled, follow: true },
  manifest: "/manifest.webmanifest",
  title: {
    default: "BALAM Beauty & Aesthetics | Ficoa, Ambato",
    template: "%s | BALAM Beauty & Aesthetics",
  },
  description:
    "Medicina estética para mujeres y hombres, cosmetología facial y cuidado corporal en Ficoa, Ambato. Descubre también cejas, pestañas, novias y maquillaje.",
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }], apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] },
  openGraph: {
    title: "BALAM · Tu belleza. Tu esencia. Tu poder.",
    description: "Beauty & Aesthetics · Ficoa, Ambato",
    images: [
      { url: "/opengraph-image", width: 1200, height: 630, alt: "BALAM Beauty & Aesthetics · Ficoa, Ambato" },
    ],
    locale: "es_EC",
    type: "website",
  },
  other: { "page-type": "place", "site-kind": "other", "page-kind": "place" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <html lang="es" className={`${textFont.variable} ${displayFont.variable}`}><body><BalamShell>{children}</BalamShell></body></html>;
}
