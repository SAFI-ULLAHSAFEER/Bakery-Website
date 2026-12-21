import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { buildCounterRegisterUrl } from "@/lib/services/qr";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "customers")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("branch");
  const format = url.searchParams.get("format") === "svg" ? "svg" : "png";
  if (!code) return NextResponse.json({ error: "branch is required" }, { status: 400 });

  const branch = await prisma.branch.findUnique({ where: { code } });
  if (!branch) return NextResponse.json({ error: "Branch not found" }, { status: 404 });
  if (staff.role !== "OWNER" && !staff.branches.some((assignment) => assignment.branch.code === branch.code)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const origin = process.env.APP_URL ?? (process.env.NODE_ENV === "production" ? null : url.origin);
  if (!origin) return NextResponse.json({ error: "APP_URL is not configured" }, { status: 500 });
  const target = buildCounterRegisterUrl(origin, branch.code);
  const filename = `bab-alyemen-${branch.code}-counter-qr.${format}`;

  if (format === "svg") {
    const svg = await QRCode.toString(target, { type: "svg", width: 512, margin: 2, color: { dark: "#1A1614", light: "#FFFFFF" } });
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const buffer = await QRCode.toBuffer(target, { type: "png", width: 900, margin: 2, color: { dark: "#1A1614", light: "#FFFFFF" } });
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
