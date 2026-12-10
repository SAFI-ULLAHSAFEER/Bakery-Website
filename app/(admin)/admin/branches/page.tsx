import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { Badge } from "@/components/ui/badge";
import { toggleBranchAction } from "@/app/actions/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Branches · Admin" };

export default async function AdminBranchesPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "branches.manage")) redirect("/admin");

  const branches = await prisma.branch.findMany({
    include: {
      _count: { select: { customers: true, orders: true, staff: true } },
    },
    orderBy: { code: "asc" },
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Multi-branch</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Branches</h1>
        <p className="text-sm text-ink/50">Each branch has its own order numbering, counter QR and staffing.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {branches.map((branch) => {
          const hours = (branch.hours ?? {}) as Record<string, string>;
          return (
            <div key={branch.id} className="rounded-2xl border border-ink/10 bg-white/60 p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-xl font-semibold">{branch.name}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35">{branch.code}</p>
                </div>
                <Badge tone={branch.isActive ? "olive" : "red"}>{branch.isActive ? "open" : "closed"}</Badge>
              </div>
              <p className="mt-2 text-xs text-ink/50">{branch.address}</p>
              <p className="text-xs text-ink/40">{branch.phone ?? "No phone"}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(hours).slice(0, 7).map(([day, value]) => (
                  <span key={day} className="rounded-full bg-cream/80 px-2 py-1 text-[10px] text-ink/55">{day.slice(0, 3)} {value}</span>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-cream/70 p-2"><p className="font-display text-lg font-semibold">{branch._count.customers}</p><p className="text-[9px] uppercase tracking-wide text-ink/35">customers</p></div>
                <div className="rounded-xl bg-cream/70 p-2"><p className="font-display text-lg font-semibold">{branch._count.orders}</p><p className="text-[9px] uppercase tracking-wide text-ink/35">orders</p></div>
                <div className="rounded-xl bg-cream/70 p-2"><p className="font-display text-lg font-semibold">{branch._count.staff}</p><p className="text-[9px] uppercase tracking-wide text-ink/35">staff</p></div>
              </div>
              <form action={toggleBranchAction} className="mt-3">
                <input type="hidden" name="id" value={branch.id} />
                <button type="submit" className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold hover:bg-ink/5">
                  {branch.isActive ? "Temporarily close" : "Re-open branch"}
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}
