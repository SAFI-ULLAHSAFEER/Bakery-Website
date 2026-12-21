import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/dates";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Audit log · Admin" };

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (staff.role !== "OWNER") redirect("/admin");

  const { page } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = 100;
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: pageSize,
    skip: (pageNumber - 1) * pageSize,
  });
  const hasMore = logs.length === pageSize;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Security</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Audit log</h1>
          <p className="text-sm text-ink/65">Sensitive actions are recorded here: QR scans, refunds, adjustments and staff changes.</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/api/exports/audit" className="rounded-xl border border-ink/10 bg-white px-4 py-2 text-xs font-semibold hover:border-ink/20">
          Download CSV
        </a>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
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
                <td className="p-3 text-xs text-ink/60">{formatDateTime(log.createdAt)}</td>
                <td className="p-3 text-xs"><span className="font-semibold">{log.actorType}</span><p className="text-[11px] text-ink/60">{log.actorId ?? "—"}</p></td>
                <td className="p-3 font-mono text-[11px]">{log.action}</td>
                <td className="p-3 text-xs">{log.entity}<p className="text-[11px] text-ink/60">{log.entityId ?? ""}</p></td>
                <td className="max-w-md p-3">
                  <pre className="max-h-20 overflow-hidden whitespace-pre-wrap break-all text-[11px] leading-relaxed text-ink/60">{log.data ? JSON.stringify(log.data) : "—"}</pre>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!logs.length ? <EmptyState icon={ClipboardList} title="No audit entries yet" description="Actions taken in the admin, till and security pages will appear here." /> : null}
      </div>

      <div className="flex items-center justify-between text-xs font-semibold">
        <Link
          href={`/admin/audit?page=${pageNumber - 1}`}
          aria-disabled={pageNumber <= 1}
          className={`rounded-full border px-3 py-1.5 ${pageNumber <= 1 ? "pointer-events-none border-ink/5 text-ink/65" : "border-ink/10 bg-white text-ink/60 hover:bg-white/80"}`}
        >
          ← Newer
        </Link>
        <span className="text-ink/60">Page {pageNumber}</span>
        <Link
          href={`/admin/audit?page=${pageNumber + 1}`}
          aria-disabled={!hasMore}
          className={`rounded-full border px-3 py-1.5 ${!hasMore ? "pointer-events-none border-ink/5 text-ink/65" : "border-ink/10 bg-white text-ink/60 hover:bg-white/80"}`}
        >
          Older →
        </Link>
      </div>
    </div>
  );
}
