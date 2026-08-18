import { Clock3 } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-ink bg-ink text-marigold">
        <Clock3 size={16} strokeWidth={2.25} />
      </div>
      <div className="leading-tight">
        <p className="font-display text-base font-semibold tracking-tight text-ink">Slotwise</p>
        <p className="eyebrow">Reservas y citas</p>
      </div>
    </div>
  );
}
