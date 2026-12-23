import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { CampaignPopup } from "@/components/site/campaign-popup";
import { Reveal } from "@/components/site/reveal";
import { SiteMotion3D } from "@/components/site/site-motion-3d";
import { ClickBurst } from "@/components/site/click-burst";
import { PageStage } from "@/components/site/page-stage";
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
  const now = new Date();
  const popup = await prisma.campaign.findFirst({
    where: {
      showOnSite: true,
      OR: [
        { status: "SENT" },
        { status: "SCHEDULED", recurrence: "WEEKLY" },
        { status: "SCHEDULED", scheduledAt: { lte: now } },
      ],
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, message: true },
  });
  const popupCopy =
    locale === "fr"
      ? { eyebrow: "Offre spéciale", close: "Fermer" }
      : locale === "ar"
        ? { eyebrow: "عرض خاص", close: "إغلاق" }
        : { eyebrow: "Special offer", close: "Close" };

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
      />
      <PageCurtainClient />
      <SiteHeader locale={locale} dict={dict} customerName={customer?.name ?? null} />
      <main id="main-content" className="flex-1">
        <PageStage>{children}</PageStage>
      </main>
      <SiteFooter locale={locale} dict={dict} />
      {popup ? (
        <CampaignPopup
          campaign={popup}
          locale={locale}
          eyebrow={popupCopy.eyebrow}
          ctaLabel={dict.nav.orderNow}
          closeLabel={popupCopy.close}
        />
      ) : null}
    </div>
  );
}
