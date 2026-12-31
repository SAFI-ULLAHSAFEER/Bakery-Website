import type { Prisma } from "@prisma/client";

export const WELCOME_RULE_KEY = "WELCOME_10";
export const WELCOME_VALIDITY_DAYS = 7;
export const WELCOME_VALIDITY_MS = WELCOME_VALIDITY_DAYS * 24 * 60 * 60 * 1000;
export const ONE_OFFER_MESSAGE = "Only one offer can be used per order — choose a coupon or a reward.";

export function welcomeExpired(issuedAt: Date, expiresAt: Date, now = Date.now()) {
  return expiresAt.getTime() <= now || issuedAt.getTime() + WELCOME_VALIDITY_MS <= now;
}

export function welcomeActiveCutoff(now = Date.now()) {
  return new Date(now - WELCOME_VALIDITY_MS);
}

/** True once a welcome reward has been spent on an order that still stands. */
export async function welcomeAlreadyUsed(client: Prisma.TransactionClient, customerId: string) {
  const row = await client.redemption.findFirst({
    where: { customerId, revertedAt: null, reward: { rule: { type: "WELCOME" } } },
    select: { id: true },
  });
  return row !== null;
}

/**
 * Reward filter for any list the customer can act on. A checkout or till refuses
 * a welcome offer after the first visit or a second use, so listing one would
 * advertise a discount the customer cannot actually take.
 */
export function redeemableRewardWhere(input: {
  customerId: string;
  totalVisits: number;
  welcomeUsed: boolean;
  now?: number;
}): Prisma.RewardWhereInput {
  const now = input.now ?? Date.now();
  return {
    customerId: input.customerId,
    status: "AVAILABLE",
    expiresAt: { gt: new Date(now) },
    ...(input.totalVisits === 0 && !input.welcomeUsed
      ? { OR: [{ rule: { type: { not: "WELCOME" } } }, { issuedAt: { gte: welcomeActiveCutoff(now) } }] }
      : { rule: { type: { not: "WELCOME" } } }),
  };
}
