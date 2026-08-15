import Link from "next/link";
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

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-8 py-4">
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

      <main className="mx-auto max-w-3xl px-8 py-16 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Deja que tus clientes reserven solos
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-600">
          Slotwise es una página de reservas para negocios de un solo proveedor: define tus servicios y
          horarios, comparte tu link, y las citas se agendan solas — sin choques ni mensajes de ida y vuelta.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/signup">
            <Button variant="primary" className="px-5 py-2.5 text-base">
              Empezar gratis
            </Button>
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-lg border border-slate-200 bg-white p-5">
              <f.icon size={18} className="text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-900">{f.title}</p>
              <p className="mt-1 text-sm text-slate-500">{f.description}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
