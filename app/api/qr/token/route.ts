import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { makeCustomerToken } from "@/lib/services/qr";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const qr = await prisma.customerQr.findUnique({ where: { customerId: customer.id } });
  if (!qr) return NextResponse.json({ error: "QR not provisioned" }, { status: 404 });

  return NextResponse.json(
    { token: makeCustomerToken(customer.publicId, qr.secret), refreshIn: 60 },
    { headers: { "Cache-Control": "no-store" } }
  );
}
