"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, Loader2 } from "lucide-react";
import { Button } from "./ui/Button";
import type { Service } from "@/lib/types";

interface ProviderInfo {
  businessName: string;
  timezone: string;
}

interface SlotOption {
  start: string;
  end: string;
}

function todayInputValue(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function BookingPageView({ slug }: { slug: string }) {
  const [provider, setProvider] = useState<ProviderInfo | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [notFound, setNotFound] = useState(false);

  const [serviceId, setServiceId] = useState<string | null>(null);
  const [date, setDate] = useState(todayInputValue());
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<SlotOption | null>(null);

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    fetch(`/api/public/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then((data) => {
        setProvider(data.provider);
        setServices(data.services);
        if (data.services.length > 0) setServiceId(data.services[0].id);
      })
      .catch(() => setNotFound(true));
  }, [slug]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!serviceId || !date) return;
    let ignore = false;
    setLoadingSlots(true);
    setSelectedSlot(null);
    fetch(`/api/public/${slug}/slots?serviceId=${serviceId}&date=${date}`)
      .then((res) => res.json())
      .then((data) => {
        if (!ignore) setSlots(data.slots ?? []);
      })
      .finally(() => {
        if (!ignore) setLoadingSlots(false);
      });
    return () => {
      ignore = true;
    };
  }, [slug, serviceId, date]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const selectedService = useMemo(() => services.find((s) => s.id === serviceId) ?? null, [services, serviceId]);

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlot || !serviceId) return;
    setBookError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/${slug}/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          startAt: selectedSlot.start,
          clientName,
          clientEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookError(data.error ?? "No se pudo reservar");
        if (res.status === 409 && serviceId && date) {
          fetch(`/api/public/${slug}/slots?serviceId=${serviceId}&date=${date}`)
            .then((r) => r.json())
            .then((d) => setSlots(d.slots ?? []));
        }
        return;
      }
      setConfirmed(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-center">
        <p className="text-sm text-slate-500">No encontramos esta página de reservas.</p>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 size={20} className="animate-spin text-slate-400" />
      </div>
    );
  }

  if (confirmed && selectedSlot) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 text-center">
          <CalendarCheck size={28} className="mx-auto text-emerald-600" />
          <h1 className="mt-3 text-lg font-semibold text-slate-900">¡Reserva confirmada!</h1>
          <p className="mt-2 text-sm text-slate-600">
            {selectedService?.name} con {provider.businessName}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {new Intl.DateTimeFormat("es-MX", {
              timeZone: provider.timezone,
              dateStyle: "full",
              timeStyle: "short",
            }).format(new Date(selectedSlot.start))}
          </p>
          <p className="mt-4 text-xs text-slate-400">Enviamos los detalles a {clientEmail}.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-md">
        <h1 className="text-center text-xl font-semibold tracking-tight text-slate-900">{provider.businessName}</h1>
        <p className="mb-6 text-center text-sm text-slate-500">Reserva tu cita en unos pasos.</p>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <label className="mb-3 block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Servicio</span>
            <select
              value={serviceId ?? ""}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.duration_minutes} min)
                </option>
              ))}
            </select>
          </label>

          <label className="mb-4 block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Fecha</span>
            <input
              type="date"
              value={date}
              min={todayInputValue()}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </label>

          <p className="mb-2 text-xs font-medium text-slate-600">Horarios disponibles</p>
          {loadingSlots ? (
            <p className="text-sm text-slate-400">Buscando horarios…</p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-slate-400">No hay horarios disponibles ese día.</p>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {slots.map((slot) => (
                <button
                  key={slot.start}
                  onClick={() => setSelectedSlot(slot)}
                  className={`rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
                    selectedSlot?.start === slot.start
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {new Intl.DateTimeFormat("es-MX", {
                    timeZone: provider.timezone,
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(new Date(slot.start))}
                </button>
              ))}
            </div>
          )}

          {selectedSlot && (
            <form onSubmit={handleBook} className="mt-5 border-t border-slate-100 pt-4">
              <label className="mb-3 block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Tu nombre</span>
                <input
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
              </label>
              <label className="mb-3 block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Tu correo</span>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
              </label>
              {bookError && <p className="mb-3 text-sm text-red-600">{bookError}</p>}
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Confirmando…" : "Confirmar reserva"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
