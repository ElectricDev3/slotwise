import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getCurrentProviderId } from "@/lib/session";
import { COMMON_TIMEZONES } from "@/lib/timezone";
import { CopyLinkButton } from "@/components/CopyLinkButton";

export default async function SettingsPage() {
  const providerId = await getCurrentProviderId();
  if (!providerId) redirect("/login");

  const rows = await sql`SELECT business_name, email, slug, timezone FROM providers WHERE id = ${providerId}`;
  const provider = rows[0];
  const timezoneLabel = COMMON_TIMEZONES.find((tz) => tz.value === provider.timezone)?.label ?? provider.timezone;

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-xl font-semibold tracking-tight text-ink">Ajustes</h1>
        <p className="text-sm text-ink-soft">Tu página pública de reservas y los datos de tu cuenta.</p>
      </div>

      <div className="space-y-4">
        <div className="ticket-card p-5">
          <p className="eyebrow mb-2">Tu link de reservas</p>
          <CopyLinkButton slug={provider.slug} />
        </div>

        <div className="ticket-card p-5">
          <p className="eyebrow mb-3">Cuenta</p>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-ink-soft">Negocio</dt>
              <dd className="text-ink">{provider.business_name}</dd>
            </div>
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-ink-soft">Correo</dt>
              <dd className="text-ink">{provider.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Zona horaria</dt>
              <dd className="text-ink">{timezoneLabel}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
