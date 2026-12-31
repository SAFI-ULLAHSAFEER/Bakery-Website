"use client";

import { useActionState } from "react";
import { advanceKitchenAction } from "@/app/actions/kitchen";
import { buttonClass } from "@/components/ui/button";

export function KitchenAdvance({ orderId, label, force = false }: { orderId: string; label: string; force?: boolean }) {
  const [state, formAction, pending] = useActionState(advanceKitchenAction, {});

  return (
    <div className="mt-3">
      {state.error ? (
        <p role="alert" className="mb-2 rounded-lg bg-red-50 px-2 py-1.5 text-xs text-red-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="mb-2 rounded-lg bg-olive/10 px-2 py-1.5 text-xs text-olive">{state.success}</p>
      ) : null}
      <form action={formAction}>
        <input type="hidden" name="orderId" value={orderId} />
        {force ? <input type="hidden" name="force" value="1" /> : null}
        <button type="submit" disabled={pending} className={buttonClass(force ? "outline" : "primary", "sm", "w-full")}>
          {pending ? "Working…" : force ? "Start now anyway" : label}
        </button>
      </form>
    </div>
  );
}
