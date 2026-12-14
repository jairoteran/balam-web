import type { Metadata } from "next";
import "./globals.css";
import { BalamShell } from "@/components/balam/balam-shell";
import { Bodoni_Moda, Manrope } from "next/font/google";

const displayFont = Bodoni_Moda({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap", variable: "--font-balam-display" });
const textFont = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-balam-text" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001"),
  title: {
    default: "BALAM Beauty & Aesthetics | Ficoa, Ambato",
    template: "%s | BALAM Beauty & Aesthetics",
  },
  description:
    "Maquillaje, novias, cejas, pestañas y cuidado personal en Ficoa, Ambato. Conoce la experiencia BALAM y encuentra tu servicio.",
  icons: { icon: "/mark.png", apple: "/mark.png" },
  openGraph: {
    title: "BALAM · Tu belleza. Tu esencia. Tu poder.",
    description: "Beauty & Aesthetics · Ficoa, Ambato",
    images: [
      { url: "/campaign-960.webp", alt: "Maquillaje y belleza BALAM" },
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
  return <html lang="es" className={`${displayFont.variable} ${textFont.variable}`}><body><BalamShell>{children}</BalamShell></body></html>;
}
