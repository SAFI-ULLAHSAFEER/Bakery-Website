"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeLabels, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ locale, className }: { locale: Locale; className?: string }) {
  const pathname = usePathname() || `/${locale}`;
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length && locales.includes(segments[0] as Locale)) {
    segments[0] = locale;
  } else {
    segments.unshift(locale);
  }

  return (
    <div className={cn("flex items-center gap-1 rounded-full border border-laam-sand/30 bg-navy-deep/70 p-1", className)}>
      {locales.map((l) => {
        const next = [...segments];
        next[0] = l;
        return (
          <Link
            key={l}
            href={`/${next.join("/")}`}
            className={cn(
              "rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide transition",
              l === locale
                ? "bg-laam-sand text-navy-deep"
                : "text-laam-cream/75 hover:bg-laam-sand/15 hover:text-laam-cream"
            )}
            aria-current={l === locale ? "true" : undefined}
            title={localeLabels[l]}
          >
            {l}
          </Link>
        );
      })}
    </div>
  );
}
