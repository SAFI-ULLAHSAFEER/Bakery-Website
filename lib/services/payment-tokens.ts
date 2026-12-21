import crypto from "node:crypto";
import { requireSecret } from "@/lib/env";

const PAY_SECRET = requireSecret("QR_SECRET", "sba-dev-qr-fallback-secret");
const PAY_TTL_MS = 60 * 60 * 1000;

function sign(orderId: string, exp: number) {
  return crypto.createHmac("sha256", PAY_SECRET).update(`juice|${orderId}|${exp}`).digest("base64url").slice(0, 24);
}

export function makeJuicePaymentToken(orderId: string, now = Date.now()) {
  const exp = now + PAY_TTL_MS;
  return `${exp}.${sign(orderId, exp)}`;
}

export function verifyJuicePaymentToken(orderId: string, token: string, now = Date.now()) {
  const [expRaw, signature] = token.split(".");
  const exp = Number(expRaw);
  if (!orderId || !signature || !Number.isFinite(exp) || exp < now) return false;
  const expected = sign(orderId, exp);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function appBaseUrl() {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function buildJuiceSandboxPath(orderId: string, locale = "en", baseUrl?: string) {
  const base = (baseUrl ?? appBaseUrl()).replace(/\/$/, "");
  return `${base}/${locale}/pay/juice?o=${encodeURIComponent(orderId)}&t=${encodeURIComponent(makeJuicePaymentToken(orderId))}`;
}

export function buildJuiceReturnUrl(orderId: string, locale = "en", baseUrl?: string) {
  const base = (baseUrl ?? appBaseUrl()).replace(/\/$/, "");
  const token = makeJuicePaymentToken(orderId);
  return `${base}/api/payments/juice/return?o=${encodeURIComponent(orderId)}&t=${encodeURIComponent(token)}&l=${locale}`;
}
