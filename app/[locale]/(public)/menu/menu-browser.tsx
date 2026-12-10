"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/site/product-card";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type MenuProduct = ProductCardData & {
  categoryId: string;
  categoryName: string;
  blurbs: { en: string | null; fr: string | null; ar: string | null };
};

type CategoryOption = { id: string; slug: string; name: string; count: number };

export function MenuBrowser({
  products,
  categories,
  locale,
  labels,
}: {
  products: MenuProduct[];
  categories: CategoryOption[];
  locale: string;
  labels: { search: string; empty: string; add: string; all: string };
}) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const inCategory = categoryId === "all" || product.categoryId === categoryId;
      if (!inCategory) return false;
      if (!needle) return true;
      const haystack = [
        product.nameEn,
        product.nameFr,
        product.nameAr,
        product.blurbs.en,
        product.blurbs.fr,
        product.blurbs.ar,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [products, query, categoryId]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={labels.search}
            className="ps-11"
            aria-label={labels.search}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryId("all")}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-semibold transition",
              categoryId === "all"
                ? "border-ink bg-ink text-cream"
                : "border-ink/10 bg-white/60 text-ink/60 hover:border-saffron hover:text-ink"
            )}
          >
            {labels.all}
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setCategoryId(category.id)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-semibold transition",
                categoryId === category.id
                  ? "border-ink bg-ink text-cream"
                  : "border-ink/10 bg-white/60 text-ink/60 hover:border-saffron hover:text-ink"
              )}
            >
              {category.name}
              <span className="ms-2 opacity-40">{category.count}</span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              addLabel={labels.add}
              categoryName={product.categoryName}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-ink/15 bg-white/40 p-10 text-center text-sm text-ink/50">
          {labels.empty}
        </p>
      )}
    </div>
  );
}
