"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useActionState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { placeOrderAction, type CheckoutState } from "@/app/actions/checkout";
import { cartTotal, clearCart, readCart, removeFromCart, setQuantity, type CartItem, CART_EVENT } from "@/lib/cart-client";
import { formatMoney } from "@/lib/money";
import { buttonClass } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/field";
import { StepGuide } from "@/components/ui/steps";
import { cn } from "@/lib/utils";

type RewardOption = { id: string; name: string; code: string };

export function OrderClient({
  locale,
  dict,
  customer,
  rewards,
  scheduleDays,
  timeSlots,
}: {
  locale: string;
  dict: {
    cartTitle: string; cartEmpty: string; browseMenu: string; checkout: string; yourName: string;
    yourMobile: string; pickup: string; delivery: string; address: string; notes: string;
    payment: string; payAtCounter: string; payJuice: string; placeOrder: string; confirmation: string;
    confirmationText: string; orderNo: string; whatsapp: string; continue: string; subtotal: string;
    discount: string; deliveryFee: string; total: string; coupon: string; apply: string; rewardSelect: string;
    loginHint: string; paid: string; scheduleFor: string; orderDate: string; pickTime: string;
    scheduledFor: string; scheduleHint: string; stepBasket: string; stepBasketHint: string;
    stepDetails: string; stepDetailsHint: string; stepConfirm: string; stepConfirmHint: string;
  };
  customer: { id: string; name: string; mobile: string; stampsBalance: number; pointsBalance: number } | null;
  rewards: RewardOption[];
  scheduleDays: { value: string; label: string }[];
  timeSlots: string[];
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [channel, setChannel] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [scheduled, setScheduled] = useState(false);
  const [scheduleDay, setScheduleDay] = useState(scheduleDays[0]?.value ?? "");
  const [scheduleTime, setScheduleTime] = useState("18:00");
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(placeOrderAction, {});
  const [idempotencyKey] = useState(() => (typeof crypto !== "undefined" ? crypto.randomUUID() : String(Date.now())));

  useEffect(() => {
    const sync = () => setItems(readCart());
    sync();
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (state.outcome) clearCart();
  }, [state.outcome]);

  const subtotal = useMemo(() => cartTotal(items), [items]);
  const deliveryFee = channel === "DELIVERY" ? 50 : 0;

  if (state.outcome) {
    const { outcome } = state;
    const text = encodeURIComponent(
      `Hello Bab-AlYemen! My online order ${outcome.orderNo} — total Rs ${outcome.total.toFixed(0)}. Name: ${customer?.name ?? ""}.`
    );
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] border border-ink/10 bg-white/70 p-8 text-center shadow-[var(--shadow-soft)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-olive/15 text-olive">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold">{dict.confirmation}</h1>
        <p className="mt-2 text-sm text-ink/55">{dict.confirmationText}</p>
        <div className="mt-6 rounded-2xl bg-cream/70 p-5 text-sm">
          <div className="flex justify-between">
            <span className="text-ink/50">{dict.orderNo}</span>
            <span className="font-mono font-bold">{outcome.orderNo}</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-ink/50">{dict.total}</span>
            <span className="font-bold">{formatMoney(outcome.total)}</span>
          </div>
          {outcome.scheduledFor ? (
            <div className="mt-2 flex justify-between">
              <span className="text-ink/50">{dict.scheduledFor}</span>
              <span className="font-semibold">
                {new Intl.DateTimeFormat(locale, {
                  timeZone: "Indian/Mauritius",
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(new Date(outcome.scheduledFor))}
              </span>
            </div>
          ) : null}
          {outcome.stampsEarned ? (
            <div className="mt-2 flex justify-between text-pomegranate">
              <span>Loyalty</span>
              <span className="font-semibold">+{outcome.stampsEarned} stamp · +{outcome.pointsEarned} pts</span>
            </div>
          ) : null}
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={`https://wa.me/23058123456?text=${text}`} target="_blank" rel="noreferrer" className={buttonClass("primary", "md")}>
            {dict.whatsapp}
          </a>
          <Link href={`/${locale}/menu`} className={buttonClass("outline", "md")}>
            {dict.continue}
          </Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-md rounded-[2rem] border border-dashed border-ink/15 bg-white/50 p-10 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-ink/20" />
        <h1 className="mt-4 font-display text-2xl font-semibold">{dict.cartTitle}</h1>
        <p className="mt-2 text-sm text-ink/50">{dict.cartEmpty}</p>
        <Link href={`/${locale}/menu`} className={buttonClass("primary", "md", "mt-6")}>
          {dict.browseMenu}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StepGuide
        steps={[
          { label: dict.stepBasket, hint: dict.stepBasketHint, done: true },
          { label: dict.stepDetails, hint: dict.stepDetailsHint },
          { label: dict.stepConfirm, hint: dict.stepConfirmHint },
        ]}
      />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-semibold">{dict.cartTitle}</h1>
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white/60 p-4">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{item.name}</p>
              <p className="mt-1 text-xs text-ink/50">{formatMoney(item.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity(item.id, item.quantity - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 hover:bg-white"
                aria-label="Decrease"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(item.id, item.quantity + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 hover:bg-white"
                aria-label="Increase"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="w-20 text-end text-sm font-bold">{formatMoney(item.price * item.quantity)}</p>
            <button type="button" onClick={() => removeFromCart(item.id)} className="text-ink/30 hover:text-pomegranate" aria-label="Remove">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <Link href={`/${locale}/menu`} className="inline-block text-sm font-semibold text-pomegranate hover:underline">
          + {dict.browseMenu}
        </Link>
      </div>

      <form action={formAction} className="space-y-4 rounded-[2rem] border border-ink/10 bg-white/70 p-6 shadow-[var(--shadow-card)]">
        <h2 className="font-display text-xl font-semibold">{dict.checkout}</h2>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
        <input type="hidden" name="scheduledFor" value={scheduled ? `${scheduleDay}T${scheduleTime}` : ""} />
        <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ productId: i.id, quantity: i.quantity })))} />
        <FormMessage error={state.error} />

        {customer ? (
          <p className="rounded-xl bg-olive/10 px-3 py-2 text-xs text-olive">
            {customer.name} · {customer.mobile} · {customer.stampsBalance} stamps · {customer.pointsBalance} pts
          </p>
        ) : (
          <>
            <Field label={dict.yourName} htmlFor="name">
              <Input id="name" name="name" required />
            </Field>
            <Field label={dict.yourMobile} htmlFor="mobile">
              <Input id="mobile" name="mobile" type="tel" placeholder="5712 3456" required />
            </Field>
            <p className="text-xs text-ink/45">
              {dict.loginHint}{" "}
              <Link href={`/${locale}/login`} className="font-semibold text-pomegranate hover:underline">
                Sign in
              </Link>
            </p>
          </>
        )}

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/60">Collection</p>
          <div className="grid grid-cols-2 gap-2">
            {(["PICKUP", "DELIVERY"] as const).map((option) => (
              <label
                key={option}
                className={cn(
                  "cursor-pointer rounded-xl border px-4 py-3 text-center text-sm font-semibold transition",
                  channel === option ? "border-pomegranate bg-pomegranate/5 text-pomegranate" : "border-ink/10 bg-white text-ink/60"
                )}
              >
                <input
                  type="radio"
                  name="channel"
                  value={option}
                  checked={channel === option}
                  onChange={() => setChannel(option)}
                  className="sr-only"
                />
                {option === "PICKUP" ? dict.pickup : dict.delivery}
                {option === "DELIVERY" ? <span className="block text-[10px] font-normal text-ink/40">+ Rs 50</span> : null}
              </label>
            ))}
          </div>
        </div>

        {channel === "DELIVERY" ? (
          <Field label={dict.address} htmlFor="address">
            <Textarea id="address" name="address" required placeholder="Street, area, landmark…" />
          </Field>
        ) : null}

        <div className="rounded-2xl border border-ink/10 bg-white p-4">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
            <input
              type="checkbox"
              checked={scheduled}
              onChange={(event) => setScheduled(event.target.checked)}
              className="h-4 w-4 accent-pomegranate"
            />
            {dict.scheduleFor}
          </label>
          {scheduled ? (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Field label={dict.orderDate} htmlFor="scheduleDay">
                <Select id="scheduleDay" value={scheduleDay} onChange={(event) => setScheduleDay(event.target.value)}>
                  {scheduleDays.map((day) => (
                    <option key={day.value} value={day.value}>{day.label}</option>
                  ))}
                </Select>
              </Field>
              <Field label={dict.pickTime} htmlFor="scheduleTime">
                <Select id="scheduleTime" value={scheduleTime} onChange={(event) => setScheduleTime(event.target.value)}>
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </Select>
              </Field>
              <p className="col-span-2 text-xs text-ink/45">{dict.scheduleHint}</p>
            </div>
          ) : null}
        </div>

        <Field label={dict.notes} htmlFor="notes">
          <Input id="notes" name="notes" placeholder="No onions, extra sauce…" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={dict.coupon} htmlFor="coupon">
            <Input id="coupon" name="coupon" placeholder="WELCOME10" />
          </Field>
          {customer && rewards.length ? (
            <Field label={dict.rewardSelect} htmlFor="rewardId">
              <Select id="rewardId" name="rewardId" defaultValue="">
                <option value="">—</option>
                {rewards.map((reward) => (
                  <option key={reward.id} value={reward.id}>
                    {reward.name} ({reward.code})
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
        </div>

        <Field label={dict.payment} htmlFor="payment">
          <Select id="payment" name="payment" defaultValue="CASH">
            <option value="CASH">{dict.payAtCounter}</option>
            <option value="JUICE">{dict.payJuice}</option>
          </Select>
        </Field>

        <div className="space-y-1.5 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between text-ink/60">
            <span>{dict.subtotal}</span>
            <span>{formatMoney(subtotal)}</span>
          </div>
          {deliveryFee ? (
            <div className="flex justify-between text-ink/60">
              <span>{dict.deliveryFee}</span>
              <span>{formatMoney(deliveryFee)}</span>
            </div>
          ) : null}
          <div className="flex justify-between pt-2 text-base font-bold">
            <span>{dict.total}</span>
            <span>{formatMoney(subtotal + deliveryFee)}</span>
          </div>
          <p className="text-[10px] text-ink/35">Coupons and rewards are applied on the final bill.</p>
        </div>

        <SubmitButton pending={pending} size="lg" className="w-full">
          {dict.placeOrder}
        </SubmitButton>
      </form>
      </div>
    </div>
  );
}
