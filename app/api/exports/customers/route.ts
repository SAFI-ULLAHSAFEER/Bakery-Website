import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { businessDateParts } from "@/lib/dates";

export const runtime = "nodejs";

function cell(value: unknown) {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export async function GET() {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "reports.view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const customers = await prisma.customer.findMany({
    where: { deletedAt: null },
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
        .map(cell)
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
