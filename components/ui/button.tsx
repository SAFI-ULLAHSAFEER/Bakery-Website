import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 focus-ring select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const variants = {
  primary: "btn-gold hover:-translate-y-0.5 hover:brightness-[1.03]",
  cta: "btn-cta hover:-translate-y-0.5 hover:brightness-[1.15]",
  secondary: "bg-brown text-cream hover:bg-brown-deep hover:-translate-y-0.5",
  outline: "border border-gold/45 bg-white/60 text-ink hover:border-gold hover:bg-white",
  gold: "bg-saffron text-ink hover:brightness-105 hover:-translate-y-0.5",
  ghost: "text-ink/70 hover:bg-ink/5 hover:text-ink",
  danger: "bg-red-700 text-white hover:bg-red-800",
} as const;

const sizes = {
  sm: "min-h-11 px-4 py-2 text-sm",
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-12 px-7 py-3.5 text-base",
} as const;

export function buttonClass(variant: keyof typeof variants = "primary", size: keyof typeof sizes = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof variants; size?: keyof typeof sizes }) {
  return <button data-magnet="5" className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof variants; size?: keyof typeof sizes; children: ReactNode }) {
  return (
    <Link data-magnet="5" className={buttonClass(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
