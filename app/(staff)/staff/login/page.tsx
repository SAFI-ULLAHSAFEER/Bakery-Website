import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth/session";
import { Logo } from "@/components/site/logo";
import { StaffLoginForm } from "./login-form";

export const metadata = { title: "Staff sign in · LAAM" };

export default async function StaffLoginPage() {
  const staff = await getCurrentStaff();
  if (staff) redirect(staff.role === "OWNER" ? "/admin" : "/staff/pos");

  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream bg-grain px-4 py-10 text-ink">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Logo href="/staff/login" />
          <Link href="/en" className="text-sm font-semibold text-ink/65 hover:text-ink">← Website</Link>
        </div>
        <div className="rounded-[2rem] border border-ink/10 bg-white/80 p-8 shadow-[var(--shadow-soft)]">
          <p className="eyebrow">Back office</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Staff & owner sign in</h1>
          <p className="mt-2 text-sm text-ink/65">
            Use the email and password we gave you. No password yet? Ask the owner to create one for you.
          </p>
          <div className="mt-6">
            <StaffLoginForm />
          </div>
        </div>

      </div>
    </div>
  );
}
