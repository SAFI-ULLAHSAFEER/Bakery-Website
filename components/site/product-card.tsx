import type { CSSProperties } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { SafeImage } from "@/components/site/safe-image";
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
  priority = false,
  headingLevel = 3,
}: {
  product: ProductCardData;
  locale: string;
  addLabel: string;
  popularLabel?: string;
  detailsLabel?: string;
  categoryName?: string;
  index?: number;
  reveal?: boolean;
  priority?: boolean;
  headingLevel?: 2 | 3;
}) {
  const name = locale === "fr" ? product.nameFr : locale === "ar" ? product.nameAr : product.nameEn;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const style =
    typeof index === "number" && reveal ? ({ "--d": `${index * 80}ms` } as CSSProperties) : undefined;

  return (
    <article
      data-product-id={product.id}
      data-reveal={reveal ? "" : undefined}
      data-tilt3d="7"
      style={style}
      className="menu-card group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-laam-sand/25 bg-navy-deep/70 shadow-[0_28px_60px_-36px_rgba(4,8,18,0.95)] hover:border-laam-sand/60"
    >
      <Link
        href={`/${locale}/menu/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-navy-light"
      >
        <SafeImage
          src={product.image}
          alt={name}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="transition duration-700 group-hover:scale-105"
        />
        {product.isFeatured ? (
          <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-laam-sand px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-navy-deep">
            <Star className="h-3 w-3 fill-navy-deep" aria-hidden />
            {popularLabel}
          </span>
        ) : null}
        <span className="absolute end-4 top-4 rounded-full bg-navy-deep/80 px-3 py-1 text-xs font-extrabold text-laam-cream tabular-nums backdrop-blur-sm">
          {formatMoney(Number(product.price))}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-laam-sand">
          {categoryName ?? "LAAM"}
        </p>
        <Heading className="mt-1 font-poster text-2xl font-extrabold uppercase leading-none text-laam-cream sm:text-3xl">
          <Link href={`/${locale}/menu/${product.slug}`} className="transition hover:text-laam-sand">
            {name}
          </Link>
        </Heading>
        <div className="mt-5 flex items-center justify-between gap-3">
          <AddToCartButton
            product={{ id: product.id, name, price: Number(product.price), image: product.image }}
            label={addLabel}
            compact
          />
          <Link
            href={`/${locale}/menu/${product.slug}`}
            className="text-xs font-bold uppercase tracking-[0.16em] text-laam-cream/70 transition hover:text-laam-sand"
          >
            {detailsLabel} <span className="rtl:hidden">→</span>
            <span className="hidden rtl:inline">←</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
