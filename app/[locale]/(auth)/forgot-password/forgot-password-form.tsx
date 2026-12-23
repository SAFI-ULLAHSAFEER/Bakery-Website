"use client";

import { useEffect, useActionState } from "react";
import Link from "next/link";
import { requestPasswordResetAction, type AuthState } from "@/app/actions/auth";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Dictionary } from "@/lib/i18n";
import { scrollToTop } from "@/lib/lenis-store";

export function ForgotPasswordForm({ locale, dict }: { locale: string; dict: Dictionary["auth"] }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(requestPasswordResetAction, {});

  useEffect(() => {
    if (state.success) scrollToTop();
  }, [state.success]);

  if (state.success) {
    return (
      <div className="space-y-4">
        <FormMessage success={state.success} />
        <Link
          href={`/${locale}/login`}
          className="block w-full rounded-full border border-navy/15 px-5 py-3 text-center text-sm font-semibold text-navy transition hover:bg-white/60"
        >
          {dict.backToLogin}
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <FormMessage error={state.error} />
      <Field label={dict.emailOnly} htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </Field>
      <SubmitButton pending={pending} variant="cta" size="lg" className="w-full">
        {dict.forgotSubmit}
      </SubmitButton>
    </form>
  );
}
