import crypto from "node:crypto";
import { requireSecret } from "@/lib/env";

const SECRET = requireSecret("SESSION_SECRET", "sba-dev-fallback-secret-change-me");
const TTL_MS = 30 * 60 * 1000;

export function passwordHashFingerprint(passwordHash: string) {
  return crypto.createHash("sha256").update(passwordHash).digest("base64url").slice(0, 16);
}

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(`pwreset|${payload}`).digest("base64url");
}

export function makePasswordResetToken(customer: { id: string; passwordHash: string }, now = Date.now()) {
  const payload = Buffer.from(
    JSON.stringify({ cid: customer.id, exp: now + TTL_MS, ph: passwordHashFingerprint(customer.passwordHash) })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyPasswordResetToken(token: string, now = Date.now()) {
  const dot = token.lastIndexOf(".");
  if (dot < 1) return null;
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      cid?: unknown;
      exp?: unknown;
      ph?: unknown;
    };
    if (typeof parsed.cid !== "string" || typeof parsed.exp !== "number" || typeof parsed.ph !== "string") return null;
    if (parsed.exp < now) return null;
    return { customerId: parsed.cid, passwordFingerprint: parsed.ph };
  } catch {
    return null;
  }
}
