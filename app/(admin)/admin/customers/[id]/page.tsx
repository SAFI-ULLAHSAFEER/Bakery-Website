import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Field, Input } from "@/components/ui/field";
import { adjustLoyaltyAction } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/action-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Customer profile · Admin" };

export default async function AdminCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "customers")) redirect("/admin");
  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      rewards: { include: { rule: true }, orderBy: { issuedAt: "desc" }, take: 8 },
      orders: { orderBy: { createdAt: "desc" }, take: 8 },
      stampEntries: { orderBy: { createdAt: "desc" }, take: 8 },
      pointsEntries: { orderBy: { createdAt: "desc" }, take: 8 },
      consents: true,
      homeBranch: true,
    },
  });
  if (!customer) notFound();

  const branchIds = await visibleBranchIds(staff);
  if (branchIds && (!customer.homeBranchId || !branchIds.includes(customer.homeBranchId))) notFound();

  return (
    <div className="space-y-5">
      <Link href="/admin/customers" className="inline-flex items-center gap-2 text-sm font-semibold text-ink/65 hover:text-pomegranate">
        <ArrowLeft className="h-4 w-4" /> All customers
      </Link>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-semibold">{customer.name}</h1>
              <p className="mt-1 text-sm text-ink/65">{customer.mobile} · {customer.email ?? "no email"}</p>
              <p className="text-xs text-ink/60">ID {customer.publicId} · joined {formatDate(customer.createdAt)}</p>
            </div>
            <Badge tone={customer.isActive ? "olive" : "red"}>{customer.isActive ? "active" : "inactive"}</Badge>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Stamps", customer.stampsBalance],
              ["Points", customer.pointsBalance],
              ["Visits", customer.totalVisits],
              ["Spend", formatMoney(Number(customer.totalSpend))],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-xl bg-cream/70 p-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">{label}</p>
                <p className="mt-1 font-display text-xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-2 text-xs text-ink/65 sm:grid-cols-2">
            <p>Birthday: {customer.birthDate ? formatDate(customer.birthDate) : "—"}</p>
            <p>Last visit: {customer.lastVisitAt ? formatDateTime(customer.lastVisitAt) : "—"}</p>
            <p>Referral code: <span className="font-mono">{customer.referralCode}</span></p>
            <p>Home branch: {customer.homeBranch?.name ?? "—"}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {customer.consents.map((consent) => (
              <Badge key={consent.id} tone={consent.granted ? "olive" : "outline"}>
                {consent.type.replace("MARKETING_", "")}: {consent.granted ? "yes" : "no"}
              </Badge>
            ))}
          </div>
        </div>

        {can(staff, "customers.manage") ? (
          <ActionForm action={adjustLoyaltyAction} submitLabel="Apply adjustment" className="rounded-2xl border border-ink/10 bg-white/60 p-5">
            <h2 className="font-display text-lg font-semibold">Adjust balances</h2>
            <input type="hidden" name="customerId" value={customer.id} />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Field label="Stamps ±" htmlFor="stampsDelta"><Input id="stampsDelta" name="stampsDelta" type="number" defaultValue={0} /></Field>
              <Field label="Points ±" htmlFor="pointsDelta"><Input id="pointsDelta" name="pointsDelta" type="number" defaultValue={0} /></Field>
            </div>
            <Field label="Note" htmlFor="note"><Input id="note" name="note" placeholder="Reason for adjustment" /></Field>
          </ActionForm>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-ink/10 bg-white/60 p-5">
          <h2 className="font-display text-lg font-semibold">Rewards</h2>
          <ul className="mt-3 space-y-2">
            {customer.rewards.map((reward) => (
              <li key={reward.id} className="flex items-center justify-between gap-2 rounded-xl bg-cream/60 px-3 py-2 text-xs">
                <span className="font-semibold">{reward.rule.name}</span>
                <span className="font-mono text-ink/65">{reward.code}</span>
                <Badge tone={reward.status === "AVAILABLE" ? "gold" : "outline"}>{reward.status}</Badge>
              </li>
            ))}
            {!customer.rewards.length ? <p className="text-sm text-ink/60">No rewards yet.</p> : null}
          </ul>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/60 p-5">
          <h2 className="font-display text-lg font-semibold">Recent orders</h2>
          <ul className="mt-3 space-y-2">
            {customer.orders.map((order) => (
              <li key={order.id} className="flex items-center justify-between gap-2 rounded-xl px-2 py-2 text-xs odd:bg-cream/60">
                <span className="font-mono">{order.orderNo}</span>
                <span className="text-ink/60">{formatDate(order.createdAt)}</span>
                <Badge tone={order.status === "PAID" ? "olive" : "outline"}>{order.status}</Badge>
                <span className="font-semibold">{formatMoney(Number(order.total))}</span>
              </li>
            ))}
            {!customer.orders.length ? <p className="text-sm text-ink/60">No orders yet.</p> : null}
          </ul>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/60 p-5">
          <h2 className="font-display text-lg font-semibold">Stamp ledger</h2>
          <ul className="mt-3 space-y-1.5 text-xs">
            {customer.stampEntries.map((entry) => (
              <li key={entry.id} className="flex justify-between px-2 py-1.5 odd:bg-cream/60">
                <span className="text-ink/65">{entry.reason.replaceAll("_", " ")}</span>
                <span className="text-ink/60">{formatDate(entry.createdAt)}</span>
                <span className={entry.delta >= 0 ? "font-bold text-olive" : "font-bold text-pomegranate"}>{entry.delta >= 0 ? "+" : ""}{entry.delta}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/60 p-5">
          <h2 className="font-display text-lg font-semibold">Points ledger</h2>
          <ul className="mt-3 space-y-1.5 text-xs">
            {customer.pointsEntries.map((entry) => (
              <li key={entry.id} className="flex justify-between px-2 py-1.5 odd:bg-cream/60">
                <span className="text-ink/65">{entry.reason.replaceAll("_", " ")}</span>
                <span className="text-ink/60">{formatDate(entry.createdAt)}</span>
                <span className={entry.delta >= 0 ? "font-bold text-olive" : "font-bold text-pomegranate"}>{entry.delta >= 0 ? "+" : ""}{entry.delta}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
