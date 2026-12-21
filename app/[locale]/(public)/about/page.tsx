import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Flame, HeartHandshake, Wheat } from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SafeImage } from "@/components/site/safe-image";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.about.title, description: dict.about.subtitle };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <section className="container-page grid items-center gap-10 pb-14 pt-24 lg:grid-cols-2 lg:pb-20 lg:pt-28">
        <div>
          <p className="eyebrow" data-ed-track>Bab-AlYemen · Est. Port Louis</p>
          <h1 data-ed-words data-ed-jelly className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">{dict.about.title}</h1>
          <p className="mt-4 text-lg text-ink/60" data-ed-scrub>{dict.about.subtitle}</p>
          <div className="mt-8 space-y-4 text-sm leading-relaxed text-ink/70" data-ed-group>
            <p data-ed-item>{dict.about.p1}</p>
            <p data-ed-item>{dict.about.p2}</p>
            <p data-ed-item>{dict.about.p3}</p>
          </div>
        </div>
        <div data-ed-media data-sig-about className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-ink/10 bg-sand shadow-[var(--shadow-soft)]">
          <div data-ed-parallax className="absolute inset-0">
            <SafeImage src="/brand/bakery.png" alt="Fresh bread at Bab-AlYemen" priority sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
        </div>
      </section>

      <section className="container-page">
        <h2 data-ed-words data-ed-jelly className="font-display text-2xl font-semibold sm:text-3xl">{dict.about.valuesTitle}</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3" data-ed-group>
          {[
            { icon: Wheat, text: dict.about.value1 },
            { icon: Flame, text: dict.about.value2 },
            { icon: HeartHandshake, text: dict.about.value3 },
          ].map((value) => (
            <div key={value.text} data-ed-item data-tilt className="rounded-2xl border border-ink/10 bg-white/60 p-6 shadow-[var(--shadow-card)] hover:border-gold/45">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pomegranate/10 text-pomegranate">
                <value.icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm font-semibold leading-relaxed">{value.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pt-14">
        <div className="grid gap-4 overflow-hidden rounded-3xl border border-ink/10 bg-white/50 p-3 sm:grid-cols-3" data-ed-group>
          {["/brand/shawarma.png", "/brand/pastries.png", "/brand/drinks.png"].map((src) => (
            <div key={src} data-ed-item data-ed-wipe className="group relative aspect-square overflow-hidden rounded-2xl bg-sand">
              <SafeImage src={src} alt="Bab-AlYemen food" className="transition duration-700 group-hover:scale-105" />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
