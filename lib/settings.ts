import { prisma } from "@/lib/prisma";

export type LoyaltySettings = {
  pointsPerVisit: number;
  stampsRequired: number;
  rewardValidityDays: number;
  welcomeDiscountPct: number;
  birthdayDiscountPct: number;
  referralPoints: number;
  pointsExpiryDays: number;
  freeRewardSku: string;
  freeRewardName: string;
};

export const DEFAULT_LOYALTY_SETTINGS: LoyaltySettings = {
  pointsPerVisit: 10,
  stampsRequired: 10,
  rewardValidityDays: 90,
  welcomeDiscountPct: 10,
  birthdayDiscountPct: 15,
  referralPoints: 100,
  pointsExpiryDays: 365,
  freeRewardSku: "LAAM-01",
  freeRewardName: "Chicken Shawarma Wrap",
};

export async function getLoyaltySettings(): Promise<LoyaltySettings> {
  const row = await prisma.setting.findUnique({ where: { key: "loyalty" } });
  return { ...DEFAULT_LOYALTY_SETTINGS, ...((row?.value as Partial<LoyaltySettings>) ?? {}) };
}

export async function getPlatformModes() {
  return {
    payment: process.env.PAYMENT_MODE === "live" ? "LIVE" : "SANDBOX",
    messaging: process.env.MESSAGING_MODE === "live" ? "LIVE" : "SANDBOX",
  } as const;
}
