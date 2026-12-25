import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";

import { requireSecret } from "@/lib/env";

const QR_SECRET = requireSecret("QR_SECRET", "sba-dev-qr-fallback-secret");
const STEP_MS = 60_000;
const TOLERANCE_STEPS = 1;

function hmac(input: string, secret = QR_SECRET) {
  return crypto.createHmac("sha256", secret).update(input).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

export function counterQrSignature(branchCode: string) {
  const version = process.env.QR_VERSION ?? "1";
  return hmac(`counter|${branchCode}|${version}`).slice(0, 20);
}

export function verifyCounterQrSignature(branchCode: string, signature: string) {
  if (!branchCode || !signature) return false;
  return safeEqual(counterQrSignature(branchCode), signature);
}

export function buildCounterRegisterUrl(origin: string, branchCode: string, locale = "en") {
  return `${origin}/${locale}/register?b=${encodeURIComponent(branchCode)}&s=${counterQrSignature(branchCode)}`;
}

export function makeCustomerToken(publicId: string, secret: string, now = Date.now()) {
  const step = Math.floor(now / STEP_MS);
  const sig = hmac(`customer|${publicId}|${step}`, secret).slice(0, 16);
  return `SBA1.${publicId}.${step}.${sig}`;
}

export type ResolvedCustomer = {
  id: string;
  publicId: string;
  name: string;
  mobile: string;
  stampsBalance: number;
  pointsBalance: number;
  locale: string;
};

export async function resolveCustomerToken(token: string, now = Date.now()): Promise<
  { ok: true; customer: ResolvedCustomer } | { ok: false; error: string }
> {
  const parts = token.trim().split(".");
  if (parts.length !== 4 || parts[0] !== "SBA1") return { ok: false, error: "Unrecognised QR code." };
  const [, publicId, stepRaw, sig] = parts;
  const step = Number(stepRaw);
  if (!publicId || !Number.isFinite(step)) return { ok: false, error: "Malformed loyalty QR." };

  const customer = await prisma.customer.findUnique({
    where: { publicId },
    include: { qr: true },
  });
  if (!customer || !customer.qr || !customer.isActive || customer.deletedAt) {
    return { ok: false, error: "Customer account not found or inactive." };
  }

  const currentStep = Math.floor(now / STEP_MS);
  const valid = [currentStep, currentStep - TOLERANCE_STEPS, currentStep + TOLERANCE_STEPS].some((candidate) => {
    const expected = hmac(`customer|${publicId}|${candidate}`, customer.qr!.secret).slice(0, 16);
    return safeEqual(expected, sig);
  });

  if (!valid) return { ok: false, error: "QR expired. Ask the customer to refresh their loyalty card." };

  const consumed = await prisma.customerQr.updateMany({
    where: { customerId: customer.id, version: customer.qr.version, secret: customer.qr.secret },
    data: { secret: crypto.randomBytes(24).toString("hex"), version: { increment: 1 }, rotatedAt: new Date() },
  });
  if (consumed.count === 0) {
    return { ok: false, error: "This QR was already scanned. Ask the customer to refresh their loyalty card." };
  }

  return {
    ok: true,
    customer: {
      id: customer.id,
      publicId: customer.publicId,
      name: customer.name,
      mobile: customer.mobile,
      stampsBalance: customer.stampsBalance,
      pointsBalance: customer.pointsBalance,
      locale: customer.locale,
    },
  };
}

export async function rotateCustomerQr(customerId: string) {
  return prisma.customerQr.update({
    where: { customerId },
    data: { secret: crypto.randomBytes(24).toString("hex"), version: { increment: 1 }, rotatedAt: new Date() },
  });
}
