import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { Reveal } from "@/components/site/reveal";

export default async function PublicLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const customer = await getCurrentCustomer();

  return (
    <div className="public-shell flex min-h-dvh flex-col">
      <Reveal />
      <SiteHeader locale={locale} dict={dict} customerName={customer?.name ?? null} />
      <main id="main-content" className="flex-1">{children}</main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
