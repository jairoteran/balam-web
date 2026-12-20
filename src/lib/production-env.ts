import { bookingReady } from "./booking-config";

export function validateProductionEnvironment(env: NodeJS.ProcessEnv = process.env, ready = bookingReady()) {
  if (env.NODE_ENV !== "production") return;
  let site: URL;
  try { site = new URL(env.NEXT_PUBLIC_SITE_URL || ""); }
  catch { throw new Error("Configura NEXT_PUBLIC_SITE_URL con el origen HTTPS público antes de iniciar producción."); }
  if (site.protocol !== "https:" || site.username || site.password || site.href !== `${site.origin}/`)
    throw new Error("NEXT_PUBLIC_SITE_URL debe ser un origen HTTPS, sin credenciales, rutas ni parámetros.");
  if (env.BOOKINGS_ENABLED && !["true", "false"].includes(env.BOOKINGS_ENABLED))
    throw new Error("BOOKINGS_ENABLED debe ser true o false.");
  if (env.BOOKINGS_ENABLED === "true") {
    if (!ready) throw new Error("No se puede activar la agenda: falta aprobar la configuración operativa/legal o configurar PostgreSQL.");
    const port = Number(env.SMTP_PORT || 587);
    if (!env.SMTP_HOST || !env.SMTP_FROM || !Number.isInteger(port) || port < 1 || port > 65535 || Boolean(env.SMTP_USER) !== Boolean(env.SMTP_PASSWORD))
      throw new Error("Completa la configuración SMTP antes de activar las reservas reales.");
  }
}
