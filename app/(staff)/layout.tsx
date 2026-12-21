import type { ReactNode } from "react";
import { Inter, Fraunces } from "next/font/google";
import "../globals.css";
import { SkipLink } from "@/components/site/skip-link";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

export const metadata = {
  title: "Staff · Bab-AlYemen",
  robots: { index: false, follow: false },
};

export default function StaffRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh bg-cream text-ink"><SkipLink />{children}</body>
    </html>
  );
}
