import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } },
  transactionOptions: { maxWait: 30000, timeout: 60000 },
});

console.log("Hashing passwords...");
const ownerHash = await bcrypt.hash("Owner#2026", 10);
console.log("Owner hash done");
const staffHash = await bcrypt.hash("Staff#2026", 10);
console.log("Staff hash done");

// Update owner password
await db.$executeRawUnsafe(
  `UPDATE "StaffUser" SET "passwordHash" = $1, "isActive" = true WHERE email = 'owner@laam.mu'`,
  ownerHash
);
console.log("Owner password reset ✓");

// Update staff password  
await db.$executeRawUnsafe(
  `UPDATE "StaffUser" SET "passwordHash" = $1, "isActive" = true WHERE email = 'staff@laam.mu'`,
  staffHash
);
console.log("Staff password reset ✓");

// Verify
const rows = await db.$queryRaw`SELECT email, role, "isActive" FROM "StaffUser" ORDER BY role`;
console.log("Current staff:", JSON.stringify(rows, null, 2));

await db.$disconnect();
console.log("Done.");
