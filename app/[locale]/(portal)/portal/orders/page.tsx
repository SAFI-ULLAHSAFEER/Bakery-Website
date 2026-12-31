import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { fill, getDictionary, isLocale } from "@/lib/i18n";
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { buildOrderTrackPath } from "@/lib/services/tracking";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function PortalOrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const customer = await getCurrentCustomer();
  if (!customer) redirect(`/${locale}/login`);
  const dict = getDictionary(locale);

  const channelLabels: Record<string, string> = {
    POS: dict.track.channelPos,
    PICKUP: dict.track.channelPickup,
    DELIVERY: dict.track.channelDelivery,
  };
  const statusLabels: Record<string, string> = {
    PAID: dict.order.paid,
    REFUNDED: dict.portal.statusRefunded,
    CANCELLED: dict.track.statusCancelled,
    DRAFT: dict.portal.statusDraft,
  };

  const orders = await prisma.order.findMany({
    where: { customerId: customer.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">{dict.portal.ordersTitle}</h1>
        <p className="mt-1 text-sm text-ink/65">{dict.portal.history}</p>
      </div>

      {orders.length ? (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="rounded-2xl border border-ink/10 bg-white/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-bold" dir="ltr">{order.orderNo}</p>
                  <p className="mt-0.5 text-xs text-ink/60">
                    {formatDate(order.createdAt, locale)} · {channelLabels[order.channel] ?? order.channel} ·{" "}
                    {fill(dict.portal.itemsCount, { count: order.items.length })}
                    {order.scheduledFor ? (
                      <span className="block font-semibold text-pomegranate">
                        {dict.portal.scheduledFor} {formatDateTime(order.scheduledFor, locale)}
                      </span>
                    ) : null}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    tone={
                      order.status !== "PAID"
                        ? order.status === "REFUNDED"
                          ? "red"
                          : "outline"
                        : order.paidAt
                          ? "olive"
                          : "gold"
                    }
                  >
                    {/* A counter order is queued, not settled — calling it Paid hides the money still owed. */}
                    {order.status === "PAID" && !order.paidAt
                      ? dict.portal.statusPayAtCounter
                      : (statusLabels[order.status] ?? order.status)}
                  </Badge>
                  <p className="text-sm font-bold">{formatMoney(Number(order.total))}</p>
                </div>
              </div>
              <p className="mt-3 truncate text-xs text-ink/65">
                {order.items.map((item) => `${item.quantity}× ${item.nameSnapshot}`).join(" · ")}
              </p>
              <div className="mt-3 flex justify-end">
                <Link
                  href={buildOrderTrackPath(order.id, locale)}
                  className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-ink transition hover:border-pomegranate hover:text-pomegranate"
                >
                  {dict.portal.trackOrder} →
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-ink/15 bg-white/40 p-10 text-center text-sm text-ink/65">
          {dict.portal.noOrders}
        </p>
      )}
    </div>
  );
}
