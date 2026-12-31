import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ChefHat, Clock, Flame, PackageCheck, Phone, User, UtensilsCrossed } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { businessNow, formatCollectLabel, formatTime } from "@/lib/dates";
import { prepCountdown, prepWindowFor } from "@/lib/kitchen-window";
import { KitchenAdvance } from "./advance-ticket";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { KitchenAutoRefresh } from "./kitchen-auto-refresh";
import { KitchenCancelOrder } from "./cancel-order";
import { KitchenMoveBack } from "./move-back";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kitchen · Staff" };

const COLUMNS = [
  { key: "PENDING", title: "New orders", hint: "Start preparing", icon: Flame, tone: "gold" as const },
  { key: "PREPARING", title: "Preparing", hint: "Mark ready when plated", icon: ChefHat, tone: "ink" as const },
  { key: "READY", title: "Ready", hint: "Hand over and complete", icon: PackageCheck, tone: "olive" as const },
];

function dueTime(order: { scheduledFor: Date | null; paidAt: Date | null; createdAt: Date }) {
  return order.scheduledFor?.getTime() ?? order.paidAt?.getTime() ?? order.createdAt.getTime();
}

export default async function KitchenPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "kitchen")) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
        <div className="max-w-md rounded-2xl border border-ink/10 bg-white/80 p-6 text-center">
          <p className="eyebrow">Kitchen</p>
          <h1 className="mt-2 font-display text-2xl font-semibold">No kitchen access</h1>
          <p className="mt-2 text-sm text-ink/65">
            Your account does not have permission to open the kitchen screen. Ask the owner to enable it for you.
          </p>
        </div>
      </div>
    );
  }

  const branchIds = await visibleBranchIds(staff);
  const orders = await prisma.order.findMany({
    where: {
      status: "PAID",
      fulfillmentStatus: { in: ["PENDING", "PREPARING", "READY"] },
      ...(branchIds ? { branchId: { in: branchIds } } : {}),
    },
    include: {
      items: { orderBy: { id: "asc" } },
      branch: { select: { code: true } },
      customer: { select: { name: true, mobile: true } },
    },
    orderBy: [{ paidAt: "asc" }, { createdAt: "asc" }],
    take: 80,
  });

  const now = businessNow().getTime();
  // Booked-ahead tickets sit in their own band so the three working columns only
  // ever hold food that can legitimately be started now.
  const heldIds = new Set(
    orders.filter((order) => order.fulfillmentStatus === "PENDING" && prepWindowFor(order, new Date(now)).locked).map((order) => order.id)
  );
  const live = orders.filter((order) => !heldIds.has(order.id));
  const held = orders.filter((order) => heldIds.has(order.id));
  const canForce = can(staff, "orders");

  return (
    <div className="container-page py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Kitchen display</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Orders to prepare</h1>
          <p className="text-sm text-ink/65">
            Live tickets from the till and the website. Only preparation details are shown — no prices or payments.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge tone="gold">
            <UtensilsCrossed className="h-3 w-3" /> {live.length} open
          </Badge>
          {held.length ? <Badge tone="outline"><Clock className="h-3 w-3" /> {held.length} booked ahead</Badge> : null}
          <KitchenAutoRefresh />
        </div>
      </div>

      {orders.length ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {held.length ? (
            <section className="rounded-2xl border border-dashed border-ink/20 bg-white/40 p-4 lg:col-span-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-ink/70" />
                  <h2 className="font-display text-lg font-semibold">Booked ahead</h2>
                </div>
                <Badge tone="outline">{held.length}</Badge>
              </div>
              <p className="mt-1 text-[11px] text-ink/60">
                Held until one hour before the collect time, so nothing gets cooked days early. Only start one now if the
                customer is standing at the counter.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {held.map((order) => {
                  const lead = prepWindowFor(order, new Date(now));
                  return (
                    <article key={order.id} className="rounded-xl border border-ink/10 bg-white/70 p-3">
                      <p className="font-mono text-sm font-bold">{order.orderNo}</p>
                      <p className="mt-0.5 truncate text-[11px] text-ink/60">
                        {order.customer?.name ?? order.customerName ?? "Walk-in guest"}
                      </p>
                      <p className="mt-2 text-xs font-semibold text-pomegranate">
                        {formatCollectLabel(order.scheduledFor ?? new Date(now), new Date(now))}
                      </p>
                      <p className="mt-1 text-[11px] text-ink/60">
                        Opens {lead.opensAt ? formatTime(lead.opensAt) : "now"}
                        {lead.opensAt ? ` · ${prepCountdown(lead.opensAt, new Date(now))}` : ""}
                      </p>
                      <ul className="mt-2 space-y-1 border-t border-dashed border-ink/10 pt-2 text-xs">
                        {order.items.map((item) => (
                          <li key={item.id} className="flex justify-between gap-2">
                            <span className="min-w-0 truncate">{item.nameSnapshot}</span>
                            <span className="font-bold">×{item.quantity}</span>
                          </li>
                        ))}
                      </ul>
                      {canForce ? <KitchenAdvance orderId={order.id} label="Start now anyway" force /> : null}
                      <KitchenCancelOrder orderId={order.id} orderNo={order.orderNo} />
                    </article>
                  );
                })}
              </div>
            </section>
          ) : null}
          {COLUMNS.map((column, columnIndex) => {
            const columnOrders = live
              .filter((order) => order.fulfillmentStatus === column.key)
              .sort((a, b) => dueTime(a) - dueTime(b));
            const Icon = column.icon;
            return (
              <section key={column.key} className="rounded-2xl border border-ink/10 bg-white/60 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-ink/70" />
                    <h2 className="font-display text-lg font-semibold">{column.title}</h2>
                  </div>
                  <Badge tone={column.tone}>{columnOrders.length}</Badge>
                </div>
                <p className="mt-1 text-[11px] text-ink/60">{column.hint}</p>
                <div className="mt-3 space-y-3">
                  {columnOrders.length ? (
                    columnOrders.map((order) => {
                      const started = order.paidAt ?? order.createdAt;
                      const minutes = Math.max(0, Math.round((now - started.getTime()) / 60000));
                      const advance = order.scheduledFor ? order.scheduledFor.getTime() > now : false;
                      const collect = order.scheduledFor ? formatCollectLabel(order.scheduledFor, new Date(now)) : null;
                      const late = column.key !== "READY" && !advance && minutes >= 15;
                      const nameFromNotes = order.notes?.match(/^Customer:\s*(.+)$/m)?.[1]?.trim() ?? null;
                      const mobileFromNotes = order.notes?.match(/^Mobile:\s*(.+)$/m)?.[1]?.trim() ?? null;
                      const customerName = order.customer?.name ?? order.customerName ?? nameFromNotes;
                      const customerMobile = order.customer?.mobile ?? order.customerMobile ?? mobileFromNotes;
                      const displayNotes = order.notes
                        ? order.notes
                            .split("\n")
                            .filter((line) => !/^(Customer|Mobile|Email):\s/.test(line.trim()))
                            .join("\n")
                            .trim()
                        : "";
                      return (
                        <article key={order.id} className="rounded-xl border border-ink/10 bg-white p-3 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-mono text-sm font-bold">{order.orderNo}</p>
                              <p className="text-[11px] uppercase tracking-[0.14em] text-ink/55">
                                {order.channel === "POS" ? "Walk-in" : order.channel} · {order.branch.code}
                              </p>
                            </div>
                            <span
                              className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                advance
                                  ? "bg-ink/8 text-ink/75"
                                  : late
                                    ? "bg-pomegranate/10 text-pomegranate"
                                    : "bg-cream text-ink/60"
                              }`}
                            >
                              <Clock className="h-3 w-3" />
                              {advance ? collect : `${minutes} min`}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-cream/80 px-2.5 py-1.5 text-xs">
                            <span className="flex min-w-0 items-center gap-1.5 font-semibold text-ink/85">
                              <User className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{customerName ?? "Walk-in guest"}</span>
                            </span>
                            {customerMobile ? (
                              <a
                                href={`tel:${customerMobile.replace(/[^\d+]/g, "")}`}
                                className="flex items-center gap-1 font-medium text-ink/60 hover:text-pomegranate"
                              >
                                <Phone className="h-3 w-3 shrink-0" /> {customerMobile}
                              </a>
                            ) : null}
                          </div>
                          <ul className="mt-2 space-y-1 border-t border-dashed border-ink/10 pt-2 text-sm">
                            {order.items.map((item) => (
                              <li key={item.id} className="flex justify-between gap-2">
                                <span className="min-w-0 truncate">{item.nameSnapshot}</span>
                                <span className="font-bold">×{item.quantity}</span>
                              </li>
                            ))}
                          </ul>
                          <p className="mt-2 text-[11px] text-ink/55">
                            {order.paidAt
                              ? `Paid ${formatTime(order.paidAt)}`
                              : order.channel === "POS"
                                ? `Taken ${formatTime(order.createdAt)}`
                                : "Pay at counter"}
                            {collect ? ` · collect ${collect}` : ""}
                          </p>
                          {displayNotes ? (
                            <p className="mt-2 rounded-lg bg-cream/70 px-2 py-1.5 text-xs text-ink/70">{displayNotes}</p>
                          ) : null}
                          <KitchenAdvance
                            orderId={order.id}
                            label={
                              column.key === "PENDING"
                                ? "Start preparing"
                                : column.key === "PREPARING"
                                  ? "Mark ready"
                                  : "Collected"
                            }
                          />
                          {columnIndex > 0 ? (
                            <KitchenMoveBack orderId={order.id} toLabel={COLUMNS[columnIndex - 1].title} />
                          ) : null}
                          <KitchenCancelOrder orderId={order.id} orderNo={order.orderNo} />
                        </article>
                      );
                    })
                  ) : (
                    <p className="rounded-xl border border-dashed border-ink/15 p-4 text-center text-xs text-ink/55">
                      Nothing here right now.
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon={ChefHat}
            title="Kitchen queue is clear"
            description="New paid orders from the till or the website appear here automatically, oldest first."
          />
        </div>
      )}
    </div>
  );
}
