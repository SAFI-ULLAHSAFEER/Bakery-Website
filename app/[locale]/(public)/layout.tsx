import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { MotionEffects } from "@/components/site/motion-effects";
import { EditorialMotion } from "@/components/site/editorial-motion";
import { PageSignatures } from "@/components/site/page-signatures";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { CustomCursor } from "@/components/site/custom-cursor";
import { SiteIntro } from "@/components/site/site-intro";
import { PageCurtain } from "@/components/site/page-curtain";
import { TopasMotion } from "@/components/site/topas-motion";
import { BgScene3D } from "@/components/site/bg-scene-3d";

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
      <BgScene3D />
      <MotionEffects />
      <EditorialMotion />
      <TopasMotion />
      <PageSignatures />
      <SmoothScroll />
      <CustomCursor />
      <SiteIntro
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
      <PageCurtain />
      <SiteHeader locale={locale} dict={dict} customerName={customer?.name ?? null} />
      <main id="main-content" className="flex-1">{children}</main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
