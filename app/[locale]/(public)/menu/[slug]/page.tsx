import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { buildWhatsAppLink } from "@/lib/providers";
import { SafeImage } from "@/components/site/safe-image";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { buttonClass } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const product = await prisma.product.findUnique({ where: { slug } });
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

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!product || !product.isAvailable) notFound();

  const name = locale === "fr" ? product.nameFr : locale === "ar" ? product.nameAr : product.nameEn;
  const description = locale === "fr" ? product.descFr : locale === "ar" ? product.descAr : product.descEn;
  const categoryName =
    locale === "fr" ? product.category.nameFr : locale === "ar" ? product.category.nameAr : product.category.nameEn;
  const allergens = Array.isArray(product.allergens) ? (product.allergens as string[]) : [];
  const whatsapp = buildWhatsAppLink(`Hello Bab-AlYemen! I'd like to order: ${name} (${formatMoney(Number(product.price))}).`);

  return (
    <section className="container-page py-10 lg:py-16">
      <Link href={`/${locale}/menu`} className="inline-flex items-center gap-2 text-sm font-semibold text-ink/50 hover:text-pomegranate">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {dict.menu.productBack}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-ink/10 bg-sand shadow-[var(--shadow-soft)]">
          <SafeImage src={product.image} alt={name} priority sizes="(max-width: 1024px) 100vw, 50vw" />
          {product.isFeatured ? (
            <span className="absolute start-5 top-5">
              <Badge tone="ink">Popular</Badge>
            </span>
          ) : null}
        </div>

        <div className="flex flex-col justify-center">
          <p className="eyebrow">{categoryName}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">{name}</h1>
          <p className="mt-4 font-display text-3xl text-pomegranate">{formatMoney(Number(product.price))}</p>
          {description ? <p className="mt-5 max-w-lg text-sm leading-relaxed text-ink/65">{description}</p> : null}

          {allergens.length ? (
            <div className="mt-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">{dict.menu.allergens}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {allergens.map((allergen) => (
                  <Badge key={allergen} tone="outline">{allergen}</Badge>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            <AddToCartButton
              product={{ id: product.id, name, price: Number(product.price), image: product.image }}
              label={dict.menu.add}
            />
            <a href={whatsapp} target="_blank" rel="noreferrer" className={buttonClass("outline", "md")}>
              <MessageCircle className="h-4 w-4" /> {dict.menu.orderWhatsApp}
            </a>
          </div>

          <div className="mt-8 rounded-2xl border border-ink/10 bg-white/50 p-4 text-xs leading-relaxed text-ink/50">
            {dict.loyalty.expiryNote} · {dict.home.stripTitle}
          </div>
        </div>
      </div>
    </section>
  );
}
