import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { businessDateParts } from "@/lib/dates";
import { csvCell } from "@/lib/csv";

export const runtime = "nodejs";

export async function GET() {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "reports.view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const branchIds = await visibleBranchIds(staff);
  const customers = await prisma.customer.findMany({
    where: { deletedAt: null, ...(branchIds ? { homeBranchId: { in: branchIds } } : {}) },
    include: { consents: true },
    orderBy: { createdAt: "asc" },
  });

  const header = [
    "Name",
    "Mobile",
    "Email",
    "Locale",
    "Joined",
    "Stamps",
    "Points",
    "Visits",
    "Total spend",
    "Last visit",
    "Active",
    "WhatsApp opt-in",
    "SMS opt-in",
    "Email opt-in",
  ];
  const lines = [header.join(",")];
  for (const customer of customers) {
    const optIn = (type: string) =>
      customer.consents.some((row) => row.type === type && row.granted) ? "yes" : "no";
    lines.push(
      [
        customer.name,
        customer.mobile,
        customer.email ?? "",
        customer.locale,
        customer.createdAt.toISOString(),
        customer.stampsBalance,
        customer.pointsBalance,
        customer.totalVisits,
        Number(customer.totalSpend).toFixed(2),
        customer.lastVisitAt?.toISOString() ?? "",
        customer.isActive ? "yes" : "no",
        optIn("MARKETING_WHATSAPP"),
        optIn("MARKETING_SMS"),
        optIn("MARKETING_EMAIL"),
      ]
        .map(csvCell)
        .join(",")
    );
  }

  const now = businessDateParts();
  const stamp = `${now.year}-${String(now.month).padStart(2, "0")}-${String(now.day).padStart(2, "0")}`;
  return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="customers-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
