"use client";

import { useActionState } from "react";
import { loginAction, type AuthState } from "@/app/actions/auth";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Dictionary } from "@/lib/i18n";

export function LoginForm({ locale, dict, next }: { locale: string; dict: Dictionary["auth"]; next?: string }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <FormMessage error={state.error} />
      <Field label={dict.mobile} htmlFor="identifier" hint={dict.orEmail}>
        <Input id="identifier" name="identifier" autoComplete="username" required placeholder="5712 3456" />
      </Field>
      <Field label={dict.password} htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <SubmitButton pending={pending} size="lg" className="w-full">
        {dict.submit}
      </SubmitButton>
    </form>
  );
}
