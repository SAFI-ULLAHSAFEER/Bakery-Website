"use client";

import { useCallback, useRef, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

export type Ingredient = {
  id: string;
  label: string;
  emoji: string;
  included: boolean;
};

type Props = {
  productId: string;
  productName: string;
  baseIngredients: Ingredient[];
  locale: string;
};

// ─── Hardcoded ingredient sets per category ───────────────────────────────────

const WRAP_CHICKEN_INGREDIENTS: Ingredient[] = [
  { id: "khubz",       label: "Khubz",        emoji: "🫓", included: true  },
  { id: "chicken",     label: "Chicken",       emoji: "🍗", included: true  },
  { id: "garlic",      label: "Garlic Sauce",  emoji: "🧄", included: true  },
  { id: "pickles",     label: "Pickles",       emoji: "🥒", included: true  },
  { id: "lettuce",     label: "Lettuce",       emoji: "🥬", included: true  },
  { id: "fries",       label: "Fries",         emoji: "🍟", included: false },
];

const FALAFEL_INGREDIENTS: Ingredient[] = [
  { id: "khubz",    label: "Khubz",    emoji: "🫓", included: true  },
  { id: "falafel",  label: "Falafel",  emoji: "🧆", included: true  },
  { id: "hummus",   label: "Hummus",   emoji: "🫙", included: true  },
  { id: "tomato",   label: "Tomato",   emoji: "🍅", included: true  },
  { id: "mint",     label: "Mint",     emoji: "🌿", included: false },
  { id: "tahini",   label: "Tahini",   emoji: "🫙", included: true  },
];

const PLATTER_INGREDIENTS: Ingredient[] = [
  { id: "rice",     label: "Rice",         emoji: "🍚", included: true  },
  { id: "shawarma", label: "Shawarma",     emoji: "🥙", included: true  },
  { id: "garlic",   label: "Garlic Sauce", emoji: "🧄", included: true  },
  { id: "salad",    label: "Salad",        emoji: "🥗", included: true  },
  { id: "khubz",    label: "Khubz",        emoji: "🫓", included: true  },
  { id: "fries",    label: "Fries",        emoji: "🍟", included: true  },
];

const BREAD_INGREDIENTS: Ingredient[] = [
  { id: "dough",   label: "Dough",          emoji: "🫓", included: true  },
  { id: "sesame",  label: "Sesame Seeds",   emoji: "🌾", included: true  },
  { id: "butter",  label: "Butter",         emoji: "🧈", included: false },
];

const TEA_INGREDIENTS: Ingredient[] = [
  { id: "tea",        label: "Black Tea",        emoji: "🫖", included: true  },
  { id: "cardamom",   label: "Cardamom",          emoji: "🌿", included: true  },
  { id: "milk",       label: "Evaporated Milk",   emoji: "🥛", included: true  },
  { id: "sugar",      label: "Sugar",             emoji: "🍬", included: true  },
];

/** Resolve the ingredient set from a product id */
function resolveIngredients(productId: string): Ingredient[] {
  if (productId.includes("falafel"))    return FALAFEL_INGREDIENTS;
  if (productId.includes("platter"))    return PLATTER_INGREDIENTS;
  if (productId.includes("shawarma"))   return WRAP_CHICKEN_INGREDIENTS;
  if (productId.includes("khubz"))      return BREAD_INGREDIENTS;
  if (productId.includes("karak"))      return TEA_INGREDIENTS;
  return WRAP_CHICKEN_INGREDIENTS;
}

// ─── Plate SVG ────────────────────────────────────────────────────────────────

function Plate({ activeEmojis }: { activeEmojis: string[] }) {
  return (
    <div className="relative mx-auto flex h-28 w-48 items-center justify-center sm:h-32 sm:w-56">
      {/* oval plate */}
      <div className="absolute inset-0 rounded-[50%] border-2 border-laam-sand/50 bg-gradient-to-b from-laam-cream to-sand shadow-[0_8px_28px_-10px_rgba(10,16,30,0.18)]" />
      {/* rim shadow */}
      <div className="absolute inset-0 rounded-[50%] border border-gold/20 shadow-[inset_0_4px_12px_rgba(10,16,30,0.06)]" />
      {/* ingredients on the plate */}
      <div
        className="relative flex flex-wrap items-center justify-center gap-0.5 px-5 text-xl leading-none sm:text-2xl"
        aria-hidden
      >
        {activeEmojis.length === 0 ? (
          <span className="text-sm text-ink/30">Empty plate</span>
        ) : (
          activeEmojis.map((emoji, i) => (
            <span
              key={i}
              data-plate-emoji={i}
              className="select-none"
            >
              {emoji}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function IngredientCustomizer({ productId, productName, locale }: Props) {
  const resolvedBase = resolveIngredients(productId);
  const [ingredients, setIngredients] = useState<Ingredient[]>(resolvedBase);
  const handRef = useRef<HTMLSpanElement>(null);
  const chipRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const plateRef = useRef<HTMLDivElement>(null);

  const activeEmojis = ingredients.filter((i) => i.included).map((i) => i.emoji);

  /** Returns a string like "No pickles, extra garlic" for the notes field */
  const getCustomizationNote = useCallback((): string => {
    const removed = resolvedBase
      .filter((base) => base.included && !ingredients.find((i) => i.id === base.id)?.included)
      .map((i) => `No ${i.label.toLowerCase()}`);
    const added = resolvedBase
      .filter((base) => !base.included && ingredients.find((i) => i.id === base.id)?.included)
      .map((i) => `Extra ${i.label.toLowerCase()}`);
    return [...removed, ...added].join(", ");
  }, [ingredients, resolvedBase]);

  /** Animate hand adding ingredient to plate */
  const animateAdd = useCallback(async (chipEl: HTMLButtonElement, emoji: string) => {
    const hand = handRef.current;
    const plate = plateRef.current;
    if (!hand || !plate) return;

    const chipRect = chipEl.getBoundingClientRect();
    const plateRect = plate.getBoundingClientRect();

    const startX = chipRect.left + chipRect.width / 2;
    const startY = chipRect.top + chipRect.height / 2;
    const endX = plateRect.left + plateRect.width / 2;
    const endY = plateRect.top + plateRect.height / 2;

    try {
      const { gsap } = await import("gsap");

      gsap.set(hand, {
        display: "block",
        x: startX,
        y: startY - 32,
        opacity: 1,
        scale: 1,
        textContent: "👆",
      });

      await gsap.timeline()
        // point at the chip
        .to(hand, { scale: 1.2, duration: 0.15, ease: "back.out(2)" })
        // fly to plate
        .to(hand, { x: endX, y: endY - 24, duration: 0.4, ease: "power2.out" })
        // drop ingredient bounce
        .to(hand, { y: endY, scale: 0.85, duration: 0.12, ease: "power1.in" })
        .to(hand, { y: endY - 12, scale: 1, duration: 0.18, ease: "back.out(3)" })
        // retreat
        .to(hand, { x: startX, y: startY - 32, opacity: 0, duration: 0.35, ease: "power2.in" });

      gsap.set(hand, { display: "none", opacity: 1 });
    } catch {
      // silent — animation optional
    }
  }, []);

  /** Animate hand removing ingredient from plate */
  const animateRemove = useCallback(async (chipEl: HTMLButtonElement) => {
    const hand = handRef.current;
    const plate = plateRef.current;
    if (!hand || !plate) return;

    const plateRect = plate.getBoundingClientRect();
    const chipRect = chipEl.getBoundingClientRect();

    const grabX = plateRect.left + plateRect.width / 2;
    const grabY = plateRect.top + plateRect.height / 2;
    const retX = chipRect.left + chipRect.width / 2;
    const retY = chipRect.top + chipRect.height / 2;

    try {
      const { gsap } = await import("gsap");

      gsap.set(hand, {
        display: "block",
        x: retX,
        y: retY - 32,
        opacity: 1,
        scale: 1,
        textContent: "✋",
      });

      await gsap.timeline()
        // move to plate
        .to(hand, { x: grabX, y: grabY - 20, duration: 0.35, ease: "power2.out" })
        // grab squeeze
        .to(hand, { scale: 0.82, duration: 0.1, ease: "power1.in" })
        // lift up
        .to(hand, { y: grabY - 50, scale: 1.1, duration: 0.18, ease: "back.out(2)" })
        // retreat back to chip
        .to(hand, { x: retX, y: retY - 32, opacity: 0, duration: 0.38, ease: "power2.in" });

      gsap.set(hand, { display: "none", opacity: 1 });
    } catch {
      // silent
    }
  }, []);

  const handleToggle = useCallback(
    (id: string) => {
      const ing = ingredients.find((i) => i.id === id);
      if (!ing) return;

      const chipEl = chipRefs.current.get(id);
      const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!ing.included) {
        // turning ON → add to plate
        setIngredients((prev) => prev.map((i) => (i.id === id ? { ...i, included: true } : i)));
        if (!reduced && chipEl) void animateAdd(chipEl, ing.emoji);
      } else {
        // turning OFF → remove from plate
        setIngredients((prev) => prev.map((i) => (i.id === id ? { ...i, included: false } : i)));
        if (!reduced && chipEl) void animateRemove(chipEl);
      }
    },
    [ingredients, animateAdd, animateRemove],
  );

  const note = getCustomizationNote();
  const isDefaultState = note === "";

  return (
    <section className="mt-10 rounded-[2rem] border border-gold/30 bg-laam-cream/60 p-6 shadow-[var(--shadow-card)]">
      {/* hand overlay — fixed so it can fly across the viewport */}
      <span
        ref={handRef}
        aria-hidden
        className="pointer-events-none fixed z-50 hidden select-none text-3xl"
        style={{ top: 0, left: 0 }}
      />

      <p className="eyebrow">{productName}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Customize Your Order</h2>
      <p className="mt-1 text-xs text-ink/55">
        Toggle ingredients on or off. Customizations are added as a note to the kitchen.
      </p>

      {/* plate */}
      <div className="mt-5 flex justify-center" ref={plateRef}>
        <Plate activeEmojis={activeEmojis} />
      </div>

      {/* ingredient chips */}
      <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-3">
        {ingredients.map((ing) => (
          <button
            key={ing.id}
            ref={(el) => {
              if (el) chipRefs.current.set(ing.id, el);
              else chipRefs.current.delete(ing.id);
            }}
            type="button"
            onClick={() => handleToggle(ing.id)}
            aria-pressed={ing.included}
            className={
              [
                "flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-200",
                ing.included
                  ? "border-navy bg-navy text-laam-cream shadow-[0_4px_12px_-4px_rgba(26,41,72,0.35)]"
                  : "border-ink/15 bg-white/60 text-ink/55 hover:border-ink/30",
              ].join(" ")
            }
          >
            <span className="text-base leading-none" aria-hidden>{ing.emoji}</span>
            <span className="truncate">{ing.label}</span>
          </button>
        ))}
      </div>

      {/* customization note */}
      {!isDefaultState ? (
        <div className="mt-5 rounded-xl border border-gold/35 bg-laam-sand/20 px-4 py-3 text-sm">
          <p className="text-[11px] font-bold uppercase tracking-widest text-ink/50">Kitchen note</p>
          <p className="mt-1 font-semibold text-ink">{note}</p>
          <p className="mt-1 text-xs text-ink/50">Copy this into the notes field when you check out.</p>
        </div>
      ) : (
        <p className="mt-4 text-center text-xs text-ink/40">Default preparation · toggle items above to customise</p>
      )}
    </section>
  );
}
