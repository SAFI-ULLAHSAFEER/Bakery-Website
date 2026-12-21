"use client";

import { useActionState } from "react";
import { registerAction, type AuthState } from "@/app/actions/auth";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Dictionary } from "@/lib/i18n";

export function RegisterForm({
  locale,
  dict,
  defaultReferral,
  next,
}: {
  locale: string;
  dict: Dictionary["auth"];
  defaultReferral?: string;
  next?: string;
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(registerAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <FormMessage error={state.error} />
      <Field label={dict.name} htmlFor="name">
        <Input id="name" name="name" autoComplete="name" required minLength={2} placeholder="Ahmed Khan" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={dict.mobile} htmlFor="mobile" hint={dict.mobileHint}>
          <Input id="mobile" name="mobile" type="tel" autoComplete="tel" required placeholder="5712 3456" />
        </Field>
        <Field label={dict.birthDate} htmlFor="birthDate">
          <Input id="birthDate" name="birthDate" type="date" />
        </Field>
      </div>
      <Field label={dict.email} htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={dict.password} htmlFor="password" hint={dict.passwordHint}>
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} />
        </Field>
        <Field label={dict.referral} htmlFor="referral">
          <Input id="referral" name="referral" defaultValue={defaultReferral} placeholder="SBA-XXXX" />
        </Field>
      </div>
      <div className="space-y-2 rounded-2xl border border-ink/10 bg-cream/60 p-4">
        <label className="flex items-start gap-3 text-xs leading-relaxed text-ink/65">
          <input type="checkbox" name="consentTerms" required className="mt-0.5 h-4 w-4 rounded border-ink/20 accent-pomegranate" />
          <span>{dict.consentTerms}</span>
        </label>
        <label className="flex items-start gap-3 text-xs leading-relaxed text-ink/65">
          <input type="checkbox" name="consentMarketing" className="mt-0.5 h-4 w-4 rounded border-ink/20 accent-pomegranate" />
          <span>{dict.consentMarketing}</span>
        </label>
      </div>
      <SubmitButton pending={pending} size="lg" className="w-full">
        {dict.createAccount}
      </SubmitButton>
    </form>
  );
}
