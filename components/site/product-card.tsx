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
};

export function ProductCard({
  product,
  locale,
  addLabel,
  categoryName,
}: {
  product: ProductCardData;
  locale: string;
  addLabel: string;
  categoryName?: string;
}) {
  const name = locale === "fr" ? product.nameFr : locale === "ar" ? product.nameAr : product.nameEn;
  return (
    <article className="group overflow-hidden rounded-2xl border border-ink/8 bg-white/70 shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
      <Link href={`/${locale}/menu/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-sand">
        <SafeImage src={product.image} alt={name} className="transition duration-700 group-hover:scale-105" />
        {product.isFeatured ? (
          <span className="absolute start-3 top-3">
            <Badge tone="ink">Popular</Badge>
          </span>
        ) : null}
      </Link>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">{categoryName ?? "Bab-AlYemen"}</p>
            <h3 className="mt-1 font-display text-lg font-semibold leading-tight">
              <Link href={`/${locale}/menu/${product.slug}`} className="hover:text-pomegranate">{name}</Link>
            </h3>
          </div>
          <p className="shrink-0 rounded-full bg-saffron/15 px-3 py-1 text-sm font-bold text-[#7a530c]">
            {formatMoney(Number(product.price))}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Link href={`/${locale}/menu/${product.slug}`} className="text-xs font-semibold text-ink/50 hover:text-pomegranate">
            Details →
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
