import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n";
import { getLoyaltySettings } from "@/lib/settings";
import { WELCOME_VALIDITY_DAYS } from "@/lib/security/welcome";
import { experienceQrTarget, getOwnerExperience, plainCaption } from "@/lib/experience-story";
import { ExperienceView } from "@/components/site/experience/experience-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { copy } = getOwnerExperience(locale);
  return {
    title: `${plainCaption(copy.title)} · Owner reference`,
    description: copy.intro,
    robots: { index: false, follow: false },
  };
}

export default async function ExperienceOwnerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const settings = await getLoyaltySettings();
  const { copy, scenes } = getOwnerExperience(locale, {
    welcome: settings.welcomeDiscountPct,
    birthday: settings.birthdayDiscountPct,
    points: settings.pointsPerVisit,
    stamps: settings.stampsRequired,
    referral: settings.referralPoints,
    validity: WELCOME_VALIDITY_DAYS,
    code: "WELCOME10",
  });

  return (
    <ExperienceView
      locale={locale}
      copy={copy}
      scenes={scenes}
      qrValue={experienceQrTarget(locale)}
      stamps={settings.stampsRequired}
    />
  );
}
