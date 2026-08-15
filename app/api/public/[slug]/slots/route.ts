import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { computeAvailableSlots, weekdayOfDate } from "@/lib/slots";
import { zonedTimeToUtc } from "@/lib/timezone";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest, ctx: RouteContext<"/api/public/[slug]/slots">) {
  const { slug } = await ctx.params;
  const serviceId = request.nextUrl.searchParams.get("serviceId");
  const date = request.nextUrl.searchParams.get("date");

  if (!serviceId || !date || !DATE_RE.test(date)) {
    return NextResponse.json({ error: "Parámetros inválidos" }, { status: 400 });
  }

  const providers = await sql`SELECT id, timezone FROM providers WHERE slug = ${slug}`;
  const provider = providers[0];
  if (!provider) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

  const services = await sql`
    SELECT duration_minutes FROM services WHERE id = ${serviceId} AND provider_id = ${provider.id}
  `;
  const service = services[0];
  if (!service) return NextResponse.json({ error: "Servicio no encontrado" }, { status: 404 });

  const weekday = weekdayOfDate(date);
  const windows = await sql`
    SELECT weekday, start_time, end_time
    FROM availability_rules
    WHERE provider_id = ${provider.id} AND weekday = ${weekday}
  `;

  const dayStart = zonedTimeToUtc(date, "00:00", provider.timezone);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60_000);

  const busy = await sql`
    SELECT start_at, end_at FROM bookings
    WHERE provider_id = ${provider.id}
      AND status = 'confirmed'
      AND start_at < ${dayEnd.toISOString()}
      AND end_at > ${dayStart.toISOString()}
  `;

  const slots = computeAvailableSlots(
    windows as { weekday: number; start_time: string; end_time: string }[],
    date,
    provider.timezone,
    service.duration_minutes,
    busy as { start_at: string; end_at: string }[]
  );

  return NextResponse.json({
    timezone: provider.timezone,
    slots: slots.map((s) => ({ start: s.start.toISOString(), end: s.end.toISOString() })),
  });
}
