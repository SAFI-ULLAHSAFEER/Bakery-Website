"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

export type NavItem = { href: string; label: string };

export function NavLinks({
  items,
  locale,
  variant = "desktop",
  onNavigate,
}: {
  items: NavItem[];
  locale: Locale;
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const pathname = usePathname() || `/${locale}`;

  return (
    <>
      {items.map((item) => {
        const active = item.href === `/${locale}` ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              variant === "desktop"
                ? "nav-link rounded-full px-3.5 py-2 text-sm font-medium text-ink/70 transition hover:bg-gold/15 hover:text-brown-deep"
                : "rounded-xl px-3 py-2.5 text-sm font-medium text-ink/75 transition hover:bg-gold/10",
              active && (variant === "desktop" ? "nav-link-active text-brown-deep" : "bg-gold/15 text-ink"),
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
