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
      <div className="flex min-h-screen items-center justify-center bg-paper px-6 text-center">
        <p className="text-sm text-ink-soft">No encontramos esta página de reservas.</p>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <Loader2 size={20} className="animate-spin text-ink-soft" />
      </div>
    );
  }

  if (confirmed && selectedSlot) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-6">
        <div className="ticket-card w-full max-w-sm p-0 text-center">
          <div className="px-6 pt-6">
            <CalendarCheck size={26} className="mx-auto text-moss" />
            <h1 className="mt-3 font-display text-xl font-semibold text-ink">¡Reserva confirmada!</h1>
            <p className="mt-2 text-sm text-ink-soft">
              {selectedService?.name} con {provider.businessName}
            </p>
          </div>
          <div className="ticket-perforation mt-5 px-6 py-4">
            <p className="font-data text-2xl text-ink">
              {new Intl.DateTimeFormat("es-MX", {
                timeZone: provider.timezone,
                hour: "2-digit",
                minute: "2-digit",
              }).format(new Date(selectedSlot.start))}
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              {new Intl.DateTimeFormat("es-MX", {
                timeZone: provider.timezone,
                dateStyle: "full",
              }).format(new Date(selectedSlot.start))}
            </p>
            <p className="mt-4 pb-2 text-xs text-ink-soft/70">Enviamos los detalles a {clientEmail}.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper px-6 py-10">
      <div className="mx-auto max-w-md">
        <p className="eyebrow text-center text-marigold-dark">Página de reservas</p>
        <h1 className="mt-1 text-center font-display text-2xl font-semibold tracking-tight text-ink">
          {provider.businessName}
        </h1>
        <p className="mb-6 text-center text-sm text-ink-soft">Reserva tu cita en unos pasos.</p>

        <div className="ticket-card p-5">
          <label className="mb-3 block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Servicio</span>
            <select
              value={serviceId ?? ""}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full border border-ink/30 bg-paper-raised px-2.5 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-marigold/30"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.duration_minutes} min)
                </option>
              ))}
            </select>
          </label>

          <label className="mb-4 block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Fecha</span>
            <input
              type="date"
              value={date}
              min={todayInputValue()}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-ink/30 bg-paper-raised px-2.5 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-marigold/30"
            />
          </label>

          <p className="eyebrow mb-2">Horarios disponibles</p>
          {loadingSlots ? (
            <p className="text-sm text-ink-soft">Buscando horarios…</p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-ink-soft">No hay horarios disponibles ese día.</p>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {slots.map((slot) => (
                <button
                  key={slot.start}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  data-selected={selectedSlot?.start === slot.start}
                  className="flap-tile font-data px-2 py-2 text-xs font-bold"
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
            <form onSubmit={handleBook} className="mt-5 border-t border-line pt-4">
              <label className="mb-3 block">
                <span className="mb-1 block text-xs font-medium text-ink-soft">Tu nombre</span>
                <input
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full border border-ink/30 bg-paper-raised px-2.5 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-marigold/30"
                />
              </label>
              <label className="mb-3 block">
                <span className="mb-1 block text-xs font-medium text-ink-soft">Tu correo</span>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full border border-ink/30 bg-paper-raised px-2.5 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-marigold/30"
                />
              </label>
              {bookError && <p className="mb-3 text-sm text-rust">{bookError}</p>}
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
