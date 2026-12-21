"use client";

import { useActionState } from "react";
import { updateProfileAction, changePasswordAction, type ProfileState } from "@/app/actions/customer";
import { SubmitButton } from "@/components/ui/submit-button";
import { Field, FormMessage, Input, Select } from "@/components/ui/field";
import type { Dictionary } from "@/lib/i18n";

export function ProfileClient({
  locale,
  dict,
  initial,
}: {
  locale: string;
  dict: Dictionary["portal"];
  initial: { name: string; email: string; mobile: string; birthDate: string; referralCode: string };
}) {
  const [profileState, profileAction, profilePending] = useActionState<ProfileState, FormData>(updateProfileAction, {});
  const [passwordState, passwordAction, passwordPending] = useActionState<ProfileState, FormData>(changePasswordAction, {});

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <form action={profileAction} className="space-y-4 rounded-2xl border border-ink/10 bg-white/70 p-6 shadow-[var(--shadow-card)]">
        <h2 className="font-display text-lg font-semibold">{dict.profile}</h2>
        <FormMessage error={profileState.error} success={profileState.success} />
        <input type="hidden" name="locale" value={locale} />
        <Field label="Name" htmlFor="name">
          <Input id="name" name="name" defaultValue={initial.name} required />
        </Field>
        <Field label="Mobile" htmlFor="mobile">
          <Input id="mobile" name="mobile" defaultValue={initial.mobile} required />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" defaultValue={initial.email} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Birthday" htmlFor="birthDate">
            <Input id="birthDate" name="birthDate" type="date" defaultValue={initial.birthDate} />
          </Field>
          <Field label="Language" htmlFor="locale">
            <Select id="locale" name="locale" defaultValue={locale}>
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="ar">العربية</option>
            </Select>
          </Field>
        </div>
        <Field label="Referral code" htmlFor="referralCode">
          <Input id="referralCode" value={initial.referralCode} readOnly className="font-mono" />
        </Field>
        <SubmitButton pending={profilePending} size="md" className="w-full">
          {dict.saveProfile}
        </SubmitButton>
      </form>

      <form action={passwordAction} className="space-y-4 rounded-2xl border border-ink/10 bg-white/60 p-6">
        <h2 className="font-display text-lg font-semibold">Password</h2>
        <FormMessage error={passwordState.error} success={passwordState.success} />
        <Field label="Current password" htmlFor="currentPassword">
          <Input id="currentPassword" name="currentPassword" type="password" required autoComplete="current-password" />
        </Field>
        <Field label="New password" htmlFor="newPassword">
          <Input id="newPassword" name="newPassword" type="password" required minLength={10} autoComplete="new-password" />
        </Field>
        <Field label="Confirm new password" htmlFor="confirmPassword">
          <Input id="confirmPassword" name="confirmPassword" type="password" required minLength={10} autoComplete="new-password" />
        </Field>
        <SubmitButton pending={passwordPending} variant="secondary" size="md" className="w-full">
          {dict.saveProfile}
        </SubmitButton>
      </form>
    </div>
  );
}
