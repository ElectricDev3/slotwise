import Link from "next/link";
import type { CSSProperties } from "react";
import { CalendarCheck, Clock, Link2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/Button";

const FEATURES = [
  {
    icon: Clock,
    title: "Disponibilidad semanal",
    description: "Define tus horarios de atención una vez y Slotwise calcula los espacios libres automáticamente.",
  },
  {
    icon: CalendarCheck,
    title: "Sin dobles reservas",
    description: "La base de datos rechaza cualquier cita que se cruce con otra, incluso si dos clientes reservan al mismo tiempo.",
  },
  {
    icon: Link2,
    title: "Un link para compartir",
    description: "Tu página pública de reservas queda lista en segundos: compártela por WhatsApp, redes o tu sitio.",
  },
];

const BOARD_ROWS = [
  { time: "09:00", service: "Corte de cabello", status: "CONFIRMADA" },
  { time: "10:30", service: "Consulta inicial", status: "CONFIRMADA" },
  { time: "13:00", service: "Manicure", status: "LIBRE" },
  { time: "15:30", service: "Masaje 60 min", status: "CONFIRMADA" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-ink/10 bg-paper px-8 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost">Iniciar sesión</Button>
            </Link>
            <Link href="/signup">
              <Button variant="primary">Crear cuenta</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-ink px-8 py-16 text-paper sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="eyebrow text-marigold">Tu agenda, en tablero de salidas</p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
              Deja que tus clientes reserven solos.
            </h1>
            <p className="mt-5 max-w-lg text-paper/70">
              Slotwise es una página de reservas para negocios de un solo proveedor: define tus servicios y
              horarios, comparte tu link, y las citas se agendan solas — sin choques ni mensajes de ida y vuelta.
            </p>
            <div className="mt-8 flex gap-3">
              <Link href="/signup">
                <Button variant="primary" className="px-5 py-2.5 text-base">
                  Empezar gratis
                </Button>
              </Link>
            </div>
          </div>

          <div className="border border-paper/15 bg-ink" aria-hidden="true">
            <div className="flex items-center justify-between border-b border-paper/15 px-4 py-2.5">
              <span className="eyebrow text-paper/50">Hoy · Próximas citas</span>
              <span className="eyebrow text-marigold">EN VIVO</span>
            </div>
            <div>
              {BOARD_ROWS.map((row, i) => (
                <div
                  key={row.time}
                  className="flap-in flex items-center justify-between gap-3 border-b border-paper/10 px-4 py-3 last:border-b-0"
                  style={{ "--flap-delay": `${i * 140}ms` } as CSSProperties}
                >
                  <span className="font-data text-lg text-marigold">{row.time}</span>
                  <span className="flex-1 truncate px-3 text-sm text-paper/85">{row.service}</span>
                  <span
                    className={`font-data text-[11px] tracking-wide ${
                      row.status === "LIBRE" ? "text-paper/40" : "text-marigold"
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-8 py-16">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="ticket-card p-5">
              <f.icon size={18} className="text-marigold-dark" />
              <p className="mt-3 font-display text-base font-medium text-ink">{f.title}</p>
              <p className="mt-1 text-sm text-ink-soft">{f.description}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
