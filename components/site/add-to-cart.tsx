"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { addToCart } from "@/lib/cart-client";
import { flyToCart } from "@/lib/fly-to-cart";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  product,
  label,
  variant = "primary",
  compact = false,
}: {
  product: { id: string; name: string; price: number; image?: string | null };
  label: string;
  variant?: "primary" | "outline" | "gold" | "secondary";
  compact?: boolean;
}) {
  const [added, setAdded] = useState(false);

  return (
    <button
      type="button"
      className={buttonClass(variant, compact ? "sm" : "md", cn("group", compact && "px-3"))}
      onClick={(event) => {
        addToCart(product);
        flyToCart({ image: product.image, source: event.currentTarget });
        window.dispatchEvent(new CustomEvent("laam:cart-change"));
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1400);
      }}
    >
      {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4 transition group-hover:rotate-90" />}
      <span>{added ? label : label}</span>
    </button>
  );
}
