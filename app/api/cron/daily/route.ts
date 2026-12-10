import { NextResponse } from "next/server";
import { expireLapsedRewards, expirePointsLots, issueBirthdayRewards, sendExpiryReminders } from "@/lib/services/loyalty";
import { sendDueCampaigns } from "@/lib/services/campaigns";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [rewards, points] = await Promise.all([expireLapsedRewards(), expirePointsLots()]);
  const birthday = await issueBirthdayRewards();
  const reminders = await sendExpiryReminders();
  const campaigns = await sendDueCampaigns();
  return NextResponse.json({
    ok: true,
    expiredRewards: rewards,
    expiredPoints: points,
    birthdayIssued: birthday,
    expiryReminders: reminders,
    campaigns,
    at: new Date().toISOString(),
  });
}
