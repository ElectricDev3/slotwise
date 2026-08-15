"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "./ui/Button";

const WEEKDAY_LABELS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

interface DayRow {
  enabled: boolean;
  start_time: string;
  end_time: string;
}

function defaultRows(): DayRow[] {
  return WEEKDAY_LABELS.map((_, weekday) => ({
    enabled: weekday >= 1 && weekday <= 5,
    start_time: "09:00",
    end_time: "18:00",
  }));
}

export function AvailabilityView() {
  const [rows, setRows] = useState<DayRow[]>(defaultRows);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/availability")
      .then((r) => r.json())
      .then((data) => {
        const rules = data.rules as { weekday: number; start_time: string; end_time: string }[] | undefined;
        if (!rules || rules.length === 0) {
          setLoading(false);
          return;
        }
        const next = defaultRows().map((row) => ({ ...row, enabled: false }));
        for (const rule of rules) {
          next[rule.weekday] = { enabled: true, start_time: rule.start_time.slice(0, 5), end_time: rule.end_time.slice(0, 5) };
        }
        setRows(next);
        setLoading(false);
      });
  }, []);

  function updateRow(weekday: number, patch: Partial<DayRow>) {
    setRows((prev) => prev.map((row, i) => (i === weekday ? { ...row, ...patch } : row)));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    const rules = rows
      .map((row, weekday) => ({ weekday, ...row }))
      .filter((row) => row.enabled)
      .map(({ weekday, start_time, end_time }) => ({ weekday, start_time, end_time }));

    await fetch("/api/availability", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rules }),
    });
    setSaving(false);
    setSaved(true);
  }

  if (loading) return <p className="text-sm text-slate-400">Cargando…</p>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Disponibilidad</h1>
        <p className="text-sm text-slate-500">Define tu horario semanal de atención, en tu zona horaria de negocio.</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="space-y-2">
          {WEEKDAY_LABELS.map((label, weekday) => {
            const row = rows[weekday];
            return (
              <div key={label} className="flex items-center gap-3">
                <label className="flex w-32 shrink-0 items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={row.enabled}
                    onChange={(e) => updateRow(weekday, { enabled: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  {label}
                </label>
                <input
                  type="time"
                  value={row.start_time}
                  disabled={!row.enabled}
                  onChange={(e) => updateRow(weekday, { start_time: e.target.value })}
                  className="rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 disabled:opacity-40"
                />
                <span className="text-slate-400">–</span>
                <input
                  type="time"
                  value={row.end_time}
                  disabled={!row.enabled}
                  onChange={(e) => updateRow(weekday, { end_time: e.target.value })}
                  className="rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 disabled:opacity-40"
                />
              </div>
            );
          })}
        </div>

        <Button type="button" onClick={handleSave} disabled={saving} className="mt-5">
          {saved ? <Check size={14} /> : null}
          {saving ? "Guardando…" : saved ? "Guardado" : "Guardar horario"}
        </Button>
      </div>
    </div>
  );
}
