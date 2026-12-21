import crypto from "node:crypto";
import { requireSecret } from "@/lib/env";

const TRACK_SECRET = requireSecret("QR_SECRET", "sba-dev-qr-fallback-secret");
const TRACK_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function sign(orderId: string, exp: number) {
  return crypto.createHmac("sha256", TRACK_SECRET).update(`track|${orderId}|${exp}`).digest("base64url").slice(0, 24);
}

export function makeOrderTrackToken(orderId: string, now = Date.now()) {
  const exp = now + TRACK_TTL_MS;
  return `${exp}.${sign(orderId, exp)}`;
}

export function verifyOrderTrackToken(orderId: string, token: string, now = Date.now()) {
  const [expRaw, signature] = token.split(".");
  const exp = Number(expRaw);
  if (!expRaw || !signature || !Number.isFinite(exp) || exp < now) return false;
  const expected = sign(orderId, exp);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function buildOrderTrackPath(orderId: string, locale = "en") {
  return `/${locale}/track?o=${encodeURIComponent(orderId)}&t=${encodeURIComponent(makeOrderTrackToken(orderId))}`;
}

export function buildOrderConfirmedPath(orderId: string, locale = "en") {
  return `/${locale}/order/confirmed?o=${encodeURIComponent(orderId)}&t=${encodeURIComponent(makeOrderTrackToken(orderId))}`;
}
