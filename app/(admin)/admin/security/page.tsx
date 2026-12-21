import { redirect } from "next/navigation";
import type { Metadata } from "next";
import QRCode from "qrcode";
import { ShieldCheck, ShieldOff } from "lucide-react";
import { getCurrentStaff } from "@/lib/auth/session";
import { totpUri } from "@/lib/auth/totp";
import { Badge } from "@/components/ui/badge";
import { Field, Input } from "@/components/ui/field";
import { ActionForm } from "@/components/admin/action-form";
import { SubmitButton } from "@/components/ui/submit-button";
import { disableTotpAction, enableTotpAction, startTotpSetupAction } from "@/app/actions/security";
import { formatDateTime } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Security · Admin" };

export default async function AdminSecurityPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (staff.role !== "OWNER") redirect("/admin");

  const enabled = Boolean(staff.totpEnabledAt && staff.totpSecret);
  const pending = Boolean(staff.totpSecret && !staff.totpEnabledAt);
  const setupImage = pending && staff.totpSecret
    ? await QRCode.toDataURL(totpUri(staff.totpSecret, staff.email), { width: 232, margin: 1 })
    : null;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <p className="eyebrow">Account protection</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Security &amp; two-factor authentication</h1>
        <p className="mt-1 text-sm text-ink/65">
          Add a second step to owner sign-in. Even if someone learns the password, they cannot sign in without the code from your phone.
        </p>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {enabled ? <ShieldCheck className="h-5 w-5 text-olive" /> : <ShieldOff className="h-5 w-5 text-ink/65" />}
            <div>
              <p className="font-display text-lg font-semibold">Authenticator app</p>
              <p className="text-xs text-ink/60">
                {enabled
                  ? `Active since ${formatDateTime(staff.totpEnabledAt!)}`
                  : "Not active — your account is protected by password only."}
              </p>
            </div>
          </div>
          <Badge tone={enabled ? "olive" : "outline"}>{enabled ? "ON" : "OFF"}</Badge>
        </div>

        {enabled ? (
          <div className="mt-5 border-t border-ink/10 pt-5">
            <p className="text-sm font-semibold">Turn off two-factor</p>
            <p className="mt-1 text-xs text-ink/60">Enter your password and the current code to confirm.</p>
            <ActionForm action={disableTotpAction} submitLabel="Turn off 2FA" variant="danger" className="mt-3 space-y-3">
              <Field label="Password" htmlFor="disable-password">
                <Input id="disable-password" name="password" type="password" autoComplete="current-password" required />
              </Field>
              <Field label="6-digit code" htmlFor="disable-code">
                <Input id="disable-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" required />
              </Field>
            </ActionForm>
          </div>
        ) : pending && setupImage ? (
          <div className="mt-5 grid gap-5 border-t border-ink/10 pt-5 sm:grid-cols-[auto_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setupImage} alt="Authenticator setup QR code" className="h-[232px] w-[232px] rounded-xl border border-ink/10 bg-white p-2" />
            <div>
              <p className="text-sm font-semibold">1. Scan this QR code</p>
              <p className="mt-1 text-xs text-ink/65">
                Use Google Authenticator, Microsoft Authenticator, 1Password or any TOTP app. Can&apos;t scan? Enter this key manually:
              </p>
              <p className="mt-2 break-all rounded-lg bg-cream px-3 py-2 font-mono text-[11px]">{staff.totpSecret}</p>
              <p className="mt-4 text-sm font-semibold">2. Confirm with a code</p>
              <ActionForm action={enableTotpAction} submitLabel="Activate 2FA" className="mt-2 space-y-3">
                <Field label="6-digit code" htmlFor="enable-code">
                  <Input id="enable-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" required />
                </Field>
              </ActionForm>
            </div>
          </div>
        ) : (
          <form action={startTotpSetupAction} className="mt-5 border-t border-ink/10 pt-5">
            <p className="mb-3 text-xs text-ink/65">You will need an authenticator app on your phone.</p>
            <SubmitButton size="sm" variant="secondary">Set up two-factor</SubmitButton>
          </form>
        )}
      </div>

      <div className="rounded-2xl border border-dashed border-ink/15 bg-white/50 p-4 text-xs leading-relaxed text-ink/65">
        <p className="font-semibold text-ink/60">Good practice</p>
        <p className="mt-1">
          Keep the authenticator app on a device only you control. If you change phones, turn 2FA off here first (password + code required), then set it up again.
        </p>
      </div>
    </div>
  );
}
