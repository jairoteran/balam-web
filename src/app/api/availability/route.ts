import { getBookingCatalog } from "@/lib/booking-config";
import { bookingDb } from "@/lib/booking-db";
import { slotsFor, overlaps, selectableDate } from "@/lib/booking-schedule";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const catalog = getBookingCatalog();
  const service = catalog.services.find(s => s.id === params.get("service"));
  const professional = catalog.professionals.find(p => p.id === params.get("professional"));
  const date = params.get("date") || "";
  if (!service || !professional?.categories.includes(service.category) || !selectableDate(date, catalog.today, catalog.schedule))
    return Response.json({ error: "Selecciona un servicio, profesional y fecha válidos." }, { status: 400 });
  try {
    let slots = slotsFor(date, service.duration, catalog.schedule, catalog.today);
    if (!catalog.demo) {
      const bookings = await bookingDb().booking.findMany({ where: { professionalId: professional.id, date, status: { not: "CANCELLED" } }, select: { time: true, duration: true } });
      slots = slots.filter(time => !bookings.some(b => overlaps(time, service.duration, b.time, b.duration)));
    }
    return Response.json({ slots, demo: catalog.demo }, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "No se pudo consultar la disponibilidad. Vuelve a intentarlo." }, { status: 503 }); }
}
