import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isLocale } from "@/lib/i18n";
import { verifyJuicePaymentToken } from "@/lib/services/payment-tokens";
import { juiceLive, retrieveJuiceOrder } from "@/lib/providers/juice";
import { cancelJuiceOrder, finalizeJuicePayment } from "@/lib/services/juice";
import { buildOrderConfirmedPath } from "@/lib/services/tracking";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("o") ?? "";
  const token = url.searchParams.get("t") ?? "";
  const localeRaw = url.searchParams.get("l") ?? "en";
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const fallback = new URL(`/${locale}/order`, url.origin);

  if (!juiceLive() || !orderId || !token || !verifyJuicePaymentToken(orderId, token)) {
    return NextResponse.redirect(fallback);
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: { where: { provider: "JUICE" }, orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!order) return NextResponse.redirect(fallback);

  if (order.status === "DRAFT") {
    try {
      const status = await retrieveJuiceOrder(order.orderNo);
      const resultIndicator = url.searchParams.get("resultIndicator");
      const stored = (order.payments[0]?.rawPayload as { successIndicator?: string } | null) ?? {};
      const indicatorMatch = stored.successIndicator ? resultIndicator === stored.successIndicator : null;
      const amountOk = status.amount === null || Math.abs(Number(status.amount) - Number(order.total)) < 0.01;
      const currencyOk = status.currency === null || status.currency === "MUR";
      const captured =
        status.success && (status.status === "CAPTURED" || status.status === "AUTHORIZED") && amountOk && currencyOk;

      if (captured) {
        await finalizeJuicePayment({
          orderNo: order.orderNo,
          gatewayPayload: {
            resultIndicator,
            sessionVersion: url.searchParams.get("sessionVersion"),
            status: status.status,
            result: status.result,
            indicatorMatch,
          },
        });
      } else if (status.status !== "PENDING") {
        await cancelJuiceOrder({ orderId: order.id, reason: `Juice reported ${status.status ?? "failure"}` });
      }
    } catch (error) {
      // Verification failed: keep the DRAFT order so it can be reconciled; the
      // daily job cancels abandoned checkouts after 24 hours.
      console.error("Juice return verification failed", error);
    }
  }

  return NextResponse.redirect(new URL(buildOrderConfirmedPath(order.id, locale), url.origin));
}
