import type { Metadata } from "next";
import { categories } from "@/components/balam/services";
export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001");
export const indexingEnabled = process.env.SITE_INDEXING_ENABLED === "true";
export const publicPaths = ["/", "/servicios", ...categories.map(category => `/servicios/${category.id}`), "/novias", "/contacto"];
export function pageMetadata(title: string, description: string, path: string): Metadata {
  const fullTitle = `${title} | BALAM Beauty & Aesthetics`;
  return {
    title, description, alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: path, locale: "es_EC", type: "website", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BALAM Beauty & Aesthetics · Ficoa, Ambato" }] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ["/opengraph-image"] },
  };
}
