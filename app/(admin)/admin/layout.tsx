import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BarChart3,
  Building2,
  CircleHelp,
  Gift,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Package,
  QrCode,
  Receipt,
  ScanLine,
  Settings,
  ShieldCheck,
  TicketPercent,
  UserCog,
  Users,
} from "lucide-react";
import { getCurrentStaff } from "@/lib/auth/session";
import { can, canAny, STAFF_NAV } from "@/lib/auth/rbac";
import { logoutStaffAction } from "@/app/actions/auth";
import { Logo } from "@/components/site/logo";
import { buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const icons: Record<string, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  pos: ScanLine,
  orders: Receipt,
  products: Package,
  customers: Users,
  rewards: Gift,
  coupons: TicketPercent,
  campaigns: Megaphone,
  qr: QrCode,
  reports: BarChart3,
  staff: UserCog,
  branches: Building2,
  outbox: Mail,
  settings: Settings,
  security: ShieldCheck,
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (staff.role !== "OWNER" && !canAny(staff, ["reports.view", "orders", "customers"])) redirect("/staff/pos");

  const nav = STAFF_NAV.filter((item) => can(staff, item.permission));

  return (
    <div className="min-h-dvh bg-cream">
      <div className="mx-auto flex w-full max-w-[1400px]">
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-e border-ink/10 bg-ink px-3 py-5 text-cream lg:flex">
          <div className="px-2">
            <Logo href="/admin" light />
          </div>
          <nav className="mt-6 grid flex-1 content-start gap-0.5 overflow-y-auto">
            {nav.map((item) => {
              const Icon = icons[item.key] ?? LayoutDashboard;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-cream/60 transition hover:bg-cream/10 hover:text-cream"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-cream/10 pt-3">
            <Link href="/staff/pos" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-cream/60 hover:bg-cream/10 hover:text-cream">
              <ScanLine className="h-4 w-4" /> Open till
            </Link>
            <Link href="/admin#quick-start" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-cream/60 hover:bg-cream/10 hover:text-cream">
              <CircleHelp className="h-4 w-4" /> Quick start guide
            </Link>
            <Link href="/en" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-cream/60 hover:bg-cream/10 hover:text-cream">
              Storefront ↗
            </Link>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/90 backdrop-blur-xl">
            <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
              <div className="flex items-center gap-3 lg:hidden">
                <Logo href="/admin" />
              </div>
              <div className="hidden items-center gap-2 lg:flex">
                <p className="text-sm font-semibold">{staff.name}</p>
                <Badge tone="gold">{staff.role}</Badge>
                <span className="text-xs text-ink/60">{staff.branches.map((b) => b.branch.code).join(" · ") || "All branches"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/staff/pos" className={buttonClass("outline", "sm")}>
                  <ScanLine className="h-4 w-4" /> <span className="hidden sm:inline">POS</span>
                </Link>
                <form action={logoutStaffAction}>
                  <button type="submit" className={buttonClass("ghost", "sm")}>
                    <LogOut className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-ink/60 hover:bg-white">
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>
          <main id="main-content" className="p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
