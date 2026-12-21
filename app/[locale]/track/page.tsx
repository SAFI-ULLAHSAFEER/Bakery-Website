import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check, ChefHat, PackageCheck, ReceiptText, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { verifyOrderTrackToken } from "@/lib/services/tracking";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { TrackAutoRefresh } from "./track-auto-refresh";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.track.title, robots: { index: false, follow: false } };
}

export default async function TrackPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ o?: string; t?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { o, t } = await searchParams;
  const dict = getDictionary(locale);

  const order =
    o && t && verifyOrderTrackToken(o, t)
      ? await prisma.order.findUnique({
          where: { id: o },
          include: { items: { orderBy: { id: "asc" } }, branch: { select: { code: true, name: true } } },
        })
      : null;

  if (!order) {
    return (
      <section className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <div className="max-w-lg rounded-[2rem] border border-ink/10 bg-white/70 p-8 text-center shadow-[var(--shadow-soft)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-pomegranate/10 text-pomegranate">
            <XCircle className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold">{dict.track.invalidTitle}</h1>
          <p className="mt-2 text-sm text-ink/65">{dict.track.invalidText}</p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href={`/${locale}`} variant="outline">
              {dict.track.goHome}
            </ButtonLink>
          </div>
        </div>
      </section>
    );
  }

  const cancelled = order.status === "CANCELLED" || order.status === "REFUNDED" || order.fulfillmentStatus === "CANCELLED";
  const current = order.fulfillmentStatus;

  const steps = [
    { key: "PENDING", label: dict.track.statusPending, time: order.paidAt ?? order.createdAt, icon: ReceiptText },
    { key: "PREPARING", label: dict.track.statusPreparing, time: order.preparingAt, icon: ChefHat },
    { key: "READY", label: dict.track.statusReady, time: order.readyAt, icon: PackageCheck },
    { key: "COLLECTED", label: dict.track.statusCollected, time: order.collectedAt, icon: Check },
  ];
  const activeIndex = cancelled ? -1 : steps.findIndex((step) => step.key === current);

  const statusHint = cancelled
    ? dict.track.statusCancelledHint
    : current === "PREPARING"
      ? dict.track.statusPreparingHint
      : current === "READY"
        ? dict.track.statusReadyHint
        : current === "COLLECTED"
          ? dict.track.statusCollectedHint
          : dict.track.statusPendingHint;

  const channelLabel =
    order.channel === "PICKUP"
      ? dict.track.channelPickup
      : order.channel === "DELIVERY"
        ? dict.track.channelDelivery
        : dict.track.channelPos;

  const timeFormat = new Intl.DateTimeFormat(locale === "ar" ? "ar-MU" : locale === "fr" ? "fr-MU" : "en-GB", {
    timeZone: "Indian/Mauritius",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <section className="container-page py-10 lg:py-14">
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-ink/10 bg-white/70 p-6 shadow-[var(--shadow-soft)] sm:p-9">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">{dict.track.eyebrow}</p>
            <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{dict.track.title}</h1>
            <p className="mt-2 text-sm text-ink/65">{dict.track.subtitle}</p>
          </div>
          <TrackAutoRefresh label={dict.track.refreshed} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream/70 p-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/55">{dict.track.order}</p>
            <p className="font-mono text-lg font-bold">{order.orderNo}</p>
          </div>
          <div className="text-end">
            <p className="text-[11px] text-ink/55">{dict.track.placed}</p>
            <p className="text-sm font-semibold">{timeFormat.format(order.paidAt ?? order.createdAt)}</p>
          </div>
          <Badge tone={cancelled ? "red" : current === "READY" ? "olive" : "gold"}>
            {channelLabel} · {cancelled ? dict.track.statusCancelled : steps[Math.max(activeIndex, 0)]?.label}
          </Badge>
        </div>

        <ol className="mt-7 space-y-0">
          {steps.map((step, index) => {
            const done = !cancelled && activeIndex >= index;
            const isCurrent = !cancelled && activeIndex === index;
            const Icon = step.icon;
            return (
              <li key={step.key} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 ${
                      done
                        ? "border-pomegranate bg-pomegranate text-cream"
                        : "border-ink/15 bg-white text-ink/40"
                    } ${isCurrent ? "ring-4 ring-pomegranate/15" : ""}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {index < steps.length - 1 ? (
                    <span className={`h-10 w-0.5 ${done && activeIndex > index ? "bg-pomegranate" : "bg-ink/10"}`} />
                  ) : null}
                </div>
                <div className="pb-4">
                  <p className={`text-sm font-semibold ${done ? "text-ink" : "text-ink/45"}`}>{step.label}</p>
                  {step.time ? (
                    <p className="text-xs text-ink/55">{timeFormat.format(step.time)}</p>
                  ) : done ? null : (
                    <p className="text-xs text-ink/35">—</p>
                  )}
                  {isCurrent ? <p className="mt-1 text-xs text-ink/65">{statusHint}</p> : null}
                </div>
              </li>
            );
          })}
        </ol>

        {cancelled ? (
          <p className="rounded-xl border border-pomegranate/20 bg-pomegranate/5 p-3 text-sm text-pomegranate">
            {dict.track.statusCancelledHint}
          </p>
        ) : null}

        <div className="mt-4 rounded-2xl border border-ink/10 bg-white/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/55">{dict.track.items}</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="min-w-0 truncate">
                  {item.quantity}× {item.nameSnapshot}
                </span>
                <span className="font-semibold">{formatMoney(Number(item.lineTotal))}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-dashed border-ink/15 pt-2 text-sm font-bold">
            <span>{dict.track.total}</span>
            <span>{formatMoney(Number(order.total))}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href={`/${locale}/order`} variant="primary">
            {dict.track.goMenu}
          </ButtonLink>
          <Link href={`/${locale}`} className="inline-flex items-center justify-center text-sm font-semibold text-ink/60 hover:text-pomegranate">
            {dict.track.goHome}
          </Link>
        </div>
      </div>
    </section>
  );
}
