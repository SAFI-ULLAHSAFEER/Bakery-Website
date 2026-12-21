import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({
  transactionOptions: { maxWait: 5000, timeout: 10000 },
});

try {
  // Check if StaffUser table exists
  const tables = await db.$queryRaw`
    SELECT table_name FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name
  `;
  console.log("Tables:", JSON.stringify(tables, null, 2));
} catch (e) {
  console.error("Error:", e.message);
} finally {
  await db.$disconnect();
}
