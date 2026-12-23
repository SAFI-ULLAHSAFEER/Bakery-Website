import crypto from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { requireSecret } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { WELCOME_RULE_KEY, WELCOME_VALIDITY_DAYS, WELCOME_VALIDITY_MS } from "@/lib/security/welcome";

const SECRET = requireSecret("QR_SECRET", "sba-dev-qr-fallback-secret");
const DEVICE_COOKIE = "laam_device";
const DAY_MS = 24 * 60 * 60 * 1000;

export type WelcomeSignals = {
  deviceHash: string | null;
  fingerprintHash: string | null;
  ipHash: string | null;
};

function digest(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

export async function readWelcomeSignals(input: {
  deviceFingerprint?: string;
  ip?: string;
}): Promise<WelcomeSignals> {
  const store = await cookies();
  const device = store.get(DEVICE_COOKIE)?.value?.trim() ?? "";
  const fingerprint = input.deviceFingerprint?.trim() ?? "";
  const ip = input.ip?.trim() ?? "";
  return {
    deviceHash: device.length >= 16 ? digest(`device:${device}`) : null,
    fingerprintHash: fingerprint.length >= 16 ? digest(`fp:${fingerprint}`) : null,
    ipHash: ip ? digest(`ip:${ip}`) : null,
  };
}

function welcomeClaimKeys(signals: WelcomeSignals) {
  const keys: string[] = [];
  if (signals.deviceHash) keys.push(`welcome:claim:device:${signals.deviceHash}`);
  if (signals.fingerprintHash) keys.push(`welcome:claim:fp:${signals.fingerprintHash}`);
  if (!keys.length && signals.ipHash) keys.push(`welcome:claim:ip:${signals.ipHash}`);
  return keys;
}

async function logGuard(customerId: string, signals: WelcomeSignals, issued: boolean, reason?: string) {
  try {
    await prisma.auditLog.create({
      data: {
        actorType: "CUSTOMER",
        actorId: customerId,
        action: issued ? "welcome.issued" : "welcome.blocked",
        entity: "Customer",
        entityId: customerId,
        data: {
          reason: reason ?? null,
          deviceHash: signals.deviceHash,
          fpHash: signals.fingerprintHash,
          ipHash: signals.ipHash,
        },
      },
    });
  } catch {
    // Audit is best-effort; never block a legitimate signup on it.
  }
}

/**
 * Issues the one-time welcome reward with layered abuse protection:
 *  - one claim per device cookie (set HttpOnly by proxy.ts)
 *  - one claim per browser fingerprint
 *  - max 2 welcome rewards per IP per 24h (proxy rotation slows down)
 *  - duplicate/concurrent attempts fail atomically via unique claim keys
 *  - validity is hard-capped to 7 days regardless of rule settings
 */
export async function issueWelcomeReward(customerId: string, signals: WelcomeSignals) {
  const welcomeRule = await prisma.rewardRule.findUnique({ where: { key: WELCOME_RULE_KEY } });
  if (!welcomeRule?.isActive) return { issued: false, code: null as string | null };

  const claimKeys = welcomeClaimKeys(signals);
  if (!claimKeys.length) {
    await logGuard(customerId, signals, false, "missing_signals");
    return { issued: false, code: null as string | null };
  }

  const existingClaim = await prisma.rateLimit.findFirst({
    where: { key: { in: claimKeys } },
    select: { key: true },
  });
  if (existingClaim) {
    await logGuard(customerId, signals, false, "duplicate_device");
    return { issued: false, code: null as string | null };
  }

  if (signals.ipHash) {
    const ipLimit = await rateLimit(`welcome:ip:${signals.ipHash}`, {
      limit: 2,
      windowMs: DAY_MS,
      lockMs: DAY_MS,
    });
    if (!ipLimit.ok) {
      await logGuard(customerId, signals, false, "ip_limit");
      return { issued: false, code: null as string | null };
    }
  }

  const configuredDays = welcomeRule.validityDays > 0 ? welcomeRule.validityDays : WELCOME_VALIDITY_DAYS;
  const validityMs = Math.min(configuredDays, WELCOME_VALIDITY_DAYS) * DAY_MS;
  const expiresAt = new Date(Date.now() + Math.min(validityMs, WELCOME_VALIDITY_MS));

  try {
    const reward = await prisma.$transaction(async (tx) => {
      for (const key of claimKeys) {
        await tx.rateLimit.create({ data: { key, windowStart: new Date(), count: 1 } });
      }
      return tx.reward.create({
        data: {
          customerId,
          ruleId: welcomeRule.id,
          code: `SBA-W-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
          periodKey: `welcome-${customerId}`,
          expiresAt,
        },
      });
    });
    await logGuard(customerId, signals, true);
    return { issued: true, code: reward.code };
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "P2002") {
      await logGuard(customerId, signals, false, "concurrent_claim");
      return { issued: false, code: null as string | null };
    }
    throw error;
  }
}
