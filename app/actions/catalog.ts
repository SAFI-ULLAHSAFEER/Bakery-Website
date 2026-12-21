"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";

export type CatalogState = { error?: string; success?: string };

function field(fd: FormData, key: string) {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function requireCatalog() {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "catalog.manage")) return null;
  return staff;
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

async function uniqueSlug(base: string) {
  const root = base || "item";
  let candidate = root;
  for (let i = 2; i < 100; i++) {
    const exists = await prisma.product.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!exists) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now().toString(36)}`;
}

async function uniqueSku(base: string) {
  const root = (base || "SKU").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 14) || "SKU";
  let candidate = root;
  for (let i = 2; i < 100; i++) {
    const exists = await prisma.product.findUnique({ where: { sku: candidate }, select: { id: true } });
    if (!exists) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now().toString(36).toUpperCase()}`;
}

export async function saveProductAction(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const staff = await requireCatalog();
  if (!staff) return { error: "You do not have permission to change the menu." };

  const productId = field(formData, "productId");
  const nameEn = field(formData, "nameEn");
  const nameFr = field(formData, "nameFr") || nameEn;
  const nameAr = field(formData, "nameAr") || nameEn;
  const descEn = field(formData, "descEn") || null;
  const descFr = field(formData, "descFr") || descEn;
  const descAr = field(formData, "descAr") || descEn;
  const price = Number(field(formData, "price").replace(",", "."));
  const categoryId = field(formData, "categoryId");
  const image = field(formData, "image") || null;
  const isFeatured = formData.get("isFeatured") === "on";
  const isAvailable = productId ? formData.get("isAvailable") === "on" : true;
  const sortOrder = Number(field(formData, "sortOrder") || 0);

  if (!nameEn) return { error: "English name is required." };
  if (!Number.isFinite(price) || price <= 0) return { error: "Enter a price above zero." };
  if (!categoryId) return { error: "Choose a category." };

  const category = await prisma.menuCategory.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!category) return { error: "That category no longer exists." };

  try {
    if (productId) {
      await prisma.product.update({
        where: { id: productId },
        data: {
          nameEn,
          nameFr,
          nameAr,
          descEn,
          descFr,
          descAr,
          price,
          categoryId,
          image,
          isFeatured,
          isAvailable,
          sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
        },
      });
    } else {
      const slug = await uniqueSlug(slugify(nameEn));
      const sku = await uniqueSku(field(formData, "sku") || slug);
      await prisma.product.create({
        data: {
          nameEn,
          nameFr,
          nameAr,
          descEn,
          descFr,
          descAr,
          price,
          categoryId,
          image,
          isFeatured,
          isAvailable,
          sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
          slug,
          sku,
        },
      });
    }
    revalidatePath("/admin/products");
    revalidatePath("/admin");
    return { success: productId ? "Product saved." : "Product added — it is live on the menu." };
  } catch {
    return { error: "Could not save the product. Check the details and try again." };
  }
}

export async function toggleProductAction(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const staff = await requireCatalog();
  if (!staff) return { error: "You do not have permission to change the menu." };
  const id = field(formData, "productId");
  const flag = field(formData, "flag");
  const next = formData.get("next") === "true";
  if (!id || (flag !== "available" && flag !== "featured")) return { error: "Invalid change." };
  try {
    await prisma.product.update({
      where: { id },
      data: flag === "available" ? { isAvailable: next } : { isFeatured: next },
    });
    revalidatePath("/admin/products");
    return { success: flag === "available" ? (next ? "Product is back on the menu." : "Product hidden from the menu.") : next ? "Added to featured." : "Removed from featured." };
  } catch {
    return { error: "Could not update the product." };
  }
}

export async function saveCategoryAction(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const staff = await requireCatalog();
  if (!staff) return { error: "You do not have permission to change the menu." };
  const categoryId = field(formData, "categoryId");
  const nameEn = field(formData, "nameEn");
  const nameFr = field(formData, "nameFr") || nameEn;
  const nameAr = field(formData, "nameAr") || nameEn;
  const sortOrder = Number(field(formData, "sortOrder") || 0);
  if (!nameEn) return { error: "English name is required." };
  try {
    if (categoryId) {
      await prisma.menuCategory.update({
        where: { id: categoryId },
        data: { nameEn, nameFr, nameAr, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 },
      });
    } else {
      const slug = await uniqueCategorySlug(slugify(nameEn));
      await prisma.menuCategory.create({
        data: { nameEn, nameFr, nameAr, slug, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 },
      });
    }
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { success: categoryId ? "Category saved." : "Category added." };
  } catch {
    return { error: "Could not save the category." };
  }
}

async function uniqueCategorySlug(base: string) {
  const root = base || "category";
  let candidate = root;
  for (let i = 2; i < 100; i++) {
    const exists = await prisma.menuCategory.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!exists) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now().toString(36)}`;
}

export async function toggleCategoryAction(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const staff = await requireCatalog();
  if (!staff) return { error: "You do not have permission to change the menu." };
  const id = field(formData, "categoryId");
  const next = formData.get("next") === "true";
  if (!id) return { error: "Invalid change." };
  try {
    await prisma.menuCategory.update({ where: { id }, data: { isActive: next } });
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { success: next ? "Category shown on the menu." : "Category hidden from the menu." };
  } catch {
    return { error: "Could not update the category." };
  }
}
