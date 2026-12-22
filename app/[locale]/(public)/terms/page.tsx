import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";

const sections = [
  {
    h: "The loyalty club",
    p: "Membership is free and personal. One account per mobile number. Stamps and points have no cash value and cannot be transferred, except through our official referral programme.",
  },
  {
    h: "Earning",
    p: "One stamp and the configured points are awarded per verified paid visit. Purchases are verified by our staff at the counter. Refunded orders reverse the associated stamps, points and rewards.",
  },
  {
    h: "Rewards",
    p: "Ten stamps automatically issue one free classic bread reward. Points may be redeemed against the rewards shown in your account. Rewards expire 90 days after issue. A reward can be used once, on a single order, subject to the conditions shown on the reward.",
  },
  {
    h: "Coupons and offers",
    p: "Coupons are valid until the stated date, may require a minimum spend, and are limited to the stated number of uses. One coupon per order unless stated otherwise. Coupons cannot be exchanged for cash.",
  },
  {
    h: "Online orders and payment",
    p: "Pickup orders are prepared during opening hours. Delivery is available within our stated zone for a fee, free above the published threshold. Juice payments are processed by our payment provider; sandbox payments during testing do not move real money.",
  },
  {
    h: "Fair use",
    p: "We may suspend or close an account involved in fraud, abuse of promotions, or sharing of personal QR codes. We may amend the programme with reasonable notice; accrued rewards remain valid for their stated period.",
  },
  {
    h: "Contact",
    p: "Questions about these terms? Write to loaijaffar@yahoo.com or visit us at Plaine Verte, Port Louis.",
  },
];

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="min-h-screen bg-navy">
      <section className="container-page max-w-3xl pb-20 pt-28 lg:pt-32">
        <p className="eyebrow lite-rise">Legal</p>
        <h1 className="lite-rise mt-3 font-poster text-4xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-laam-cream sm:text-5xl">
          Terms &amp; conditions
        </h1>
        <p className="lite-rise mt-3 text-sm text-laam-cream/55">Last updated: December 2026</p>
        <div className="mt-10 space-y-8">
          {sections.map((section, index) => (
            <div key={section.h} data-reveal className="border-t border-laam-sand/15 pt-6">
              <h2 className="font-poster text-xl font-extrabold uppercase tracking-[0.03em] text-laam-cream">
                {index + 1}. {section.h}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-laam-cream/70">{section.p}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
