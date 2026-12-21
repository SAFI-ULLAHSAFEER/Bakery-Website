import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { ActionForm } from "@/components/admin/action-form";
import { saveProductAction } from "@/app/actions/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit product · Admin" };

export default async function AdminProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "catalog.manage")) redirect("/admin");

  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.menuCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <Link href="/admin/products" className="text-sm font-semibold text-pomegranate hover:underline">
          ← Products &amp; menu
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold">{product.nameEn}</h1>
        <p className="font-mono text-xs text-ink/60">
          {product.sku} · /{product.slug}
        </p>
      </div>

      <ActionForm
        action={saveProductAction}
        submitLabel="Save changes"
        className="rounded-2xl border border-ink/10 bg-white/70 p-5"
      >
        <input type="hidden" name="productId" value={product.id} />
        <div className="space-y-3">
          <Field label="Name (English)" htmlFor="nameEn">
            <Input id="nameEn" name="nameEn" defaultValue={product.nameEn} required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nom (français)" htmlFor="nameFr">
              <Input id="nameFr" name="nameFr" defaultValue={product.nameFr} />
            </Field>
            <Field label="الاسم (عربي)" htmlFor="nameAr">
              <Input id="nameAr" name="nameAr" defaultValue={product.nameAr} dir="rtl" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price (Rs)" htmlFor="price">
              <Input id="price" name="price" type="number" step="0.01" min="1" defaultValue={Number(product.price)} required />
            </Field>
            <Field label="Category" htmlFor="categoryId">
              <Select id="categoryId" name="categoryId" defaultValue={product.categoryId} required>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nameEn}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Description (English)" htmlFor="descEn" hint="optional">
            <Textarea id="descEn" name="descEn" defaultValue={product.descEn ?? ""} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Description (français)" htmlFor="descFr" hint="optional">
              <Textarea id="descFr" name="descFr" defaultValue={product.descFr ?? ""} />
            </Field>
            <Field label="الوصف (عربي)" htmlFor="descAr" hint="اختياري">
              <Textarea id="descAr" name="descAr" defaultValue={product.descAr ?? ""} dir="rtl" />
            </Field>
          </div>
          <Field label="Image path or URL" htmlFor="image" hint="optional">
            <Input id="image" name="image" defaultValue={product.image ?? ""} placeholder="/brand/products/your-item.webp" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Menu order" htmlFor="sortOrder" hint="lower first">
              <Input id="sortOrder" name="sortOrder" type="number" min="0" defaultValue={product.sortOrder} />
            </Field>
            <div className="space-y-2 pt-6">
              <label className="flex items-center gap-2 text-sm text-ink/70">
                <input
                  type="checkbox"
                  name="isFeatured"
                  defaultChecked={product.isFeatured}
                  className="h-4 w-4 rounded border-ink/20 accent-pomegranate"
                />
                Featured on the homepage
              </label>
              <label className="flex items-center gap-2 text-sm text-ink/70">
                <input
                  type="checkbox"
                  name="isAvailable"
                  defaultChecked={product.isAvailable}
                  className="h-4 w-4 rounded border-ink/20 accent-pomegranate"
                />
                Available on the menu
              </label>
            </div>
          </div>
        </div>
      </ActionForm>
    </div>
  );
}
