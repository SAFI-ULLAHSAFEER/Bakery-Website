import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/providers";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { FooterRain } from "@/components/site/footer-rain";
import type { Dictionary, Locale } from "@/lib/i18n";

const VISIT_LABEL: Record<Locale, string> = {
  en: "Visit",
  fr: "Visite",
  ar: "زورنا",
};

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="relative overflow-hidden bg-navy text-laam-cream">
      {/* Interactive falling wraps, falafel & herbs — hover or tap to bat them away */}
      <FooterRain />

      {/* Subtle warm radial glow behind sign-off */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[65%] bg-[radial-gradient(ellipse_75%_65%_at_50%_100%,rgba(216,192,160,0.16),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-[90rem] px-4 pb-10 pt-20 sm:px-8 sm:pt-28">
        {/* Order CTA card */}
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Link
            href={`/${locale}/order`}
            data-magnetic=""
            data-cursor-label="Order!"
            className="group inline-flex max-w-md flex-col rounded-[2rem] bg-laam-cream px-7 py-6 text-navy shadow-[0_28px_60px_-24px_rgba(8,12,24,0.85)] transition hover:bg-laam-sand sm:px-9 sm:py-7"
          >
            <span className="text-sm font-medium text-navy/75">
              {dict.home.buildText.split(".")[0]}.
            </span>
            <span className="mt-2 inline-flex items-center gap-2 font-poster text-3xl font-extrabold uppercase tracking-[0.02em] sm:text-4xl">
              {dict.nav.orderNow}
              <ArrowUpRight className="h-7 w-7 transition duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </span>
          </Link>

          <p className="font-display text-lg italic text-laam-sand sm:text-xl">
            Fresh wraps, warm bread, Port Louis.
          </p>
        </div>

        {/* Giant split-character poster sign-off */}
        <div className="mt-14 select-none overflow-hidden sm:mt-16">
          <p
            data-laam-end-big
            aria-label="YALLA!"
            className="font-poster text-[clamp(5.2rem,22vw,18rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.025em] text-laam-cream"
          >
            YALLA!
          </p>
        </div>

        {/* Minimal bottom bar */}
        <div className="mt-10 flex flex-col gap-6 border-t border-laam-sand/20 pt-8 md:flex-row md:items-center md:justify-between">
          <Link href={`/${locale}`} className="inline-flex items-center gap-3 self-start">
            <span className="relative h-11 w-11 overflow-hidden rounded-full border border-laam-sand/65 bg-navy">
              <Image
                src="/brand/logo/laam-logo.jpg"
                alt="LAAM"
                width={88}
                height={88}
                className="h-full w-full scale-[1.28] object-cover object-center"
              />
            </span>
            <span className="leading-none">
              <span className="block font-poster text-2xl font-extrabold uppercase tracking-[0.08em] text-laam-cream">
                LAAM
              </span>
              <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-[0.22em] text-laam-sand">
                Shawarma &amp; Falafel
              </span>
            </span>
          </Link>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-laam-cream/80"
          >
            <Link href={`/${locale}/menu`} className="whitespace-nowrap transition hover:text-laam-sand">
              {dict.nav.menu}
            </Link>
            <Link href={`/${locale}/loyalty`} className="whitespace-nowrap transition hover:text-laam-sand">
              {dict.nav.loyalty}
            </Link>
            <Link href={`/${locale}#visit`} className="whitespace-nowrap transition hover:text-laam-sand">
              {VISIT_LABEL[locale] ?? VISIT_LABEL.en}
            </Link>
            <a
              href={buildWhatsAppLink("Hello LAAM! I would like to place an order.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap transition hover:text-laam-sand"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden />
              WhatsApp
            </a>
          </nav>

          <LanguageSwitcher locale={locale} className="self-start border-laam-sand/30 bg-navy-deep/70 md:self-auto" />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[11px] font-medium tracking-[0.08em] text-laam-sand/70">
          <span>Plaine Verte, Port Louis</span>
          <span className="credit-swap cursor-pointer">
            <span className="credit-main">© {new Date().getFullYear()} LAAM Shawarma &amp; Falafel</span>
            <span className="credit-alt">Made fresh daily in Plaine Verte, Port Louis</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
