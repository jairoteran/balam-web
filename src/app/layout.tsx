import type { Metadata } from "next";
import "./globals.css";
import { BalamShell } from "@/components/balam/balam-shell";
import { DM_Sans, Instrument_Serif } from "next/font/google";

const textFont = DM_Sans({ subsets:["latin"], display:"swap", variable:"--font-balam-text" });
const displayFont = Instrument_Serif({ subsets:["latin"], weight:"400", style:["normal","italic"], display:"swap", variable:"--font-balam-display" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001"),
  title: {
    default: "BALAM Beauty & Aesthetics | Ficoa, Ambato",
    template: "%s | BALAM Beauty & Aesthetics",
  },
  description:
    "Medicina estética para mujeres y hombres, cosmetología facial y cuidado corporal en Ficoa, Ambato. Descubre también cejas, pestañas, novias y maquillaje.",
  icons: { icon: "/mark.png", apple: "/mark.png" },
  openGraph: {
    title: "BALAM · Tu belleza. Tu esencia. Tu poder.",
    description: "Beauty & Aesthetics · Ficoa, Ambato",
    images: [
      { url: "/aesthetic-man-960.webp", alt: "Inspiración de belleza BALAM" },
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
