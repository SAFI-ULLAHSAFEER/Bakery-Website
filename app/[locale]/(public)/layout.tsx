import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";

/*
 * Heavy client components are lazy-loaded with next/dynamic so they never
 * block the initial HTML parse or the LCP element.
 *
 * - MotionEffects / EditorialMotion / TopasMotion / PageSignatures:
 *     pure animation; nothing is visible without them → ssr: false, no skeleton
 * - SmoothScroll / CustomCursor: purely interactive enhancements
 * - SiteIntro: full-screen overlay — intentionally deferred
 * - PageCurtain: page-transition overlay, only needed after first navigation
 * - BgScene3D: Three.js canvas — heavy, deferred behind idle callback inside component
 */
const MotionEffects  = dynamic(() => import("@/components/site/motion-effects").then(m => ({ default: m.MotionEffects })),   { ssr: false });
const EditorialMotion = dynamic(() => import("@/components/site/editorial-motion").then(m => ({ default: m.EditorialMotion })), { ssr: false });
const TopasMotion    = dynamic(() => import("@/components/site/topas-motion").then(m => ({ default: m.TopasMotion })),        { ssr: false });
const PageSignatures = dynamic(() => import("@/components/site/page-signatures").then(m => ({ default: m.PageSignatures })),  { ssr: false });
const SmoothScroll   = dynamic(() => import("@/components/site/smooth-scroll").then(m => ({ default: m.SmoothScroll })),      { ssr: false });
const CustomCursor   = dynamic(() => import("@/components/site/custom-cursor").then(m => ({ default: m.CustomCursor })),      { ssr: false });
const SiteIntro      = dynamic(() => import("@/components/site/site-intro").then(m => ({ default: m.SiteIntro })),            { ssr: false });
const PageCurtain    = dynamic(() => import("@/components/site/page-curtain").then(m => ({ default: m.PageCurtain })),        { ssr: false });
const BgScene3D      = dynamic(() => import("@/components/site/bg-scene-3d").then(m => ({ default: m.BgScene3D })),           { ssr: false });

export default async function PublicLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const customer = await getCurrentCustomer();

  return (
    <div className="public-shell flex min-h-dvh flex-col">
      {/* BgScene3D is purely decorative — render last, never blocks LCP */}
      <BgScene3D />
      <MotionEffects />
      <EditorialMotion />
      <TopasMotion />
      <PageSignatures />
      <SmoothScroll />
      <CustomCursor />
      <SiteIntro
        steps={[
          dict.home.buildStep1,
          dict.home.buildStep2,
          dict.home.buildStep3,
          dict.home.buildStep4,
          dict.home.buildStep5,
          dict.home.buildStep6,
        ]}
        readyLabel={dict.home.buildReady}
        skipLabel={dict.intro.skip}
      />
      <PageCurtain />
      <SiteHeader locale={locale} dict={dict} customerName={customer?.name ?? null} />
      <main id="main-content" className="flex-1 pt-20 sm:pt-24">{children}</main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
