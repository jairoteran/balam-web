import type { MetadataRoute } from "next";
import { indexingEnabled, siteUrl } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return indexingEnabled
    ? { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/gracias"] }, sitemap: new URL("/sitemap.xml", siteUrl).href, host: siteUrl.origin }
    : { rules: { userAgent: "*", disallow: "/" } };
}
