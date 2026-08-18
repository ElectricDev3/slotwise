"use client";

import { useEffect, useState } from "react";
import { CalendarClock, Mail, User, X } from "lucide-react";
import { Button } from "./ui/Button";
import { formatInTimeZone } from "@/lib/timezone";
import type { BookingWithService } from "@/lib/types";

type Tab = "upcoming" | "all";

export function BookingsView() {
  const [bookings, setBookings] = useState<BookingWithService[]>([]);
  const [timezone, setTimezone] = useState("America/Mexico_City");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("upcoming");
  const [now, setNow] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/bookings");
    const data = await res.json();
    setBookings(data.bookings ?? []);
    setTimezone(data.timezone ?? "America/Mexico_City");
    setNow(Date.now());
    setLoading(false);
  }

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    load();
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function handleCancel(id: string) {
    await fetch(`/api/bookings/${id}/cancel`, { method: "POST" });
    load();
  }

  const visible = bookings.filter((b) => {
    if (tab === "all") return true;
    return b.status === "confirmed" && now !== null && new Date(b.start_at).getTime() >= now;
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-xl font-semibold tracking-tight text-ink">Reservas</h1>
        <p className="text-sm text-ink-soft">Todos los horarios se muestran en tu zona horaria de negocio.</p>
      </div>

      <div className="mb-4 flex w-fit gap-1 border border-ink/20 bg-paper-raised p-1">
        {(["upcoming", "all"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 font-data text-xs uppercase tracking-wide transition-colors ${
              tab === t ? "bg-ink text-marigold" : "text-ink-soft hover:text-ink"
            }`}
          >
            {t === "upcoming" ? "Próximas" : "Todas"}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-ink-soft">Cargando…</p>
      ) : visible.length === 0 ? (
        <div className="border border-dashed border-line bg-paper-raised p-8 text-center text-sm text-ink-soft">
          {tab === "upcoming" ? "No tienes reservas próximas." : "Todavía no hay reservas."}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((b) => (
            <div key={b.id} className="flex items-start justify-between gap-3 border border-line bg-paper-raised p-4">
              <div className="flex min-w-0 gap-4">
                <div className="shrink-0 border-r border-line pr-4 text-right">
                  <p className="font-data text-lg leading-none text-ink">
                    {formatInTimeZone(new Date(b.start_at), timezone).split(",").pop()?.trim()}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{b.service_name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
                    <CalendarClock size={13} /> {formatInTimeZone(new Date(b.start_at), timezone)}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
                    <User size={13} /> {b.client_name}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
                    <Mail size={13} /> {b.client_email}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`font-data px-2 py-0.5 text-[11px] tracking-wide ${
                    b.status === "confirmed" ? "bg-moss/10 text-moss" : "bg-ink/5 text-ink-soft"
                  }`}
                >
                  {b.status === "confirmed" ? "CONFIRMADA" : "CANCELADA"}
                </span>
                {b.status === "confirmed" && (
                  <Button variant="danger" onClick={() => handleCancel(b.id)} className="!px-2.5">
                    <X size={14} />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
