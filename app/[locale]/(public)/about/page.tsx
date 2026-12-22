import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Flame, HeartHandshake, Wheat } from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SafeImage } from "@/components/site/safe-image";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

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
    <div className="bg-navy">
      <section className="container-page grid items-center gap-10 pb-16 pt-28 lg:grid-cols-2 lg:pb-24 lg:pt-32">
        <div>
          <p className="eyebrow lite-rise">LAAM · Est. Port Louis</p>
          <h1 className="lite-rise mt-3 font-poster text-4xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-laam-cream sm:text-5xl lg:text-6xl" style={delay(80)}>
            {dict.about.title}
          </h1>
          <p className="lite-rise mt-4 max-w-lg text-lg text-laam-cream/70" style={delay(160)}>
            {dict.about.subtitle}
          </p>
          <div className="lite-rise mt-8 space-y-4 text-sm leading-relaxed text-laam-cream/75" style={delay(240)}>
            <p>{dict.about.p1}</p>
            <p>{dict.about.p2}</p>
            <p>{dict.about.p3}</p>
          </div>
        </div>
        <div
          data-reveal
          data-tilt3d="5"
          className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-laam-sand/30 bg-navy-light shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)]"
        >
          <SafeImage src="/brand/bakery.png" alt="Fresh bread at LAAM" priority sizes="(max-width: 1024px) 100vw, 50vw" />
        </div>
      </section>

      <section className="container-page pb-16">
        <h2 data-reveal className="font-poster text-3xl font-extrabold uppercase tracking-[0.02em] text-laam-cream sm:text-4xl">
          {dict.about.valuesTitle}
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            { icon: Wheat, text: dict.about.value1 },
            { icon: Flame, text: dict.about.value2 },
            { icon: HeartHandshake, text: dict.about.value3 },
          ].map((value, index) => (
            <div
              key={value.text}
              data-reveal
              data-tilt3d="6"
              style={delay(index * 90)}
              className="rounded-[1.5rem] border border-laam-sand/25 bg-navy-deep/70 p-6 transition-colors hover:border-laam-sand/60"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-laam-sand/15 text-laam-sand">
                <value.icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm font-semibold leading-relaxed text-laam-cream/90">{value.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-20">
        <div data-reveal data-tilt3d="3" className="grid gap-4 overflow-hidden rounded-[2rem] border border-laam-sand/25 bg-navy-deep/70 p-3 sm:grid-cols-3">
          {["/brand/shawarma.png", "/brand/pastries.png", "/brand/drinks.png"].map((src) => (
            <div key={src} className="group relative aspect-square overflow-hidden rounded-2xl bg-navy-light">
              <SafeImage src={src} alt="LAAM food" className="transition duration-700 group-hover:scale-105" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
