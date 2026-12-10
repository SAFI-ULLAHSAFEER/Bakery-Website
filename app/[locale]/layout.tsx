import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Fraunces, Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import "../globals.css";
import { isLocale, dirFor, locales } from "@/lib/i18n";
import { PwaRegister } from "@/components/pwa-register";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Bab-AlYemen — Shawarma & Bakery, Port Louis",
    template: "%s · Bab-AlYemen",
  },
  description:
    "Yemeni shawarma, stone-oven khubz, cakes and coffee in Plaine Verte, Port Louis. Join the digital loyalty club — one stamp and one point on every visit.",
  openGraph: {
    title: "Bab-AlYemen — Shawarma & Bakery",
    description: "Fresh shawarma, bakery and coffee in Port Louis. Earn stamps and points on every visit.",
    images: ["/brand/hero.png"],
    type: "website",
  },
  icons: {
    icon: [
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/brand/icon-512.png",
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Bab-Alyemen" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#FAF5EC",
  width: "device-width",
  initialScale: 1,
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} dir={dirFor(locale)} className={`${inter.variable} ${fraunces.variable} ${plexArabic.variable}`}>
      <body className="bg-cream text-ink">{children}<PwaRegister /></body>
    </html>
  );
}
