import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChefHat, LogOut, ScanLine, ShieldCheck, Store } from "lucide-react";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { logoutStaffAction } from "@/app/actions/auth";
import { Logo } from "@/components/site/logo";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";

export default async function ProtectedStaffLayout({ children }: { children: ReactNode }) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");

  return (
    <div className="min-h-dvh bg-cream bg-grain text-ink">
      <header className="border-b border-ink/10 bg-ink text-cream">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-5">
            <Logo href="/staff/pos" light />
            <nav className="hidden items-center gap-1 sm:flex">
              {can(staff, "pos") ? (
                <Link href="/staff/pos" className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-cream/70 hover:bg-cream/10 hover:text-cream">
                  <ScanLine className="h-4 w-4" /> POS
                </Link>
              ) : null}
              {can(staff, "kitchen") ? (
                <Link href="/staff/kitchen" className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-cream/70 hover:bg-cream/10 hover:text-cream">
                  <ChefHat className="h-4 w-4" /> Kitchen
                </Link>
              ) : null}
              {staff.role === "OWNER" ? (
                <Link href="/admin" className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-cream/70 hover:bg-cream/10 hover:text-cream">
                  <ShieldCheck className="h-4 w-4" /> Admin
                </Link>
              ) : null}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-end sm:block">
              <p className="text-xs font-semibold">{staff.name}</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-cream/65">{staff.role}</p>
            </div>
            <Badge tone="gold">
              <Store className="h-3 w-3" /> {staff.branches[0]?.branch.name ?? "All branches"}
            </Badge>
            <form action={logoutStaffAction}>
              <button type="submit" className={buttonClass("ghost", "sm", "text-cream/70 hover:bg-cream/10 hover:text-cream")}>
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="main-content">{children}</main>
    </div>
  );
}
