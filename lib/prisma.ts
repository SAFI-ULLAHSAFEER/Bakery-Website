import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaWarned?: boolean;
};

type MockDelegate = {
  findMany: () => Promise<unknown[]>;
  findFirst: () => Promise<null>;
  findUnique: () => Promise<null>;
  findFirstOrThrow: () => Promise<never>;
  findUniqueOrThrow: () => Promise<never>;
  count: () => Promise<number>;
  aggregate: () => Promise<{ _sum: Record<string, never>; _avg: Record<string, never>; _min: Record<string, never>; _max: Record<string, never>; _count: number }>;
  groupBy: () => Promise<unknown[]>;
  create: (args?: { data?: Record<string, unknown> }) => Promise<Record<string, unknown>>;
  createMany: () => Promise<{ count: number }>;
  update: (args?: { data?: Record<string, unknown> }) => Promise<Record<string, unknown>>;
  updateMany: () => Promise<{ count: number }>;
  upsert: (args?: { create?: Record<string, unknown>; update?: Record<string, unknown> }) => Promise<Record<string, unknown>>;
  delete: () => Promise<Record<string, never>>;
  deleteMany: () => Promise<{ count: number }>;
};

const noOpDelegate: MockDelegate = {
  findMany: async () => [],
  findFirst: async () => null,
  findUnique: async () => null,
  findFirstOrThrow: async () => {
    throw new Error("Database not connected");
  },
  findUniqueOrThrow: async () => {
    throw new Error("Database not connected");
  },
  count: async () => 0,
  aggregate: async () => ({ _sum: {}, _avg: {}, _min: {}, _max: {}, _count: 0 }),
  groupBy: async () => [],
  create: async (args) => args?.data ?? {},
  createMany: async () => ({ count: 0 }),
  update: async (args) => args?.data ?? {},
  updateMany: async () => ({ count: 0 }),
  upsert: async (args) => args?.create ?? args?.update ?? {},
  delete: async () => ({}),
  deleteMany: async () => ({ count: 0 }),
};

function warnOffline(detail: string) {
  if (globalForPrisma.prismaWarned) return;
  globalForPrisma.prismaWarned = true;
  console.warn(`[AI Studio] Database offline (${detail}) — using in-memory mock Prisma client`);
}

function isConnectionError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { name?: string; code?: string; message?: string };
  if (e.name === "PrismaClientInitializationError") return true;
  if (e.code === "P1001" || e.code === "P1002" || e.code === "P1003" || e.code === "P1017") return true;
  const msg = typeof e.message === "string" ? e.message : "";
  return (
    msg.includes("Can't reach database server") ||
    msg.includes("ECONNREFUSED") ||
    msg.includes("ENOTFOUND") ||
    msg.includes("Environment variable not found: DATABASE_URL")
  );
}

function isPlaceholderDbUrl(url: string | undefined): boolean {
  const trimmed = url?.trim() ?? "";
  if (!trimmed) return true;
  return /@host(?::\d+)?(?:\/|$)/.test(trimmed);
}

function createMockPrisma(): PrismaClient {
  const proxy: PrismaClient = new Proxy(
    {},
    {
      get(_, prop) {
        if (prop === "$transaction") {
          return async (arg: unknown) => {
            if (typeof arg === "function") return (arg as (tx: PrismaClient) => unknown)(proxy);
            if (Array.isArray(arg)) return Promise.all(arg);
            return null;
          };
        }
        if (prop === "$connect" || prop === "$disconnect") return async () => {};
        if (prop === "$queryRaw" || prop === "$queryRawUnsafe") return async () => [];
        if (prop === "$executeRaw" || prop === "$executeRawUnsafe") return async () => 0;
        if (prop === "then") return undefined;
        return noOpDelegate;
      },
    }
  ) as PrismaClient;

  return proxy;
}

function wrapWithFallback(client: PrismaClient): PrismaClient {
  let offline = false;
  const mock = createMockPrisma();

  return new Proxy(client, {
    get(target, prop, receiver) {
      if (offline) return Reflect.get(mock, prop, mock);
      const value = Reflect.get(target, prop, receiver);
      if (typeof prop === "symbol" || prop === "then") return value;
      if (prop === "$transaction") {
        return async (arg: unknown, opts?: unknown) => {
          if (offline) return (mock.$transaction as (a: unknown) => Promise<unknown>)(arg);
          try {
            return await (value as (a: unknown, o?: unknown) => Promise<unknown>).call(target, arg, opts);
          } catch (err) {
            if (isConnectionError(err)) {
              offline = true;
              warnOffline("connection failed");
              return (mock.$transaction as (a: unknown) => Promise<unknown>)(arg);
            }
            throw err;
          }
        };
      }
      if (typeof value === "object" && value !== null) {
        return new Proxy(value, {
          get(delegateTarget, method, delegateReceiver) {
            const fn = Reflect.get(delegateTarget, method, delegateReceiver);
            if (typeof fn !== "function") return fn;
            return async (...args: unknown[]) => {
              if (offline && typeof method === "string" && method in noOpDelegate) {
                return (noOpDelegate[method as keyof MockDelegate] as (...a: unknown[]) => Promise<unknown>)(...args);
              }
              try {
                return await fn.apply(delegateTarget, args);
              } catch (err) {
                if (isConnectionError(err) && typeof method === "string" && method in noOpDelegate) {
                  offline = true;
                  warnOffline("connection failed");
                  return (noOpDelegate[method as keyof MockDelegate] as (...a: unknown[]) => Promise<unknown>)(...args);
                }
                throw err;
              }
            };
          },
        });
      }
      return value;
    },
  });
}

function initPrisma(): PrismaClient {
  if (isPlaceholderDbUrl(process.env.DATABASE_URL)) {
    warnOffline("DATABASE_URL not configured");
    return createMockPrisma();
  }
  try {
    const client = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
      transactionOptions: { maxWait: 15_000, timeout: 30_000 },
    });
    return wrapWithFallback(client);
  } catch {
    warnOffline("initialization failed");
    return createMockPrisma();
  }
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? initPrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
