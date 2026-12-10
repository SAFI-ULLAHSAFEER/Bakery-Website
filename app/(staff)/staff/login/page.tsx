import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth/session";
import { Logo } from "@/components/site/logo";
import { StaffLoginForm } from "./login-form";

export const metadata = { title: "Staff sign in · Bab-AlYemen" };

export default async function StaffLoginPage() {
  const staff = await getCurrentStaff();
  if (staff) redirect(staff.role === "OWNER" ? "/admin" : "/staff/pos");

  return (
    <div className="flex min-h-dvh items-center justify-center bg-grain px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Logo href="/staff/login" />
          <Link href="/en" className="text-sm font-semibold text-ink/50 hover:text-ink">← Website</Link>
        </div>
        <div className="rounded-[2rem] border border-ink/10 bg-white/80 p-8 shadow-[var(--shadow-soft)]">
          <p className="eyebrow">Back office</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Staff sign in</h1>
          <p className="mt-2 text-sm text-ink/50">POS, customers, rewards and reports.</p>
          <div className="mt-6">
            <StaffLoginForm />
          </div>
        </div>
        <div className="mt-4 rounded-2xl border border-dashed border-ink/15 bg-white/50 p-4 text-xs leading-relaxed text-ink/50">
          <p className="font-semibold text-ink/60">Demo accounts</p>
          <p className="mt-1 font-mono">owner@babalyemen.mu · Owner#2026</p>
          <p className="font-mono">staff@babalyemen.mu · Staff#2026</p>
        </div>
      </div>
    </div>
  );
}
