import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { formatDate, inDaysISODate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Field, Input, Select } from "@/components/ui/field";
import { saveCouponAction } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/action-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Coupons · Admin" };

export default async function AdminCouponsPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "coupons.manage")) redirect("/admin");

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  const inTwoWeeks = inDaysISODate(30);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-4">
        <div>
          <p className="eyebrow">Promotions</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Coupons</h1>
          <p className="text-sm text-ink/50">Applies to online and in-store orders at checkout.</p>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
          <table className="w-full min-w-[620px] text-sm">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35">
                <th className="p-3 text-start">Code</th>
                <th className="p-3 text-start">Discount</th>
                <th className="p-3 text-start">Min spend</th>
                <th className="p-3 text-start">Used</th>
                <th className="p-3 text-start">Valid to</th>
                <th className="p-3 text-end">Status</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="border-t border-ink/5">
                  <td className="p-3 font-mono text-xs font-semibold">{coupon.code}</td>
                  <td className="p-3 text-xs">{coupon.type === "PERCENT" ? `${Number(coupon.value)}%` : formatMoney(Number(coupon.value))}</td>
                  <td className="p-3 text-xs text-ink/50">{formatMoney(Number(coupon.minSpend))}</td>
                  <td className="p-3 text-xs text-ink/50">{coupon.usedCount}{coupon.maxUses ? ` / ${coupon.maxUses}` : ""}</td>
                  <td className="p-3 text-xs text-ink/50">{formatDate(coupon.validTo)}</td>
                  <td className="p-3 text-end">
                    <Badge tone={coupon.isActive && coupon.validTo > new Date() ? "olive" : "outline"}>
                      {coupon.isActive ? "active" : "paused"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!coupons.length ? <p className="p-8 text-center text-sm text-ink/45">No coupons yet.</p> : null}
        </div>
      </div>

      <ActionForm action={saveCouponAction} submitLabel="Create coupon" className="h-fit rounded-2xl border border-ink/10 bg-white/70 p-5">
        <h2 className="font-display text-xl font-semibold">New coupon</h2>
        <div className="mt-3 space-y-3">
          <Field label="Code" htmlFor="code"><Input id="code" name="code" placeholder="EID2026" required /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type" htmlFor="type">
              <Select id="type" name="type" defaultValue="PERCENT">
                <option value="PERCENT">Percent</option>
                <option value="FIXED">Fixed Rs</option>
              </Select>
            </Field>
            <Field label="Value" htmlFor="value"><Input id="value" name="value" type="number" step="0.01" min="0" required /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min spend" htmlFor="minSpend"><Input id="minSpend" name="minSpend" type="number" step="0.01" min="0" defaultValue={0} /></Field>
            <Field label="Max uses" htmlFor="maxUses"><Input id="maxUses" name="maxUses" type="number" min="1" placeholder="Unlimited" /></Field>
          </div>
          <Field label="Valid until" htmlFor="validTo"><Input id="validTo" name="validTo" type="date" defaultValue={inTwoWeeks} required /></Field>
        </div>
      </ActionForm>
    </div>
  );
}
