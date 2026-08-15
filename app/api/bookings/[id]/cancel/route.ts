import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentProviderId } from "@/lib/session";

export async function POST(_req: Request, ctx: RouteContext<"/api/bookings/[id]/cancel">) {
  const providerId = await getCurrentProviderId();
  if (!providerId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  await sql`
    UPDATE bookings SET status = 'cancelled'
    WHERE id = ${id} AND provider_id = ${providerId}
  `;

  return NextResponse.json({ ok: true });
}
