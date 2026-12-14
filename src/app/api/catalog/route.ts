import { getBookingCatalog } from "@/lib/booking-config";
export const dynamic = "force-dynamic";
export function GET() { return Response.json(getBookingCatalog(), { headers: { "Cache-Control": "no-store" } }); }
