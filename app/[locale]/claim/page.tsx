import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, Gift, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { verifyOrderClaimToken } from "@/lib/services/claims";
import { formatMoney } from "@/lib/money";
import { Logo } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/button";
import { ClaimForm } from "./claim-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ClaimPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ o?: string; t?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { o: orderId, t: token } = await searchParams;
  const dict = getDictionary(locale);

  const claimPath =
    orderId && token
      ? `/${locale}/claim?o=${encodeURIComponent(orderId)}&t=${encodeURIComponent(token)}`
      : `/${locale}`;

  const customer = await getCurrentCustomer();
  if (!customer) redirect(`/${locale}/login?next=${encodeURIComponent(claimPath)}`);

  const valid = Boolean(orderId && token && verifyOrderClaimToken(orderId, token));
  const order = valid
    ? await prisma.order.findUnique({
        where: { id: orderId! },
        include: { items: { select: { nameSnapshot: true, quantity: true }, orderBy: { id: "asc" } } },
      })
    : null;

  let state: "ready" | "already" | "invalid" = "ready";
  if (!order) state = "invalid";
  else if (order.customerId === customer.id) state = "already";
  else if (order.customerId) state = "already";
  else if (order.status !== "PAID") state = "invalid";

  return (
    <div className="min-h-dvh bg-navy text-laam-cream">
      <header className="border-b border-laam-sand/15 bg-navy/85 backdrop-blur-xl">
        <div className="container-page flex h-[72px] items-center justify-between">
          <Logo href={`/${locale}`} light sub={dict.common.brandSub} />
          <Link href={`/${locale}/portal`} className="text-xs font-semibold text-laam-sand hover:underline">
            {dict.claim.goPortal}
          </Link>
        </div>
      </header>

      <main id="main-content" className="container-page flex justify-center py-10 sm:py-16">
        <div className="w-full max-w-lg">
          <div className="lite-rise rounded-[2rem] bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)] sm:p-8">
            {state === "invalid" ? (
              <div className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-pomegranate/10 text-pomegranate">
                  <ShieldCheck className="h-6 w-6" />
                </span>
                <h1 className="mt-4 font-poster text-3xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy">{dict.claim.invalidTitle}</h1>
                <p className="mt-2 text-sm text-navy/70">{dict.claim.invalidText}</p>
                <ButtonLink href={`/${locale}/menu`} variant="outline" size="md" className="mt-6 w-full">
                  {dict.claim.goMenu} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </ButtonLink>
              </div>
            ) : state === "already" ? (
              <div className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-olive/10 text-olive">
                  <Gift className="h-6 w-6" />
                </span>
                <h1 className="mt-4 font-poster text-3xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy">{dict.claim.alreadyTitle}</h1>
                <p className="mt-2 text-sm text-navy/70">{dict.claim.alreadyText}</p>
                <ButtonLink href={`/${locale}/portal`} variant="primary" size="md" className="mt-6 w-full">
                  {dict.claim.goPortal}
                </ButtonLink>
              </div>
            ) : (
              <>
                <p className="eyebrow">{dict.claim.eyebrow}</p>
                <h1 className="mt-2 font-poster text-3xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy">{dict.claim.title}</h1>
                <p className="mt-2 text-sm text-navy/65">{dict.claim.subtitle}</p>

                <dl className="mt-6 space-y-2 rounded-2xl border border-dashed border-navy/20 bg-white/70 p-4 text-sm">
                  <div className="flex justify-between gap-4 text-navy/65">
                    <dt>{dict.claim.order}</dt>
                    <dd className="font-mono font-semibold text-navy">{order!.orderNo}</dd>
                  </div>
                  <div className="flex justify-between gap-4 text-navy/65">
                    <dt>{dict.claim.items}</dt>
                    <dd className="text-end text-navy">
                      {order!.items.map((item) => `${item.quantity}× ${item.nameSnapshot}`).join(" · ")}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-navy/10 pt-2 text-base font-semibold text-navy">
                    <dt>{dict.claim.total}</dt>
                    <dd>{formatMoney(Number(order!.total))}</dd>
                  </div>
                </dl>

                <div className="mt-6">
                  <ClaimForm locale={locale} orderId={orderId!} token={token!} dict={dict.claim} />
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
