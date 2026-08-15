import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentProviderId } from "@/lib/session";

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function GET() {
  const providerId = await getCurrentProviderId();
  if (!providerId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const rules = await sql`
    SELECT id, weekday, start_time, end_time
    FROM availability_rules
    WHERE provider_id = ${providerId}
    ORDER BY weekday ASC, start_time ASC
  `;
  return NextResponse.json({ rules });
}

interface RuleInput {
  weekday: number;
  start_time: string;
  end_time: string;
}

export async function PUT(request: NextRequest) {
  const providerId = await getCurrentProviderId();
  if (!providerId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.rules)) {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const rules = body.rules as RuleInput[];
  for (const rule of rules) {
    if (
      typeof rule.weekday !== "number" ||
      rule.weekday < 0 ||
      rule.weekday > 6 ||
      !TIME_RE.test(rule.start_time) ||
      !TIME_RE.test(rule.end_time) ||
      rule.start_time >= rule.end_time
    ) {
      return NextResponse.json({ error: "Horario inválido" }, { status: 400 });
    }
  }

  await sql.transaction((txn) => [
    txn`DELETE FROM availability_rules WHERE provider_id = ${providerId}`,
    ...rules.map(
      (rule) =>
        txn`INSERT INTO availability_rules (provider_id, weekday, start_time, end_time)
            VALUES (${providerId}, ${rule.weekday}, ${rule.start_time}, ${rule.end_time})`
    ),
  ]);

  return NextResponse.json({ ok: true });
}
