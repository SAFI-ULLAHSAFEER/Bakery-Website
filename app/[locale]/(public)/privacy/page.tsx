import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";

const sections = [
  {
    h: "Who we are",
    p: "Shawarma LAAM, Plaine Verte, Port Louis, Mauritius, operates this website and loyalty programme.",
  },
  {
    h: "What we collect",
    p: "Your name, mobile number, optional email and birthday, purchase history, loyalty activity and marketing consent. Payment card data is never stored by us; card payments are processed by our payment provider.",
  },
  {
    h: "Why we use it",
    p: "To run your loyalty card, process orders, issue rewards, prevent fraud, send service messages, and — only with your consent — send offers by WhatsApp, SMS or email.",
  },
  {
    h: "Legal basis and retention",
    p: "We process data to perform our contract with you, with your consent for marketing, and for our legitimate interest in preventing fraud. Loyalty records are kept for 24 months after your last activity. You can withdraw marketing consent at any time in your account.",
  },
  {
    h: "Sharing",
    p: "Data is shared only with service providers who help us operate the platform (hosting, payment, messaging) under contract, and with authorities where the law requires it. We do not sell personal data.",
  },
  {
    h: "Your rights",
    p: "Under the Mauritian Data Protection Act 2017 you may access, correct, erase or restrict processing of your data, object to marketing, and request portability. Contact us at loaijaffar@yahoo.com to exercise these rights.",
  },
  {
    h: "Cookies",
    p: "We use essential cookies to keep you signed in and remember your language. No advertising trackers are used.",
  },
];

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="min-h-screen bg-navy">
      <section className="container-page max-w-3xl pb-20 pt-28 lg:pt-32">
        <p className="eyebrow lite-rise">Legal</p>
        <h1 className="lite-rise mt-3 font-poster text-4xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-laam-cream sm:text-5xl">
          Privacy policy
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
