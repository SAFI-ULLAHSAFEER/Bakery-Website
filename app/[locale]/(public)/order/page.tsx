import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { BUSINESS_TZ, businessDateParts } from "@/lib/dates";
import { welcomeActiveCutoff } from "@/lib/security/welcome";
import { OrderClient } from "./order-client";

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
        where: {
          customerId: customer.id,
          status: "AVAILABLE",
          expiresAt: { gt: new Date() },
          OR: [{ rule: { type: { not: "WELCOME" } } }, { issuedAt: { gte: welcomeActiveCutoff() } }],
        },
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
    <div className="relative min-h-screen text-laam-cream">
      <section className="container-page pb-16 pt-28 lg:pb-24 lg:pt-32">
        <OrderClient
          locale={locale}
          dict={dict.order}
          customer={
            customer
              ? {
                  id: customer.id,
                  name: customer.name,
                  mobile: customer.mobile,
                  stampsBalance: customer.stampsBalance,
                  pointsBalance: customer.pointsBalance,
                }
              : null
          }
          rewards={rewards.map((reward) => ({ id: reward.id, name: reward.rule.name, code: reward.code }))}
          scheduleDays={scheduleDays}
          timeSlots={timeSlots}
        />
      </section>
    </div>
  );
}
