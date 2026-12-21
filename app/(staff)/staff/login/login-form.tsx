"use client";

import { useActionState } from "react";
import { staffLoginAction, type AuthState } from "@/app/actions/auth";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export function StaffLoginForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(staffLoginAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <FormMessage error={state.error} />
      <Field label="Staff email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="username" required placeholder="owner@babalyemen.mu" />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Field label="Authenticator code (only if 2FA is on)" htmlFor="code">
        <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" placeholder="123 456" />
      </Field>
      <SubmitButton pending={pending} size="lg" variant="secondary" className="w-full">
        Sign in to POS
      </SubmitButton>
    </form>
  );
}
