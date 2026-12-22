import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { isLocale } from "@/lib/i18n";

export default async function AuthLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="flex min-h-dvh flex-col bg-navy text-laam-cream">
      <header className="border-b border-laam-sand/15 bg-navy/85 backdrop-blur">
        <div className="container-page flex h-[72px] items-center justify-between">
          <Logo href={`/${locale}`} light />
          <div className="flex items-center gap-3">
            <LanguageSwitcher locale={locale} className="hidden sm:flex" />
            <Link href={`/${locale}`} className="text-sm font-semibold text-laam-cream/70 hover:text-laam-sand">
              ← {locale === "fr" ? "Accueil" : locale === "ar" ? "الرئيسية" : "Home"}
            </Link>
          </div>
        </div>
      </header>
      <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg">{children}</div>
      </main>
    </div>
  );
}
