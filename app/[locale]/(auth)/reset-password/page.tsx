import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getDictionary, isLocale } from "@/lib/i18n";
import { verifyPasswordResetToken } from "@/lib/services/password-reset";
import { ResetPasswordForm } from "./reset-password-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDictionary(locale).auth.resetTitle, robots: { index: false, follow: false } };
}

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { token } = await searchParams;
  const dict = getDictionary(locale);
  const valid = Boolean(token && verifyPasswordResetToken(token));

  return (
    <div className="lite-rise rounded-[2rem] bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)] sm:p-10">
      <p className="eyebrow">LAAM</p>
      <h1 className="mt-3 font-poster text-3xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy">{dict.auth.resetTitle}</h1>
      <p className="mt-2 text-sm text-navy/70">{dict.auth.resetSubtitle}</p>
      <div className="mt-5 sm:mt-7">
        {valid && token ? (
          <ResetPasswordForm locale={locale} dict={dict.auth} token={token} />
        ) : (
          <div className="space-y-4">
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              {dict.auth.resetInvalid}
            </p>
            <Link
              href={`/${locale}/forgot-password`}
              className="block w-full rounded-full bg-pomegranate px-5 py-3 text-center font-poster text-sm font-extrabold uppercase tracking-[0.07em] text-laam-cream transition hover:bg-pomegranate-dark"
            >
              {dict.auth.forgotSubmit}
            </Link>
          </div>
        )}
      </div>
      <p className="mt-5 text-center text-sm text-navy/65">
        <Link href={`/${locale}/login`} className="font-semibold text-pomegranate hover:underline">
          {dict.auth.backToLogin}
        </Link>
      </p>
    </div>
  );
}
