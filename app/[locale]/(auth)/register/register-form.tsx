"use client";

import { useActionState, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { registerAction, type AuthState } from "@/app/actions/auth";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { getDeviceFingerprint } from "@/lib/device-fingerprint";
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
  const [password, setPassword] = useState("");
  const [deviceFp, setDeviceFp] = useState("");

  useEffect(() => {
    let active = true;
    getDeviceFingerprint().then((value) => {
      if (active && value) setDeviceFp(value);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <form action={formAction} className="space-y-3.5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="deviceFp" value={deviceFp} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <FormMessage error={state.error} />
      <Field label={dict.name} htmlFor="name">
        <Input id="name" name="name" autoComplete="name" required minLength={2} placeholder="Ahmed Khan" />
      </Field>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field label={dict.mobile} htmlFor="mobile" hint={dict.mobileHint}>
          <Input id="mobile" name="mobile" type="tel" autoComplete="tel" required placeholder="5712 3456" />
        </Field>
        <Field label={dict.emailOptional} htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" />
        </Field>
      </div>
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
      <details open={Boolean(defaultReferral)} className="group rounded-2xl border border-navy/10 bg-white/60">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-semibold text-navy/75 transition-colors hover:text-navy [&::-webkit-details-marker]:hidden">
          {dict.optionalMore}
          <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="grid gap-3.5 px-4 pb-4 sm:grid-cols-2">
          <Field label={dict.birthDate} htmlFor="birthDate">
            <Input id="birthDate" name="birthDate" type="date" />
          </Field>
          <Field label={dict.referral} htmlFor="referral">
            <Input id="referral" name="referral" defaultValue={defaultReferral} placeholder="SBA-XXXX" />
          </Field>
        </div>
      </details>
      <div className="space-y-2 rounded-2xl border border-navy/10 bg-white/70 p-3.5">
        <label className="flex items-start gap-3 text-xs leading-relaxed text-navy/70">
          <input type="checkbox" name="consentTerms" required className="mt-0.5 h-4 w-4 rounded border-navy/20 accent-pomegranate" />
          <span>
            I agree to the{" "}
            <a href={`/${locale}/terms`} target="_blank" rel="noopener noreferrer" className="font-semibold text-pomegranate hover:underline">Terms &amp; Conditions</a>
            {" "}and{" "}
            <a href={`/${locale}/privacy`} target="_blank" rel="noopener noreferrer" className="font-semibold text-pomegranate hover:underline">Privacy Policy</a>
          </span>
        </label>
        <label className="flex items-start gap-3 text-xs leading-relaxed text-navy/70">
          <input type="checkbox" name="consentMarketing" className="mt-0.5 h-4 w-4 rounded border-navy/20 accent-pomegranate" />
          <span>{dict.consentMarketing}</span>
        </label>
      </div>
      <SubmitButton pending={pending} variant="cta" size="lg" className="w-full">
        {dict.createAccount}
      </SubmitButton>
    </form>
  );
}
