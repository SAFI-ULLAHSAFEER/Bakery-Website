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
    <div className="lite-rise rounded-[2rem] bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)] sm:p-10">
      <p className="eyebrow">LAAM</p>
      <h1 className="mt-2 font-poster text-[1.7rem] font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy sm:mt-3 sm:text-3xl">{dict.auth.registerTitle}</h1>
      <p className="mt-2 text-sm text-navy/70">{dict.auth.registerSubtitle}</p>
      <div className="mt-5 sm:mt-7">
        <RegisterForm locale={locale} dict={dict.auth} defaultReferral={ref ?? ""} next={next} />
      </div>
      <p className="mt-5 text-center text-sm text-navy/65">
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
