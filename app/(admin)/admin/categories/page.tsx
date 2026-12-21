import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { Badge } from "@/components/ui/badge";
import { Field, Input } from "@/components/ui/field";
import { ActionForm } from "@/components/admin/action-form";
import { ToggleForm } from "@/components/admin/toggle-form";
import { saveCategoryAction, toggleCategoryAction } from "@/app/actions/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Categories · Admin" };

export default async function AdminCategoriesPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "catalog.manage")) redirect("/admin");

  const categories = await prisma.menuCategory.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Menu</p>
            <h1 className="mt-1 font-display text-3xl font-semibold">Categories</h1>
            <p className="text-sm text-ink/65">Groups shown across the menu and filters. Hiding a category hides all of its products.</p>
          </div>
          <Link
            href="/admin/products"
            className="rounded-full border border-ink/15 bg-white/60 px-4 py-2 text-sm font-semibold hover:border-ink/30"
          >
            ← Products
          </Link>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
                <th className="p-3 text-start">Category</th>
                <th className="p-3 text-start">Products</th>
                <th className="p-3 text-start">Order</th>
                <th className="p-3 text-start">Status</th>
                <th className="p-3 text-end">Edit</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id} className="border-t border-ink/5">
                  <td className="p-3">
                    <span className="block font-semibold">{category.nameEn}</span>
                    <span className="block text-[11px] text-ink/60">
                      {category.nameFr} · {category.nameAr} · /{category.slug}
                    </span>
                  </td>
                  <td className="p-3 text-xs text-ink/65">{category._count.products}</td>
                  <td className="p-3 text-xs text-ink/65">{category.sortOrder}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Badge tone={category.isActive ? "olive" : "outline"}>{category.isActive ? "visible" : "hidden"}</Badge>
                      <ToggleForm
                        action={toggleCategoryAction}
                        fields={{ categoryId: category.id, next: String(!category.isActive) }}
                        label={category.isActive ? "Hide" : "Show"}
                        variant="ghost"
                      />
                    </div>
                  </td>
                  <td className="p-3 text-end">
                    <Link
                      href={`/admin/categories/${category.id}`}
                      className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold hover:border-ink/30"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!categories.length ? <p className="p-8 text-center text-sm text-ink/60">No categories yet.</p> : null}
        </div>
      </div>

      <ActionForm
        action={saveCategoryAction}
        submitLabel="Add category"
        className="h-fit rounded-2xl border border-ink/10 bg-white/70 p-5 lg:sticky lg:top-20"
      >
        <h2 className="font-display text-xl font-semibold">Add a category</h2>
        <p className="mt-1 text-xs text-ink/60">French and Arabic names are optional — English is used as fallback.</p>
        <div className="mt-3 space-y-3">
          <Field label="Name (English)" htmlFor="nameEn">
            <Input id="nameEn" name="nameEn" placeholder="Sandwiches" required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nom (français)" htmlFor="nameFr">
              <Input id="nameFr" name="nameFr" placeholder="Sandwichs" />
            </Field>
            <Field label="الاسم (عربي)" htmlFor="nameAr">
              <Input id="nameAr" name="nameAr" placeholder="ساندويتشات" dir="rtl" />
            </Field>
          </div>
          <Field label="Menu order" htmlFor="sortOrder" hint="lower first">
            <Input id="sortOrder" name="sortOrder" type="number" min="0" defaultValue={categories.length + 1} />
          </Field>
        </div>
      </ActionForm>
    </div>
  );
}
