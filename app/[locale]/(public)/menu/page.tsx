import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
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

  const categories = await prisma.menuCategory.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: {
      products: { where: { isAvailable: true }, orderBy: { sortOrder: "asc" } },
    },
  });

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
    }))
  );

  return (
    <section className="container-page py-12 lg:py-16">
      <p className="eyebrow">{dict.nav.menu}</p>
      <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{dict.menu.title}</h1>
      <p className="mt-3 max-w-xl text-base text-ink/60">{dict.menu.subtitle}</p>

      <div className="mt-10">
        <MenuBrowser
          products={products}
          categories={categoryOptions}
          locale={locale}
          labels={{ search: dict.menu.search, empty: dict.menu.empty, add: dict.common.addToCart, all: dict.common.all }}
        />
      </div>

      <p className="mt-10 rounded-2xl bg-saffron/10 px-5 py-4 text-sm text-[#7a530c]">{dict.menu.customCakes}</p>
    </section>
  );
}
