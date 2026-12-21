import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { buildCounterRegisterUrl, counterQrSignature } from "@/lib/services/qr";
import { BranchQr } from "@/components/admin/branch-qr";
import { buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "QR Codes · Admin" };

export default async function AdminQrPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "customers")) redirect("/admin");

  const branchScope = staff.role === "OWNER" ? undefined : staff.branches.map((assignment) => assignment.branchId);
  const branches = await prisma.branch.findMany({
    where: branchScope ? { id: { in: branchScope } } : undefined,
    orderBy: { code: "asc" },
  });
  const origin = process.env.APP_URL ?? "http://localhost:3000";

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Acquisition</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Counter QR codes</h1>
        <p className="max-w-2xl text-sm text-ink/65">
          Print and place at each till. Scanning opens registration pre-tagged to the branch — no customer data is embedded.
          Receipt QR codes use the same link.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {branches.map((branch) => {
          const url = buildCounterRegisterUrl(origin, branch.code);
          return (
            <div key={branch.id} className="rounded-2xl border border-ink/10 bg-white/60 p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-xl font-semibold">{branch.name}</p>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">{branch.code}</p>
                </div>
                <Badge tone={branch.isActive ? "olive" : "outline"}>{branch.isActive ? "active" : "closed"}</Badge>
              </div>
              <div className="mt-4 flex justify-center"><BranchQr value={url} /></div>
              <p className="mt-3 break-all rounded-lg bg-cream/70 px-2 py-1.5 font-mono text-[11px] text-ink/65">{url}</p>
              <div className="mt-3 grid gap-2">
                <a href={`/api/qr/download?branch=${branch.code}&format=png`} className={buttonClass("primary", "sm")} download>
                  <Download className="h-4 w-4" /> Download PNG
                </a>
                <a href={`/api/qr/download?branch=${branch.code}&format=svg`} className={buttonClass("outline", "sm")} download>
                  <Download className="h-4 w-4" /> Download SVG
                </a>
              </div>
              <p className="mt-2 text-[11px] text-ink/65">Signature {counterQrSignature(branch.code).slice(0, 8)}…</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
