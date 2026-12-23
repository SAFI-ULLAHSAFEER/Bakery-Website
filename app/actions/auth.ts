"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  createCustomerSession,
  createStaffSession,
  destroyCustomerSession,
  destroyStaffSession,
  readCustomerSession,
  readStaffSession,
} from "@/lib/auth/session";
import { publicId, referralCode } from "@/lib/services/ids";
import { getLoyaltySettings } from "@/lib/settings";
import { normalizeMobile } from "@/lib/mobile";
import { isLocale } from "@/lib/i18n";
import { queueNotification } from "@/lib/providers";
import { rateLimit, requestIp, tooManyMessage } from "@/lib/rate-limit";
import { isStrongPassword, WEAK_PASSWORD_MESSAGE } from "@/lib/auth/password";
import { verifyTotp } from "@/lib/auth/totp";
import {
  makePasswordResetToken,
  passwordHashFingerprint,
  verifyPasswordResetToken,
} from "@/lib/services/password-reset";

export type AuthState = { error?: string; success?: string };

function field(fd: FormData, key: string) {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function safeNext(value: string, locale: string) {
  if (!value || value.length > 512) return null;
  if (!value.startsWith(`/${locale}/`) || value.includes("\\")) return null;
  return value;
}

const DUMMY_HASH = "$2b$10$eNo29dEOUByjoiZjS0I3Eu.NsYpmwvsNv.t6NB/.NHurL4jJVM7OW";

const registerSchema = z.object({
  name: z.string().min(2),
  password: z.string().refine(isStrongPassword, WEAK_PASSWORD_MESSAGE),
  email: z.union([z.literal(""), z.string().trim().email()]),
});

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const localeRaw = field(formData, "locale");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const name = field(formData, "name");
  const mobile = normalizeMobile(field(formData, "mobile"));
  const email = field(formData, "email").toLowerCase();
  const birthDateRaw = field(formData, "birthDate");
  const referral = field(formData, "referral").toUpperCase();
  const password = field(formData, "password");
  const consentTerms = formData.get("consentTerms") === "on";
  const consentMarketing = formData.get("consentMarketing") === "on";

  const ip = await requestIp();
  const limit = await rateLimit(`register:${ip}`, { limit: 20, windowMs: 60 * 60 * 1000, lockMs: 60 * 60 * 1000 });
  if (!limit.ok) return { error: tooManyMessage(limit.retryAfter) };

  if (!mobile) return { error: "Enter a valid Mauritian mobile number (8 digits)." };
  if (!name || name.length < 2) return { error: "Enter your full name." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!consentTerms) return { error: "Please accept the terms and privacy policy." };

  const parsed = registerSchema.safeParse({ name, password, email });
  if (!parsed.success) {
    return { error: WEAK_PASSWORD_MESSAGE };
  }

  const existing = await prisma.customer.findFirst({
    where: email ? { OR: [{ mobile }, { email }] } : { mobile },
    select: { mobile: true, email: true },
  });
  if (existing) {
    return {
      error:
        existing.mobile === mobile
          ? "An account with this mobile already exists. Please sign in."
          : "An account with this email already exists. Please sign in.",
    };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const settings = await getLoyaltySettings();
  const referredBy = referral
    ? await prisma.customer.findUnique({ where: { referralCode: referral } })
    : null;

  const birthDate =
    birthDateRaw && /^\d{4}-\d{2}-\d{2}$/.test(birthDateRaw) ? new Date(`${birthDateRaw}T12:00:00`) : null;
  const safeBirthDate = birthDate && !Number.isNaN(birthDate.getTime()) ? birthDate : null;
  const customer = await prisma.$transaction(async (tx) => {
    const created = await tx.customer.create({
      data: {
        publicId: publicId(),
        mobile,
        name,
        email: email || null,
        passwordHash,
        locale,
        birthDate: safeBirthDate,
        referralCode: referralCode(),
        referredById: referredBy && referredBy.mobile !== mobile ? referredBy.id : null,
        homeBranchId: (await tx.branch.findFirst({ where: { isActive: true }, orderBy: { code: "asc" } }))?.id,
        qr: { create: { secret: crypto.randomUUID().replace(/-/g, "") } },
        consents: {
          create: [
            { type: "TERMS", granted: true },
            { type: "DATA_PROCESSING", granted: true },
            { type: "MARKETING_WHATSAPP", granted: consentMarketing },
            { type: "MARKETING_SMS", granted: consentMarketing },
            { type: "MARKETING_EMAIL", granted: consentMarketing && !!email },
          ],
        },
      },
    });

    if (referredBy && referredBy.id !== created.id) {
      await tx.referral.create({
        data: { referrerId: referredBy.id, refereeId: created.id, code: referral },
      });
    }

    const welcomeRule = await tx.rewardRule.findUnique({ where: { key: "WELCOME_10" } });
    if (welcomeRule?.isActive) {
      await tx.reward.create({
        data: {
          customerId: created.id,
          ruleId: welcomeRule.id,
          code: `SBA-W-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
          periodKey: `welcome-${created.id}`,
          expiresAt: new Date(Date.now() + (welcomeRule.validityDays || settings.rewardValidityDays) * 24 * 60 * 60 * 1000),
        },
      });
    }

    return created;
  }).catch((error) => {
    if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "P2002") {
      return null;
    }
    throw error;
  });

  if (!customer) return { error: "That email or mobile number is already registered. Please sign in." };

  if (customer.email) {
    const welcomeReward = await prisma.reward.findFirst({
      where: { customerId: customer.id, periodKey: `welcome-${customer.id}` },
      select: { code: true },
    });
    await queueNotification({
      customerId: customer.id,
      recipient: customer.email,
      channel: "EMAIL",
      event: "account.welcome",
      payload: { name: customer.name, locale, rewardCode: welcomeReward?.code ?? null },
    });
  }

  await createCustomerSession(customer);
  redirect(safeNext(field(formData, "next"), locale) ?? `/${locale}/portal`);
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const localeRaw = field(formData, "locale");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const identifier = field(formData, "identifier");
  const password = field(formData, "password");
  if (!identifier || !password) return { error: "Enter your mobile/email and password." };

  const ip = await requestIp();
  const ipLimit = await rateLimit(`login:customer:ip:${ip}`, {
    limit: 30,
    windowMs: 15 * 60 * 1000,
    lockMs: 15 * 60 * 1000,
  });
  if (!ipLimit.ok) return { error: tooManyMessage(ipLimit.retryAfter) };
  const limit = await rateLimit(`login:customer:${identifier.toLowerCase()}:${ip}`, {
    limit: 5,
    windowMs: 15 * 60 * 1000,
    lockMs: 15 * 60 * 1000,
  });
  if (!limit.ok) return { error: tooManyMessage(limit.retryAfter) };

  const mobile = normalizeMobile(identifier);
  const customer = await prisma.customer.findFirst({
    where: mobile ? { mobile } : { email: identifier.toLowerCase() },
  });
  if (!customer || customer.deletedAt || !customer.isActive) {
    await bcrypt.compare(password, DUMMY_HASH);
    return { error: "Incorrect mobile number or password." };
  }
  const valid = await bcrypt.compare(password, customer.passwordHash);
  if (!valid) return { error: "Incorrect mobile number or password." };

  await prisma.auditLog.create({
    data: { actorType: "CUSTOMER", actorId: customer.id, action: "auth.customer_login", entity: "Customer", entityId: customer.id },
  });
  await createCustomerSession(customer);
  redirect(safeNext(field(formData, "next"), locale) ?? `/${locale}/portal`);
}

async function requestOrigin() {
  const configured = process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return "";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function requestPasswordResetAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const localeRaw = field(formData, "locale");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const email = field(formData, "email").toLowerCase();
  const generic = "If an account with that email exists, we've sent a password reset link. Check your inbox and spam folder.";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };

  const ip = await requestIp();
  const ipLimit = await rateLimit(`pwreset:ip:${ip}`, { limit: 10, windowMs: 60 * 60 * 1000, lockMs: 60 * 60 * 1000 });
  if (!ipLimit.ok) return { error: tooManyMessage(ipLimit.retryAfter) };
  const emailLimit = await rateLimit(`pwreset:email:${email}`, { limit: 5, windowMs: 60 * 60 * 1000, lockMs: 60 * 60 * 1000 });
  if (!emailLimit.ok) return { error: tooManyMessage(emailLimit.retryAfter) };

  const customer = await prisma.customer.findFirst({ where: { email } });
  if (customer && customer.isActive && !customer.deletedAt) {
    const token = makePasswordResetToken(customer);
    const origin = await requestOrigin();
    const resetUrl = `${origin}/${locale}/reset-password?token=${encodeURIComponent(token)}`;
    await queueNotification({
      customerId: customer.id,
      recipient: email,
      channel: "EMAIL",
      event: "account.password_reset",
      payload: { name: customer.name, locale, resetUrl },
    });
  }

  return { success: generic };
}

export async function resetPasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const localeRaw = field(formData, "locale");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const token = field(formData, "token");
  const password = field(formData, "password");
  const confirm = field(formData, "confirmPassword");

  const ip = await requestIp();
  const limit = await rateLimit(`pwreset:confirm:${ip}`, { limit: 20, windowMs: 15 * 60 * 1000, lockMs: 15 * 60 * 1000 });
  if (!limit.ok) return { error: tooManyMessage(limit.retryAfter) };

  const claim = token ? verifyPasswordResetToken(token) : null;
  if (!claim) return { error: "This reset link is invalid or has expired. Please request a new one." };
  if (!isStrongPassword(password)) return { error: WEAK_PASSWORD_MESSAGE };
  if (password !== confirm) return { error: "New passwords do not match." };

  const customer = await prisma.customer.findUnique({ where: { id: claim.customerId } });
  if (
    !customer ||
    !customer.isActive ||
    customer.deletedAt ||
    passwordHashFingerprint(customer.passwordHash) !== claim.passwordFingerprint
  ) {
    return { error: "This reset link is invalid or has expired. Please request a new one." };
  }

  const updated = await prisma.customer.update({
    where: { id: customer.id },
    data: { passwordHash: await bcrypt.hash(password, 10), sessionVersion: { increment: 1 } },
  });
  await prisma.auditLog.create({
    data: {
      actorType: "CUSTOMER",
      actorId: customer.id,
      action: "auth.customer_password_reset",
      entity: "Customer",
      entityId: customer.id,
    },
  });
  await createCustomerSession(updated);
  redirect(`/${locale}/portal`);
}

async function revokeCustomerSessions() {
  const session = await readCustomerSession();
  if (session) {
    await prisma.customer
      .update({ where: { id: session.actorId }, data: { sessionVersion: { increment: 1 } } })
      .catch(() => undefined);
  }
}

async function revokeStaffSessions() {
  const session = await readStaffSession();
  if (session) {
    await prisma.staffUser
      .update({ where: { id: session.actorId }, data: { sessionVersion: { increment: 1 } } })
      .catch(() => undefined);
  }
}

export async function logoutCustomerAction() {
  await revokeCustomerSessions();
  await destroyCustomerSession();
  redirect("/en");
}

export async function staffLoginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  const code = field(formData, "code");
  if (!email || !password) return { error: "Enter your email and password." };

  const ip = await requestIp();
  const ipLimit = await rateLimit(`login:staff:ip:${ip}`, {
    limit: 20,
    windowMs: 15 * 60 * 1000,
    lockMs: 15 * 60 * 1000,
  });
  if (!ipLimit.ok) return { error: tooManyMessage(ipLimit.retryAfter) };
  const limit = await rateLimit(`login:staff:${email}:${ip}`, {
    limit: 5,
    windowMs: 15 * 60 * 1000,
    lockMs: 15 * 60 * 1000,
  });
  if (!limit.ok) return { error: tooManyMessage(limit.retryAfter) };

  const staff = await prisma.staffUser.findUnique({
    where: { email },
    include: { branches: { include: { branch: true } } },
  });
  if (!staff || !staff.isActive) {
    await bcrypt.compare(password, DUMMY_HASH);
    return { error: "Invalid staff credentials." };
  }
  const valid = await bcrypt.compare(password, staff.passwordHash);
  if (!valid) {
    await prisma.auditLog.create({
      data: { actorType: "STAFF", actorId: staff.id, action: "auth.staff_login_failed", entity: "StaffUser", entityId: staff.id },
    }).catch(() => undefined);
    return { error: "Invalid staff credentials." };
  }

  if (staff.totpEnabledAt && staff.totpSecret) {
    if (!verifyTotp(code, staff.totpSecret)) {
      return { error: "Enter the current 6-digit code from your authenticator app." };
    }
  }

  await prisma.staffUser.update({ where: { id: staff.id }, data: { lastLoginAt: new Date() } });
  await prisma.auditLog.create({
    data: { actorType: "STAFF", actorId: staff.id, action: "auth.staff_login", entity: "StaffUser", entityId: staff.id },
  });

  const allBranches = await prisma.branch.findMany({ where: { isActive: true }, select: { id: true } });
  const branchIds =
    staff.role === "OWNER" ? allBranches.map((b) => b.id) : staff.branches.map((b) => b.branchId);

  await createStaffSession({
    id: staff.id,
    name: staff.name,
    role: staff.role,
    sessionVersion: staff.sessionVersion,
    branchIds,
  });

  redirect(staff.role === "OWNER" ? "/admin" : staff.role === "CHEF" ? "/staff/kitchen" : "/staff/pos");
}

export async function logoutStaffAction() {
  await revokeStaffSessions();
  await destroyStaffSession();
  redirect("/staff/login");
}

export async function logoutEverywhereAction() {
  await revokeCustomerSessions();
  await revokeStaffSessions();
  await destroyCustomerSession();
  await destroyStaffSession();
  redirect("/en");
}
