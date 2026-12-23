"use client";

/**
 * Client-side wrappers for all animation/motion components used in the
 * public layout. `ssr: false` is only valid inside Client Components.
 * This file is the client boundary — layout.tsx (Server Component) imports
 * from here instead of calling next/dynamic directly.
 */
import dynamic from "next/dynamic";

export const MotionEffectsClient = dynamic(
  () => import("@/components/site/motion-effects").then(m => ({ default: m.MotionEffects })),
  { ssr: false }
);

export const EditorialMotionClient = dynamic(
  () => import("@/components/site/editorial-motion").then(m => ({ default: m.EditorialMotion })),
  { ssr: false }
);

export const PageSignaturesClient = dynamic(
  () => import("@/components/site/page-signatures").then(m => ({ default: m.PageSignatures })),
  { ssr: false }
);

export const SmoothScrollClient = dynamic(
  () => import("@/components/site/smooth-scroll").then(m => ({ default: m.SmoothScroll })),
  { ssr: false }
);

export const CustomCursorClient = dynamic(
  () => import("@/components/site/custom-cursor").then(m => ({ default: m.CustomCursor })),
  { ssr: false }
);

export const SiteIntroClient = dynamic(
  () => import("@/components/site/site-intro").then(m => ({ default: m.SiteIntro })),
  { ssr: false }
);

export const PageCurtainClient = dynamic(
  () => import("@/components/site/page-curtain").then(m => ({ default: m.PageCurtain })),
  { ssr: false }
);

export const BgScene3DClient = dynamic(
  () => import("@/components/site/bg-scene-3d").then(m => ({ default: m.BgScene3D })),
  { ssr: false }
);

export const AuthScene3DClient = dynamic(
  () => import("@/components/site/auth-scene-3d").then(m => ({ default: m.AuthScene3D })),
  { ssr: false }
);

export const RichMotionClient = dynamic(
  () => import("@/components/site/rich-motion").then(m => ({ default: m.RichMotion })),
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

export const BgParticlesClient = dynamic(
  () => import("@/components/site/bg-particles").then(m => ({ default: m.BgParticles })),
  { ssr: false }
);

export const BgLiveClient = dynamic(
  () => import("@/components/site/bg-live").then(m => ({ default: m.BgLive })),
  { ssr: false }
);

export const SectionBgAnimatorClient = dynamic(
  () => import("@/components/site/section-bg-animator").then(m => ({ default: m.SectionBgAnimator })),
  { ssr: false }
);

export const LiveKitchenMotionClient = dynamic(
  () => import("@/components/site/live-kitchen-motion").then(m => ({ default: m.LiveKitchenMotion })),
  { ssr: false }
);
