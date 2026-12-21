import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import {
  MotionEffectsClient,
  EditorialMotionClient,
  TopasMotionClient,
  PageSignaturesClient,
  SmoothScrollClient,
  CustomCursorClient,
  SiteIntroClient,
  PageCurtainClient,
  BgScene3DClient,
  RichMotionClient,
  SectionBgAnimatorClient,
  LiveKitchenMotionClient,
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
      {/* Fixed 3D background canvas — z-index 0, always behind everything */}
      <BgScene3DClient />

      {/* Motion controllers — order matters: base → editorial → topas → kitchen */}
      <MotionEffectsClient />
      <EditorialMotionClient />
      <TopasMotionClient />
      <RichMotionClient />
      <SectionBgAnimatorClient />
      <LiveKitchenMotionClient />
      <PageSignaturesClient />
      <SmoothScrollClient />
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
      />
      <PageCurtainClient />
      <SiteHeader locale={locale} dict={dict} customerName={customer?.name ?? null} />
      <main id="main-content" className="flex-1">{children}</main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
