import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getDictionary, isLocale } from "@/lib/i18n";
import { LoginForm } from "./login-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDictionary(locale).auth.loginTitle };
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { next } = await searchParams;
  const dict = getDictionary(locale);

  return (
    <div className="lite-rise rounded-[2rem] bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)] sm:p-10">
      <p className="eyebrow">LAAM</p>
      <h1 className="mt-3 font-poster text-3xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy">{dict.auth.loginTitle}</h1>
      <p className="mt-2 text-sm text-navy/70">{dict.auth.loginSubtitle}</p>
      <div className="mt-5 sm:mt-7">
        <LoginForm locale={locale} dict={dict.auth} next={next} />
      </div>
      <p className="mt-5 text-center text-sm text-navy/65">
        {dict.auth.needAccount}{" "}
        <Link
          href={`/${locale}/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-semibold text-pomegranate hover:underline"
        >
          {dict.auth.createAccount}
        </Link>
      </p>
      <p className="mt-3 text-center text-xs leading-relaxed text-navy/60">
        <Link href={`/${locale}/forgot-password`} className="font-semibold text-pomegranate hover:underline">
          {dict.auth.forgotPassword}
        </Link>
      </p>
      <p className="mt-2 text-center text-xs text-navy/60">
        {dict.auth.staffQuestion}{" "}
        <Link href="/staff/login" className="font-semibold text-navy/70 hover:text-navy">
          {dict.auth.staffSignIn} <span aria-hidden className="inline-block rtl:rotate-180">→</span>
        </Link>
      </p>
    </div>
  );
}
