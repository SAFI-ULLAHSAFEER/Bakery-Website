import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { getLoyaltySettings, getPlatformModes } from "@/lib/settings";
import { Field, Input } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { saveSettingsAction } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/action-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Settings · Admin" };

export default async function AdminSettingsPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "settings.manage")) redirect("/admin");

  const [settings, modes] = await Promise.all([getLoyaltySettings(), getPlatformModes()]);
  const numbers: Array<[keyof typeof settings, string, string]> = [
    ["stampsRequired", "Stamps for free reward", "Reward issues automatically when the balance reaches this."],
    ["pointsPerVisit", "Points per visit", "Amount-independent points awarded per paid order."],
    ["rewardValidityDays", "Reward validity (days)", "Default 90 days."],
    ["welcomeDiscountPct", "Welcome discount (%)", "Issued once at signup; valid 7 days and first order only."],
    ["birthdayDiscountPct", "Birthday discount (%)", "Issued by the daily birthday cron."],
    ["referralPoints", "Referral bonus points", "Awarded when a referred friend's first order is paid."],
    ["pointsExpiryDays", "Points expiry (days)", "Applied to new points lots."],
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Configuration</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Settings</h1>
        <p className="text-sm text-ink/65">Loyalty behaviour and integration modes.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge tone={modes.payment === "LIVE" ? "olive" : "gold"}>Payments: {modes.payment}</Badge>
        <Badge tone={modes.messaging === "LIVE" ? "olive" : "gold"}>Messaging: {modes.messaging}</Badge>
        <Badge tone="outline">Timezone: Indian/Mauritius (UTC+4)</Badge>
      </div>

      <ActionForm action={saveSettingsAction} submitLabel="Save loyalty settings" className="max-w-3xl rounded-2xl border border-ink/10 bg-white/70 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {numbers.map(([key, label, hint]) => (
            <Field key={key} label={label} hint={hint} htmlFor={key}>
              <Input id={key} name={key} type="number" min="0" step="1" defaultValue={String(settings[key])} />
            </Field>
          ))}
          <Field label="Free reward SKU" hint="Product unlocked by a full stamp card" htmlFor="freeRewardSku">
            <Input id="freeRewardSku" name="freeRewardSku" defaultValue={settings.freeRewardSku} />
          </Field>
        </div>
        <p className="mt-4 rounded-xl bg-cream/70 p-3 text-xs leading-relaxed text-ink/65">
          Changing these values affects future awards only. Existing rewards keep the validity they were issued with.
          Live provider credentials are read from environment variables and never stored in the database.
        </p>
      </ActionForm>
    </div>
  );
}
