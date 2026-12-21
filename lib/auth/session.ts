import { cookies } from "next/headers";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requireSecret } from "@/lib/env";

const CUSTOMER_COOKIE = "sba_customer";
const STAFF_COOKIE = "sba_staff";
const SECRET = requireSecret("SESSION_SECRET", "sba-dev-fallback-secret-change-me");
const CUSTOMER_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const STAFF_MAX_AGE_SECONDS = 60 * 60 * 12;

type SessionBase = { actorId: string; sv: number; exp: number; name: string };

export type CustomerSession = SessionBase & { kind: "customer" };
export type StaffSession = SessionBase & { kind: "staff"; role: "OWNER" | "STAFF" | "CHEF"; branchIds: string[] };

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

function encode(session: object) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decode<T extends SessionBase & { kind: "customer" | "staff" }>(value: string | undefined, kind: T["kind"]): T | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot < 1) return null;
  const payload = value.slice(0, dot);
  const signature = value.slice(dot + 1);
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T;
    if (!parsed?.actorId || parsed.kind !== kind || typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function writeCookie(name: string, value: string, maxAge: number) {
  const store = await cookies();
  store.set(name, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
}

async function deleteCookie(name: string) {
  const store = await cookies();
  store.delete(name);
}

export async function createCustomerSession(customer: { id: string; name: string; sessionVersion: number }) {
  await writeCookie(
    CUSTOMER_COOKIE,
    encode({ kind: "customer", actorId: customer.id, name: customer.name, sv: customer.sessionVersion, exp: Date.now() + CUSTOMER_MAX_AGE_SECONDS * 1000 }),
    CUSTOMER_MAX_AGE_SECONDS
  );
}

export async function createStaffSession(staff: {
  id: string;
  name: string;
  role: "OWNER" | "STAFF" | "CHEF";
  sessionVersion: number;
  branchIds: string[];
}) {
  await writeCookie(
    STAFF_COOKIE,
    encode({
      kind: "staff",
      actorId: staff.id,
      name: staff.name,
      role: staff.role,
      branchIds: staff.branchIds,
      sv: staff.sessionVersion,
      exp: Date.now() + STAFF_MAX_AGE_SECONDS * 1000,
    }),
    STAFF_MAX_AGE_SECONDS
  );
}

export async function destroyCustomerSession() {
  await deleteCookie(CUSTOMER_COOKIE);
}

export async function destroyStaffSession() {
  await deleteCookie(STAFF_COOKIE);
}

export async function readCustomerSession() {
  const store = await cookies();
  return decode<CustomerSession>(store.get(CUSTOMER_COOKIE)?.value, "customer");
}

export async function readStaffSession() {
  const store = await cookies();
  return decode<StaffSession>(store.get(STAFF_COOKIE)?.value, "staff");
}

const customerSelect = {
  id: true,
  publicId: true,
  name: true,
  mobile: true,
  email: true,
  locale: true,
  birthDate: true,
  stampsBalance: true,
  pointsBalance: true,
  totalVisits: true,
  totalSpend: true,
  lastVisitAt: true,
  referralCode: true,
  sessionVersion: true,
  isActive: true,
  deletedAt: true,
  homeBranchId: true,
} as const;

export type CurrentCustomer = Awaited<ReturnType<typeof getCurrentCustomer>>;

export async function getCurrentCustomer() {
  const session = await readCustomerSession();
  if (!session) return null;
  const customer = await prisma.customer.findUnique({ where: { id: session.actorId }, select: customerSelect });
  if (!customer || !customer.isActive || customer.deletedAt) return null;
  if (customer.sessionVersion !== session.sv) return null;
  return customer;
}

const staffInclude = {
  branches: { select: { branchId: true, branch: { select: { id: true, code: true, name: true, isActive: true } } } },
} as const;

export type CurrentStaff = Awaited<ReturnType<typeof getCurrentStaff>>;

export async function getCurrentStaff() {
  const session = await readStaffSession();
  if (!session) return null;
  const staff = await prisma.staffUser.findUnique({ where: { id: session.actorId }, include: staffInclude });
  if (!staff || !staff.isActive || staff.sessionVersion !== session.sv) return null;
  return staff;
}

export async function getAllActiveBranches() {
  return prisma.branch.findMany({ where: { isActive: true }, orderBy: { code: "asc" } });
}

export function staffBranchIds(staff: NonNullable<CurrentStaff>, allBranches: { id: string }[]) {
  if (staff.role === "OWNER") return allBranches.map((b) => b.id);
  const assigned = staff.branches.map((b) => b.branchId);
  return assigned.length ? assigned : [];
}
