"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { NavLinks, type NavItem } from "@/components/site/nav-links";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

export function MobileNav({
  locale,
  items,
  orderLabel,
  signInLabel,
  accountLabel,
  customerName,
  authHref,
  menuLabel,
}: {
  locale: Locale;
  items: NavItem[];
  orderLabel: string;
  signInLabel: string;
  accountLabel: string;
  customerName?: string | null;
  authHref: string;
  menuLabel: string;
}) {
  const pathname = usePathname() || "";
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenPath(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative lg:hidden">
      <button
        type="button"
        onClick={() => setOpenPath(open ? null : pathname)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={menuLabel}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gold/45 bg-white/70 transition hover:border-gold hover:bg-gold/10"
      >
        {open ? (
          <X className="h-5 w-5 text-ink" aria-hidden />
        ) : (
          <span className="space-y-1.5" aria-hidden>
            <span className="block h-0.5 w-4 rounded bg-ink" />
            <span className="block h-0.5 w-4 rounded bg-ink" />
            <span className="block h-0.5 w-4 rounded bg-ink" />
          </span>
        )}
      </button>

      <div
        id="mobile-nav"
        className={cn(
          "absolute end-0 top-12 z-50 w-72 origin-top overflow-hidden rounded-2xl border border-gold/40 bg-cream shadow-[var(--shadow-soft)] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open
            ? "visible pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "invisible pointer-events-none -translate-y-2 scale-95 opacity-0",
        )}
      >
        <div aria-hidden className="brand-stripe h-1" />
        <nav className="grid gap-1 p-3" aria-label={menuLabel} aria-hidden={!open}>
          <Link
            href={`/${locale}/order`}
            onClick={() => setOpenPath(null)}
            className={buttonClass("primary", "md", "mb-1 w-full")}
          >
            {orderLabel}
          </Link>
          <NavLinks items={items} locale={locale} variant="mobile" onNavigate={() => setOpenPath(null)} />
          <Link
            href={authHref}
            onClick={() => setOpenPath(null)}
            className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink/75 transition hover:bg-gold/10"
          >
            {customerName ? accountLabel : signInLabel}
          </Link>
          <div className="mt-1 border-t border-gold/25 pt-2">
            <LanguageSwitcher locale={locale} />
          </div>
        </nav>
      </div>
    </div>
  );
}
