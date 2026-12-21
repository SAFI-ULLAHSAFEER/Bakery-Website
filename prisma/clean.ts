import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  if (process.env.CONFIRM_DB_RESET !== "yes") {
    console.error("Refusing to run. This deletes all demo/business data. Re-run with CONFIRM_DB_RESET=yes.");
    process.exit(1);
  }

  const owner = await prisma.staffUser.findFirst({ where: { role: "OWNER" } });
  if (!owner) throw new Error("No OWNER staff account found. Aborting so you do not lock yourself out.");

  const otherStaff = await prisma.staffUser.findMany({
    where: { role: { not: "OWNER" } },
    select: { id: true },
  });
  const otherStaffIds = otherStaff.map((row) => row.id);

  await prisma.reportSnapshot.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.couponUsage.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.referral.deleteMany();
  await prisma.redemption.deleteMany();
  await prisma.reward.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.stampLedger.deleteMany();
  await prisma.pointsLedger.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.address.deleteMany();
  await prisma.customerQr.deleteMany();
  await prisma.customerConsent.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.rateLimit.deleteMany();
  if (otherStaffIds.length) {
    await prisma.staffUserBranch.deleteMany({ where: { staffId: { in: otherStaffIds } } });
    await prisma.staffUser.deleteMany({ where: { id: { in: otherStaffIds } } });
  }

  const [customers, orders, rewards, staff, branches, categories, products, rules, settings] = await Promise.all([
    prisma.customer.count(),
    prisma.order.count(),
    prisma.reward.count(),
    prisma.staffUser.count(),
    prisma.branch.count(),
    prisma.menuCategory.count(),
    prisma.product.count(),
    prisma.rewardRule.count(),
    prisma.setting.count(),
  ]);

  console.log(
    JSON.stringify(
      {
        customers,
        orders,
        rewards,
        staff,
        branches,
        categories,
        products,
        rewardRules: rules,
        settings,
        owner: { email: owner.email, name: owner.name },
      },
      null,
      2
    )
  );

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
