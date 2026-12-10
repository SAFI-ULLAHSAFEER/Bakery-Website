import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Audit log · Admin" };

export default async function AdminAuditPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (staff.role !== "OWNER") redirect("/admin");

  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 150 });

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Security</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Audit log</h1>
        <p className="text-sm text-ink/50">Sensitive actions are recorded here: QR scans, refunds, adjustments and staff changes.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35">
              <th className="p-3 text-start">Time</th>
              <th className="p-3 text-start">Actor</th>
              <th className="p-3 text-start">Action</th>
              <th className="p-3 text-start">Entity</th>
              <th className="p-3 text-start">Data</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-t border-ink/5 align-top">
                <td className="p-3 text-xs text-ink/45">{formatDateTime(log.createdAt)}</td>
                <td className="p-3 text-xs"><span className="font-semibold">{log.actorType}</span><p className="text-[10px] text-ink/35">{log.actorId ?? "—"}</p></td>
                <td className="p-3 font-mono text-[11px]">{log.action}</td>
                <td className="p-3 text-xs">{log.entity}<p className="text-[10px] text-ink/35">{log.entityId ?? ""}</p></td>
                <td className="max-w-md p-3">
                  <pre className="max-h-20 overflow-hidden whitespace-pre-wrap break-all text-[10px] leading-relaxed text-ink/45">{log.data ? JSON.stringify(log.data) : "—"}</pre>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!logs.length ? <p className="p-8 text-center text-sm text-ink/45">No audit entries yet.</p> : null}
      </div>
    </div>
  );
}
