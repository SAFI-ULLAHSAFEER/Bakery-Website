import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { CartCount } from "@/components/site/cart-count";
import { buttonClass } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n";

export function SiteHeader({
  locale,
  dict,
  customerName,
}: {
  locale: Locale;
  dict: Dictionary;
  customerName?: string | null;
}) {
  const nav = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/menu`, label: dict.nav.menu },
    { href: `/${locale}/offers`, label: dict.nav.offers },
    { href: `/${locale}/loyalty`, label: dict.nav.loyalty },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/85 backdrop-blur-xl">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Logo href={`/${locale}`} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-ink/70 transition hover:bg-white/70 hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher locale={locale} className="hidden sm:flex" />
          <CartCount locale={locale} label={dict.order.cartTitle} />
          {customerName ? (
            <Link href={`/${locale}/portal`} className={buttonClass("outline", "sm", "hidden sm:inline-flex")}>
              {dict.nav.account}
            </Link>
          ) : (
            <Link href={`/${locale}/login`} className={buttonClass("ghost", "sm", "hidden sm:inline-flex")}>
              {dict.nav.signIn}
            </Link>
          )}
          <Link href={`/${locale}/order`} className={buttonClass("primary", "sm")}>
            {dict.nav.orderNow}
          </Link>

          <details className="group relative lg:hidden">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-ink/10 bg-white/70 [&::-webkit-details-marker]:hidden">
              <span className="space-y-1.5">
                <span className="block h-0.5 w-4 rounded bg-ink" />
                <span className="block h-0.5 w-4 rounded bg-ink" />
                <span className="block h-0.5 w-4 rounded bg-ink" />
              </span>
            </summary>
            <div className="absolute end-0 top-12 w-64 rounded-2xl border border-ink/10 bg-cream p-3 shadow-[var(--shadow-soft)]">
              <nav className="grid gap-1" aria-label="Mobile">
                {nav.map((item) => (
                  <Link key={item.href} href={item.href} className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink/75 hover:bg-white">
                    {item.label}
                  </Link>
                ))}
                <Link href={`/${locale}/${customerName ? "portal" : "login"}`} className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink/75 hover:bg-white">
                  {customerName ? dict.nav.account : dict.nav.signIn}
                </Link>
                <div className="mt-1 border-t border-ink/10 pt-2">
                  <LanguageSwitcher locale={locale} />
                </div>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
