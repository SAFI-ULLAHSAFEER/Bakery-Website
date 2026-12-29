import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Cake, Gift, QrCode, Sparkles, Users } from "lucide-react";
import { fill, getDictionary, isLocale } from "@/lib/i18n";
import { getLoyaltySettings } from "@/lib/settings";
import { StampRow } from "@/components/site/stamp-row";
import { ButtonLink } from "@/components/ui/button";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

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
    <div>
      <section className="container-page grid items-center gap-10 pb-16 pt-28 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-32">
        <div>
          <p className="eyebrow lite-rise">{dict.nav.loyalty}</p>
          <h1 className="lite-rise mt-3 max-w-xl font-poster text-4xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-laam-cream sm:text-5xl lg:text-6xl" style={delay(70)}>
            {dict.loyalty.title}
          </h1>
          <p className="lite-rise mt-4 max-w-lg text-base leading-relaxed text-laam-cream/70" style={delay(140)}>
            {dict.loyalty.subtitle}
          </p>
          <div className="lite-rise mt-8 flex flex-wrap gap-3" style={delay(210)}>
            <ButtonLink href={`/${locale}/register`} size="lg">{dict.loyalty.joinCta}</ButtonLink>
            <ButtonLink href={`/${locale}/login`} variant="outline" size="lg">{dict.loyalty.members}</ButtonLink>
          </div>
          <div className="lite-rise mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-laam-cream/75" style={delay(280)}>
            <span className="flex items-center gap-2"><Cake className="h-4 w-4 text-laam-sand" /> {fill(dict.loyalty.welcomeShort, { pct: settings.welcomeDiscountPct })}</span>
            <span className="flex items-center gap-2"><Users className="h-4 w-4 text-laam-sand" /> {fill(dict.loyalty.referralShort, { points: settings.referralPoints })}</span>
            <span className="flex items-center gap-2"><Gift className="h-4 w-4 text-laam-sand" /> {fill(dict.loyalty.birthdayShort, { pct: settings.birthdayDiscountPct })}</span>
          </div>
        </div>

        <div data-reveal>
          <div
            data-tilt3d="6"
            className="relative overflow-hidden rounded-[2rem] bg-laam-cream p-7 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)]"
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-navy/60">{dict.portal.title}</p>
              <span className="rounded-full bg-navy px-3 py-1 text-[11px] font-bold text-laam-sand">{settings.stampsRequired} / {settings.stampsRequired}</span>
            </div>
            <div className="mt-6">
              <StampRow stamps={settings.stampsRequired} size="md" />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-navy p-4 text-laam-cream">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-laam-cream/60">{dict.portal.stamps}</p>
                <p className="mt-1 font-poster text-3xl font-extrabold text-laam-sand">{settings.stampsRequired}</p>
              </div>
              <div className="rounded-2xl bg-navy p-4 text-laam-cream">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-laam-cream/60">{dict.portal.points}</p>
                <p className="mt-1 font-poster text-3xl font-extrabold text-laam-sand">{settings.pointsPerVisit}</p>
              </div>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-navy/65">{dict.loyalty.expiryNote}</p>
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="grid gap-5 md:grid-cols-3">
          {perks.map((perk, index) => (
            <div
              key={perk.title}
              data-reveal
              data-tilt3d="6"
              style={delay(index * 90)}
              className="rounded-[1.5rem] border border-laam-sand/25 bg-navy-deep/70 p-7 transition-colors hover:border-laam-sand/60"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-laam-sand/15 text-laam-sand">
                <perk.icon className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-poster text-2xl font-extrabold uppercase tracking-[0.02em] text-laam-cream">{perk.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-laam-cream/70">{perk.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-20">
        <h2 data-reveal className="font-poster text-3xl font-extrabold uppercase tracking-[0.02em] text-laam-cream sm:text-4xl">
          {dict.loyalty.faqTitle}
        </h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {[
            [dict.loyalty.faq1Q, dict.loyalty.faq1A],
            [dict.loyalty.faq2Q, dict.loyalty.faq2A],
            [dict.loyalty.faq3Q, dict.loyalty.faq3A],
            [dict.loyalty.faq4Q, dict.loyalty.faq4A],
          ].map(([question, answer], index) => (
            <details
              key={question}
              data-reveal
              style={delay(index * 60)}
              className="group rounded-2xl border border-laam-sand/25 bg-navy-deep/70 p-5 open:border-laam-sand/60"
            >
              <summary className="cursor-pointer list-none text-sm font-semibold text-laam-cream [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {question}
                  <span className="text-lg text-laam-sand transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-laam-cream/70">{answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-sm text-laam-cream/70">
          {dict.contact.title} · <Link href={`/${locale}/contact`} className="font-semibold text-laam-sand hover:underline">{dict.nav.contact}</Link>
        </p>
        <p className="mt-4 pb-4 text-center text-xs text-laam-cream/55">
          {dict.loyalty.legalNote.split(/\{(terms|privacy)\}/).map((part, index) => {
            if (part === "terms") {
              return (
                <Link key={index} href={`/${locale}/terms`} className="underline hover:text-laam-sand">
                  {dict.footer.terms}
                </Link>
              );
            }
            if (part === "privacy") {
              return (
                <Link key={index} href={`/${locale}/privacy`} className="underline hover:text-laam-sand">
                  {dict.footer.privacy}
                </Link>
              );
            }
            return part;
          })}
        </p>
      </section>
    </div>
  );
}
