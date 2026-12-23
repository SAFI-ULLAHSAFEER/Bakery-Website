import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getDictionary, isLocale } from "@/lib/i18n";
import { ForgotPasswordForm } from "./forgot-password-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDictionary(locale).auth.forgotTitle, robots: { index: false, follow: false } };
}

export default async function ForgotPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="lite-rise rounded-[2rem] bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)] sm:p-10">
      <p className="eyebrow">LAAM</p>
      <h1 className="mt-3 font-poster text-3xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy">{dict.auth.forgotTitle}</h1>
      <p className="mt-2 text-sm text-navy/70">{dict.auth.forgotSubtitle}</p>
      <div className="mt-5 sm:mt-7">
        <ForgotPasswordForm locale={locale} dict={dict.auth} />
      </div>
      <p className="mt-5 text-center text-sm text-navy/65">
        <Link href={`/${locale}/login`} className="font-semibold text-pomegranate hover:underline">
          {dict.auth.backToLogin}
        </Link>
      </p>
    </div>
  );
}
