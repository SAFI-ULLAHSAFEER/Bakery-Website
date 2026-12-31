import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check, ChefHat, PackageCheck, ReceiptText, XCircle, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { verifyOrderTrackToken } from "@/lib/services/tracking";
import { TrackAutoRefresh } from "./track-auto-refresh";
import { TrackRemember } from "@/components/site/track-remember";
import { TrackStage } from "@/components/site/track-stage";
import { WhatsAppWidget } from "@/components/site/whatsapp-widget";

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

  /* ── Invalid / not found ─────────────────────────────────────────── */
  if (!order) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-navy px-4 py-16">
        <div className="w-full max-w-md rounded-[2rem] border border-laam-sand/20 bg-navy-light/60 p-8 text-center shadow-[0_32px_64px_-24px_rgba(4,8,18,0.9)] backdrop-blur-sm">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-laam-sand/10 text-laam-sand">
            <XCircle className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-poster text-3xl font-extrabold uppercase tracking-[0.04em] text-laam-cream">
            {dict.track.invalidTitle}
          </h1>
          <p className="mt-2 text-sm text-laam-cream/60">{dict.track.invalidText}</p>
          <Link
            href={`/${locale}`}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-laam-sand/60 bg-laam-cream px-5 py-2.5 font-poster text-sm font-extrabold uppercase tracking-[0.06em] text-navy transition hover:bg-laam-sand"
          >
            {dict.track.goHome}
          </Link>
        </div>
      </section>
    );
  }

  const cancelled = order.status === "CANCELLED" || order.status === "REFUNDED" || order.fulfillmentStatus === "CANCELLED";
  const current = order.fulfillmentStatus;
  const advance = Boolean(order.scheduledFor && order.scheduledFor.getTime() > Date.now());

  const steps = [
    { key: "PENDING",   label: dict.track.statusPending,   time: order.paidAt ?? order.createdAt, Icon: ReceiptText },
    { key: "PREPARING", label: dict.track.statusPreparing, time: order.preparingAt,               Icon: ChefHat     },
    { key: "READY",     label: dict.track.statusReady,     time: order.readyAt,                   Icon: PackageCheck},
    { key: "COLLECTED", label: dict.track.statusCollected, time: order.collectedAt,               Icon: Check       },
  ];
  const activeIndex = cancelled ? -1 : steps.findIndex((s) => s.key === current);

  const statusHint = cancelled
    ? dict.track.statusCancelledHint
    : current === "PREPARING"  ? dict.track.statusPreparingHint
    : current === "READY"      ? dict.track.statusReadyHint
    : current === "COLLECTED"  ? dict.track.statusCollectedHint
    : advance                  ? dict.track.statusBookedHint
    :                          dict.track.statusPendingHint;

  const channelLabel =
    order.channel === "PICKUP"   ? dict.track.channelPickup
    : order.channel === "DELIVERY" ? dict.track.channelDelivery
    :                                dict.track.channelPos;

  const timeFormat = new Intl.DateTimeFormat(
    locale === "ar" ? "ar-MU" : locale === "fr" ? "fr-MU" : "en-GB",
    { timeZone: "Indian/Mauritius", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" },
  );

  /* colour helpers */
  const stepDone  = (i: number) => !cancelled && activeIndex >= i;
  const stepCurrent = (i: number) => !cancelled && activeIndex === i;

  return (
    <section className="min-h-screen bg-navy px-4 py-10 lg:py-14">
      <TrackRemember
        orderNo={order.orderNo}
        trackPath={`/${locale}/track?o=${encodeURIComponent(o!)}&t=${encodeURIComponent(t!)}`}
      />
      <div className="mx-auto max-w-xl">

        {/* Back link */}
        <Link
          href={`/${locale}`}
          className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-laam-sand/70 transition hover:text-laam-sand"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {dict.track.goHome}
        </Link>

        {/* Main card */}
        <div className="overflow-hidden rounded-[2rem] border border-laam-sand/20 bg-navy-light/50 shadow-[0_40px_80px_-32px_rgba(4,8,18,0.95)] backdrop-blur-sm">

          {/* Top sand stripe */}
          <div className="h-1 w-full bg-gradient-to-r from-transparent via-laam-sand to-transparent" />

          {/* Header */}
          <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-4 sm:px-8">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.32em] text-laam-sand/60">
                {dict.track.eyebrow}
              </p>
              <h1 className="mt-1 font-poster text-3xl font-extrabold uppercase leading-tight tracking-[0.03em] text-laam-cream sm:text-4xl">
                {dict.track.title}
              </h1>
            </div>
            <TrackAutoRefresh label={dict.track.refreshed} />
          </div>

          {/* Order meta pill */}
          <div className="mx-6 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-laam-sand/15 bg-navy/60 px-5 py-3.5 sm:mx-8">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-laam-sand/80">
                {dict.track.order}
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold text-laam-cream">{order.orderNo}</p>
            </div>
            <div className="text-end">
              <p className="text-[9px] text-laam-sand/80">{dict.track.placed}</p>
              <p className="mt-0.5 text-sm font-semibold text-laam-cream">
                {timeFormat.format(order.paidAt ?? order.createdAt)}
              </p>
              {advance && order.scheduledFor ? (
                <p className="mt-1 text-[11px] font-semibold text-laam-sand">
                  {dict.track.stageBooked} {timeFormat.format(order.scheduledFor)}
                </p>
              ) : null}
            </div>
            <span
              className={[
                "rounded-full px-3 py-1 font-poster text-xs font-extrabold uppercase tracking-[0.07em]",
                cancelled
                  ? "bg-laam-warm/20 text-laam-warm"
                  : current === "COLLECTED"
                  ? "bg-laam-sand/20 text-laam-sand"
                  : "bg-laam-sand/15 text-laam-cream",
              ].join(" ")}
            >
              {channelLabel} · {cancelled ? dict.track.statusCancelled : steps[Math.max(activeIndex, 0)]?.label}
            </span>
          </div>

          {/* Animated kitchen / rider stage */}
          <div className="mx-6 mb-5 sm:mx-8">
            <TrackStage
              status={
                cancelled
                  ? "CANCELLED"
                  : current === "PREPARING"
                    ? "PREPARING"
                    : current === "READY"
                      ? "READY"
                      : current === "COLLECTED"
                        ? "COLLECTED"
                        : "PENDING"
              }
              channel={order.channel}
              labels={{
                title: dict.track.stageTitle,
                kitchen: dict.track.stageKitchen,
                counter: dict.track.stageCounter,
                door: dict.track.stageDoor,
                pending: dict.track.stagePending,
                preparing: dict.track.stagePreparing,
                ready: dict.track.stageReady,
                collected: dict.track.stageCollected,
                eta: dict.track.stageEta,
                etaPending: dict.track.stageEtaPending,
                etaPreparing: dict.track.stageEtaPreparing,
                etaReady: dict.track.stageEtaReady,
                etaCollected: dict.track.stageEtaCollected,
                booked: dict.track.stageBooked,
                progress: dict.track.stageProgress,
                delivery: dict.track.stageDelivery,
              }}
              bookedFor={advance && order.scheduledFor ? timeFormat.format(order.scheduledFor) : undefined}
            />
          </div>

          {/* Timeline */}
          <ol className="space-y-0 px-6 pb-2 sm:px-8">
            {steps.map((step, i) => {
              const done = stepDone(i);
              const isNow = stepCurrent(i);
              const { Icon } = step;
              return (
                <li key={step.key} className="flex gap-4">
                  {/* Icon + connector */}
                  <div className="flex flex-col items-center">
                    <span
                      className={[
                        "grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 transition-all duration-500",
                        done
                          ? "border-laam-sand bg-laam-sand text-navy-deep shadow-[0_6px_18px_-6px_rgba(216,192,160,0.6)]"
                          : "border-laam-sand/20 bg-navy/50 text-laam-sand/35",
                        isNow ? "ring-4 ring-laam-sand/20" : "",
                      ].join(" ")}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    {i < steps.length - 1 && (
                      <span
                        className={[
                          "w-0.5 flex-1 min-h-[2.5rem] transition-all duration-700",
                          done && activeIndex > i ? "bg-laam-sand/60" : "bg-laam-sand/12",
                        ].join(" ")}
                      />
                    )}
                  </div>

                  {/* Text */}
                  <div className="pb-5 pt-1.5">
                    <p className={`text-sm font-semibold ${done ? "text-laam-cream" : "text-laam-cream/35"}`}>
                      {step.label}
                    </p>
                    {step.time ? (
                      <p className="mt-0.5 text-xs text-laam-sand/80">
                        {timeFormat.format(step.time)}
                      </p>
                    ) : done ? null : (
                      <p className="mt-0.5 text-xs text-laam-cream/60">—</p>
                    )}
                    {isNow && (
                      <p className="mt-1 text-xs text-laam-sand/80">{statusHint}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {cancelled && (
            <div className="mx-6 mb-4 rounded-xl border border-laam-warm/25 bg-laam-warm/10 p-3 text-sm text-laam-warm sm:mx-8">
              {dict.track.statusCancelledHint}
            </div>
          )}

          {/* Items */}
          <div className="mx-6 mb-6 rounded-2xl border border-laam-sand/15 bg-navy/50 p-4 sm:mx-8">
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-laam-sand/80">
              {dict.track.items}
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 border-b border-laam-sand/10 pb-2 last:border-0 last:pb-0">
                  <span className="min-w-0 truncate text-laam-cream">
                    {item.quantity}× {item.nameSnapshot}
                  </span>
                  <span className="font-semibold text-laam-cream">{formatMoney(Number(item.lineTotal))}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-laam-sand/20 pt-3 text-sm font-bold text-laam-cream">
              <span>{dict.track.total}</span>
              <span className="font-poster text-base tracking-wide">{formatMoney(Number(order.total))}</span>
            </div>
          </div>

          {/* Bottom sand stripe */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-laam-sand/30 to-transparent" />

          {/* Actions */}
          <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:px-8">
            <Link
              href={`/${locale}/order`}
              className="flex-1 rounded-full bg-laam-cream px-5 py-3 text-center font-poster text-sm font-extrabold uppercase tracking-[0.07em] text-navy transition hover:bg-laam-sand"
            >
              {dict.track.goMenu}
            </Link>
            <Link
              href={`/${locale}`}
              className="flex-1 rounded-full border border-laam-sand/30 px-5 py-3 text-center font-poster text-sm font-extrabold uppercase tracking-[0.07em] text-laam-cream/70 transition hover:border-laam-sand/60 hover:text-laam-cream"
            >
              {dict.track.goHome}
            </Link>
          </div>
        </div>

        {/* Auto-refresh note */}
        <p className="mt-4 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-laam-sand/35">
          {dict.track.refreshed}
        </p>
      </div>
      <WhatsAppWidget locale={locale} />
    </section>
  );
}
