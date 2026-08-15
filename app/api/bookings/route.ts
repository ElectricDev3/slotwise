import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentProviderId } from "@/lib/session";

export async function GET() {
  const providerId = await getCurrentProviderId();
  if (!providerId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const providers = await sql`SELECT timezone FROM providers WHERE id = ${providerId}`;
  const bookings = await sql`
    SELECT b.id, b.client_name, b.client_email, b.start_at, b.end_at, b.status, s.name AS service_name
    FROM bookings b
    JOIN services s ON s.id = b.service_id
    WHERE b.provider_id = ${providerId}
    ORDER BY b.start_at DESC
    LIMIT 200
  `;
  return NextResponse.json({ bookings, timezone: providers[0]?.timezone ?? "America/Mexico_City" });
}
