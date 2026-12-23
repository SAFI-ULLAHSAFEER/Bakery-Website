import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export type RateLimitOptions = { limit: number; windowMs: number; lockMs?: number };

export type RateLimitResult = { ok: true } | { ok: false; retryAfter: number };

export async function requestIp() {
  const store = await headers();
  const realIp = store.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  const vercel = store.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercel) return vercel.slice(0, 64);
  const forwarded = store.get("x-forwarded-for")?.split(",");
  const ip = (forwarded?.[forwarded.length - 1]?.trim() || "unknown").slice(0, 64);
  return ip;
}

export async function rateLimit(key: string, options: RateLimitOptions): Promise<RateLimitResult> {
  const now = new Date();
  const bucket = await prisma.rateLimit.upsert({
    where: { key },
    create: { key, windowStart: now, count: 0 },
    update: {},
  });

  if (bucket.lockedUntil && bucket.lockedUntil.getTime() > now.getTime()) {
    return { ok: false, retryAfter: Math.ceil((bucket.lockedUntil.getTime() - now.getTime()) / 1000) };
  }

  if (now.getTime() - bucket.windowStart.getTime() >= options.windowMs) {
    await prisma.rateLimit.update({
      where: { key },
      data: { windowStart: now, count: 1, lockedUntil: null },
    });
    return { ok: true };
  }

  const count = bucket.count + 1;
  if (count > options.limit) {
    const lockedUntil = new Date(now.getTime() + (options.lockMs ?? options.windowMs));
    await prisma.rateLimit.update({ where: { key }, data: { count, lockedUntil } });
    return { ok: false, retryAfter: Math.ceil((lockedUntil.getTime() - now.getTime()) / 1000) };
  }

  await prisma.rateLimit.update({ where: { key }, data: { count } });
  return { ok: true };
}

export function tooManyMessage(retryAfter: number) {
  const minutes = Math.max(1, Math.ceil(retryAfter / 60));
  return `Too many attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`;
}
