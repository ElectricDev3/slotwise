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
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Reservas</h1>
        <p className="text-sm text-slate-500">Todos los horarios se muestran en tu zona horaria de negocio.</p>
      </div>

      <div className="mb-4 flex gap-1 rounded-md bg-slate-100 p-1 w-fit">
        {(["upcoming", "all"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t === "upcoming" ? "Próximas" : "Todas"}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Cargando…</p>
      ) : visible.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          {tab === "upcoming" ? "No tienes reservas próximas." : "Todavía no hay reservas."}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((b) => (
            <div key={b.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{b.service_name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarClock size={13} /> {formatInTimeZone(new Date(b.start_at), timezone)}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <User size={13} /> {b.client_name}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <Mail size={13} /> {b.client_email}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      b.status === "confirmed" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {b.status === "confirmed" ? "Confirmada" : "Cancelada"}
                  </span>
                  {b.status === "confirmed" && (
                    <Button variant="danger" onClick={() => handleCancel(b.id)} className="!px-2.5">
                      <X size={14} />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
