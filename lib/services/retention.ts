import { prisma } from "@/lib/prisma";
import { businessDateParts } from "@/lib/dates";

export type RetentionSnapshot = {
  period: string;
  revenue: number;
  paidOrders: number;
  cancelledOrders: number;
  cancelledValue: number;
  newCustomers: number;
  activeCustomers: number;
  repeatCustomers: number;
  repeatRate: number;
  redemptions: number;
  pointsLiability: number;
  generatedAt: string;
};

export async function buildRetentionSnapshot(period?: string): Promise<RetentionSnapshot> {
  const parts = businessDateParts();
  const key = period && /^\d{4}-\d{2}$/.test(period) ? period : `${parts.year}-${String(parts.month).padStart(2, "0")}`;
  const [year, month] = key.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1, -4, 0, 0));
  const end = new Date(Date.UTC(year, month, 1, -4, 0, 0));

  const [orders, cancelled, newCustomers, redemptions, points] = await Promise.all([
    prisma.order.findMany({
      where: { status: "PAID", paidAt: { gte: start, lt: end } },
      select: { total: true, customerId: true },
    }),
    prisma.order.findMany({
      where: { status: "CANCELLED", createdAt: { gte: start, lt: end } },
      select: { total: true },
    }),
    prisma.customer.count({ where: { createdAt: { gte: start, lt: end }, deletedAt: null } }),
    prisma.redemption.count({ where: { createdAt: { gte: start, lt: end }, revertedAt: null } }),
    prisma.customer.aggregate({ _sum: { pointsBalance: true }, where: { deletedAt: null } }),
  ]);

  const counts = new Map<string, number>();
  for (const order of orders) {
    if (!order.customerId) continue;
    counts.set(order.customerId, (counts.get(order.customerId) ?? 0) + 1);
  }
  const activeCustomers = counts.size;
  const repeatCustomers = [...counts.values()].filter((n) => n > 1).length;
  const revenue = orders.reduce((sum, order) => sum + Number(order.total), 0);
  const cancelledValue = cancelled.reduce((sum, order) => sum + Number(order.total), 0);

  const data: RetentionSnapshot = {
    period: key,
    revenue: Math.round(revenue * 100) / 100,
    paidOrders: orders.length,
    cancelledOrders: cancelled.length,
    cancelledValue: Math.round(cancelledValue * 100) / 100,
    newCustomers,
    activeCustomers,
    repeatCustomers,
    repeatRate: activeCustomers ? Math.round((repeatCustomers / activeCustomers) * 100) : 0,
    redemptions,
    pointsLiability: points._sum.pointsBalance ?? 0,
    generatedAt: new Date().toISOString(),
  };

  const existing = await prisma.reportSnapshot.findFirst({ where: { period: key, branchId: null } });
  if (existing) {
    await prisma.reportSnapshot.update({ where: { id: existing.id }, data: { data } });
  } else {
    await prisma.reportSnapshot.create({ data: { period: key, data } });
  }
  return data;
}
