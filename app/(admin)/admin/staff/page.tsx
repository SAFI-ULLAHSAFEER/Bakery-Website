import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { formatDateTime } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { Field, Input, Select } from "@/components/ui/field";
import { saveStaffAction, toggleStaffActiveAction } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/action-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Staff · Admin" };

export default async function AdminStaffPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "staff.manage")) redirect("/admin");

  const [team, branches] = await Promise.all([
    prisma.staffUser.findMany({
      include: { branches: { include: { branch: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.branch.findMany({ orderBy: { code: "asc" } }),
  ]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-4">
        <div>
          <p className="eyebrow">Team</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Staff &amp; permissions</h1>
          <p className="text-sm text-ink/65">
            Owners see everything. Staff accounts can be limited to the till only — perfect for counter teams.
          </p>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
                <th className="p-3 text-start">Member</th>
                <th className="p-3 text-start">Role</th>
                <th className="p-3 text-start">Branches</th>
                <th className="p-3 text-start">Last login</th>
                <th className="p-3 text-end">Active</th>
              </tr>
            </thead>
            <tbody>
              {team.map((member) => (
                <tr key={member.id} className="border-t border-ink/5">
                  <td className="p-3">
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-[11px] text-ink/60">{member.email}</p>
                  </td>
                  <td className="p-3"><Badge tone={member.role === "OWNER" ? "ink" : "neutral"}>{member.role}</Badge></td>
                  <td className="p-3 text-xs text-ink/65">{member.branches.map((entry) => entry.branch.code).join(", ") || "All"}</td>
                  <td className="p-3 text-xs text-ink/60">{member.lastLoginAt ? formatDateTime(member.lastLoginAt) : "—"}</td>
                  <td className="p-3 text-end">
                    {member.id === staff.id ? (
                      <Badge tone="olive">you</Badge>
                    ) : (
                      <form action={toggleStaffActiveAction} className="inline">
                        <input type="hidden" name="id" value={member.id} />
                        <button type="submit" className="rounded-full border border-ink/15 px-2.5 py-1 text-[11px] font-semibold hover:bg-ink/5">
                          {member.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ActionForm action={saveStaffAction} submitLabel="Add staff member" className="h-fit rounded-2xl border border-ink/10 bg-white/70 p-5">
        <h2 className="font-display text-xl font-semibold">New account</h2>
        <div className="mt-3 space-y-3">
          <Field label="Full name" htmlFor="name"><Input id="name" name="name" required /></Field>
          <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" required /></Field>
          <Field label="Temporary password" htmlFor="password" hint="Min 10 characters, letter + number"><Input id="password" name="password" type="text" minLength={10} required /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Role" htmlFor="role">
              <Select id="role" name="role" defaultValue="STAFF">
                <option value="STAFF">Cashier</option>
                <option value="CHEF">Chef</option>
                <option value="OWNER">Owner</option>
              </Select>
            </Field>
            <Field label="Branch" htmlFor="branchId">
              <Select id="branchId" name="branchId" defaultValue="">
                <option value="">All branches</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>{branch.code} — {branch.name}</option>
                ))}
              </Select>
            </Field>
          </div>
          <p className="text-[11px] leading-relaxed text-ink/60">
            Cashiers get the till, order lookup, customer lookup and reward redemption. Chefs get the kitchen screen only.
            Owners can do everything.
          </p>
        </div>
      </ActionForm>
    </div>
  );
}
