import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getDictionary, isLocale } from "@/lib/i18n";
import { LoginForm } from "./login-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDictionary(locale).auth.loginTitle };
}

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="rounded-[2rem] border border-ink/10 bg-white/70 p-7 shadow-[var(--shadow-soft)] sm:p-10">
      <p className="eyebrow">Bab-AlYemen</p>
      <h1 className="mt-3 font-display text-3xl font-semibold">{dict.auth.loginTitle}</h1>
      <p className="mt-2 text-sm text-ink/55">{dict.auth.loginSubtitle}</p>
      <div className="mt-7">
        <LoginForm locale={locale} dict={dict.auth} />
      </div>
      <p className="mt-6 text-center text-sm text-ink/55">
        {dict.auth.needAccount}{" "}
        <Link href={`/${locale}/register`} className="font-semibold text-pomegranate hover:underline">
          {dict.auth.createAccount}
        </Link>
      </p>
      <p className="mt-2 text-center text-xs text-ink/35">
        Staff?{" "}
        <Link href="/staff/login" className="font-semibold text-ink/60 hover:text-ink">
          Staff sign in →
        </Link>
      </p>
    </div>
  );
}
