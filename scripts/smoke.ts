import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createPosOrder, refundOrder } from "@/lib/services/orders";
import { adjustLoyalty } from "@/lib/services/loyalty";
import { makeCustomerToken, resolveCustomerToken } from "@/lib/services/qr";
import { publicId, referralCode } from "@/lib/services/ids";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

const suffix = Date.now().toString(36).slice(-6).toUpperCase();

async function main() {
  const [staff, branch, product] = await Promise.all([
    prisma.staffUser.findFirstOrThrow({ where: { email: "owner@babalyemen.mu" } }),
    prisma.branch.findFirstOrThrow({ where: { code: "PL01" } }),
    prisma.product.findFirstOrThrow({ where: { sku: "SHW-CHK" } }),
  ]);

  const customer = await prisma.customer.create({
    data: {
      publicId: publicId(),
      mobile: `+2305${suffix.slice(0, 6)}`,
      name: "Smoke Tester",
      passwordHash: await bcrypt.hash("Smoke#2026", 4),
      referralCode: referralCode(),
      stampsBalance: 9,
      pointsBalance: 0,
      qr: { create: { secret: `smoke-${suffix}` } },
      consents: { create: [{ type: "MARKETING_WHATSAPP", granted: true }] },
    },
  });

  const first = await createPosOrder({
    staffId: staff.id,
    branchId: branch.id,
    customerId: customer.id,
    items: [{ productId: product.id, quantity: 1 }],
    paymentProvider: "CASH",
    idempotencyKey: `smoke-${suffix}`,
  });
  assert(first.stampsEarned === 1, "expected 1 stamp earned");
  assert(first.pointsEarned > 0, "expected points earned");
  assert(first.stampRewardCode, "expected 10th-stamp reward");

  const duplicate = await createPosOrder({
    staffId: staff.id,
    branchId: branch.id,
    customerId: customer.id,
    items: [{ productId: product.id, quantity: 1 }],
    paymentProvider: "CASH",
    idempotencyKey: `smoke-${suffix}`,
  });
  assert(duplicate.duplicate, "expected idempotent duplicate");
  const stampRows = await prisma.stampLedger.count({ where: { orderId: first.orderId, reason: "PURCHASE" } });
  assert(stampRows === 1, "duplicate order must not double-award");

  const afterOrder = await prisma.customer.findUniqueOrThrow({ where: { id: customer.id } });
  assert(afterOrder.stampsBalance === 0, `expected 0 stamps after card redemption, got ${afterOrder.stampsBalance}`);
  assert(afterOrder.totalVisits === 1, "expected visit count 1");

  const qr = await prisma.customerQr.findUniqueOrThrow({ where: { customerId: customer.id } });
  const token = makeCustomerToken(customer.publicId, qr.secret);
  const resolved = await resolveCustomerToken(token);
  assert(resolved.ok && resolved.customer.id === customer.id, "rotating QR should resolve");
  const expiredToken = makeCustomerToken(customer.publicId, qr.secret, Date.now() - 10 * 60 * 1000);
  const expired = await resolveCustomerToken(expiredToken);
  assert(!expired.ok, "stale QR should be rejected");

  await adjustLoyalty({ customerId: customer.id, pointsDelta: 50, note: "Smoke adjustment", staffId: staff.id });
  const adjusted = await prisma.customer.findUniqueOrThrow({ where: { id: customer.id } });
  assert(adjusted.pointsBalance > afterOrder.pointsBalance, "adjustment should add points");

  await refundOrder({ orderId: first.orderId, staffId: staff.id, reason: "Smoke refund" });
  const refundedOrder = await prisma.order.findUniqueOrThrow({ where: { id: first.orderId } });
  assert(refundedOrder.status === "REFUNDED", "order should be REFUNDED");
  const reversal = await prisma.stampLedger.count({ where: { orderId: first.orderId, reason: "REFUND_REVERSAL" } });
  assert(reversal === 1, "refund should write a stamp reversal");

  console.log("SMOKE OK", {
    orderNo: first.orderNo,
    reward: first.stampRewardCode,
    pointsBalance: adjusted.pointsBalance,
    qrResolved: resolved.ok,
    duplicateBlocked: duplicate.duplicate,
  });

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("SMOKE FAILED", error);
  await prisma.$disconnect();
  process.exit(1);
});
