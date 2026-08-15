import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentProviderId } from "@/lib/session";

export async function GET() {
  const providerId = await getCurrentProviderId();
  if (!providerId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const services = await sql`
    SELECT id, name, duration_minutes, price_cents, created_at
    FROM services
    WHERE provider_id = ${providerId}
    ORDER BY created_at ASC
  `;
  return NextResponse.json({ services });
}

export async function POST(request: NextRequest) {
  const providerId = await getCurrentProviderId();
  if (!providerId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });

  const { name, durationMinutes, priceCents } = body as {
    name?: string;
    durationMinutes?: number;
    priceCents?: number | null;
  };

  if (!name || name.trim().length < 2) {
    return NextResponse.json({ error: "Ingresa un nombre para el servicio" }, { status: 400 });
  }
  if (!durationMinutes || durationMinutes < 5 || durationMinutes > 480) {
    return NextResponse.json({ error: "La duración debe estar entre 5 y 480 minutos" }, { status: 400 });
  }

  const rows = await sql`
    INSERT INTO services (provider_id, name, duration_minutes, price_cents)
    VALUES (${providerId}, ${name.trim()}, ${durationMinutes}, ${priceCents ?? null})
    RETURNING id, name, duration_minutes, price_cents, created_at
  `;

  return NextResponse.json({ service: rows[0] }, { status: 201 });
}
