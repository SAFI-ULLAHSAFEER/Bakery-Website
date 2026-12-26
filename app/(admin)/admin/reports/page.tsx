import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { businessDateParts, formatDateTime } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reports · Admin" };

export default async function AdminReportsPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "reports.view")) redirect("/admin");

  const now = businessDateParts();
  const monthStart = new Date(Date.UTC(now.year, now.month - 1, 1, -4, 0, 0));
  const period = `${now.year}-${String(now.month).padStart(2, "0")}`;
  const branchIds = await visibleBranchIds(staff);
  const orderBranch = branchIds ? { branchId: { in: branchIds } } : {};
  const customerBranch = branchIds ? { homeBranchId: { in: branchIds } } : {};
  const rewardBranch = branchIds ? { customer: { homeBranchId: { in: branchIds } } } : {};

  const [orders, cancelledOrders, newCustomers, rewards, liability, snapshots, redemptionCount] = await Promise.all([
    prisma.order.findMany({
      where: { status: "PAID", paidAt: { gte: monthStart }, ...orderBranch },
      select: { total: true, customerId: true, branchId: true },
    }),
    prisma.order.findMany({
      where: { status: "CANCELLED", createdAt: { gte: monthStart }, ...orderBranch },
      select: { id: true, orderNo: true, createdAt: true, channel: true, total: true, branch: { select: { code: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.customer.count({ where: { createdAt: { gte: monthStart }, deletedAt: null, ...customerBranch } }),
    prisma.reward.count({ where: { status: "AVAILABLE", expiresAt: { gt: new Date() }, ...rewardBranch } }),
    prisma.customer.aggregate({ _sum: { pointsBalance: true }, where: { deletedAt: null, ...customerBranch } }),
    prisma.reportSnapshot.findMany({ where: branchIds ? { branchId: { in: branchIds } } : undefined, orderBy: { createdAt: "desc" }, take: 12 }),
    prisma.redemption.count({ where: { createdAt: { gte: monthStart }, revertedAt: null, ...orderBranch } }),
  ]);

  const revenue = orders.reduce((sum, order) => sum + Number(order.total), 0);
  const visitCounts = new Map<string, number>();
  for (const order of orders) {
    if (!order.customerId) continue;
    visitCounts.set(order.customerId, (visitCounts.get(order.customerId) ?? 0) + 1);
  }
  const uniqueCustomers = visitCounts.size;
  const repeatCustomers = [...visitCounts.values()].filter((count) => count > 1).length;
  const repeatRate = uniqueCustomers ? Math.round((repeatCustomers / uniqueCustomers) * 100) : 0;
  const avgOrder = orders.length ? revenue / orders.length : 0;
  const pointsLiability = liability._sum.pointsBalance ?? 0;
  const cancelledValue = cancelledOrders.reduce((sum, order) => sum + Number(order.total), 0);

  const kpis = [
    ["Revenue", formatMoney(revenue)],
    ["Orders", String(orders.length)],
    ["Average sale", formatMoney(avgOrder)],
    ["New customers", String(newCustomers)],
    ["Returning customers", `${repeatRate}%`],
    ["Rewards redeemed", String(redemptionCount)],
    ["Active rewards", String(rewards)],
    ["Unused points", `${pointsLiability} pts`],
    ["Cancelled orders", String(cancelledOrders.length)],
    ["Cancelled value", formatMoney(cancelledValue)],
  ];

  const exportMonths = [...new Set(snapshots.map((snapshot) => snapshot.period))].slice(0, 6);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Insights</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Monthly report · {period}</h1>
          <p className="text-sm text-ink/65">Live totals for the current month ({visitCounts.size} loyalty customers served).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/api/exports/orders?month=${period}`} className={buttonClass("secondary", "sm")} download>Orders CSV</a>
          <a href="/api/exports/customers" className={buttonClass("outline", "sm")} download>Customers CSV</a>
          <a href="/api/exports/rewards" className={buttonClass("outline", "sm")} download>Rewards CSV</a>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpis.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-ink/10 bg-white/60 p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">{label}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
                <th className="p-3 text-start">Period</th>
                <th className="p-3 text-start">Generated</th>
                <th className="p-3 text-end">CSV</th>
              </tr>
            </thead>
            <tbody>
              {snapshots.map((snapshot) => (
                <tr key={snapshot.id} className="border-t border-ink/5">
                  <td className="p-3 font-mono text-xs">{snapshot.period}</td>
                  <td className="p-3 text-xs text-ink/65">{formatDateTime(snapshot.createdAt)}</td>
                  <td className="p-3 text-end">
                    <a href={`/api/exports/orders?month=${snapshot.period}`} className="text-xs font-semibold text-pomegranate hover:underline">Export</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!snapshots.length ? <p className="p-6 text-center text-sm text-ink/60">No snapshots yet — the monthly cron creates them.</p> : null}
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/60 p-5">
          <h2 className="font-display text-lg font-semibold">CSV export</h2>
          <p className="mt-1 text-xs text-ink/65">Order-level export of every order in the month — paid, refunded and cancelled — with status, branch and customer.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {exportMonths.length
              ? exportMonths.map((month) => (
                  <a key={month} href={`/api/exports/orders?month=${month}`} className={buttonClass("outline", "sm")} download>{month}</a>
                ))
              : <a href={`/api/exports/orders?month=${period}`} className={buttonClass("outline", "sm")} download>{period}</a>}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold">Cancelled orders this month</h2>
            <p className="text-xs text-ink/65">Orders cancelled from the kitchen or backoffice. They are excluded from revenue but included in the Orders CSV with status CANCELLED.</p>
          </div>
          <Badge tone={cancelledOrders.length ? "red" : "outline"}>{cancelledOrders.length} cancelled</Badge>
        </div>
        {cancelledOrders.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
                  <th className="p-2 text-start">Order</th>
                  <th className="p-2 text-start">Date</th>
                  <th className="p-2 text-start">Channel</th>
                  <th className="p-2 text-end">Total</th>
                </tr>
              </thead>
              <tbody>
                {cancelledOrders.map((order) => (
                  <tr key={order.id} className="border-t border-ink/5">
                    <td className="p-2 font-mono text-xs">{order.orderNo} <span className="text-ink/50">· {order.branch.code}</span></td>
                    <td className="p-2 text-xs text-ink/65">{formatDateTime(order.createdAt)}</td>
                    <td className="p-2 text-xs text-ink/65">{order.channel === "POS" ? "WALK-IN" : order.channel}</td>
                    <td className="p-2 text-end text-xs font-semibold">{formatMoney(Number(order.total))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink/60">No cancelled orders this month.</p>
        )}
      </div>
    </div>
  );
}
