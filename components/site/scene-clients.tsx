"use client";

/**
 * Client-side wrappers for all Three.js 3D scenes.
 * `ssr: false` is only valid inside Client Components — these wrappers
 * allow Server Components (page.tsx, footer.tsx) to use them safely.
 */
import dynamic from "next/dynamic";

export const HomeCinematicClient = dynamic(
  () => import("@/components/site/home-cinematic").then(m => ({ default: m.HomeCinematic })),
  { ssr: false }
);

export const ShawarmaStackClient = dynamic(
  () => import("@/components/site/shawarma-assembly").then(m => ({ default: m.ShawarmaStack })),
  { ssr: false }
);

export const HeroScene3DClient = dynamic(
  () => import("@/components/site/laam-3d").then(m => ({ default: m.HeroScene3D })),
  { ssr: false }
);

export const BuilderScene3DClient = dynamic(
  () => import("@/components/site/laam-3d").then(m => ({ default: m.BuilderScene3D })),
  { ssr: false }
);

export const DrinksScene3DClient = dynamic(
  () => import("@/components/site/laam-3d").then(m => ({ default: m.DrinksScene3D })),
  { ssr: false }
);

export const RainScene3DClient = dynamic(
  () => import("@/components/site/laam-3d").then(m => ({ default: m.RainScene3D })),
  { ssr: false }
);

export const FloatingIngredientsClient = dynamic(
  () => import("@/components/site/floating-ingredients").then(m => ({ default: m.FloatingIngredients })),
  { ssr: false }
);

export const ScrollIndicatorClient = dynamic(
  () => import("@/components/site/scroll-indicator").then(m => ({ default: m.ScrollIndicator })),
  { ssr: false }
);

export const OrderKitchenSceneClient = dynamic(
  () => import("@/components/site/order-kitchen-scene").then(m => ({ default: m.OrderKitchenScene })),
  { ssr: false }
);
