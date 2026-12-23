import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { formatDate, formatDateTime } from "@/lib/dates";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { toggleRewardRuleAction } from "@/app/actions/admin";
import { WELCOME_VALIDITY_DAYS } from "@/lib/security/welcome";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Rewards · Admin" };

export default async function AdminRewardsPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "rewards.manage")) redirect("/admin");

  const [rules, rewards] = await Promise.all([
    prisma.rewardRule.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.reward.findMany({
      include: { customer: true, rule: true },
      orderBy: { issuedAt: "desc" },
      take: 40,
    }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Loyalty engine</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Rewards</h1>
        <p className="text-sm text-ink/65">
          These are the rewards customers can earn. Turn a rule off to stop issuing new ones — existing rewards still work.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rules.map((rule) => (
          <div key={rule.id} className="rounded-2xl border border-ink/10 bg-white/60 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-lg font-semibold">{rule.name}</p>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">{rule.key}</p>
              </div>
              <Badge tone={rule.isActive ? "olive" : "outline"}>{rule.isActive ? "active" : "off"}</Badge>
            </div>
            <p className="mt-2 text-xs text-ink/65">
              {rule.type.replaceAll("_", " ")} · valid {rule.type === "WELCOME" ? Math.min(rule.validityDays, WELCOME_VALIDITY_DAYS) : rule.validityDays} days
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-cream/70 p-2 text-[11px] leading-relaxed text-ink/60">
              {JSON.stringify(rule.config)}
            </pre>
            <form action={toggleRewardRuleAction} className="mt-3">
              <input type="hidden" name="id" value={rule.id} />
              <button type="submit" className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold hover:bg-ink/5">
                {rule.isActive ? "Disable rule" : "Enable rule"}
              </button>
            </form>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
              <th className="p-3 text-start">Code</th>
              <th className="p-3 text-start">Customer</th>
              <th className="p-3 text-start">Rule</th>
              <th className="p-3 text-start">Issued</th>
              <th className="p-3 text-start">Expires</th>
              <th className="p-3 text-end">Status</th>
            </tr>
          </thead>
          <tbody>
            {rewards.map((reward) => (
              <tr key={reward.id} className="border-t border-ink/5">
                <td className="p-3 font-mono text-xs">{reward.code}</td>
                <td className="p-3 text-xs">{reward.customer.name}</td>
                <td className="p-3 text-xs text-ink/65">{reward.rule.name}</td>
                <td className="p-3 text-xs text-ink/60">{formatDate(reward.issuedAt)}</td>
                <td className="p-3 text-xs text-ink/60">{formatDateTime(reward.expiresAt)}</td>
                <td className="p-3 text-end"><StatusBadge status={reward.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rewards.length ? <p className="p-8 text-center text-sm text-ink/60">No rewards issued yet.</p> : null}
      </div>
    </div>
  );
}
