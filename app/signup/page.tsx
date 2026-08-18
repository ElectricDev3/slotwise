"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/Button";
import { COMMON_TIMEZONES } from "@/lib/timezone";

function detectDefaultTimezone(): string {
  if (typeof window === "undefined") return "America/Mexico_City";
  const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return COMMON_TIMEZONES.some((tz) => tz.value === detected) ? detected : "America/Mexico_City";
}

export default function SignupPage() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [timezone, setTimezone] = useState(detectDefaultTimezone);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessName, email, password, timezone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo crear la cuenta");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-6 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <form onSubmit={handleSubmit} className="ticket-card p-6">
          <p className="eyebrow mb-1 text-marigold-dark">Nuevo proveedor</p>
          <h1 className="mb-4 font-display text-lg font-semibold text-ink">Crea tu cuenta</h1>

          <label className="mb-3 block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Nombre de tu negocio</span>
            <input
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Ej. Estudio Luna"
              className="w-full border border-ink/30 bg-paper-raised px-2.5 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-marigold/30"
            />
          </label>

          <label className="mb-3 block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Correo</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-ink/30 bg-paper-raised px-2.5 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-marigold/30"
            />
          </label>

          <label className="mb-3 block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Contraseña</span>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-ink/30 bg-paper-raised px-2.5 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-marigold/30"
            />
          </label>

          <label className="mb-4 block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Zona horaria de tu negocio</span>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full border border-ink/30 bg-paper-raised px-2.5 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-marigold/30"
            >
              {COMMON_TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </label>

          {error && <p className="mb-3 text-sm text-rust">{error}</p>}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creando…" : "Crear cuenta"}
          </Button>

          <p className="mt-4 text-center text-sm text-ink-soft">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="font-medium text-ink underline">
              Inicia sesión
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
