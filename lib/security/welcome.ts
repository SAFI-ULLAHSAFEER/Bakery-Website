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
