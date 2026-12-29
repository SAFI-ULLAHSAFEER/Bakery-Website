import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { Reveal } from "@/components/site/reveal";
import { SiteMotion3D } from "@/components/site/site-motion-3d";
import { ClickBurst } from "@/components/site/click-burst";
import { PageStage } from "@/components/site/page-stage";
import { WhatsAppWidget } from "@/components/site/whatsapp-widget";
import {
  SmoothScrollClient,
  SiteIntroClient,
  PageCurtainClient,
  CustomCursorClient,
  BgScene3DClient,
} from "@/components/site/layout-clients";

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
      <SmoothScrollClient />
      <SiteMotion3D />
      <BgScene3DClient />
      <ClickBurst />
      <CustomCursorClient />
      <SiteIntroClient
        steps={[
          dict.home.buildStep1,
          dict.home.buildStep2,
          dict.home.buildStep3,
          dict.home.buildStep4,
          dict.home.buildStep5,
          dict.home.buildStep6,
        ]}
        readyLabel={dict.home.buildReady}
        skipLabel={dict.intro.skip}
        tagline={dict.intro.tagline}
      />
      <PageCurtainClient />
      <SiteHeader locale={locale} dict={dict} customerName={customer?.name ?? null} />
      <main id="main-content" className="flex-1">
        <PageStage>{children}</PageStage>
      </main>
      <SiteFooter locale={locale} dict={dict} />
      <WhatsAppWidget locale={locale} />
    </div>
  );
}
