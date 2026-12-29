import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n";
import { buildWhatsAppLink } from "@/lib/providers";
import { buttonClass } from "@/components/ui/button";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.contact.title, description: dict.contact.subtitle };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const phone = process.env.NEXT_PUBLIC_BUSINESS_PHONE?.trim() || "+230 5786 2535";
  const email = process.env.NEXT_PUBLIC_BUSINESS_EMAIL?.trim() || "hello@laamshawarma.mu";
  const whatsapp = buildWhatsAppLink("Hello LAAM! I would like to ask about an order.");

  return (
    <div className="min-h-screen">
      <section className="container-page pb-16 pt-28 lg:pb-24 lg:pt-32">
        <p className="eyebrow lite-rise">{dict.nav.contact}</p>
        <h1 className="lite-rise mt-3 font-poster text-4xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-laam-cream sm:text-5xl lg:text-6xl">
          {dict.contact.title}
        </h1>
        <p className="lite-rise mt-3 max-w-xl text-base text-laam-cream/70">{dict.contact.subtitle}</p>

        <div className="mt-10 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-3">
            {[
              { icon: MapPin, label: dict.contact.addressTitle, value: dict.contact.addressValue, ltr: false },
              { icon: Clock, label: dict.contact.hoursTitle, value: dict.contact.hoursValue, ltr: locale !== "ar" },
              { icon: Phone, label: dict.contact.phoneTitle, value: phone, ltr: true },
              { icon: Mail, label: dict.contact.emailTitle, value: email, ltr: true },
            ].map((item, index) => (
              <div
                key={item.label}
                data-reveal
                data-tilt3d="6"
                style={{ "--d": `${index * 70}ms` } as CSSProperties}
                className="flex gap-4 rounded-[1.5rem] border border-laam-sand/25 bg-navy-deep/70 p-5 transition-colors hover:border-laam-sand/60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-laam-sand/15 text-laam-sand">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-laam-sand">{item.label}</p>
                  <p className="mt-1 text-sm font-medium text-laam-cream/90" dir={item.ltr ? "ltr" : undefined}>{item.value}</p>
                </div>
              </div>
            ))}

            <div data-reveal data-tilt3d="6" className="rounded-[1.5rem] bg-laam-sand p-6 text-navy">
              <p className="text-sm font-bold">{dict.contact.messageTitle}</p>
              <p className="mt-2 text-xs leading-relaxed text-navy/70">{dict.contact.messageText}</p>
              <a href={whatsapp} target="_blank" rel="noreferrer" className={buttonClass("primary", "md", "mt-4")}>
                <MessageCircle className="h-4 w-4" /> {dict.contact.whatsappCta}
              </a>
            </div>
          </div>

          <div
            data-reveal="right"
            data-tilt3d="4"
            className="relative isolate min-h-[420px] overflow-hidden rounded-[2rem] border border-laam-sand/30 bg-navy-light shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)]"
          >
            <iframe
              title={dict.contact.mapTitle}
              src="https://www.google.com/maps?q=Plaine%20Verte%2C%20Port%20Louis%2C%20Mauritius&output=embed"
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
