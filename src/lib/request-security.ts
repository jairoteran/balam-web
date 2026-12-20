// The public origin is configured explicitly: never trust a client-supplied Host
// or X-Forwarded-Host to authorize a booking behind the reverse proxy.
export function bookingOriginAllowed(request: Request, siteUrl = process.env.NEXT_PUBLIC_SITE_URL, production = process.env.NODE_ENV === "production") {
  const origin = request.headers.get("origin");
  if (!origin) return !production;
  try { return origin === new URL(siteUrl || request.url).origin; }
  catch { return false; }
}

const attempts = new Map<string, { count: number; expires: number }>();
const windowMs = 10 * 60 * 1000;
// Single application instance. Caddy replaces the forwarding headers and the app
// has no published port. Entries are transient, bounded, and never written to logs.
export function bookingRateLimit(request: Request, now = Date.now()) {
  for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
  const ip = (request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown").slice(0, 64);
  let entry = attempts.get(ip);
  if (!entry) {
    if (attempts.size >= 5000) return { allowed: false, retryAfter: 60 };
    entry = { count: 0, expires: now + windowMs };
    attempts.set(ip, entry);
  }
  entry.count++;
  return { allowed: entry.count <= 10, retryAfter: Math.max(1, Math.ceil((entry.expires - now) / 1000)) };
}
