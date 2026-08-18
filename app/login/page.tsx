"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo iniciar sesión");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <form onSubmit={handleSubmit} className="ticket-card p-6">
          <p className="eyebrow mb-1 text-marigold-dark">Acceso de proveedor</p>
          <h1 className="mb-4 font-display text-lg font-semibold text-ink">Inicia sesión</h1>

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

          <label className="mb-4 block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Contraseña</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-ink/30 bg-paper-raised px-2.5 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-marigold/30"
            />
          </label>

          {error && <p className="mb-3 text-sm text-rust">{error}</p>}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Entrando…" : "Entrar"}
          </Button>

          <p className="mt-4 text-center text-sm text-ink-soft">
            ¿No tienes cuenta?{" "}
            <Link href="/signup" className="font-medium text-ink underline">
              Créala aquí
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
