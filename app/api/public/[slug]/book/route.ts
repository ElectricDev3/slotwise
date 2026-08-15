import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { isValidEmail } from "@/lib/validation";

export async function POST(request: NextRequest, ctx: RouteContext<"/api/public/[slug]/book">) {
  const { slug } = await ctx.params;
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });

  const { serviceId, startAt, clientName, clientEmail } = body as Record<string, string>;

  if (!serviceId || !startAt) {
    return NextResponse.json({ error: "Faltan datos de la reserva" }, { status: 400 });
  }
  if (!clientName || clientName.trim().length < 2) {
    return NextResponse.json({ error: "Ingresa tu nombre" }, { status: 400 });
  }
  if (!clientEmail || !isValidEmail(clientEmail)) {
    return NextResponse.json({ error: "Ingresa un correo válido" }, { status: 400 });
  }

  const start = new Date(startAt);
  if (Number.isNaN(start.getTime()) || start.getTime() <= Date.now()) {
    return NextResponse.json({ error: "El horario ya no es válido" }, { status: 400 });
  }

  const providers = await sql`SELECT id FROM providers WHERE slug = ${slug}`;
  const provider = providers[0];
  if (!provider) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

  const services = await sql`
    SELECT id, duration_minutes FROM services WHERE id = ${serviceId} AND provider_id = ${provider.id}
  `;
  const service = services[0];
  if (!service) return NextResponse.json({ error: "Servicio no encontrado" }, { status: 404 });

  const end = new Date(start.getTime() + service.duration_minutes * 60_000);

  try {
    const rows = await sql`
      INSERT INTO bookings (provider_id, service_id, client_name, client_email, start_at, end_at)
      VALUES (${provider.id}, ${service.id}, ${clientName.trim()}, ${clientEmail.toLowerCase()}, ${start.toISOString()}, ${end.toISOString()})
      RETURNING id, start_at, end_at
    `;
    return NextResponse.json({ ok: true, booking: rows[0] }, { status: 201 });
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === "23P01") {
      return NextResponse.json({ error: "Ese horario ya no está disponible, elige otro." }, { status: 409 });
    }
    throw err;
  }
}
