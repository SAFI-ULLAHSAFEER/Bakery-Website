import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { MenuBrowser } from "./menu-browser";
import { MenuStory } from "@/components/site/menu-story";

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

  const storyDishes = [
    ...products.filter((product) => product.isFeatured && product.image),
    ...products.filter((product) => !product.isFeatured && product.image),
  ]
    .filter((product, index, list) => list.findIndex((item) => item.id === product.id) === index)
    .slice(0, 3)
    .map((product) => ({
      id: product.id,
      slug: product.slug,
      name: locale === "fr" ? product.nameFr : locale === "ar" ? product.nameAr : product.nameEn,
      categoryName: product.categoryName,
      description: locale === "fr" ? product.blurbs.fr : locale === "ar" ? product.blurbs.ar : product.blurbs.en,
      price: product.price,
      image: product.image,
      isFeatured: product.isFeatured,
    }));

  return (
    <>
      <section className="container-page pb-10 pt-12 lg:pt-16">
        <p className="eyebrow" data-ed-track>{dict.nav.menu}</p>
        <h1 data-ed-words data-ed-jelly className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{dict.menu.title}</h1>
        <p className="mt-3 max-w-xl text-base text-ink/60" data-ed-fade>{dict.menu.subtitle}</p>
      </section>

      <MenuStory
        dishes={storyDishes}
        locale={locale}
        labels={{
          storyKicker: dict.menu.storyKicker,
          storyTitle: dict.menu.storyTitle,
          storyHint: dict.menu.storyHint,
          chapter: dict.menu.chapter,
          add: dict.menu.add,
          details: dict.common.details,
          popular: dict.common.popular,
        }}
      />

      <section className="container-page pb-14 pt-12 lg:pb-16 reveal">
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

        <p className="mt-10 rounded-2xl border border-laam-sand/40 bg-laam-sand/20 px-5 py-4 text-sm text-navy">{dict.menu.customCakes}</p>
      </section>
    </>
  );
}
