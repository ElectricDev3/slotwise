import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(_req: Request, ctx: RouteContext<"/api/public/[slug]">) {
  const { slug } = await ctx.params;

  const providers = await sql`
    SELECT id, business_name, timezone FROM providers WHERE slug = ${slug}
  `;
  const provider = providers[0];
  if (!provider) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

  const services = await sql`
    SELECT id, name, duration_minutes, price_cents
    FROM services
    WHERE provider_id = ${provider.id}
    ORDER BY created_at ASC
  `;

  return NextResponse.json({
    provider: { businessName: provider.business_name, timezone: provider.timezone },
    services,
  });
}
