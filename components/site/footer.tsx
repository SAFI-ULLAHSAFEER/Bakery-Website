import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/providers";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { FooterRain } from "@/components/site/footer-rain";
import type { Dictionary, Locale } from "@/lib/i18n";

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="relative mt-20 overflow-hidden bg-navy text-laam-cream">
      {/* Interactive falling shawarma, falafel & spice rain */}
      <FooterRain />

      {/* Subtle warm radial glow behind typography */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[65%] bg-[radial-gradient(ellipse_75%_65%_at_50%_100%,rgba(216,192,160,0.16),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-[90rem] px-4 pb-10 pt-20 sm:px-8 sm:pt-28">
        {/* Promo CTA Card — Bar Topas signature */}
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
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
            Authentic Middle Eastern · Authentic Flavors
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

        {/* Compact minimal bottom bar */}
        <div className="mt-10 flex flex-col gap-6 border-t border-laam-sand/20 pt-8 md:flex-row md:items-center md:justify-between">
          <Link href={`/${locale}`} className="inline-flex items-center gap-3 self-start">
            <span className="relative h-12 w-12 overflow-hidden rounded-full border border-laam-sand/65 bg-navy">
              <Image
                src="/brand/logo/laam-logo.jpg"
                alt="LAAM"
                width={96}
                height={96}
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
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-laam-cream/75"
          >
            <Link href={`/${locale}/menu`} className="transition hover:text-laam-sand">
              {dict.nav.menu}
            </Link>
            <Link href={`/${locale}/offers`} className="transition hover:text-laam-sand">
              {dict.nav.offers}
            </Link>
            <Link href={`/${locale}/loyalty`} className="transition hover:text-laam-sand">
              {dict.nav.loyalty}
            </Link>
            <Link href={`/${locale}/contact`} className="transition hover:text-laam-sand">
              {dict.nav.contact}
            </Link>
            <Link href={`/${locale}/portal`} className="transition hover:text-laam-sand">
              {dict.nav.account}
            </Link>
            <a
              href={buildWhatsAppLink("Hello LAAM! I would like to place an order.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition hover:text-laam-sand"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden />
              WhatsApp
            </a>
            <Link href={`/${locale}/privacy`} className="text-laam-cream/50 transition hover:text-laam-sand">
              {dict.footer.privacy}
            </Link>
            <Link href={`/${locale}/terms`} className="text-laam-cream/50 transition hover:text-laam-sand">
              {dict.footer.terms}
            </Link>
            <Link href="/staff/login" className="text-laam-cream/50 transition hover:text-laam-sand">
              {dict.nav.staff}
            </Link>
          </nav>

          <LanguageSwitcher locale={locale} className="self-start border-laam-sand/30 bg-navy-deep/70 md:self-auto" />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-laam-sand/75">
          <span>PSST… TAP THE FALLING WRAPS.</span>
          <span className="credit-swap cursor-pointer">
            <span className="credit-main">© {new Date().getFullYear()} LAAM Shawarma &amp; Falafel</span>
            <span className="credit-alt">Made fresh daily in Plaine Verte, Port Louis</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
