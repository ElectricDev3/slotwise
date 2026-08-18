import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-marigold text-ink border border-marigold hover:bg-marigold-dark hover:border-marigold-dark focus-visible:outline-ink",
  secondary:
    "bg-paper-raised text-ink border border-ink/70 hover:bg-paper focus-visible:outline-ink",
  ghost: "bg-transparent text-ink-soft border border-transparent hover:bg-ink/5 focus-visible:outline-ink",
  danger: "bg-paper-raised text-rust border border-rust/50 hover:bg-rust/10 focus-visible:outline-rust",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
