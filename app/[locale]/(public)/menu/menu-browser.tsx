"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/site/product-card";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type MenuProduct = ProductCardData & {
  categoryId: string;
  categoryName: string;
  blurbs: { en: string | null; fr: string | null; ar: string | null };
};

type CategoryOption = { id: string; slug: string; name: string; count: number };

type FlipApi = {
  getState: (targets: HTMLElement[]) => unknown;
  from: (
    state: unknown,
    vars: Record<string, unknown>,
  ) => { progress: (value: number) => void; kill: () => void };
};

type FlipModules = { gsap: typeof import("gsap").gsap; Flip: FlipApi };

let flipLoader: Promise<FlipModules | null> | null = null;

function loadFlip() {
  if (!flipLoader) {
    flipLoader = Promise.all([import("gsap"), import("gsap/Flip")])
      .then(([gsapMod, flipMod]) => {
        gsapMod.gsap.registerPlugin(flipMod.Flip);
        return { gsap: gsapMod.gsap, Flip: flipMod.Flip as unknown as FlipApi };
      })
      .catch(() => null);
  }
  return flipLoader;
}

export function MenuBrowser({
  products,
  categories,
  locale,
  labels,
}: {
  products: MenuProduct[];
  categories: CategoryOption[];
  locale: string;
  labels: { search: string; empty: string; add: string; all: string; popular: string; details: string; surprise: string };
}) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const gridRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<FlipModules | null>(null);
  const pendingState = useRef<{ state: unknown; at: number } | null>(null);
  const lastFlip = useRef<{ progress: (value: number) => void; kill: () => void } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFlip().then((api) => {
        flipRef.current = api;
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    const pending = pendingState.current;
    const api = flipRef.current;
    pendingState.current = null;
    const grid = gridRef.current;
    if (!pending || !api || !grid || performance.now() - pending.at > 600) return;

    grid.classList.add("menu-flip-armed");
    const targets = Array.from(grid.querySelectorAll<HTMLElement>("[data-product-id]"));
    const anim = api.Flip.from(pending.state, {
      targets: Array.from(grid.querySelectorAll<HTMLElement>("[data-product-id]")),
      duration: 0.6,
      ease: "power3.inOut",
      absolute: true,
      onComplete: () => api.gsap.set(targets, { clearProps: "transform" }),
      onEnter: (elements: HTMLElement[]) =>
        api.gsap.fromTo(
          elements,
          { opacity: 0, scale: 0.84, y: 26 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.55,
            ease: "back.out(1.7)",
            stagger: 0.035,
            clearProps: "transform",
          },
        ),
    });
    lastFlip.current = anim;
  });

  const transition = async (apply: () => void) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    const api = await loadFlip();
    flipRef.current = api;
    const grid = gridRef.current;
    if (!api || !grid) {
      apply();
      return;
    }
    if (lastFlip.current) {
      lastFlip.current.progress(1);
      lastFlip.current.kill();
      lastFlip.current = null;
    }
    pendingState.current = {
      state: api.Flip.getState(Array.from(grid.querySelectorAll<HTMLElement>("[data-product-id]"))),
      at: performance.now(),
    };
    apply();
  };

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

  const surprise = async () => {
    if (!products.length) return;
    const pick = products[Math.floor(Math.random() * products.length)];
    await transition(() => {
      setCategoryId("all");
      setQuery("");
    });
    window.setTimeout(() => {
      requestAnimationFrame(() => {
        const card = document.querySelector<HTMLElement>(`[data-product-id="${pick.id}"]`);
        if (!card) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        card.classList.add("card-spotlight");
        window.setTimeout(() => card.classList.remove("card-spotlight"), 2000);
      });
    }, 420);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/60" />
          <Input
            value={query}
            onChange={(event) => {
              const next = event.target.value;
              void transition(() => setQuery(next));
            }}
            placeholder={labels.search}
            className="ps-11"
            aria-label={labels.search}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void transition(() => setCategoryId("all"))}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-semibold transition duration-300 hover:-translate-y-0.5",
              categoryId === "all"
                ? "border-ink bg-ink text-cream shadow-[0_10px_24px_rgba(43,22,14,0.25)]"
                : "border-ink/10 bg-white/60 text-ink/60 hover:border-saffron hover:text-ink"
            )}
          >
            {labels.all}
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => void transition(() => setCategoryId(category.id))}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-semibold transition duration-300 hover:-translate-y-0.5",
                categoryId === category.id
                  ? "border-ink bg-ink text-cream shadow-[0_10px_24px_rgba(43,22,14,0.25)]"
                  : "border-ink/10 bg-white/60 text-ink/60 hover:border-saffron hover:text-ink"
              )}
            >
              {category.name}
              <span className="ms-2 opacity-40">{category.count}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => void surprise()}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-gold/60 bg-gold/10 px-4 py-2 text-xs font-semibold text-brown-deep transition duration-300 hover:-translate-y-0.5 hover:border-solid hover:bg-gold/20"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-dark" aria-hidden />
            {labels.surprise}
          </button>
        </div>
      </div>

      {filtered.length ? (
        <div
          ref={gridRef}
          className="menu-grid grid min-h-[480px] grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filtered.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              addLabel={labels.add}
              popularLabel={labels.popular}
              detailsLabel={labels.details}
              categoryName={product.categoryName}
              index={index}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-ink/15 bg-white/40 p-10 text-center text-sm text-ink/65">
          {labels.empty}
        </p>
      )}
    </div>
  );
}
