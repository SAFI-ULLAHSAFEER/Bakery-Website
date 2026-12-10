import Link from "next/link";
import { Logo } from "@/components/site/logo";
import type { Dictionary, Locale } from "@/lib/i18n";

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-ink text-cream">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo href={`/${locale}`} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/60">{dict.footer.tagline}</p>
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-saffron">{dict.footer.hours}</p>
        </div>

        <div>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-cream/40">{dict.nav.menu}</h2>
          <div className="grid gap-2 text-sm text-cream/70">
            <Link href={`/${locale}/menu`} className="hover:text-cream">{dict.nav.menu}</Link>
            <Link href={`/${locale}/offers`} className="hover:text-cream">{dict.nav.offers}</Link>
            <Link href={`/${locale}/loyalty`} className="hover:text-cream">{dict.footer.loyalty}</Link>
            <Link href={`/${locale}/order`} className="hover:text-cream">{dict.nav.orderNow}</Link>
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-cream/40">{dict.nav.contact}</h2>
          <div className="grid gap-2 text-sm text-cream/70">
            <p>Plaine Verte, Port Louis</p>
            <p>Mauritius</p>
            <a href="tel:+23058123456" className="hover:text-cream">+230 5812 3456</a>
            <a href="mailto:loaijaffar@yahoo.com" className="hover:text-cream">loaijaffar@yahoo.com</a>
            <div className="mt-3 flex gap-4 text-xs text-cream/50">
              <Link href={`/${locale}/privacy`} className="hover:text-cream">{dict.footer.privacy}</Link>
              <Link href={`/${locale}/terms`} className="hover:text-cream">{dict.footer.terms}</Link>
              <Link href="/staff/login" className="hover:text-cream">{dict.nav.staff}</Link>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10 py-5">
        <p className="container-page text-xs text-cream/40">
          © {new Date().getFullYear()} Shawarma Bab-AlYemen · {dict.footer.rights}
        </p>
      </div>
    </footer>
  );
}
