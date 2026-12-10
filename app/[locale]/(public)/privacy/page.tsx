import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";

const sections = [
  {
    h: "Who we are",
    p: "Shawarma Bab-AlYemen, Plaine Verte, Port Louis, Mauritius, operates this website and loyalty programme.",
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
    <section className="container-page max-w-3xl py-14 lg:py-20">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-3 font-display text-4xl font-semibold">Privacy policy</h1>
      <p className="mt-3 text-sm text-ink/50">Last updated: December 2026</p>
      <div className="mt-10 space-y-8">
        {sections.map((section, index) => (
          <div key={section.h}>
            <h2 className="font-display text-xl font-semibold">{index + 1}. {section.h}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/65">{section.p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
