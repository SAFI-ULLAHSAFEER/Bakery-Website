import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MessageCircle, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale, fill } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { buildWhatsAppLink } from "@/lib/providers";
import { FALLBACK_PRODUCTS, SITE_MENU_SLUGS, getFallbackProductBySlug } from "@/lib/menu-fallback";
import { SafeImage } from "@/components/site/safe-image";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { ProductCard } from "@/components/site/product-card";
import { ScrollReset } from "@/components/site/scroll-reset";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  if (!(SITE_MENU_SLUGS as readonly string[]).includes(slug)) return { title: "Not found" };
  const dbProduct = await prisma.product.findUnique({ where: { slug } });
  const product = dbProduct ?? getFallbackProductBySlug(slug);
  if (!product) return { title: "Not found" };
  const name = locale === "fr" ? product.nameFr : locale === "ar" ? product.nameAr : product.nameEn;
  return { title: name, description: product.descEn ?? undefined };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  if (!(SITE_MENU_SLUGS as readonly string[]).includes(slug)) notFound();
  const dict = getDictionary(locale);

  const dbProduct = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });
  const product = dbProduct ?? getFallbackProductBySlug(slug);
  if (!product || !product.isAvailable) notFound();

  const pick = (en: string, fr: string, ar: string) => (locale === "fr" ? fr : locale === "ar" ? ar : en);

  const relatedRaw = dbProduct
    ? await prisma.product.findMany({
        where: {
          isFeatured: true,
          isAvailable: true,
          id: { not: product.id },
          slug: { in: [...SITE_MENU_SLUGS] },
        },
        include: { category: true },
        orderBy: { sortOrder: "asc" },
        take: SITE_MENU_SLUGS.length - 1,
      })
    : FALLBACK_PRODUCTS.filter((item) => item.id !== product.id).slice(0, 3);

  const related = relatedRaw.map((item) => ({
    id: item.id,
    slug: item.slug,
    nameEn: item.nameEn,
    nameFr: item.nameFr,
    nameAr: item.nameAr,
    price: item.price,
    image: item.image,
    isFeatured: item.isFeatured,
    categoryName: pick(item.category.nameEn, item.category.nameFr, item.category.nameAr),
  }));

  const name = pick(product.nameEn, product.nameFr, product.nameAr);
  const description = pick(product.descEn ?? "", product.descFr ?? "", product.descAr ?? "");
  const categoryName = pick(product.category.nameEn, product.category.nameFr, product.category.nameAr);
  const allergens = Array.isArray(product.allergens) ? (product.allergens as string[]) : [];
  const whatsapp = buildWhatsAppLink(
    fill(dict.menu.whatsappMsg, { item: name, price: formatMoney(Number(product.price)) }),
  );

  return (
    <section className="container-page pb-16 pt-28 lg:pb-24 lg:pt-32">
      <ScrollReset />
      <Link
        href={`/${locale}/menu`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-laam-cream/70 transition hover:text-laam-sand"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {dict.menu.productBack}
      </Link>

      <div className="mt-6 grid items-center gap-10 lg:grid-cols-2">
        <div
          data-product-id={product.id}
          data-reveal
          data-tilt3d="5"
          className="group relative aspect-square overflow-hidden rounded-[2rem] border border-laam-sand/30 bg-navy-light shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)]"
        >
          <SafeImage
            src={product.image}
            alt={name}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="transition duration-700 group-hover:scale-[1.04]"
          />
          {product.isFeatured ? (
            <span className="absolute start-5 top-5 inline-flex items-center gap-1 rounded-full bg-laam-sand px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-navy-deep">
              <Star className="h-3 w-3 fill-navy-deep" aria-hidden />
              {dict.common.popular}
            </span>
          ) : null}
        </div>

        <div data-reveal style={{ "--d": "120ms" } as CSSProperties}>
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">{categoryName}</p>
          <h1 className="mt-3 font-poster text-5xl font-extrabold uppercase leading-[0.92] text-laam-cream sm:text-6xl">
            {name}
          </h1>
          <p className="mt-4 font-poster text-3xl font-extrabold text-laam-sand tabular-nums">
            {formatMoney(Number(product.price))}
          </p>
          {description ? (
            <p className="mt-5 max-w-lg text-base leading-relaxed text-laam-cream/75">{description}</p>
          ) : null}

          {allergens.length ? (
            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-laam-cream/60">
                {dict.menu.allergens}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {allergens.map((allergen) => (
                  <span
                    key={allergen}
                    className="rounded-full border border-laam-sand/35 px-3 py-1 text-xs font-semibold text-laam-cream/85"
                  >
                    {allergen}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            <AddToCartButton
              product={{ id: product.id, name, price: Number(product.price), image: product.image }}
              label={dict.menu.add}
            />
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-laam-sand/50 px-5 py-2.5 text-sm font-semibold text-laam-cream transition hover:bg-laam-sand hover:text-navy-deep"
            >
              <MessageCircle className="h-4 w-4" /> {dict.menu.orderWhatsApp}
            </a>
          </div>
        </div>
      </div>

      {related.length ? (
        <div className="mt-16 lg:mt-20">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
            {dict.menu.moreFrom} {categoryName}
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {related.map((item, index) => (
              <ProductCard
                key={item.id}
                product={item}
                locale={locale}
                addLabel={dict.common.addToCart}
                popularLabel={dict.common.popular}
                detailsLabel={dict.common.details}
                categoryName={item.categoryName}
                index={index}
                reveal
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
