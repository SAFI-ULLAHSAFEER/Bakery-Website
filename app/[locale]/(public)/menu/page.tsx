import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { getFallbackCategoriesWithProducts } from "@/lib/menu-fallback";
import { MenuBrowser } from "./menu-browser";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.menu.title, description: dict.menu.subtitle };
}

export default async function MenuPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const dbCategories = await prisma.menuCategory.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: {
      products: { where: { isAvailable: true }, orderBy: { sortOrder: "asc" } },
    },
  });

  const hasDbProducts = dbCategories.some((category) => category.products.length > 0);
  const categories = hasDbProducts ? dbCategories : getFallbackCategoriesWithProducts();

  const categoryOptions = categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: locale === "fr" ? category.nameFr : locale === "ar" ? category.nameAr : category.nameEn,
    count: category.products.length,
  }));

  const products = categories.flatMap((category) =>
    category.products.map((product) => ({
      id: product.id,
      slug: product.slug,
      nameEn: product.nameEn,
      nameFr: product.nameFr,
      nameAr: product.nameAr,
      price: Number(product.price),
      image: product.image,
      isFeatured: product.isFeatured,
      categoryId: category.id,
      categoryName: locale === "fr" ? category.nameFr : locale === "ar" ? category.nameAr : category.nameEn,
      blurbs: { en: product.descEn, fr: product.descFr, ar: product.descAr },
    })),
  );

  return (
    <>
      <section className="container-page pb-6 pt-24 lg:pt-28">
        <p className="eyebrow" data-ed-track>{dict.nav.menu}</p>
        <h1 data-ed-words data-ed-jelly className="mt-2 font-display text-4xl font-semibold sm:text-5xl">
          {dict.menu.title}
        </h1>
        <p className="mt-2 max-w-xl text-base text-ink/60" data-ed-fade>
          {dict.menu.subtitle}
        </p>
      </section>

      <section className="container-page pb-16 pt-4 lg:pb-20">
        <MenuBrowser
          products={products}
          categories={categoryOptions}
          locale={locale}
          labels={{
            search: dict.menu.search,
            empty: dict.menu.empty,
            add: dict.common.addToCart,
            all: dict.common.all,
            popular: dict.common.popular,
            details: dict.common.details,
            surprise: dict.menu.surprise,
          }}
        />
      </section>
    </>
  );
}
