import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron-auth";
import { buildRetentionSnapshot } from "@/lib/services/retention";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const month = url.searchParams.get("month") ?? undefined;
  const snapshot = await buildRetentionSnapshot(month);
  return NextResponse.json({ ok: true, snapshot, at: new Date().toISOString() });
}
