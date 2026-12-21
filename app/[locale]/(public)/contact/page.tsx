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
    <>
      <section className="container-page pb-14 pt-24 lg:pb-20 lg:pt-28">
        <p className="eyebrow" data-ed-track>{dict.nav.contact}</p>
        <h1 data-ed-words data-ed-jelly className="mt-4 font-display text-4xl font-semibold sm:text-5xl">{dict.contact.title}</h1>
        <p className="mt-3 max-w-xl text-base text-ink/60" data-ed-fade>{dict.contact.subtitle}</p>

        <div className="mt-10 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-3" data-ed-group>
            {[
              { icon: MapPin, label: dict.contact.addressTitle, value: dict.contact.addressValue },
              { icon: Clock, label: dict.contact.hoursTitle, value: dict.contact.hoursValue },
              { icon: Phone, label: dict.contact.phoneTitle, value: phone },
              { icon: Mail, label: dict.contact.emailTitle, value: email },
            ].map((item) => (
              <div key={item.label} data-ed-item className="flex gap-4 rounded-2xl border border-ink/10 bg-white/60 p-5 transition-colors duration-300 hover:border-gold/45">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pomegranate/10 text-pomegranate">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60">{item.label}</p>
                  <p className="mt-1 text-sm font-medium">{item.value}</p>
                </div>
              </div>
            ))}

            <div data-ed-item className="rounded-2xl bg-ink p-6 text-cream">
              <p className="text-sm font-semibold">{dict.contact.messageTitle}</p>
              <p className="mt-2 text-xs leading-relaxed text-cream/60">{dict.contact.messageText}</p>
              <a href={whatsapp} target="_blank" rel="noreferrer" className={buttonClass("gold", "md", "mt-4")}>
                <MessageCircle className="h-4 w-4" /> {dict.contact.whatsappCta}
              </a>
            </div>
          </div>

          <div data-ed-media data-sig-contact className="relative isolate min-h-[420px] overflow-hidden rounded-[2rem] border border-ink/10 bg-sand">
            <iframe
              title={dict.contact.mapTitle}
              src="https://www.google.com/maps?q=Plaine%20Verte%2C%20Port%20Louis%2C%20Mauritius&output=embed"
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <svg data-sig-route aria-hidden className="sig-route" viewBox="0 0 320 260" preserveAspectRatio="none">
              <path d="M 26 232 C 78 224 92 170 138 164 S 196 142 214 124" />
            </svg>
            <span aria-hidden data-sig-pulse className="sig-pulse" />
            <span aria-hidden data-sig-pin className="sig-pin">
              <MapPin className="h-5 w-5" />
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
