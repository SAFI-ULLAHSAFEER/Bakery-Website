import { NextResponse } from "next/server";
import { buildRetentionSnapshot } from "@/lib/services/retention";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const month = url.searchParams.get("month") ?? undefined;
  const snapshot = await buildRetentionSnapshot(month);
  return NextResponse.json({ ok: true, snapshot, at: new Date().toISOString() });
}
