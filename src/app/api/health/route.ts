import { bookingDb } from "@/lib/booking-db";
import { getBookingCatalog } from "@/lib/booking-config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET() {
  try {
    if (process.env.DATABASE_URL) await bookingDb().$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", bookingMode: getBookingCatalog().demo ? "demo" : "live" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
