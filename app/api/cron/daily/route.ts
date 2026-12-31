import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron-auth";
import { expireLapsedRewards, expirePointsLots, issueBirthdayRewards, sendExpiryReminders } from "@/lib/services/loyalty";
import { sendDueCampaigns } from "@/lib/services/campaigns";
import { cancelStaleJuiceOrders } from "@/lib/services/juice";
import { cancelUncollectedOrders } from "@/lib/services/orders";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [rewards, points] = await Promise.all([expireLapsedRewards(), expirePointsLots()]);
  const birthday = await issueBirthdayRewards();
  const reminders = await sendExpiryReminders();
  const campaigns = await sendDueCampaigns();
  const staleJuiceOrders = await cancelStaleJuiceOrders();
  const uncollectedOrders = await cancelUncollectedOrders(7);
  await prisma.rateLimit.deleteMany({
    where: {
      updatedAt: { lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      NOT: { key: { startsWith: "welcome:claim:" } },
    },
  });
  return NextResponse.json({
    ok: true,
    expiredRewards: rewards,
    expiredPoints: points,
    birthdayIssued: birthday,
    expiryReminders: reminders,
    campaigns,
    staleJuiceOrders,
    uncollectedOrders,
    at: new Date().toISOString(),
  });
}
