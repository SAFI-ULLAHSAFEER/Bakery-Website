import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { buttonClass } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Customers · Admin" };

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "customers")) redirect("/admin");
  const { q } = await searchParams;

  const customers = await prisma.customer.findMany({
    where: {
      deletedAt: null,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { mobile: { contains: q } },
              { email: { contains: q, mode: "insensitive" } },
              { publicId: { contains: q.toUpperCase() } },
            ],
          }
        : {}),
    },
    orderBy: { totalSpend: "desc" },
    take: 80,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Loyalty CRM</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Customers</h1>
          <p className="text-sm text-ink/50">
            {customers.length} accounts. Search by name or mobile, then open a customer to see their stamps, points and visits.
          </p>
        </div>
        <Link href="/admin/reports" className={buttonClass("outline", "sm")}>Export report</Link>
      </div>

      <form className="flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
          <Input name="q" defaultValue={q ?? ""} placeholder="Search customers" className="ps-10" />
        </div>
        <button type="submit" className="rounded-xl border border-ink/10 bg-white px-4 text-sm font-semibold">Search</button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35">
              <th className="p-3 text-start">Customer</th>
              <th className="p-3 text-start">Mobile</th>
              <th className="p-3 text-start">Joined</th>
              <th className="p-3 text-end">Stamps</th>
              <th className="p-3 text-end">Points</th>
              <th className="p-3 text-end">Visits</th>
              <th className="p-3 text-end">Spend</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id} className="border-t border-ink/5">
                <td className="p-3">
                  <Link href={`/admin/customers/${customer.id}`} className="flex items-center gap-2 font-semibold hover:text-pomegranate">
                    {customer.name}
                    {!customer.isActive ? <Badge tone="red">inactive</Badge> : null}
                  </Link>
                  <p className="text-[10px] text-ink/35">{customer.publicId}</p>
                </td>
                <td className="p-3 text-xs">{customer.mobile}</td>
                <td className="p-3 text-xs text-ink/50">{formatDate(customer.createdAt)}</td>
                <td className="p-3 text-end text-xs font-semibold">{customer.stampsBalance}</td>
                <td className="p-3 text-end text-xs font-semibold">{customer.pointsBalance}</td>
                <td className="p-3 text-end text-xs">{customer.totalVisits}</td>
                <td className="p-3 text-end font-semibold">{formatMoney(Number(customer.totalSpend))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!customers.length ? <p className="p-8 text-center text-sm text-ink/45">No customers found.</p> : null}
      </div>
    </div>
  );
}
