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
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Ajustes</h1>
        <p className="text-sm text-slate-500">Tu página pública de reservas y los datos de tu cuenta.</p>
      </div>

      <div className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">Tu link de reservas</p>
          <CopyLinkButton slug={provider.slug} />
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">Cuenta</p>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Negocio</dt>
              <dd className="text-slate-900">{provider.business_name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Correo</dt>
              <dd className="text-slate-900">{provider.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Zona horaria</dt>
              <dd className="text-slate-900">{timezoneLabel}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
