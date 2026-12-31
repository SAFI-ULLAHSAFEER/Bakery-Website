"use client";

import { useActionState } from "react";
import { XCircle } from "lucide-react";
import { cancelKitchenOrderAction } from "@/app/actions/kitchen";

export function KitchenCancelOrder({ orderId, orderNo }: { orderId: string; orderNo: string }) {
  const [state, formAction, pending] = useActionState(cancelKitchenOrderAction, {});

  return (
    <form
      action={formAction}
      className="mt-2"
      onSubmit={(event) => {
        if (pending) {
          event.preventDefault();
          return;
        }
        if (
          !window.confirm(
            `Cancel order ${orderNo}? It will be removed from the kitchen, marked CANCELLED, and shown as cancelled in reports. Loyalty earned on it will be reversed.`
          )
        ) {
          event.preventDefault();
        }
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
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-pomegranate/30 bg-white px-4 py-2 text-xs font-semibold text-pomegranate transition hover:bg-pomegranate/5 disabled:opacity-60"
      >
        <XCircle className="h-3.5 w-3.5" /> {pending ? "Cancelling…" : "Cancel order"}
      </button>
    </form>
  );
}
