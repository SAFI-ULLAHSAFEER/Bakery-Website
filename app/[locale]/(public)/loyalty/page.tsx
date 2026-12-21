import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Cake, Gift, QrCode, Sparkles, Users } from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n";
import { getLoyaltySettings } from "@/lib/settings";
import { StampRow } from "@/components/site/stamp-row";
import { ButtonLink } from "@/components/ui/button";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.loyalty.title, description: dict.loyalty.subtitle };
}

export default async function LoyaltyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const settings = await getLoyaltySettings();

  const perks = [
    { icon: QrCode, title: dict.loyalty.stampCardTitle, text: dict.loyalty.stampCardText },
    { icon: Sparkles, title: dict.loyalty.pointsTitle, text: dict.loyalty.pointsText },
    { icon: Gift, title: dict.loyalty.rewardsTitle, text: dict.loyalty.rewardsText },
  ];

  return (
    <>
      <section className="border-b border-ink/5 bg-gradient-to-b from-sand/60 to-cream">
        <div className="container-page grid items-center gap-10 pb-14 pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:pb-20 lg:pt-28">
          <div>
            <p className="eyebrow" data-ed-track>{dict.nav.loyalty}</p>
            <h1 data-ed-words data-ed-jelly className="mt-4 max-w-xl font-display text-4xl font-semibold leading-tight sm:text-5xl">{dict.loyalty.title}</h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ink/60" data-ed-fade>{dict.loyalty.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3" data-ed-fade>
              <ButtonLink href={`/${locale}/register`} size="lg">{dict.loyalty.joinCta}</ButtonLink>
              <ButtonLink href={`/${locale}/login`} variant="outline" size="lg">{dict.loyalty.members}</ButtonLink>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ink/65" data-ed-fade>
              <span className="flex items-center gap-2"><Cake className="h-4 w-4 text-pomegranate" /> {settings.welcomeDiscountPct}% welcome</span>
              <span className="flex items-center gap-2"><Users className="h-4 w-4 text-olive" /> {settings.referralPoints} pts per referral</span>
              <span className="flex items-center gap-2"><Gift className="h-4 w-4 text-saffron" /> {settings.birthdayDiscountPct}% birthday</span>
            </div>
          </div>

          <div data-sig-loyalty className="[perspective:1200px]">
            <div data-ed-media data-tilt className="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-ink p-7 text-cream shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream/65">{dict.portal.title}</p>
                <span className="rounded-full bg-saffron px-3 py-1 text-[11px] font-bold text-ink">{settings.stampsRequired} / {settings.stampsRequired}</span>
              </div>
              <div data-sig-stamps className="mt-6">
                <StampRow stamps={settings.stampsRequired} size="md" />
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-cream/10 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cream/65">{dict.portal.stamps}</p>
                  <p className="mt-1 font-display text-3xl text-saffron">{settings.stampsRequired}</p>
                </div>
                <div className="rounded-2xl bg-cream/10 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cream/65">{dict.portal.points}</p>
                  <p className="mt-1 font-display text-3xl text-saffron">{settings.pointsPerVisit}</p>
                </div>
              </div>
              <p className="mt-5 text-xs leading-relaxed text-cream/70">{dict.loyalty.expiryNote}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pt-16">
        <div className="grid gap-5 md:grid-cols-3" data-ed-group>
          {perks.map((perk) => (
            <div key={perk.title} data-ed-item data-tilt className="rounded-2xl border border-ink/10 bg-white/60 p-7 shadow-[var(--shadow-card)] hover:border-gold/45">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron/15 text-[#7a530c]">
                <perk.icon className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-display text-xl font-semibold">{perk.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{perk.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pt-16">
        <h2 data-ed-words className="font-display text-3xl font-semibold">{dict.loyalty.faqTitle}</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2" data-ed-group>
          {[
            [dict.loyalty.faq1Q, dict.loyalty.faq1A],
            [dict.loyalty.faq2Q, dict.loyalty.faq2A],
            [dict.loyalty.faq3Q, dict.loyalty.faq3A],
            [dict.loyalty.faq4Q, dict.loyalty.faq4A],
          ].map(([question, answer]) => (
            <details key={question} data-ed-item className="group rounded-2xl border border-ink/10 bg-white/60 p-5 open:bg-white">
              <summary className="cursor-pointer list-none text-sm font-semibold [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {question}
                  <span className="text-lg text-pomegranate transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink/60">{answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-sm text-ink/65">
          {dict.contact.title} · <Link href={`/${locale}/contact`} className="font-semibold text-pomegranate hover:underline">{dict.nav.contact}</Link>
        </p>
        <p className="mt-4 pb-10 text-xs text-ink/50 text-center">
          By joining you agree to our{" "}
          <Link href={`/${locale}/terms`} className="underline hover:text-pomegranate">Terms</Link>
          {" "}and{" "}
          <Link href={`/${locale}/privacy`} className="underline hover:text-pomegranate">Privacy Policy</Link>.
        </p>
      </section>
    </>
  );
}
