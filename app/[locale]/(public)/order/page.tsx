import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { BUSINESS_TZ, businessDateParts } from "@/lib/dates";
import { OrderClient } from "./order-client";
import { OrderKitchenSceneClient as OrderKitchenScene } from "@/components/site/scene-clients";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.order.cartTitle };
}

export default async function OrderPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const customer = await getCurrentCustomer();

  const rewards = customer
    ? await prisma.reward.findMany({
        where: { customerId: customer.id, status: "AVAILABLE", expiresAt: { gt: new Date() } },
        include: { rule: true },
        orderBy: { expiresAt: "asc" },
      })
    : [];

  const today = businessDateParts();
  const scheduleDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.UTC(today.year, today.month - 1, today.day + index, 12));
    return {
      value: date.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat(locale, {
        timeZone: BUSINESS_TZ,
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(date),
    };
  });
  const timeSlots = Array.from({ length: 23 }, (_, index) => {
    const minutes = 10 * 60 + 30 + index * 30;
    return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  });

  return (
    <div className="relative min-h-screen bg-laam-cream">

      {/* ── Kitchen 3D scene banner ── */}
      <div className="relative h-[42vw] max-h-[340px] min-h-[200px] w-full overflow-hidden bg-navy">
        <OrderKitchenScene className="absolute inset-0 h-full w-full" />

        {/* Overlay gradient — fades scene into page content */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-laam-cream to-transparent"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy/60 to-transparent"
        />

        {/* Scene label */}
        <div className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-1 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-laam-sand/80">
            Your order is being prepared
          </p>
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-1 w-1 rounded-full bg-laam-sand/60"
                style={{ animation: `kitchenDot 1.4s ease-in-out ${i * 0.22}s infinite` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── Order form ── */}
      <section className="container-page pb-12 pt-6 lg:pb-16">
        <OrderClient
          locale={locale}
          dict={dict.order}
          customer={customer ? { id: customer.id, name: customer.name, mobile: customer.mobile, stampsBalance: customer.stampsBalance, pointsBalance: customer.pointsBalance } : null}
          rewards={rewards.map((reward) => ({ id: reward.id, name: reward.rule.name, code: reward.code }))}
          scheduleDays={scheduleDays}
          timeSlots={timeSlots}
        />
      </section>
    </div>
  );
}
