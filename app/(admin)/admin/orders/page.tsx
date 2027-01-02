import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Search, SearchX } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { formatDateTime } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { cancelOrderAction, markPaidAction, refundOrderAction } from "@/app/actions/admin";
import { reopenTicketAction } from "@/app/actions/kitchen";
import { ActionForm } from "@/components/admin/action-form";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Orders · Admin" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "orders")) redirect("/admin");
  const { q, status } = await searchParams;
  const branchIds = await visibleBranchIds(staff);

  const orders = await prisma.order.findMany({
    where: {
      ...(branchIds ? { branchId: { in: branchIds } } : {}),
      ...(q
        ? {
            OR: [
              { orderNo: { contains: q, mode: "insensitive" } },
              { customer: { name: { contains: q, mode: "insensitive" } } },
              { customer: { mobile: { contains: q } } },
              // Guest and phone orders keep the number on the order itself, so a
              // till operator typing the mobile finds them too.
              { customerMobile: { contains: q } },
              { customerName: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(status && status !== "ALL" ? { status: status as never } : {}),
    },
    include: { customer: true, branch: true, items: true, staff: true },
    // The CANCELLED tab is used to review recent cancellations, so it leads on
    // the cancellation moment instead of dropping old-but-recently-cancelled rows.
    orderBy: status === "CANCELLED" ? [{ cancelledAt: "desc" }, { createdAt: "desc" }] : [{ createdAt: "desc" }],
    take: 80,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Operations</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Orders</h1>
          <p className="text-sm text-ink/65">
            Every sale from the till, website and phone. Search by order number, name or mobile. For an online order that pays on collection, use Cash received once the money is taken — the ticket stays in the kitchen queue. Use Refund when money was actually returned; use Cancel order when an order is cancelled before handover — cancelled orders stay listed here and in reports.
          </p>
        </div>
        <div className="flex gap-2 text-xs font-semibold">
          {["ALL", "PAID", "DRAFT", "CANCELLED", "REFUNDED"].map((value) => (
            <Link
              key={value}
              href={`/admin/orders?status=${value}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`rounded-full border px-3 py-1.5 ${status === value || (!status && value === "ALL") ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white/60 text-ink/60"}`}
            >
              {value}
            </Link>
          ))}
        </div>
      </div>

      <form className="flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/65" />
          <Input name="q" defaultValue={q ?? ""} placeholder="Order number, name or mobile" className="ps-10" />
        </div>
        <input type="hidden" name="status" value={status ?? "ALL"} />
        <button type="submit" className="rounded-xl border border-ink/10 bg-white px-4 text-sm font-semibold">Search</button>
      </form>

      {orders.length ? (
        <>
          <div className="grid gap-3 md:hidden">
            {orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-ink/10 bg-white/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-semibold">{order.orderNo}</p>
                    <p className="text-[11px] text-ink/60">
                      {order.branch.code} · {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <Badge tone={order.status === "PAID" ? "olive" : order.status === "REFUNDED" || order.status === "CANCELLED" ? "red" : "outline"}>{order.status}</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-semibold">
                    {order.customer ? (
                      <Link href={`/admin/customers/${order.customer.id}`} className="hover:text-pomegranate">{order.customer.name}</Link>
                    ) : order.customerName ? (
                      `${order.customerName} (guest)`
                    ) : (
                      "Walk-in"
                    )}
                  </span>
                  <span className="shrink-0 font-semibold">{formatMoney(Number(order.total))}</span>
                </div>
                <p className="mt-1 text-xs text-ink/65">
                  {order.channel} · {order.items.reduce((n, item) => n + item.quantity, 0)} items
                  {order.staff ? ` · by ${order.staff.name}` : ""}
                </p>
                {(order.customer?.mobile ?? order.customerMobile) ? (
                  <p className="mt-0.5 text-[11px] text-ink/55" dir="ltr">
                    {order.customer?.mobile ?? order.customerMobile}
                  </p>
                ) : null}
                {order.scheduledFor ? (
                  <p className="mt-1 text-[11px] font-semibold text-pomegranate">For {formatDateTime(order.scheduledFor)}</p>
                ) : null}
                {!order.paidAt && order.status !== "CANCELLED" ? (
                  <p className="mt-1 text-[11px] font-semibold text-gold-dark">Pay at counter</p>
                ) : null}
                {order.status === "CANCELLED" && order.cancelledAt ? (
                  <p className="mt-1 text-[11px] leading-snug text-ink/60">
                    Cancelled {formatDateTime(order.cancelledAt)}
                    {order.cancelledBy ? ` · ${order.cancelledBy}` : ""}
                    {order.cancelReason ? ` · ${order.cancelReason}` : ""}
                  </p>
                ) : null}
                {order.status === "PAID" && !order.paidAt && can(staff, "orders") ? (
                  <div className="mt-3">
                    <ActionForm action={markPaidAction} submitLabel="Cash received" variant="gold" className="w-full" confirm="Record that this order was paid at the counter?">
                      <input type="hidden" name="orderId" value={order.id} />
                    </ActionForm>
                  </div>
                ) : null}
                {order.status === "PAID" && order.fulfillmentStatus === "COLLECTED" && can(staff, "kitchen") ? (
                  <div className="mt-1">
                    <ActionForm action={reopenTicketAction} submitLabel="Reopen ticket" variant="outline" className="w-full" confirm="Put this order back in the kitchen queue? An online pay-at-counter order goes back to unpaid; a card payment stays recorded.">
                      <input type="hidden" name="orderId" value={order.id} />
                    </ActionForm>
                  </div>
                ) : null}
                {order.status === "PAID" && can(staff, "orders.refund") ? (
                  <div className="mt-3 space-y-1 border-t border-ink/5 pt-3">
                    <ActionForm action={refundOrderAction} submitLabel="Refund" variant="outline" className="w-full" confirm="Refund this order and reverse loyalty?">
                      <input type="hidden" name="orderId" value={order.id} />
                      <Input name="reason" placeholder="Reason" className="mb-1 !py-1.5 text-xs" />
                    </ActionForm>
                    <ActionForm action={cancelOrderAction} submitLabel="Cancel order" variant="outline" size="sm" className="w-full" confirm="Cancel this order? It will show as CANCELLED in reports and loyalty will be reversed.">
                      <input type="hidden" name="orderId" value={order.id} />
                      <Input name="reason" placeholder="Why (optional)" className="mb-1 !py-1.5 text-xs" />
                    </ActionForm>
                  </div>
                ) : null}
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-ink/10 bg-white/60 md:block">
            <table className="w-full min-w-[840px] text-sm">
              <thead>
                <tr className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
                  <th className="p-3 text-start">Order</th>
                  <th className="p-3 text-start">Customer</th>
                  <th className="p-3 text-start">Channel</th>
                  <th className="p-3 text-start">Items</th>
                  <th className="p-3 text-start">Status</th>
                  <th className="p-3 text-start">Date</th>
                  <th className="p-3 text-end">Total</th>
                  <th className="p-3 text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t border-ink/5 align-top">
                    <td className="p-3 font-mono text-xs">{order.orderNo}<p className="text-[11px] text-ink/60">{order.branch.code}</p></td>
                    <td className="p-3 text-xs">
                      {order.customer ? (
                        <Link href={`/admin/customers/${order.customer.id}`} className="font-semibold hover:text-pomegranate">{order.customer.name}</Link>
                      ) : order.customerName ? (
                        <span className="font-semibold">{order.customerName} <span className="text-[11px] text-ink/55">(guest)</span></span>
                      ) : "Walk-in"}
                      {(order.customer?.mobile ?? order.customerMobile) ? (
                        <p className="text-[11px] text-ink/55" dir="ltr">{order.customer?.mobile ?? order.customerMobile}</p>
                      ) : null}
                      {order.staff ? <p className="text-[11px] text-ink/60">by {order.staff.name}</p> : null}
                    </td>
                    <td className="p-3 text-xs text-ink/65">{order.channel}</td>
                    <td className="p-3 text-xs text-ink/65">{order.items.reduce((n, item) => n + item.quantity, 0)}</td>
                    <td className="p-3">
                      <Badge tone={order.status === "PAID" ? "olive" : order.status === "REFUNDED" || order.status === "CANCELLED" ? "red" : "outline"}>{order.status}</Badge>
                      {order.status === "CANCELLED" && order.cancelledAt ? (
                        <p className="mt-1 max-w-52 text-[11px] leading-snug text-ink/60">
                          {formatDateTime(order.cancelledAt)}
                          {order.cancelledBy ? ` · ${order.cancelledBy}` : ""}
                          {order.cancelReason ? ` · ${order.cancelReason}` : ""}
                        </p>
                      ) : null}
                    </td>
                    <td className="p-3 text-xs text-ink/60">
                      {formatDateTime(order.createdAt)}
                      {order.scheduledFor ? <p className="text-[11px] font-semibold text-pomegranate">For {formatDateTime(order.scheduledFor)}</p> : null}
                      {!order.paidAt && order.status !== "CANCELLED" ? <p className="text-[11px] font-semibold text-gold-dark">Pay at counter</p> : null}
                    </td>
                    <td className="p-3 text-end font-semibold">{formatMoney(Number(order.total))}</td>
                    <td className="p-3 text-end">
                      {(() => {
                        const settleable = order.status === "PAID" && !order.paidAt && can(staff, "orders");
                        const reopenable = order.status === "PAID" && order.fulfillmentStatus === "COLLECTED" && can(staff, "kitchen");
                        const reversible = order.status === "PAID" && can(staff, "orders.refund");
                        if (!settleable && !reopenable && !reversible) return <span className="text-[11px] text-ink/65">—</span>;
                        return (
                          <div className="inline-flex flex-col items-end gap-1">
                            {settleable ? (
                              <ActionForm action={markPaidAction} submitLabel="Cash received" variant="gold" className="inline-block min-w-36" confirm="Record that this order was paid at the counter?">
                                <input type="hidden" name="orderId" value={order.id} />
                              </ActionForm>
                            ) : null}
                            {reopenable ? (
                              <ActionForm action={reopenTicketAction} submitLabel="Reopen ticket" variant="outline" className="inline-block min-w-36" confirm="Put this order back in the kitchen queue? An online pay-at-counter order goes back to unpaid; a card payment stays recorded.">
                                <input type="hidden" name="orderId" value={order.id} />
                              </ActionForm>
                            ) : null}
                            {reversible ? (
                              <>
                                <ActionForm action={refundOrderAction} submitLabel="Refund" variant="outline" className="inline-block min-w-36" confirm="Refund this order and reverse loyalty?">
                                  <input type="hidden" name="orderId" value={order.id} />
                                  <Input name="reason" placeholder="Reason" className="mb-1 !py-1.5 text-xs" />
                                </ActionForm>
                                <ActionForm action={cancelOrderAction} submitLabel="Cancel order" variant="outline" size="sm" className="inline-block min-w-36" confirm="Cancel this order? It will show as CANCELLED in reports and loyalty will be reversed.">
                                  <input type="hidden" name="orderId" value={order.id} />
                                  <Input name="reason" placeholder="Why (optional)" className="mb-1 !py-1.5 text-xs" />
                                </ActionForm>
                              </>
                            ) : null}
                          </div>
                        );
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-ink/10 bg-white/60">
          <EmptyState icon={SearchX} title="No orders match" description="Try a different order number, customer name, mobile number or status filter." />
        </div>
      )}
    </div>
  );
}
