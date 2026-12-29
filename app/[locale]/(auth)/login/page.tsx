import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Star } from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SpinBadge } from "@/components/site/spin-badge";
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
    <div className="lite-rise relative rounded-[2rem] bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)] sm:p-10">
      <div
        aria-hidden
        className="auth-seal pointer-events-none absolute -right-4 -top-7 hidden h-[92px] w-[92px] items-center justify-center rounded-full border border-laam-sand/45 bg-navy shadow-[0_20px_44px_-14px_rgba(4,8,18,0.9)] sm:flex"
      >
        <span className="auth-seal-glow" />
        <SpinBadge size={88} text={`LAAM · ${dict.nav.loyalty} · `} />
      </div>
      <p className="eyebrow">LAAM</p>
      <h1 className="mt-3 font-poster text-3xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy">{dict.auth.loginTitle}</h1>
      <p className="mt-2 text-sm text-navy/70">{dict.auth.loginSubtitle}</p>
      <div className="auth-stamp-strip mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-navy/10 bg-white/70 px-4 py-3">
        <div className="flex items-center gap-1.5" aria-hidden>
          {Array.from({ length: 10 }).map((_, index) => (
            <span
              key={index}
              className={index < 5 ? "auth-mini-stamp auth-mini-stamp--filled" : "auth-mini-stamp auth-mini-stamp--empty"}
              style={{ "--stamp-delay": `${index * 80}ms` } as CSSProperties}
            >
              {index < 5 ? <Star className="h-2.5 w-2.5 fill-navy-deep text-navy-deep" /> : null}
            </span>
          ))}
        </div>
        <p className="text-xs font-semibold leading-snug text-navy/70">{dict.auth.loginStampHint}</p>
      </div>
      <div className="mt-5 sm:mt-6">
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
      <p className="mt-2 text-center text-xs text-navy/60">
        {dict.auth.staffQuestion}{" "}
        <Link href="/staff/login" className="font-semibold text-navy/70 hover:text-navy">
          {dict.auth.staffSignIn} <span aria-hidden className="inline-block rtl:rotate-180">→</span>
        </Link>
      </p>
    </div>
  );
}
