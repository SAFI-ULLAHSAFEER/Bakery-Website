import { PrismaClient } from "@prisma/client";

const OWNER_HASH = "$2b$10$NDZkq59raGiZjq6ocwAwnuzMRB0dxp4Kwo66Lb0RUqSKQcnM/DNye";
const STAFF_HASH = "$2b$10$1EsPNnVXL5B9tygXA/LL6uNAL7wVnc94V35Gxh4/MM2cqXUMIFqfO";

const db = new PrismaClient({
  transactionOptions: { maxWait: 5000, timeout: 10000 },
});

const r1 = await db.$executeRawUnsafe(
  `UPDATE "StaffUser" SET "passwordHash" = $1, "isActive" = true WHERE email = 'owner@laam.mu'`,
  OWNER_HASH,
);
console.log("Owner rows updated:", r1);

const r2 = await db.$executeRawUnsafe(
  `UPDATE "StaffUser" SET "passwordHash" = $1, "isActive" = true WHERE email = 'staff@laam.mu'`,
  STAFF_HASH,
);
console.log("Staff rows updated:", r2);

const rows = await db.$queryRaw`SELECT email, role, "isActive" FROM "StaffUser" ORDER BY role`;
console.log("Staff in DB:", JSON.stringify(rows, null, 2));

await db.$disconnect();
