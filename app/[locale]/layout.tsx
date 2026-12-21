import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Barlow_Condensed, Fraunces, Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import "../globals.css";
import { isLocale, dirFor, locales } from "@/lib/i18n";
import { PwaRegister } from "@/components/pwa-register";
import { SkipLink } from "@/components/site/skip-link";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});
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
    default: "LAAM — Shawarma & Falafel, Port Louis",
    template: "%s · LAAM",
  },
  description:
    "Authentic Middle Eastern shawarma, crispy falafel, stone-oven khubz and karak tea in Plaine Verte, Port Louis.",
  openGraph: {
    title: "LAAM — Shawarma & Falafel",
    description: "Authentic Middle Eastern flavors, made fresh every day in Port Louis.",
    images: ["/brand/logo/laam-logo.jpg"],
    type: "website",
  },
  icons: {
    icon: [
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/brand/icon-512.png",
  },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "LAAM" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#1A2948",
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
    <html
      lang={locale}
      dir={dirFor(locale)}
      className={`${inter.variable} ${fraunces.variable} ${barlowCondensed.variable} ${plexArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-navy text-laam-cream">
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var d=document.documentElement;var skip=window.matchMedia("(prefers-reduced-motion: reduce)").matches||/(?:\\?|&)nointro(?:=|&|$)/.test(location.search);try{skip=skip||sessionStorage.getItem("laam_intro_v1")==="1";}catch(e){}if(skip)d.setAttribute("data-intro-skip","");}catch(e){document.documentElement.setAttribute("data-intro-skip","");}})();',
          }}
        />
        <SkipLink />
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
