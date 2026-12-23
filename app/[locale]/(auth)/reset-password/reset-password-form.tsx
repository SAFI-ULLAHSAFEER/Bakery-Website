"use client";

import { useActionState, useState } from "react";
import { resetPasswordAction, type AuthState } from "@/app/actions/auth";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Dictionary } from "@/lib/i18n";

export function ResetPasswordForm({ locale, dict, token }: { locale: string; dict: Dictionary["auth"]; token: string }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(resetPasswordAction, {});
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="token" value={token} />
      <FormMessage error={state.error} />
      <Field label={dict.password} htmlFor="password" hint={dict.passwordHint}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {password.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
            {[
              { label: dict.pwLength, ok: password.length >= 10 },
              { label: dict.pwLetter, ok: /[a-zA-Z]/.test(password) },
              { label: dict.pwNumber, ok: /[0-9]/.test(password) },
            ].map((r) => (
              <li key={r.label} className={`flex items-center gap-1.5 ${r.ok ? "text-olive" : "text-ink/50"}`}>
                <span>{r.ok ? "✓" : "○"}</span> {r.label}
              </li>
            ))}
          </ul>
        )}
      </Field>
      <Field label={dict.confirmPassword} htmlFor="confirmPassword">
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={10} />
      </Field>
      <SubmitButton pending={pending} variant="cta" size="lg" className="w-full">
        {dict.resetSubmit}
      </SubmitButton>
    </form>
  );
}
