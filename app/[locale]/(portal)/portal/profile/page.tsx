import { notFound, redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { ProfileClient } from "./profile-client";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const customer = await getCurrentCustomer();
  if (!customer) redirect(`/${locale}/login`);
  const dict = getDictionary(locale);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">{dict.portal.profile}</h1>
        <p className="mt-1 text-sm text-ink/50">
          {customer.mobile} · {dict.portal.points}: {customer.pointsBalance}
        </p>
      </div>
      <ProfileClient
        locale={locale}
        dict={dict.portal}
        initial={{
          name: customer.name,
          email: customer.email ?? "",
          mobile: customer.mobile,
          birthDate: customer.birthDate ? customer.birthDate.toISOString().slice(0, 10) : "",
          referralCode: customer.referralCode,
        }}
      />
    </div>
  );
}
