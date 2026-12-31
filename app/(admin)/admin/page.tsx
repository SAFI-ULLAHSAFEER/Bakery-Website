import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ArrowUpRight, Gift, Megaphone, QrCode, Receipt, ScanLine, Users, Wallet } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can, type Permission } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { addDays, businessDateParts, businessNow, formatDateTime, startOfBusinessDay } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { RevenueChart } from "./revenue-chart";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "reports.view")) redirect("/staff/pos");

  const today = startOfBusinessDay();
  const { year, month } = businessDateParts();
  const monthStart = new Date(Date.UTC(year, month - 1, 1, -4));
  const chartStart = addDays(today, -13);
  const branchIds = await visibleBranchIds(staff);
  const orderBranch = branchIds ? { branchId: { in: branchIds } } : {};
  const customerBranch = branchIds ? { homeBranchId: { in: branchIds } } : {};
  const rewardBranch = branchIds ? { customer: { homeBranchId: { in: branchIds } } } : {};

  const [todaySales, customerCount, newCustomers, emailSubscribers, activeRewards, pointsLiability, recentOrders, chartOrders, topCustomers, openOrders] =
    await Promise.all([
      prisma.order.aggregate({ where: { status: "PAID", createdAt: { gte: today }, ...orderBranch }, _sum: { total: true }, _count: true }),
      prisma.customer.count({ where: { deletedAt: null, ...customerBranch } }),
      prisma.customer.count({ where: { deletedAt: null, createdAt: { gte: monthStart }, ...customerBranch } }),
      prisma.customer.count({ where: { deletedAt: null, email: { not: null }, ...customerBranch } }),
      prisma.reward.count({ where: { status: "AVAILABLE", expiresAt: { gt: new Date() }, ...rewardBranch } }),
      prisma.customer.aggregate({ where: { deletedAt: null, ...customerBranch }, _sum: { pointsBalance: true } }),
      prisma.order.findMany({
        where: { createdAt: { gte: chartStart }, ...orderBranch },
        include: { customer: true, branch: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.order.findMany({
        where: { status: "PAID", createdAt: { gte: chartStart }, ...orderBranch },
        select: { createdAt: true, total: true },
      }),
      prisma.customer.findMany({ where: { deletedAt: null, ...customerBranch }, orderBy: { totalSpend: "desc" }, take: 5 }),
      prisma.order.count({ where: { status: "DRAFT", ...orderBranch } }),
    ]);

  const [kitchenQueue, kitchenTimings, delayedCount] = await Promise.all([
    prisma.order.groupBy({
      by: ["fulfillmentStatus"],
      where: { status: "PAID", fulfillmentStatus: { in: ["PENDING", "PREPARING", "READY"] }, ...orderBranch },
      _count: { _all: true },
    }),
    prisma.order.findMany({
      where: {
        status: "PAID",
        readyAt: { not: null },
        OR: [{ paidAt: { gte: today } }, { paidAt: null, createdAt: { gte: today } }],
        ...orderBranch,
      },
      select: { paidAt: true, createdAt: true, readyAt: true, collectedAt: true },
      take: 300,
    }),
    prisma.order.count({
      where: {
        status: "PAID",
        fulfillmentStatus: { in: ["PENDING", "PREPARING"] },
        OR: [{ scheduledFor: null }, { scheduledFor: { lte: businessNow() } }],
        AND: [
          {
            OR: [
              { paidAt: { lt: new Date(businessNow().getTime() - 15 * 60 * 1000) } },
              { paidAt: null, createdAt: { lt: new Date(businessNow().getTime() - 15 * 60 * 1000) } },
            ],
          },
        ],
        ...orderBranch,
      },
    }),
  ]);
  const queueCount = (status: "PENDING" | "PREPARING" | "READY") =>
    kitchenQueue.find((row) => row.fulfillmentStatus === status)?._count._all ?? 0;
  const startedAt = (row: { paidAt: Date | null; createdAt: Date }) => row.paidAt ?? row.createdAt;
  const prepSamples = kitchenTimings.filter((row) => row.readyAt && startedAt(row) <= row.readyAt);
  const avgPrep = prepSamples.length
    ? Math.round(prepSamples.reduce((sum, row) => sum + (row.readyAt!.getTime() - startedAt(row).getTime()) / 60000, 0) / prepSamples.length)
    : null;
  const handoverSamples = kitchenTimings.filter((row) => row.readyAt && row.collectedAt);
  const avgHandover = handoverSamples.length
    ? Math.round(handoverSamples.reduce((sum, row) => sum + (row.collectedAt!.getTime() - row.readyAt!.getTime()) / 60000, 0) / handoverSamples.length)
    : null;

  const chartMap = new Map<string, { revenue: number; orders: number }>();
  for (let i = 13; i >= 0; i--) {
    const date = addDays(today, -i);
    const label = new Intl.DateTimeFormat("en-GB", { timeZone: "Indian/Mauritius", day: "2-digit", month: "short" }).format(date);
    chartMap.set(label, { revenue: 0, orders: 0 });
  }
  for (const order of chartOrders) {
    const label = new Intl.DateTimeFormat("en-GB", { timeZone: "Indian/Mauritius", day: "2-digit", month: "short" }).format(order.createdAt);
    const entry = chartMap.get(label);
    if (entry) {
      entry.revenue += Number(order.total);
      entry.orders += 1;
    }
  }
  const chartData = Array.from(chartMap.entries()).map(([day, value]) => ({ day, ...value }));

  const quickStart = [
    { label: "Print your signup QR", hint: "Put it on the counter so customers can join and collect stamps.", href: "/admin/qr", icon: QrCode, permission: "customers" as Permission },
    { label: "Check your rewards", hint: "See what customers can earn and how many stamps are needed.", href: "/admin/rewards", icon: Gift, permission: "rewards.manage" as Permission },
    { label: "Message your regulars", hint: "Create a one-time or weekly offer in a few clicks.", href: "/admin/campaigns", icon: Megaphone, permission: "campaigns.manage" as Permission },
    { label: "Open the till", hint: "Sell in-store and add stamps and points automatically.", href: "/staff/pos", icon: ScanLine, permission: "pos" as Permission },
  ].filter((item) => can(staff, item.permission));

  const kpis = [
    { label: "Revenue today", value: formatMoney(Number(todaySales._sum.total ?? 0)), sub: `${todaySales._count} paid orders`, icon: Wallet },
    { label: "Customers", value: String(customerCount), sub: `+${newCustomers} this month · ${emailSubscribers} by email`, icon: Users },
    { label: "Active rewards", value: String(activeRewards), sub: `${openOrders} orders awaiting payment`, icon: Gift },
    { label: "Unused points", value: `${(pointsLiability._sum.pointsBalance ?? 0).toLocaleString()} pts`, sub: "Points customers can still spend", icon: Receipt },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Owner dashboard</p>
        <h1 className="mt-2 font-display text-3xl font-semibold">Good day, {staff.name.split(" ")[0]}</h1>
        <p className="mt-1 text-sm text-ink/65">Plaine Verte branch performance at a glance.</p>
      </div>

      {quickStart.length ? (
        <div id="quick-start" className="rounded-[2rem] bg-ink p-6 text-cream shadow-[var(--shadow-soft)]">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream/65">New here?</p>
              <h2 className="mt-1 font-display text-xl font-semibold">Start with these simple steps</h2>
            </div>
            <p className="text-xs text-cream/70">Everything else lives in the menu on the left.</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {quickStart.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-cream/10 bg-cream/5 p-4 transition hover:bg-cream/10"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-saffron text-xs font-bold text-ink">
                    {index + 1}
                  </span>
                  <item.icon className="h-4 w-4 text-cream/65" />
                </div>
                <p className="mt-3 text-sm font-semibold">{item.label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-cream/70">{item.hint}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-saffron">
                  Open <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-ink/10 bg-white/70 p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60">{kpi.label}</p>
              <kpi.icon className="h-4 w-4 text-pomegranate/60" />
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">{kpi.value}</p>
            <p className="mt-1 text-xs text-ink/60">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold">Kitchen right now</h2>
            <p className="text-xs text-ink/60">Preparation and handover times come from the kitchen screen.</p>
          </div>
          <Link href="/staff/kitchen" className="text-xs font-semibold text-pomegranate hover:underline">Open kitchen screen →</Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-xl bg-cream/70 p-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/55">New</p>
            <p className="mt-1 font-display text-2xl font-semibold">{queueCount("PENDING")}</p>
          </div>
          <div className="rounded-xl bg-cream/70 p-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/55">Preparing</p>
            <p className="mt-1 font-display text-2xl font-semibold">{queueCount("PREPARING")}</p>
          </div>
          <div className="rounded-xl bg-cream/70 p-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/55">Ready</p>
            <p className="mt-1 font-display text-2xl font-semibold">{queueCount("READY")}</p>
          </div>
          <div className="rounded-xl bg-cream/70 p-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/55">Avg prep</p>
            <p className="mt-1 font-display text-2xl font-semibold">{avgPrep === null ? "—" : `${avgPrep} min`}</p>
          </div>
          <div className="rounded-xl bg-cream/70 p-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/55">Avg handover</p>
            <p className="mt-1 font-display text-2xl font-semibold">{avgHandover === null ? "—" : `${avgHandover} min`}</p>
          </div>
          <div className={`rounded-xl p-3 ${delayedCount ? "bg-pomegranate/10" : "bg-cream/70"}`}>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/55">Late 15+ min</p>
            <p className="mt-1 font-display text-2xl font-semibold">{delayedCount}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold">Revenue · last 14 days</h2>
              <p className="text-xs text-ink/60">Paid orders only</p>
            </div>
            <Link href="/admin/reports" className="text-xs font-semibold text-pomegranate hover:underline">Reports →</Link>
          </div>
          <div className="mt-4">
            <RevenueChart data={chartData} />
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <h2 className="font-display text-lg font-semibold">Top customers</h2>
          <ul className="mt-4 space-y-3">
            {topCustomers.map((customer, index) => (
              <li key={customer.id} className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-xs font-bold">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/customers/${customer.id}`} className="truncate text-sm font-semibold hover:text-pomegranate">
                    {customer.name}
                  </Link>
                  <p className="text-[11px] text-ink/60">{customer.totalVisits} visits · {customer.pointsBalance} pts</p>
                </div>
                <span className="text-sm font-bold">{formatMoney(Number(customer.totalSpend))}</span>
              </li>
            ))}
          </ul>
          <Link href="/admin/customers" className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-pomegranate hover:underline">
            All customers <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/60 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Latest orders</h2>
          <Link href="/admin/orders" className="text-xs font-semibold text-pomegranate hover:underline">All orders →</Link>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
                <th className="pb-2 text-start">Order</th>
                <th className="pb-2 text-start">Customer</th>
                <th className="pb-2 text-start">Channel</th>
                <th className="pb-2 text-start">Status</th>
                <th className="pb-2 text-start">Time</th>
                <th className="pb-2 text-end">Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-t border-ink/5">
                  <td className="py-2.5 font-mono text-xs">{order.orderNo}</td>
                  <td className="py-2.5 text-xs">{order.customer?.name ?? "Walk-in"}</td>
                  <td className="py-2.5 text-xs text-ink/65">{order.channel}</td>
                  <td className="py-2.5"><Badge tone={order.status === "PAID" ? "olive" : order.status === "REFUNDED" ? "red" : "outline"}>{order.status}</Badge></td>
                  <td className="py-2.5 text-xs text-ink/60">{formatDateTime(order.createdAt)}</td>
                  <td className="py-2.5 text-end font-semibold">{formatMoney(Number(order.total))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
