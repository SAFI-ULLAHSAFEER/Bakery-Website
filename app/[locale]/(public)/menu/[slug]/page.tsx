import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale, fill } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { buildWhatsAppLink } from "@/lib/providers";
import { FALLBACK_PRODUCTS, getFallbackProductBySlug } from "@/lib/menu-fallback";
import { SafeImage } from "@/components/site/safe-image";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { DishScene } from "@/components/site/dish-scene";
import { ProductCard } from "@/components/site/product-card";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { IngredientCustomizer } from "@/components/site/ingredient-customizer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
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
  const dict = getDictionary(locale);

  const dbProduct = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });
  const product = dbProduct ?? getFallbackProductBySlug(slug);
  if (!product || !product.isAvailable) notFound();

  const related = dbProduct
    ? await prisma.product.findMany({
        where: { categoryId: product.categoryId, isAvailable: true, id: { not: product.id } },
        orderBy: { sortOrder: "asc" },
        take: 4,
      })
    : FALLBACK_PRODUCTS.filter((item) => item.categoryId === product.categoryId && item.id !== product.id).slice(0, 4);

  const name = locale === "fr" ? product.nameFr : locale === "ar" ? product.nameAr : product.nameEn;
  const description = locale === "fr" ? product.descFr : locale === "ar" ? product.descAr : product.descEn;
  const categoryName =
    locale === "fr" ? product.category.nameFr : locale === "ar" ? product.category.nameAr : product.category.nameEn;
  const allergens = Array.isArray(product.allergens) ? (product.allergens as string[]) : [];
  const whatsapp = buildWhatsAppLink(fill(dict.menu.whatsappMsg, { item: name, price: formatMoney(Number(product.price)) }));

  return (
    <section className="container-page pb-14 pt-24 lg:pb-16 lg:pt-28">
      <Link href={`/${locale}/menu`} className="inline-flex items-center gap-2 text-sm font-semibold text-ink/65 hover:text-pomegranate">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {dict.menu.productBack}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div data-ed-media data-dish-orbit className="group relative aspect-square overflow-hidden rounded-[2rem] border border-ink/10 bg-sand shadow-[var(--shadow-soft)]">
          <SafeImage
            src={product.image}
            alt={name}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="transition duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
          />
          {product.isFeatured ? (
            <span className="absolute start-5 top-5">
              <Badge tone="ink">{dict.common.popular}</Badge>
            </span>
          ) : null}
          <DishScene label={categoryName} />
        </div>

        <div className="flex flex-col justify-center">
          <p className="eyebrow" data-ed-track>{categoryName}</p>
          <h1 data-ed-words data-ed-jelly className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">{name}</h1>
          <p className="mt-4 font-display text-3xl text-pomegranate tabular-nums" data-ed-fade>
            {formatMoney(Number(product.price))}
          </p>
          {description ? <p className="mt-5 max-w-lg text-sm leading-relaxed text-ink/65" data-ed-fade>{description}</p> : null}

          {allergens.length ? (
            <div className="mt-6" data-ed-fade>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60">{dict.menu.allergens}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {allergens.map((allergen) => (
                  <Badge key={allergen} tone="outline">{allergen}</Badge>
                ))}
              </div>
            </div>
          ) : null}

          {!dbProduct && "nutrition" in product && product.nutrition ? (
            <div className="mt-6" data-ed-fade>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60">Nutrition</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center gap-1 rounded-xl bg-navy px-3 py-3 text-center">
                  <span className="text-xl">🔥</span>
                  <span className="font-display text-lg font-semibold text-laam-sand">{product.nutrition.calories}</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-laam-sand/60">kcal</span>
                  <span className="text-[11px] text-laam-cream/70">Calories</span>
                </div>
                <div className="flex flex-col items-center gap-1 rounded-xl bg-navy px-3 py-3 text-center">
                  <span className="text-xl">💪</span>
                  <span className="font-display text-lg font-semibold text-laam-sand">{product.nutrition.protein}</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-laam-sand/60">g</span>
                  <span className="text-[11px] text-laam-cream/70">Protein</span>
                </div>
                <div className="flex flex-col items-center gap-1 rounded-xl bg-navy px-3 py-3 text-center">
                  <span className="text-xl">🌾</span>
                  <span className="font-display text-lg font-semibold text-laam-sand">{product.nutrition.fiber}</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-laam-sand/60">g</span>
                  <span className="text-[11px] text-laam-cream/70">Fiber</span>
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3" data-ed-fade>
            <AddToCartButton
              product={{ id: product.id, name, price: Number(product.price), image: product.image }}
              label={dict.menu.add}
            />
            <a href={whatsapp} target="_blank" rel="noreferrer" className={buttonClass("outline", "md")}>
              <MessageCircle className="h-4 w-4" /> {dict.menu.orderWhatsApp}
            </a>
          </div>

          <IngredientCustomizer
            productId={product.id}
            productName={name}
            baseIngredients={[]}
            locale={locale}
          />
        </div>
      </div>

      {related.length ? (
        <div className="mt-16 lg:mt-20">
          <p className="eyebrow" data-ed-track>
            {dict.menu.moreFrom} {categoryName}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((item, index) => (
              <ProductCard
                key={item.id}
                product={item}
                locale={locale}
                addLabel={dict.common.addToCart}
                popularLabel={dict.common.popular}
                detailsLabel={dict.common.details}
                categoryName={categoryName}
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
