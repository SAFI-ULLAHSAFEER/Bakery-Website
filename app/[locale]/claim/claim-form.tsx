"use client";

import { useEffect, useActionState } from "react";
import { Gift } from "lucide-react";
import { claimOrderAction, type ClaimState } from "@/app/actions/claim";
import { ButtonLink } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { fill, type Dictionary } from "@/lib/i18n";
import { scrollToTop } from "@/lib/lenis-store";

export function ClaimForm({
  locale,
  orderId,
  token,
  dict,
}: {
  locale: string;
  orderId: string;
  token: string;
  dict: Dictionary["claim"];
}) {
  const [state, formAction, pending] = useActionState<ClaimState, FormData>(claimOrderAction, {});

  useEffect(() => {
    if (state.success) scrollToTop();
  }, [state.success]);

  if (state.success) {
    return (
      <div className="rounded-2xl border border-olive/30 bg-olive/5 p-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-olive/15 text-olive">
          <Gift className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-display text-2xl font-semibold">{dict.successTitle}</h2>
        <p className="mt-2 text-sm text-ink/70">
          {fill(dict.successText, { stamps: state.stampsEarned ?? 0, points: state.pointsEarned ?? 0 })}
        </p>
        <p className="mt-1 text-sm font-semibold text-ink/80">
          {fill(dict.successBalance, { stamps: state.stampsBalance ?? 0, points: state.pointsBalance ?? 0 })}
        </p>
        {state.rewardCode ? (
          <p className="mt-3 rounded-xl bg-saffron/20 px-4 py-2 font-mono text-sm font-bold text-[#7a530c]">
            {state.rewardCode}
          </p>
        ) : null}
        {state.rewardCode ? <p className="mt-2 text-xs text-ink/60">{dict.rewardReady}</p> : null}
        <ButtonLink href={`/${locale}/portal`} variant="primary" size="md" className="mt-5 w-full">
          {dict.goPortal}
        </ButtonLink>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="token" value={token} />
      <FormMessage error={state.error} />
      <SubmitButton pending={pending} size="lg" className="w-full">
        {dict.collect}
      </SubmitButton>
    </form>
  );
}
