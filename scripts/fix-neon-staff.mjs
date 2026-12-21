/**
 * Run against the Neon production DB to fix staff emails + passwords.
 * Usage: DATABASE_URL="<neon_url>" node scripts/fix-neon-staff.mjs
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

// Show what's currently in the DB
const before = await db.staffUser.findMany({
  select: { id: true, email: true, role: true, name: true, isActive: true },
});
console.log("BEFORE:", JSON.stringify(before, null, 2));

// Update owner
const ownerHash = await bcrypt.hash("Owner#2026", 10);
const staffHash = await bcrypt.hash("Staff#2026", 10);

for (const row of before) {
  if (row.role === "OWNER") {
    await db.staffUser.update({
      where: { id: row.id },
      data: { email: "owner@laam.mu", passwordHash: ownerHash, isActive: true },
    });
    console.log(`Owner updated: ${row.email} -> owner@laam.mu`);
  } else if (row.role === "STAFF") {
    await db.staffUser.update({
      where: { id: row.id },
      data: { email: "staff@laam.mu", passwordHash: staffHash, isActive: true },
    });
    console.log(`Staff updated: ${row.email} -> staff@laam.mu`);
  }
}

// If no staff users exist at all, create them
if (before.length === 0) {
  console.log("No staff found — seeding owner & staff...");

  const branch = await db.branch.findFirst({ where: { isActive: true } });

  const owner = await db.staffUser.create({
    data: {
      email: "owner@laam.mu",
      name: "Loai Ismail Jaffar",
      passwordHash: ownerHash,
      role: "OWNER",
      permissions: ["all"],
      isActive: true,
      branches: branch ? { create: [{ branchId: branch.id }] } : undefined,
    },
  });
  console.log("Created owner:", owner.email);

  const staff = await db.staffUser.create({
    data: {
      email: "staff@laam.mu",
      name: "Aisha Currimjee",
      passwordHash: staffHash,
      role: "STAFF",
      permissions: ["pos", "orders", "customers", "rewards.redeem"],
      isActive: true,
      branches: branch ? { create: [{ branchId: branch.id }] } : undefined,
    },
  });
  console.log("Created staff:", staff.email);
}

// Final state
const after = await db.staffUser.findMany({
  select: { email: true, role: true, name: true, isActive: true },
});
console.log("AFTER:", JSON.stringify(after, null, 2));

await db.$disconnect();
