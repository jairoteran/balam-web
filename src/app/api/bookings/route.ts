import { Prisma } from "@prisma/client";
import { bookingReady, getBookingCatalog } from "@/lib/booking-config";
import { bookingDb } from "@/lib/booking-db";
import { slotsFor, overlaps } from "@/lib/booking-schedule";
import { sendBookingEmail } from "@/lib/booking-email";
import { bookingRequestSchema } from "@/lib/booking-validation";
import { bookingOriginAllowed, bookingRateLimit } from "@/lib/request-security";
export async function POST(request: Request) {
  if (!bookingReady()) return Response.json({ error: "La agenda está en modo de prueba. No se guardan ni se confirman citas." }, { status: 503 });
  if (!bookingOriginAllowed(request)) return Response.json({ error: "Origen no permitido." }, { status: 403 });
  const limit = bookingRateLimit(request);
  if (!limit.allowed) return Response.json({ error: "Demasiados intentos. Espera unos minutos y vuelve a intentarlo." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter), "Cache-Control": "no-store" } });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return Response.json({ error: "Formato no permitido." }, { status: 415 });
  const raw = await request.text();
  if (raw.length > 4096) return Response.json({ error: "Solicitud demasiado grande." }, { status: 413 });
  const parsed = bookingRequestSchema.safeParse((() => { try { return JSON.parse(raw); } catch { return null; } })());
  if (!parsed.success) return Response.json({ error: "Revisa tus datos y la autorización de contacto." }, { status: 400 });
  const data = parsed.data;
  const catalog = getBookingCatalog();
  const service = catalog.services.find(s => s.id === data.serviceId);
  const professional = catalog.professionals.find(p => p.id === data.professionalId);
  if (!service || !professional?.categories.includes(service.category) || !slotsFor(data.date, service.duration, catalog.schedule, catalog.today).includes(data.time))
    return Response.json({ error: "Ese horario no está disponible. Elige otra hora." }, { status: 409 });
  try {
    const db = bookingDb();
    const booking = await db.$transaction(async tx => {
      const previous = await tx.booking.findUnique({ where: { requestId: data.requestId } });
      if (previous) {
        if (previous.email !== data.email || previous.serviceId !== data.serviceId || previous.professionalId !== data.professionalId || previous.date !== data.date || previous.time !== data.time) throw new Error("UNAVAILABLE");
        return { record: previous, repeated: true };
      }
      const existing = await tx.booking.findMany({ where: { professionalId: professional.id, date: data.date, status: { not: "CANCELLED" } }, select: { time: true, duration: true } });
      if (existing.some(b => overlaps(data.time, service.duration, b.time, b.duration))) throw new Error("UNAVAILABLE");
      const record = await tx.booking.create({ data: {
        requestId: data.requestId, serviceId: service.id, serviceName: service.clinical ? `Valoración: ${service.name}` : service.name, professionalId: professional.id, professionalName: professional.name,
        duration: service.duration, priceLabel: service.priceLabel, date: data.date, time: data.time, name: data.name, phone: data.phone, email: data.email,
        privacyNoticeVersion: data.privacyNoticeVersion, privacyAcknowledgedAt: new Date(),
      } });
      return { record, repeated: false };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    let emailSent = booking.record.emailSent;
    if (!booking.repeated) {
      try {
        emailSent = await sendBookingEmail(booking.record);
        if (emailSent) await db.booking.update({ where: { id: booking.record.id }, data: { emailSent: true } });
      } catch { /* A saved appointment remains valid if email delivery fails. */ }
    }
    return Response.json({ id: booking.record.id, emailSent, demo: false }, { status: booking.repeated ? 200 : 201 });
  } catch (error) {
    const conflict = (error instanceof Error && error.message === "UNAVAILABLE") || (error instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2034"].includes(error.code));
    return Response.json({ error: conflict ? "Ese horario acaba de ocuparse. Selecciona otra hora." : "No se pudo guardar la cita. Vuelve a intentarlo." }, { status: conflict ? 409 : 503 });
  }
}
