"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { CART_EVENT, cartCount, readCart } from "@/lib/cart-client";

export function CartCount({ locale, label }: { locale: string; label: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => setCount(cartCount(readCart()));
    update();
    window.addEventListener(CART_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CART_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return (
    <Link
      data-cart-target
      href={`/${locale}/order`}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white/70 text-ink transition hover:bg-white"
      aria-label={label}
    >
      <ShoppingBag className="h-4.5 w-4.5" />
      {count > 0 ? (
        <span
          key={count}
          className="animate-pop absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-pomegranate px-1 text-[11px] font-bold text-cream"
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
