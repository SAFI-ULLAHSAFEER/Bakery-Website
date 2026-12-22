import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Clock3, MessageCircle, RotateCcw, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { buildOrderTrackPath, verifyOrderTrackToken } from "@/lib/services/tracking";
import { buildWhatsAppLink } from "@/lib/providers";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.confirm.paidTitle, robots: { index: false, follow: false } };
}

export default async function OrderConfirmedPage({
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

  const order =
    o && t && verifyOrderTrackToken(o, t)
      ? await prisma.order.findUnique({
          where: { id: o },
          include: {
            items: { orderBy: { id: "asc" } },
            payments: { orderBy: { createdAt: "desc" }, take: 1 },
            stampEntries: { where: { reason: "PURCHASE" } },
            pointsEntries: { where: { reason: "PURCHASE" } },
          },
        })
      : null;

  if (!order) notFound();

  const state =
    order.status === "PAID"
      ? "paid"
      : order.status === "REFUNDED"
        ? "refunded"
        : order.status === "CANCELLED"
          ? "cancelled"
          : "draft";

  const view = {
    paid: { icon: CheckCircle2, tone: "olive" as const, title: dict.confirm.paidTitle, text: dict.confirm.paidText },
    cancelled: { icon: XCircle, tone: "red" as const, title: dict.confirm.cancelledTitle, text: dict.confirm.cancelledText },
    draft: { icon: Clock3, tone: "gold" as const, title: dict.confirm.draftTitle, text: dict.confirm.draftText },
    refunded: { icon: RotateCcw, tone: "red" as const, title: dict.confirm.refundedTitle, text: dict.confirm.refundedText },
  }[state];
  const Icon = view.icon;

  const stamps = order.stampEntries.reduce((sum, entry) => sum + entry.delta, 0);
  const points = order.pointsEntries.reduce((sum, entry) => sum + entry.delta, 0);
  const payment = order.payments[0];
  const timeFormat = new Intl.DateTimeFormat(locale === "ar" ? "ar-MU" : locale === "fr" ? "fr-MU" : "en-GB", {
    timeZone: "Indian/Mauritius",
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  const whatsapp = buildWhatsAppLink(
    `Hello LAAM! My online order ${order.orderNo} — Rs ${Number(order.total).toFixed(0)}.`
  );

  return (
    <div className="min-h-screen bg-navy">
      <section className="container-page pb-16 pt-28 lg:pb-24 lg:pt-32">
        <div className="lite-rise relative mx-auto max-w-2xl overflow-hidden rounded-[2rem] bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)] sm:p-9">
          <div className="text-center">
            <span
              className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${
                state === "paid" ? "bg-olive/15 text-olive" : state === "draft" ? "bg-saffron/20 text-gold-dark" : "bg-pomegranate/10 text-pomegranate"
              }`}
            >
              <Icon className="h-7 w-7" />
            </span>
            <h1 className="mt-5 font-poster text-4xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-navy sm:text-5xl">
              {view.title}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-navy/70">{view.text}</p>
          </div>

          <div className="mt-6 rounded-2xl bg-white/70 p-5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-navy/60">{dict.confirm.orderNo}</span>
              <span data-order-stamp className="inline-block font-mono font-bold">{order.orderNo}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-navy/60">{dict.confirm.total}</span>
              <span className="font-bold">{formatMoney(Number(order.total))}</span>
            </div>
            {order.scheduledFor ? (
              <div className="mt-2 flex items-center justify-between">
                <span className="text-navy/60">{dict.confirm.scheduledFor}</span>
                <span className="font-semibold">{timeFormat.format(order.scheduledFor)}</span>
              </div>
            ) : null}
            {state === "paid" && (stamps > 0 || points > 0) ? (
              <div className="mt-2 flex items-center justify-between text-pomegranate">
                <span>{dict.confirm.loyalty}</span>
                <span className="font-semibold">
                  +{stamps} {dict.order.stampShort} · +{points} {dict.order.pointsShort}
                </span>
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-navy/15 pt-3">
              <Badge tone={view.tone}>{view.title}</Badge>
              {state === "paid" && payment ? <Badge tone="gold">{payment.mode === "SANDBOX" ? "Sandbox" : "Live"}</Badge> : null}
            </div>
          </div>

          <ul className="mt-4 space-y-1.5 rounded-2xl border border-navy/10 bg-white/60 p-4 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="min-w-0 truncate">
                  {item.quantity}× {item.nameSnapshot}
                </span>
                <span className="font-semibold">{formatMoney(Number(item.lineTotal))}</span>
              </li>
            ))}
          </ul>

          {state === "paid" && payment?.mode === "SANDBOX" ? (
            <p className="mt-4 rounded-xl border border-gold/40 bg-saffron/15 px-3 py-2 text-xs text-navy/75">{dict.confirm.sandboxNote}</p>
          ) : null}

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {state === "paid" ? (
              <Link href={buildOrderTrackPath(order.id, locale)} className={buttonClass("primary", "md")}>
                {dict.confirm.track}
              </Link>
            ) : null}
            <a href={whatsapp} target="_blank" rel="noreferrer" className={buttonClass("outline", "md")}>
              <MessageCircle className="h-4 w-4" /> {dict.confirm.whatsapp}
            </a>
            <Link href={`/${locale}/order`} className={buttonClass("outline", "md")}>
              {dict.confirm.backMenu}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
