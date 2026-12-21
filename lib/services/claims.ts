import crypto from "node:crypto";
import { requireSecret } from "@/lib/env";

const CLAIM_SECRET = requireSecret("QR_SECRET", "sba-dev-qr-fallback-secret");
const CLAIM_TTL_MS = 14 * 24 * 60 * 60 * 1000;

function sign(orderId: string, exp: number) {
  return crypto.createHmac("sha256", CLAIM_SECRET).update(`claim|${orderId}|${exp}`).digest("base64url").slice(0, 24);
}

export function makeOrderClaimToken(orderId: string, now = Date.now()) {
  const exp = now + CLAIM_TTL_MS;
  return `${exp}.${sign(orderId, exp)}`;
}

export function verifyOrderClaimToken(orderId: string, token: string, now = Date.now()) {
  const [expRaw, sig] = token.trim().split(".");
  const exp = Number(expRaw);
  if (!sig || !Number.isFinite(exp) || exp < now) return false;
  const expected = sign(orderId, exp);
  const a = Buffer.from(expected);
  const b = Buffer.from(sig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function buildOrderClaimPath(orderId: string, locale = "en") {
  return `/${locale}/claim?o=${encodeURIComponent(orderId)}&t=${encodeURIComponent(makeOrderClaimToken(orderId))}`;
}
