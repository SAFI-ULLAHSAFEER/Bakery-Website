import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { FALLBACK_PRODUCTS, SITE_MENU_SLUGS } from "@/lib/menu-fallback";
import { ProductCard } from "@/components/site/product-card";
import { BrandDoodles } from "@/components/site/brand-doodles";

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

  const dbFeatured = await prisma.product.findMany({
    where: { isFeatured: true, isAvailable: true, slug: { in: [...SITE_MENU_SLUGS] } },
    include: { category: true },
    orderBy: { sortOrder: "asc" },
    take: SITE_MENU_SLUGS.length,
  });
  const featured = dbFeatured.length > 0 ? dbFeatured : FALLBACK_PRODUCTS;

  const products = featured.map((product) => ({
    id: product.id,
    slug: product.slug,
    nameEn: product.nameEn,
    nameFr: product.nameFr,
    nameAr: product.nameAr,
    price: Number(product.price),
    image: product.image,
    isFeatured: product.isFeatured,
    categoryName:
      locale === "fr"
        ? product.category.nameFr
        : locale === "ar"
          ? product.category.nameAr
          : product.category.nameEn,
  }));

  return (
    <>
      <section className="relative isolate overflow-hidden px-4 pb-10 pt-28 sm:px-8 sm:pt-32">
        <BrandDoodles variant="navy" />
        <div className="relative mx-auto max-w-[76rem]">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">{dict.menu.kicker}</p>
          <h1 className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.9] text-laam-cream sm:text-7xl">
            {dict.menu.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-xl text-base text-laam-cream/70">{dict.menu.subtitle}</p>
            <Link
              href={`/${locale}/order`}
              data-magnet="7"
              className="inline-flex items-center gap-2 rounded-full bg-laam-sand px-5 py-2.5 font-poster text-base font-extrabold uppercase tracking-[0.04em] text-navy-deep transition hover:-translate-y-0.5 hover:bg-laam-cream"
            >
              {dict.nav.orderNow}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="relative px-4 pb-20 pt-4 sm:px-8 sm:pb-28">
        <div className="mx-auto grid max-w-[76rem] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              addLabel={dict.common.addToCart}
              popularLabel={dict.common.popular}
              detailsLabel={dict.common.details}
              categoryName={product.categoryName}
              index={index}
              reveal
              priority={index < 3}
              headingLevel={2}
            />
          ))}
        </div>
      </section>
    </>
  );
}
