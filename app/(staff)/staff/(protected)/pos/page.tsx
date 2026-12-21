import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { buildCounterRegisterUrl } from "@/lib/services/qr";
import { can } from "@/lib/auth/rbac";
import { PosClient } from "./pos-client";

export const dynamic = "force-dynamic";

export default async function PosPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "pos")) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
        <div className="max-w-md rounded-2xl border border-ink/10 bg-white/80 p-6 text-center">
          <p className="eyebrow">Till</p>
          <h1 className="mt-2 font-display text-2xl font-semibold">No till access</h1>
          <p className="mt-2 text-sm text-ink/65">
            Your account does not have permission to open the till. Ask the owner to enable POS access for you.
          </p>
        </div>
      </div>
    );
  }

  const branchIds = staff.role === "OWNER" ? undefined : staff.branches.map((branch) => branch.branchId);

  const [branches, products] = await Promise.all([
    prisma.branch.findMany({
      where: { isActive: true, ...(branchIds ? { id: { in: branchIds } } : {}) },
      orderBy: { code: "asc" },
      select: { id: true, name: true, code: true },
    }),
    prisma.product.findMany({
      where: { isAvailable: true },
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    }),
  ]);

  const origin = process.env.APP_URL ?? "http://localhost:3000";
  const registerUrls = Object.fromEntries(
    branches.map((branch) => [branch.id, buildCounterRegisterUrl(origin, branch.code)])
  );

  return (
    <PosClient
      staffName={staff.name}
      branches={branches}
      registerUrls={registerUrls}
      products={products.map((product) => ({
        id: product.id,
        name: product.nameEn,
        price: Number(product.price),
        image: product.image,
        category: product.category.nameEn,
      }))}
    />
  );
}
