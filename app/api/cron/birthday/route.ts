import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron-auth";
import { issueBirthdayRewards } from "@/lib/services/loyalty";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const issued = await issueBirthdayRewards();
  return NextResponse.json({ ok: true, issued, at: new Date().toISOString() });
}
