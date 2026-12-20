import type { MetadataRoute } from "next";
import { indexingEnabled, publicPaths, siteUrl } from "@/lib/seo";
export default function sitemap(): MetadataRoute.Sitemap {
  return indexingEnabled ? publicPaths.map(path => ({ url: new URL(path, siteUrl).href })) : [];
}
