import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getDictionary, isLocale } from "@/lib/i18n";
import { RegisterForm } from "./register-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDictionary(locale).auth.registerTitle };
}

export default async function RegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string; b?: string; next?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { ref, next } = await searchParams;
  const dict = getDictionary(locale);

  return (
    <div className="rounded-[2rem] border border-ink/10 bg-white/70 p-7 shadow-[var(--shadow-soft)] sm:p-10">
      <p className="eyebrow">{dict.auth.registerEyebrow}</p>
      <h1 className="mt-3 font-display text-3xl font-semibold">{dict.auth.registerTitle}</h1>
      <p className="mt-2 text-sm text-ink/65">{dict.auth.registerSubtitle}</p>
      <div className="mt-7">
        <RegisterForm locale={locale} dict={dict.auth} defaultReferral={ref ?? ""} next={next} />
      </div>
      <p className="mt-6 text-center text-sm text-ink/65">
        {dict.auth.haveAccount}{" "}
        <Link
          href={`/${locale}/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-semibold text-pomegranate hover:underline"
        >
          {dict.auth.submit}
        </Link>
      </p>
    </div>
  );
}
