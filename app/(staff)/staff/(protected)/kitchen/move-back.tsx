"use client";

import { useActionState } from "react";
import { Undo2 } from "lucide-react";
import { revertKitchenAction } from "@/app/actions/kitchen";

export function KitchenMoveBack({ orderId, toLabel }: { orderId: string; toLabel: string }) {
  const [state, formAction, pending] = useActionState(revertKitchenAction, {});

  return (
    <form
      action={formAction}
      className="mt-2"
      onSubmit={(event) => {
        if (pending) event.preventDefault();
      }}
    >
      <input type="hidden" name="orderId" value={orderId} />
      {state.error ? (
        <p role="alert" className="mt-2 rounded-lg bg-red-50 px-2 py-1.5 text-xs text-red-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="mt-2 rounded-lg bg-olive/10 px-2 py-1.5 text-xs text-olive">{state.success}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-white px-4 py-2 text-xs font-semibold text-ink/65 transition hover:bg-ink/5 disabled:opacity-60"
      >
        <Undo2 className="h-3.5 w-3.5" /> {pending ? "Moving back…" : `Move back to ${toLabel}`}
      </button>
    </form>
  );
}
