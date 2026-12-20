import type { NextConfig } from "next";
const config: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {
    "/api/*": ["./node_modules/.pnpm/@prisma+client*/node_modules/.prisma/client/**/*"],
  },
  poweredByHeader: false,
  async headers() {
    const analytics = /^G-[A-Z0-9]{5,20}$/.test(process.env.NEXT_PUBLIC_GA_ID || "");
    const csp = [
      "default-src 'self'", `script-src 'self' 'unsafe-inline'${analytics ? " https://www.googletagmanager.com" : ""}`, "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob:${analytics ? " https://www.google-analytics.com" : ""}`, "font-src 'self'", `connect-src 'self'${analytics ? " https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com" : ""}`, "frame-src 'none'",
      "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
    ].join("; ");
    return [{ source: "/:path*", headers: [
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: csp }] : []),
    ] }];
  },
};
export default config;
