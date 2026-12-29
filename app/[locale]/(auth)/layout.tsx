import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SiteMotion3D } from "@/components/site/site-motion-3d";
import { PageStage } from "@/components/site/page-stage";
import { AuthLogoSceneClient } from "@/components/site/layout-clients";

export default async function AuthLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-navy text-laam-cream">
      <div aria-hidden className="auth-aurora">
        <span className="auth-aurora-blob auth-aurora-blob--gold" />
        <span className="auth-aurora-blob auth-aurora-blob--ember" />
        <span className="auth-aurora-blob auth-aurora-blob--blue" />
        <span className="auth-aurora-grid" />
      </div>
      <AuthLogoSceneClient />
      <SiteMotion3D />
      <header className="relative z-20 border-b border-laam-sand/15 bg-navy/85 backdrop-blur">
        <div className="container-page flex h-[72px] items-center justify-between">
          <Logo href={`/${locale}`} light sub={dict.common.brandSub} />
          <div className="flex items-center gap-3">
            <LanguageSwitcher locale={locale} className="hidden sm:flex" />
            <Link href={`/${locale}`} className="text-sm font-semibold text-laam-cream/70 hover:text-laam-sand">
              ← {locale === "fr" ? "Accueil" : locale === "ar" ? "الرئيسية" : "Home"}
            </Link>
          </div>
        </div>
      </header>
      <main id="main-content" className="relative z-10 flex flex-1 items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-lg">
          <PageStage>{children}</PageStage>
        </div>
      </main>
    </div>
  );
}
