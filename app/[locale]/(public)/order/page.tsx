import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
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
        where: { customerId: customer.id, status: "AVAILABLE", expiresAt: { gt: new Date() } },
        include: { rule: true },
        orderBy: { expiresAt: "asc" },
      })
    : [];

  return (
    <section className="container-page py-10 lg:py-14">
      <OrderClient
        locale={locale}
        dict={dict.order}
        customer={customer ? { id: customer.id, name: customer.name, mobile: customer.mobile, stampsBalance: customer.stampsBalance, pointsBalance: customer.pointsBalance } : null}
        rewards={rewards.map((reward) => ({ id: reward.id, name: reward.rule.name, code: reward.code }))}
      />
    </section>
  );
}
