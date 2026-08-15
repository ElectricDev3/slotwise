import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getCurrentProviderId } from "@/lib/session";
import { DashboardNav } from "@/components/DashboardNav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const providerId = await getCurrentProviderId();
  if (!providerId) redirect("/login");

  const rows = await sql`SELECT business_name, slug FROM providers WHERE id = ${providerId}`;
  const provider = rows[0];
  if (!provider) redirect("/login");

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <DashboardNav businessName={provider.business_name} slug={provider.slug} />
      <main className="flex-1 px-6 py-8 lg:px-10">
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>
    </div>
  );
}
