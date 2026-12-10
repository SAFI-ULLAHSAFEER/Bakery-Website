import { NextResponse } from "next/server";
import { issueBirthdayRewards } from "@/lib/services/loyalty";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const issued = await issueBirthdayRewards();
  return NextResponse.json({ ok: true, issued, at: new Date().toISOString() });
}
