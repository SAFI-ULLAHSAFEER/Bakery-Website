import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/lib/i18n";
import { CustomerQr } from "./customer-qr";

export default async function QrPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-semibold">{dict.portal.qrTitle}</h1>
      <CustomerQr
        copy={{
          qrText: dict.portal.qrText,
          qrExpires: dict.portal.qrExpires,
          qrError: dict.portal.qrError,
          qrEyebrow: dict.portal.qrEyebrow,
        }}
      />
    </div>
  );
}
