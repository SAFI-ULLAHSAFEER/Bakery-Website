"use client";

import { XCircle } from "lucide-react";
import { cancelKitchenOrderAction } from "@/app/actions/kitchen";

export function KitchenCancelOrder({ orderId, orderNo }: { orderId: string; orderNo: string }) {
  return (
    <form
      action={cancelKitchenOrderAction}
      className="mt-2"
      onSubmit={(event) => {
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
      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-pomegranate/30 bg-white px-4 py-2 text-xs font-semibold text-pomegranate transition hover:bg-pomegranate/5"
      >
        <XCircle className="h-3.5 w-3.5" /> Cancel order
      </button>
    </form>
  );
}
