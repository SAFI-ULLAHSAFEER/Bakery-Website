import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { businessDateParts } from "@/lib/dates";
import { csvCell } from "@/lib/csv";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "reports.view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const now = businessDateParts();
  const fallback = `${now.year}-${String(now.month).padStart(2, "0")}`;
  const month = url.searchParams.get("month") ?? fallback;
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return NextResponse.json({ error: "Invalid month. Use YYYY-MM." }, { status: 400 });

  const year = Number(match[1]);
  const monthIndex = Number(match[2]);
  const start = new Date(Date.UTC(year, monthIndex - 1, 1, -4, 0, 0));
  const end = new Date(Date.UTC(year, monthIndex, 1, -4, 0, 0));

  const branchIds = await visibleBranchIds(staff);
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: start, lt: end }, ...(branchIds ? { branchId: { in: branchIds } } : {}) },
    include: { branch: true, customer: true, items: true },
    orderBy: { createdAt: "asc" },
  });

  const header = [
    "Order No",
    "Date",
    "Channel",
    "Status",
    "Branch",
    "Customer",
    "Mobile",
    "Items",
    "Subtotal",
    "Discount",
    "Delivery",
    "Total",
    "Coupon",
  ];
  const lines = [header.join(",")];
  for (const order of orders) {
    lines.push(
      [
        order.orderNo,
        order.createdAt.toISOString(),
        order.channel,
        order.status,
        order.branch.code,
        order.customer?.name ?? "Walk-in",
        order.customer?.mobile ?? "",
        order.items.reduce((n, item) => n + item.quantity, 0),
        Number(order.subtotal).toFixed(2),
        Number(order.discountTotal).toFixed(2),
        Number(order.deliveryFee).toFixed(2),
        Number(order.total).toFixed(2),
        order.couponCode ?? "",
      ]
        .map(csvCell)
        .join(",")
    );
  }

  const csv = `\uFEFF${lines.join("\r\n")}`;
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-${month}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
