import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const page = dict.privacy;

  return (
    <div className="min-h-screen">
      <section className="container-page max-w-3xl pb-20 pt-28 lg:pt-32">
        <p className="eyebrow lite-rise">{page.eyebrow}</p>
        <h1 className="lite-rise mt-3 font-poster text-4xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-laam-cream sm:text-5xl">
          {page.title}
        </h1>
        <p className="lite-rise mt-3 text-sm text-laam-cream/55">{page.updated}</p>
        <div className="mt-10 space-y-8">
          {page.sections.map((section, index) => (
            <div key={section.h} data-reveal className="border-t border-laam-sand/15 pt-6">
              <h2 className="font-poster text-xl font-extrabold uppercase tracking-[0.03em] text-laam-cream">
                {index + 1}. {section.h}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-laam-cream/70">{section.p}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
