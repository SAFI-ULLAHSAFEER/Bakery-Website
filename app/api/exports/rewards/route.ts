import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { businessDateParts } from "@/lib/dates";
import { csvCell } from "@/lib/csv";
import type { RewardStatus } from "@prisma/client";

const STATUSES: RewardStatus[] = ["AVAILABLE", "REDEEMED", "EXPIRED", "CANCELLED"];

export const runtime = "nodejs";

export async function GET(request: Request) {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "reports.view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const statusParam = new URL(request.url).searchParams.get("status");
  const status = STATUSES.find((value) => value === statusParam);
  const branchIds = await visibleBranchIds(staff);
  const rewards = await prisma.reward.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(branchIds ? { customer: { homeBranchId: { in: branchIds } } } : {}),
    },
    include: { customer: true, rule: true },
    orderBy: { issuedAt: "desc" },
  });

  const header = ["Code", "Customer", "Mobile", "Reward", "Type", "Status", "Issued", "Expires", "Redeemed"];
  const lines = [header.join(",")];
  for (const reward of rewards) {
    lines.push(
      [
        reward.code,
        reward.customer.name,
        reward.customer.mobile,
        reward.rule.name,
        reward.rule.type,
        reward.status,
        reward.issuedAt.toISOString(),
        reward.expiresAt.toISOString(),
        reward.redeemedAt?.toISOString() ?? "",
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
      "Content-Disposition": `attachment; filename="rewards-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
