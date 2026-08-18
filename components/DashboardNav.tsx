"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarCheck, Clock, ListChecks, LogOut, Settings } from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Reservas", icon: ListChecks },
  { href: "/dashboard/services", label: "Servicios", icon: CalendarCheck },
  { href: "/dashboard/availability", label: "Disponibilidad", icon: Clock },
  { href: "/dashboard/settings", label: "Ajustes", icon: Settings },
];

export function DashboardNav({ businessName, slug }: { businessName: string; slug: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="border-b border-ink/15 bg-ink px-6 py-4 text-paper lg:w-56 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-4 lg:py-6">
      <div className="mb-6 leading-tight">
        <p className="font-display text-sm font-semibold text-paper">{businessName}</p>
        <p className="eyebrow text-marigold/80">/{slug}</p>
      </div>

      <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-2 border-l-2 px-3 py-2 font-data text-xs uppercase tracking-wide transition-colors ${
                active
                  ? "border-marigold bg-paper/5 text-marigold"
                  : "border-transparent text-paper/60 hover:border-paper/30 hover:text-paper"
              }`}
            >
              <item.icon size={15} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="mt-6 flex items-center gap-2 border-l-2 border-transparent px-3 py-2 font-data text-xs uppercase tracking-wide text-paper/50 hover:border-paper/30 hover:text-paper"
      >
        <LogOut size={15} />
        Cerrar sesión
      </button>
    </aside>
  );
}
