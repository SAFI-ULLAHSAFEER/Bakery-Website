import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Landmark, ShieldCheck, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { fill, getDictionary, isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { verifyJuicePaymentToken } from "@/lib/services/payment-tokens";
import { juiceLive } from "@/lib/providers/juice";
import { buildOrderConfirmedPath } from "@/lib/services/tracking";
import { buttonClass } from "@/components/ui/button";
import { cancelJuiceSandboxAction, payJuiceSandboxAction } from "@/app/actions/juice-pay";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.payJuice.title, robots: { index: false, follow: false } };
}

function InfoCard({
  title,
  text,
  locale,
  children,
}: {
  title: string;
  text: string;
  locale: string;
  children?: ReactNode;
}) {
  return (
    <div className="bg-navy">
      <section className="container-page flex min-h-[80vh] items-center justify-center pb-16 pt-28 lg:pt-32">
        <div className="lite-rise max-w-lg rounded-[2rem] bg-laam-cream p-8 text-center text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-pomegranate/10 text-pomegranate">
            <XCircle className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-poster text-3xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy">{title}</h1>
          <p className="mt-2 text-sm text-navy/70">{text}</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {children}
            <Link href={`/${locale}/order`} className={buttonClass("outline", "md")}>
              {getDictionary(locale).payJuice.backMenu}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function isExpiredToken(token?: string) {
  if (!token) return false;
  const exp = Number(token.split(".")[0]);
  return Number.isFinite(exp) && exp < Date.now();
}

export default async function JuiceSandboxPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ o?: string; t?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { o, t } = await searchParams;

  const tokenOk = Boolean(o && t && verifyJuicePaymentToken(o, t));
  const expired = isExpiredToken(t);

  const order =
    tokenOk && !juiceLive()
      ? await prisma.order.findUnique({
          where: { id: o },
          include: {
            items: { orderBy: { id: "asc" } },
            payments: { where: { provider: "JUICE" }, orderBy: { createdAt: "desc" }, take: 1 },
          },
        })
      : null;

  if (!order || !order.payments.length) {
    return expired ? (
      <InfoCard title={dict.payJuice.expiredTitle} text={dict.payJuice.expiredText} locale={locale} />
    ) : (
      <InfoCard title={dict.payJuice.invalidTitle} text={dict.payJuice.invalidText} locale={locale} />
    );
  }

  if (order.status !== "DRAFT") {
    return (
      <InfoCard title={dict.payJuice.statusTitle} text={dict.payJuice.statusText} locale={locale}>
        <Link href={buildOrderConfirmedPath(order.id, locale)} className={buttonClass("primary", "md")}>
          {dict.confirm.track}
        </Link>
      </InfoCard>
    );
  }

  return (
    <div className="min-h-screen bg-navy">
      <section className="container-page pb-16 pt-28 lg:pb-24 lg:pt-32">
        <div className="mx-auto max-w-xl">
          <div className="lite-rise rounded-[2rem] bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)] sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-navy text-laam-sand">
                <Landmark className="h-5 w-5" />
              </span>
              <div>
                <p className="eyebrow text-navy/60">{dict.payJuice.title}</p>
                <span className="inline-flex items-center rounded-full bg-navy px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-laam-sand">
                  {dict.payJuice.sandboxTitle}
                </span>
              </div>
            </div>

            <p className="mt-4 rounded-xl border border-navy/15 bg-navy/5 px-3 py-2 text-xs leading-relaxed text-navy/75">
              {dict.payJuice.sandboxText}
            </p>

            <div className="mt-5 rounded-2xl bg-white/70 p-5">
              <div className="flex justify-between text-sm">
                <span className="text-navy/60">{dict.payJuice.orderLabel}</span>
                <span className="font-mono font-bold">{order.orderNo}</span>
              </div>
              <ul className="mt-3 space-y-1.5 border-t border-dashed border-navy/15 pt-3 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span className="min-w-0 truncate">
                      {item.quantity}× {item.nameSnapshot}
                    </span>
                    <span className="font-semibold">{formatMoney(Number(item.lineTotal))}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-navy/15 pt-3 text-base font-bold">
                <span>{dict.payJuice.amountLabel}</span>
                <span>{formatMoney(Number(order.total))}</span>
              </div>
            </div>

            <form action={payJuiceSandboxAction} className="mt-6">
              <input type="hidden" name="o" value={order.id} />
              <input type="hidden" name="t" value={t} />
              <input type="hidden" name="l" value={locale} />
              <button type="submit" className={buttonClass("primary", "lg", "w-full")}>
                <ShieldCheck className="h-4 w-4" />
                {fill(dict.payJuice.payNow, { amount: formatMoney(Number(order.total)) })}
              </button>
            </form>

            <form action={cancelJuiceSandboxAction} className="mt-3">
              <input type="hidden" name="o" value={order.id} />
              <input type="hidden" name="t" value={t} />
              <input type="hidden" name="l" value={locale} />
              <button type="submit" className={buttonClass("outline", "md", "w-full")}>
                {dict.payJuice.cancel}
              </button>
            </form>

            <p className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-navy/55">
              <ShieldCheck className="h-3.5 w-3.5" />
              {dict.payJuice.secure}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
