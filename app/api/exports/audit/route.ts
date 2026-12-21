import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { businessDateParts } from "@/lib/dates";
import { csvCell } from "@/lib/csv";

export const runtime = "nodejs";

export async function GET() {
  const staff = await getCurrentStaff();
  if (!staff || staff.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 5000 });
  const header = ["Time", "Actor type", "Actor id", "Action", "Entity", "Entity id", "Data"];
  const lines = [header.join(",")];
  for (const log of logs) {
    lines.push(
      [
        log.createdAt.toISOString(),
        log.actorType,
        log.actorId ?? "",
        log.action,
        log.entity,
        log.entityId ?? "",
        log.data ? JSON.stringify(log.data) : "",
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
      "Content-Disposition": `attachment; filename="audit-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
