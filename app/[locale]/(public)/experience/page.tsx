import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowUpRight,
  Cake,
  Gift,
  Megaphone,
  MessageCircle,
  QrCode,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";
import { dirFor, isLocale } from "@/lib/i18n";
import { getLoyaltySettings } from "@/lib/settings";
import { WELCOME_VALIDITY_DAYS } from "@/lib/security/welcome";
import { experienceQrTarget, getExperience, parseCaption, plainCaption, type ExperienceFeatureIcon } from "@/lib/experience-story";
import { LaamExperience } from "@/components/site/experience/laam-experience";
import { QrCode as QrSvg } from "@/components/site/experience/scenes";

export const dynamic = "force-dynamic";

const FEATURE_ICONS: Record<ExperienceFeatureIcon, LucideIcon> = {
  qr: QrCode,
  gift: Gift,
  message: MessageCircle,
  star: Star,
  cake: Cake,
  points: Sparkles,
  users: Users,
  chart: TrendingUp,
  broadcast: Megaphone,
};

function splitAccent(text: string, accentClass = "accent") {
  return text.split("*").map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className={accentClass}>
        {part}
      </span>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { copy } = getExperience(locale);
  return { title: plainCaption(copy.title), description: copy.intro };
}

export default async function ExperiencePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const settings = await getLoyaltySettings();
  const { copy, scenes } = getExperience(locale, {
    welcome: settings.welcomeDiscountPct,
    birthday: settings.birthdayDiscountPct,
    points: settings.pointsPerVisit,
    stamps: settings.stampsRequired,
    referral: settings.referralPoints,
    validity: WELCOME_VALIDITY_DAYS,
    code: "WELCOME10",
  });

  const qrValue = experienceQrTarget(locale);
  const totalSec = Math.round(scenes.reduce((sum, scene) => sum + scene.duration, 0));
  const clock = `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, "0")}`;

  return (
    <div className="laam-exp" dir={dirFor(locale)}>
      <section className="exp-hero">
        <p className="exp-eyebrow">
          <span className="exp-eyebrow-dot" aria-hidden />
          {copy.eyebrow}
        </p>
        <h1 className="exp-title">
          {parseCaption(copy.title).map((word, index) => (
            <span
              key={`${index}-${word.text}`}
              className={word.accent ? "exp-word exp-word--accent" : "exp-word"}
              style={{ "--i": index } as CSSProperties}
            >
              {word.text}
            </span>
          ))}
        </h1>
        <p className="exp-intro">{copy.intro}</p>
        <div className="exp-hero-meta">
          <span>{clock}</span>
          <span>{copy.teaserNote}</span>
        </div>
      </section>

      <LaamExperience locale={locale} copy={copy} scenes={scenes} qrValue={qrValue} />

      <section className="exp-features">
        <div className="exp-section-inner">
          <div className="exp-section-head" data-reveal>
            <p className="exp-eyebrow">
              <span className="exp-eyebrow-dot" aria-hidden />
              {copy.featuresKicker}
            </p>
            <h2 className="exp-h2">{splitAccent(copy.featuresTitle)}</h2>
          </div>
          <div className="exp-feature-grid">
            {copy.features.map((feature, index) => {
              const Icon = FEATURE_ICONS[feature.icon] ?? Sparkles;
              return (
                <article
                  key={feature.title}
                  className="exp-feature"
                  data-reveal
                  style={{ "--d": `${index * 60}ms` } as CSSProperties}
                >
                  <span className="exp-feature-icon" aria-hidden>
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="exp-system">
        <div className="exp-system-grid">
          <div data-reveal>
            <p className="exp-eyebrow">
              <span className="exp-eyebrow-dot" aria-hidden />
              {copy.systemKicker}
            </p>
            <h2 className="exp-h2">{splitAccent(copy.systemTitle)}</h2>
            <p className="exp-system-text">{copy.systemText}</p>
            <div className="exp-system-actions">
              <Link href={`/${locale}/register`} className="exp-btn exp-btn--primary">
                {copy.endPrimary}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href={`/${locale}/offers`} className="exp-btn">
                {copy.endSecondary}
              </Link>
              <Link href={`/${locale}/loyalty`} className="exp-btn exp-btn--ghost">
                {copy.endTertiary}
              </Link>
            </div>
          </div>
          <div className="exp-qr-card" data-reveal>
            <p className="exp-qr-kicker">{copy.qrTitle}</p>
            <div className="exp-qr-frame">
              <QrSvg value={qrValue} size={196} />
            </div>
            <p className="exp-qr-text">{copy.qrText}</p>
            <Link href={`/${locale}/loyalty`} className="exp-qr-link">
              {copy.qrCta}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <p className="exp-back">
        <Link href={`/${locale}`}>← {copy.backHome}</Link>
      </p>
    </div>
  );
}
