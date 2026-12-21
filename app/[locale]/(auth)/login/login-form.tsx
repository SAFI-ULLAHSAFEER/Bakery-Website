"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { loginAction, type AuthState } from "@/app/actions/auth";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Dictionary } from "@/lib/i18n";

export function LoginForm({ locale, dict, next }: { locale: string; dict: Dictionary["auth"]; next?: string }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(loginAction, {});
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <FormMessage error={state.error} />
      <Field label={dict.mobile} htmlFor="identifier" hint={dict.orEmail}>
        <Input id="identifier" name="identifier" autoComplete="username" required placeholder="5712 3456" />
      </Field>
      <Field label={dict.password} htmlFor="password">
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className="pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-lg text-ink/50 hover:text-ink transition"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </Field>
      <div className="flex justify-end">
        <Link
          href={`/${locale}/forgot-password`}
          className="text-xs font-semibold text-pomegranate hover:underline"
        >
          Forgot password?
        </Link>
      </div>
      <SubmitButton pending={pending} size="lg" className="w-full">
        {dict.submit}
      </SubmitButton>
    </form>
  );
}
