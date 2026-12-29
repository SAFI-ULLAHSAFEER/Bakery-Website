import type { ReactNode } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Home, Gift, Receipt, UserRound, QrCode, LogOut } from "lucide-react";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { Logo } from "@/components/site/logo";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { WhatsAppWidget } from "@/components/site/whatsapp-widget";
import { logoutCustomerAction } from "@/app/actions/auth";
import { buttonClass } from "@/components/ui/button";

export default async function PortalLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const customer = await getCurrentCustomer();
  if (!customer) redirect(`/${locale}/login`);
  const dict = getDictionary(locale);

  const nav = [
    { href: `/${locale}/portal`, label: dict.portal.home, icon: Home },
    { href: `/${locale}/portal/rewards`, label: dict.portal.rewardsTitle, icon: Gift },
    { href: `/${locale}/portal/orders`, label: dict.portal.ordersTitle, icon: Receipt },
    { href: `/${locale}/portal/qr`, label: dict.portal.qrTitle, icon: QrCode },
    { href: `/${locale}/portal/profile`, label: dict.portal.profile, icon: UserRound },
  ];

  return (
    <div className="min-h-dvh bg-cream bg-grain text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/85 backdrop-blur-xl">
        <div className="container-page flex h-[72px] items-center justify-between gap-3">
          <Logo href={`/${locale}`} sub={dict.common.brandSub} />
          <div className="flex items-center gap-2">
            <LanguageSwitcher locale={locale} className="hidden sm:flex" />
            <form action={logoutCustomerAction}>
              <button type="submit" className={buttonClass("outline", "sm")}>
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{dict.portal.logout}</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[240px_1fr]">
        <aside>
          <div className="rounded-2xl border border-ink/10 bg-white/60 p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60">{dict.portal.title}</p>
            <p className="mt-1 truncate font-display text-lg font-semibold">{customer.name}</p>
            <p className="text-xs text-ink/60">{customer.mobile}</p>
          </div>
          <nav className="mt-4 grid gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink/65 transition hover:bg-white hover:text-ink"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            <Link href={`/${locale}`} className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-pomegranate hover:bg-white">
              ← {dict.nav.home}
            </Link>
          </nav>
        </aside>
        <main id="main-content" className="min-w-0">{children}</main>
      </div>
      <WhatsAppWidget locale={locale} />
    </div>
  );
}
