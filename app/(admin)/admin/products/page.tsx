import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { ActionForm } from "@/components/admin/action-form";
import { ToggleForm } from "@/components/admin/toggle-form";
import { SafeImage } from "@/components/site/safe-image";
import { saveProductAction, toggleProductAction } from "@/app/actions/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Products & menu · Admin" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "catalog.manage")) redirect("/admin");

  const { q } = await searchParams;
  const query = (q ?? "").trim();

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: query
        ? {
            OR: [
              { nameEn: { contains: query, mode: "insensitive" } },
              { nameFr: { contains: query, mode: "insensitive" } },
              { nameAr: { contains: query, mode: "insensitive" } },
              { sku: { contains: query, mode: "insensitive" } },
            ],
          }
        : undefined,
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { nameEn: "asc" }],
    }),
    prisma.menuCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Menu</p>
            <h1 className="mt-1 font-display text-3xl font-semibold">Products &amp; menu</h1>
            <p className="text-sm text-ink/65">
              {products.length} {products.length === 1 ? "item" : "items"} · changes appear on the public menu immediately.
            </p>
          </div>
          <Link
            href="/admin/categories"
            className="rounded-full border border-ink/15 bg-white/60 px-4 py-2 text-sm font-semibold hover:border-ink/30"
          >
            Manage categories →
          </Link>
        </div>

        <form action="/admin/products" className="flex gap-2">
          <Input name="q" defaultValue={query} placeholder="Search by name or SKU…" aria-label="Search products" />
          <button type="submit" className="shrink-0 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream">
            Search
          </button>
        </form>

        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
                <th className="p-3 text-start">Product</th>
                <th className="p-3 text-start">Category</th>
                <th className="p-3 text-start">Price</th>
                <th className="p-3 text-start">Featured</th>
                <th className="p-3 text-start">Menu</th>
                <th className="p-3 text-end">Edit</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t border-ink/5">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sand">
                        <SafeImage src={product.image} alt={product.nameEn} sizes="40px" />
                      </span>
                      <span>
                        <span className="block font-semibold">{product.nameEn}</span>
                        <span className="block font-mono text-[11px] text-ink/60">{product.sku}</span>
                      </span>
                    </div>
                  </td>
                  <td className="p-3 text-xs text-ink/65">{product.category.nameEn}</td>
                  <td className="p-3 text-xs font-semibold">{formatMoney(Number(product.price))}</td>
                  <td className="p-3">
                    <ToggleForm
                      action={toggleProductAction}
                      fields={{ productId: product.id, flag: "featured", next: String(!product.isFeatured) }}
                      label={product.isFeatured ? "Unfeature" : "Feature"}
                      variant={product.isFeatured ? "gold" : "ghost"}
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Badge tone={product.isAvailable ? "olive" : "outline"}>
                        {product.isAvailable ? "on menu" : "hidden"}
                      </Badge>
                      <ToggleForm
                        action={toggleProductAction}
                        fields={{ productId: product.id, flag: "available", next: String(!product.isAvailable) }}
                        label={product.isAvailable ? "Hide" : "Show"}
                        variant="ghost"
                      />
                    </div>
                  </td>
                  <td className="p-3 text-end">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold hover:border-ink/30"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!products.length ? (
            <p className="p-8 text-center text-sm text-ink/60">
              {query ? `No products match “${query}”.` : "No products yet — add the first one on the right."}
            </p>
          ) : null}
        </div>
      </div>

      <ActionForm
        action={saveProductAction}
        submitLabel="Add product"
        className="h-fit rounded-2xl border border-ink/10 bg-white/70 p-5 lg:sticky lg:top-20"
      >
        <h2 className="font-display text-xl font-semibold">Add a product</h2>
        <p className="mt-1 text-xs text-ink/60">French and Arabic names are optional — English is used as fallback.</p>
        <div className="mt-3 space-y-3">
          <Field label="Name (English)" htmlFor="nameEn">
            <Input id="nameEn" name="nameEn" placeholder="Chicken Shawarma" required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nom (français)" htmlFor="nameFr">
              <Input id="nameFr" name="nameFr" placeholder="Chawarma Poulet" />
            </Field>
            <Field label="الاسم (عربي)" htmlFor="nameAr">
              <Input id="nameAr" name="nameAr" placeholder="شاورما دجاج" dir="rtl" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price (Rs)" htmlFor="price">
              <Input id="price" name="price" type="number" step="0.01" min="1" placeholder="200" required />
            </Field>
            <Field label="Category" htmlFor="categoryId">
              <Select id="categoryId" name="categoryId" required defaultValue="">
                <option value="" disabled>
                  Choose…
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nameEn}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Description (English)" htmlFor="descEn" hint="optional">
            <Textarea id="descEn" name="descEn" placeholder="Slow-marinated chicken, garlic sauce, pickles, warm khubz." />
          </Field>
          <Field label="Image path or URL" htmlFor="image" hint="optional">
            <Input id="image" name="image" placeholder="/brand/products/your-item.webp" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Menu order" htmlFor="sortOrder" hint="lower first">
              <Input id="sortOrder" name="sortOrder" type="number" min="0" defaultValue={0} />
            </Field>
            <Field label="SKU" htmlFor="sku" hint="optional">
              <Input id="sku" name="sku" placeholder="Generated from name" />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink/70">
            <input type="checkbox" name="isFeatured" className="h-4 w-4 rounded border-ink/20 accent-pomegranate" />
            Show on the homepage “Guest favourites”
          </label>
        </div>
      </ActionForm>
    </div>
  );
}
