import type { CSSProperties } from "react";
import Link from "next/link";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { SafeImage } from "@/components/site/safe-image";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/money";

export type ProductCardData = {
  id: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  nameAr: string;
  price: unknown;
  image: string | null;
  isFeatured?: boolean;
  categoryName?: string;
  nutrition?: {
    calories: number;
    protein: number;
    fiber: number;
  };
};

export function ProductCard({
  product,
  locale,
  addLabel,
  popularLabel = "Popular",
  detailsLabel = "Details",
  categoryName,
  index,
  reveal = false,
}: {
  product: ProductCardData;
  locale: string;
  addLabel: string;
  popularLabel?: string;
  detailsLabel?: string;
  categoryName?: string;
  index?: number;
  reveal?: boolean;
}) {
  const name = locale === "fr" ? product.nameFr : locale === "ar" ? product.nameAr : product.nameEn;
  const style = typeof index === "number" ? ({ "--i": index } as CSSProperties) : undefined;

  return (
    <article
      data-tilt
      data-card-reveal={reveal ? "" : undefined}
      data-product-id={product.id}
      style={style}
      className="product-card group relative flex flex-col overflow-hidden rounded-2xl border border-gold/35 bg-white/75 shadow-[var(--shadow-card),inset_0_0_0_1px_rgba(250,245,236,0.7)] hover:border-gold/70 hover:shadow-[var(--shadow-soft)] active:scale-[0.99]"
    >
      <Link
        href={`/${locale}/menu/${product.slug}`}
        data-cursor-label={detailsLabel}
        className="relative block aspect-[4/3] overflow-hidden bg-sand"
      >
        <SafeImage
          src={product.image}
          alt={name}
          className="transition duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.1] group-hover:rotate-[1deg]"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2b160e]/55 via-[#2b160e]/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-4 items-center justify-between opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100"
        >
          <span
            data-details-chip
            className="rounded-full border border-cream/35 bg-brown-deep/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-cream backdrop-blur-sm transition-opacity duration-200"
          >
            {detailsLabel}
          </span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-gold text-sm font-bold text-brown-deep shadow-[0_6px_18px_rgba(43,22,14,0.35)]">
            <span className="rtl:hidden">→</span>
            <span className="hidden rtl:inline">←</span>
          </span>
        </span>
        {product.isFeatured ? (
          <span className="absolute start-3 top-3">
            <Badge tone="ink">{popularLabel}</Badge>
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2.5 p-3 sm:gap-3 sm:p-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <p className="line-clamp-2 text-[10px] font-bold uppercase leading-tight tracking-[0.16em] text-ink/60 sm:text-[11px] sm:tracking-[0.18em]">
              {categoryName ?? "LAAM"}
            </p>
            <h3 className="mt-0.5 font-display text-base font-semibold leading-tight sm:mt-1 sm:text-lg">
              <Link href={`/${locale}/menu/${product.slug}`} className="product-title hover:text-pomegranate">
                {name}
              </Link>
            </h3>
            {product.nutrition ? (
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-ink/55 sm:text-[11px]">
                <span>🔥 {product.nutrition.calories} kcal</span>
                <span className="text-ink/30">·</span>
                <span>💪 {product.nutrition.protein}g</span>
                <span className="text-ink/30">·</span>
                <span>🌾 {product.nutrition.fiber}g</span>
              </p>
            ) : null}
          </div>
          <p className="shrink-0 self-start rounded-full bg-laam-sand/30 px-2.5 py-0.5 text-xs font-bold text-navy transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-navy group-hover:text-laam-cream sm:px-3 sm:py-1 sm:text-sm">
            {formatMoney(Number(product.price))}
          </p>
        </div>
        <div className="mt-auto flex items-center justify-end gap-2 sm:justify-between">
          <Link href={`/${locale}/menu/${product.slug}`} className="hidden text-xs font-semibold text-ink/65 hover:text-pomegranate sm:inline">
            {detailsLabel} <span className="rtl:hidden">→</span><span className="hidden rtl:inline">←</span>
          </Link>
          <AddToCartButton
            product={{ id: product.id, name, price: Number(product.price), image: product.image }}
            label={addLabel}
            compact
          />
        </div>
      </div>
    </article>
  );
}
