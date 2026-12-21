import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { formatDateTime } from "@/lib/dates";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getPlatformModes } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Outbox · Admin" };

export default async function AdminOutboxPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "campaigns.manage")) redirect("/admin");

  const [notifications, modes] = await Promise.all([
    prisma.notification.findMany({ include: { customer: true }, orderBy: { createdAt: "desc" }, take: 120 }),
    getPlatformModes(),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Notifications</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Outbox</h1>
          <p className="text-sm text-ink/65">Every loyalty, order and campaign message. Messaging mode: {modes.messaging}.</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
        <table className="w-full min-w-[780px] text-sm">
          <thead>
            <tr className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
              <th className="p-3 text-start">Created</th>
              <th className="p-3 text-start">Event</th>
              <th className="p-3 text-start">Channel</th>
              <th className="p-3 text-start">Recipient</th>
              <th className="p-3 text-start">Mode</th>
              <th className="p-3 text-start">Provider ref</th>
              <th className="p-3 text-end">Status</th>
            </tr>
          </thead>
          <tbody>
            {notifications.map((notification) => (
              <tr key={notification.id} className="border-t border-ink/5">
                <td className="p-3 text-xs text-ink/60">{formatDateTime(notification.createdAt)}</td>
                <td className="p-3 text-xs">
                  <p className="font-semibold">{notification.event}</p>
                  <p className="text-[11px] text-ink/60">{notification.customer?.name ?? "—"}</p>
                </td>
                <td className="p-3 text-xs">{notification.channel}</td>
                <td className="p-3 text-xs text-ink/65">{notification.recipient ?? "—"}</td>
                <td className="p-3 text-xs">{notification.mode}</td>
                <td className="p-3 font-mono text-[11px] text-ink/60">{notification.providerRef}</td>
                <td className="p-3 text-end"><StatusBadge status={notification.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!notifications.length ? <EmptyState icon={Mail} title="No messages yet" description="Place an order or send a campaign to see loyalty notifications here." /> : null}
      </div>
    </div>
  );
}
