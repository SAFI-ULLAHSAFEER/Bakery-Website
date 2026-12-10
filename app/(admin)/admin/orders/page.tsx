import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { formatDateTime } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { refundOrderAction } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/action-form";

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

  const orders = await prisma.order.findMany({
    where: {
      ...(q
        ? { OR: [{ orderNo: { contains: q, mode: "insensitive" } }, { customer: { name: { contains: q, mode: "insensitive" } } }] }
        : {}),
      ...(status && status !== "ALL" ? { status: status as never } : {}),
    },
    include: { customer: true, branch: true, items: true, staff: true },
    orderBy: { createdAt: "desc" },
    take: 80,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Operations</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Orders</h1>
          <p className="text-sm text-ink/50">
            Every sale from the till, website and phone. Only use Refund when money was actually returned to the customer.
          </p>
        </div>
        <div className="flex gap-2 text-xs font-semibold">
          {["ALL", "PAID", "DRAFT", "REFUNDED"].map((value) => (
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
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
          <Input name="q" defaultValue={q ?? ""} placeholder="Order number or customer" className="ps-10" />
        </div>
        <input type="hidden" name="status" value={status ?? "ALL"} />
        <button type="submit" className="rounded-xl border border-ink/10 bg-white px-4 text-sm font-semibold">Search</button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
        <table className="w-full min-w-[840px] text-sm">
          <thead>
            <tr className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35">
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
                <td className="p-3 font-mono text-xs">{order.orderNo}<p className="text-[10px] text-ink/35">{order.branch.code}</p></td>
                <td className="p-3 text-xs">
                  {order.customer ? (
                    <Link href={`/admin/customers/${order.customer.id}`} className="font-semibold hover:text-pomegranate">{order.customer.name}</Link>
                  ) : "Walk-in"}
                  {order.staff ? <p className="text-[10px] text-ink/35">by {order.staff.name}</p> : null}
                </td>
                <td className="p-3 text-xs text-ink/50">{order.channel}</td>
                <td className="p-3 text-xs text-ink/50">{order.items.reduce((n, item) => n + item.quantity, 0)}</td>
                <td className="p-3"><Badge tone={order.status === "PAID" ? "olive" : order.status === "REFUNDED" ? "red" : "outline"}>{order.status}</Badge></td>
                <td className="p-3 text-xs text-ink/45">
                  {formatDateTime(order.createdAt)}
                  {order.scheduledFor ? <p className="text-[10px] font-semibold text-pomegranate">For {formatDateTime(order.scheduledFor)}</p> : null}
                </td>
                <td className="p-3 text-end font-semibold">{formatMoney(Number(order.total))}</td>
                <td className="p-3 text-end">
                  {order.status === "PAID" && can(staff, "orders.refund") ? (
                    <ActionForm action={refundOrderAction} submitLabel="Refund" variant="outline" className="inline-block min-w-36" confirm="Refund this order and reverse loyalty?">
                      <input type="hidden" name="orderId" value={order.id} />
                      <Input name="reason" placeholder="Reason" className="mb-1 !py-1.5 text-xs" />
                    </ActionForm>
                  ) : (
                    <span className="text-[10px] text-ink/30">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!orders.length ? <p className="p-8 text-center text-sm text-ink/45">No orders match.</p> : null}
      </div>
    </div>
  );
}
