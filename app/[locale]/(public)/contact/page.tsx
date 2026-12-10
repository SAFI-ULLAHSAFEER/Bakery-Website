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
  const whatsapp = buildWhatsAppLink("Hello Bab-AlYemen! I would like to ask about an order.");

  return (
    <>
      <section className="container-page py-14 lg:py-20">
        <p className="eyebrow">{dict.nav.contact}</p>
        <h1 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">{dict.contact.title}</h1>
        <p className="mt-3 max-w-xl text-base text-ink/60">{dict.contact.subtitle}</p>

        <div className="mt-10 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-3">
            {[
              { icon: MapPin, label: dict.contact.addressTitle, value: "Royal Road, Plaine Verte, Port Louis, Mauritius" },
              { icon: Clock, label: dict.contact.hoursTitle, value: "10:00–22:00 · Friday 14:00–22:00" },
              { icon: Phone, label: dict.contact.phoneTitle, value: "+230 5812 3456" },
              { icon: Mail, label: dict.contact.emailTitle, value: "loaijaffar@yahoo.com" },
            ].map((item) => (
              <div key={item.label} className="flex gap-4 rounded-2xl border border-ink/10 bg-white/60 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pomegranate/10 text-pomegranate">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">{item.label}</p>
                  <p className="mt-1 text-sm font-medium">{item.value}</p>
                </div>
              </div>
            ))}

            <div className="rounded-2xl bg-ink p-6 text-cream">
              <p className="text-sm font-semibold">{dict.contact.messageTitle}</p>
              <p className="mt-2 text-xs leading-relaxed text-cream/60">{dict.contact.messageText}</p>
              <a href={whatsapp} target="_blank" rel="noreferrer" className={buttonClass("gold", "md", "mt-4")}>
                <MessageCircle className="h-4 w-4" /> {dict.contact.whatsappCta}
              </a>
            </div>
          </div>

          <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] border border-ink/10 bg-sand">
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
    </>
  );
}
