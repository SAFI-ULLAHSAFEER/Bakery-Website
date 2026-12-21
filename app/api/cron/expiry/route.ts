import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron-auth";
import { expireLapsedRewards, expirePointsLots } from "@/lib/services/loyalty";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [rewards, points] = await Promise.all([expireLapsedRewards(), expirePointsLots()]);
  return NextResponse.json({ ok: true, expiredRewards: rewards, expiredPoints: points, at: new Date().toISOString() });
}
