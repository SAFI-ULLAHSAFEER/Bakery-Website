import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { Field, Input } from "@/components/ui/field";
import { ActionForm } from "@/components/admin/action-form";
import { saveCategoryAction } from "@/app/actions/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit category · Admin" };

export default async function AdminCategoryEditPage({ params }: { params: Promise<{ id: string }> }) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "catalog.manage")) redirect("/admin");

  const { id } = await params;
  const category = await prisma.menuCategory.findUnique({ where: { id } });
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <Link href="/admin/categories" className="text-sm font-semibold text-pomegranate hover:underline">
          ← Categories
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold">{category.nameEn}</h1>
        <p className="font-mono text-xs text-ink/60">/{category.slug}</p>
      </div>

      <ActionForm
        action={saveCategoryAction}
        submitLabel="Save changes"
        className="rounded-2xl border border-ink/10 bg-white/70 p-5"
      >
        <input type="hidden" name="categoryId" value={category.id} />
        <div className="space-y-3">
          <Field label="Name (English)" htmlFor="nameEn">
            <Input id="nameEn" name="nameEn" defaultValue={category.nameEn} required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nom (français)" htmlFor="nameFr">
              <Input id="nameFr" name="nameFr" defaultValue={category.nameFr} />
            </Field>
            <Field label="الاسم (عربي)" htmlFor="nameAr">
              <Input id="nameAr" name="nameAr" defaultValue={category.nameAr} dir="rtl" />
            </Field>
          </div>
          <Field label="Menu order" htmlFor="sortOrder" hint="lower first">
            <Input id="sortOrder" name="sortOrder" type="number" min="0" defaultValue={category.sortOrder} />
          </Field>
        </div>
      </ActionForm>
    </div>
  );
}
