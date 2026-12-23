"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { placeOrderAction, quoteOrderAction, type CheckoutState } from "@/app/actions/checkout";
import type { OrderQuote } from "@/lib/services/orders";
import { cartTotal, clearCart, readCart, removeFromCart, setQuantity, type CartItem, CART_EVENT } from "@/lib/cart-client";
import { scrollToTop } from "@/lib/lenis-store";
import { saveTrackedOrder } from "@/lib/tracking-client";
import { TrackedOrderBanner } from "@/components/site/tracked-order-banner";
import { formatMoney } from "@/lib/money";
import { buttonClass } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/field";
import { StepGuide } from "@/components/ui/steps";
import { cn } from "@/lib/utils";

type RewardOption = { id: string; name: string; code: string };
type LastDetails = { name: string; mobile: string; email: string; channel: "PICKUP" | "DELIVERY"; address: string };
const LAST_DETAILS_KEY = "laam:last-order-details";

function readLastDetails(): LastDetails | null {
  try {
    const raw = window.localStorage.getItem(LAST_DETAILS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastDetails>;
    if (!parsed.name || !parsed.mobile) return null;
    return {
      name: parsed.name,
      mobile: parsed.mobile,
      email: parsed.email ?? "",
      channel: parsed.channel === "DELIVERY" ? "DELIVERY" : "PICKUP",
      address: parsed.address ?? "",
    };
  } catch {
    return null;
  }
}

/** Individual basket row */
function BasketSlip({
  item,
  dictDecrease,
  dictIncrease,
  dictRemove,
  onRemove,
  onQtyChange,
}: {
  item: CartItem;
  dictDecrease: string;
  dictIncrease: string;
  dictRemove: string;
  onRemove: (id: string) => void;
  onQtyChange: (id: string, qty: number) => void;
}) {
  const qtyControls = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onQtyChange(item.id, item.quantity - 1)}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-navy/15 text-navy/70 transition hover:bg-white"
        aria-label={dictDecrease}
      >
        <Minus className="h-3 w-3" />
      </button>
      <span className="w-5 text-center text-sm font-semibold tabular-nums text-navy">{item.quantity}</span>
      <button
        type="button"
        onClick={() => onQtyChange(item.id, item.quantity + 1)}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-navy/15 text-navy/70 transition hover:bg-white"
        aria-label={dictIncrease}
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );

  return (
    <div
      data-ticket-row={item.id}
      className="rounded-2xl border border-laam-sand/25 bg-laam-cream px-4 py-3 text-navy shadow-[0_16px_34px_-24px_rgba(4,8,18,0.9)] transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div className="flex items-center gap-3">
        {/* thumbnail */}
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-navy/10 bg-sand">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              width={48}
              height={48}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-bold text-navy/40">
              {item.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-navy">{item.name}</p>
          <p className="mt-0.5 text-xs text-navy/60">{formatMoney(item.price)} × {item.quantity}</p>
        </div>

        {/* qty controls — desktop row */}
        <div className="hidden sm:block">{qtyControls}</div>

        <p data-ticket-total className="shrink-0 text-sm font-bold text-navy tabular-nums sm:w-20 sm:text-end">
          {formatMoney(item.price * item.quantity)}
        </p>

        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="hidden h-8 w-8 items-center justify-center rounded-full text-navy/45 transition hover:bg-white hover:text-pomegranate sm:flex"
          aria-label={dictRemove}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* mobile row: qty + remove */}
      <div className="mt-3 flex items-center justify-between sm:hidden">
        {qtyControls}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-navy/50 transition hover:bg-white hover:text-pomegranate"
          aria-label={dictRemove}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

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
    yourMobile: string; yourEmail: string; emailHint: string; pickup: string; delivery: string; address: string; notes: string;
    payment: string; payAtCounter: string; payJuice: string; placeOrder: string; confirmation: string;
    confirmationText: string; orderNo: string; whatsapp: string; continue: string; subtotal: string;
    discount: string; deliveryFee: string; total: string; coupon: string; apply: string; rewardSelect: string;
    loginHint: string; paid: string; scheduleFor: string; orderDate: string; pickTime: string;
    scheduledFor: string; scheduleHint: string; stepBasket: string; stepBasketHint: string;
    stepDetails: string; stepDetailsHint: string; stepConfirm: string; stepConfirmHint: string;
    collection: string; signIn: string; loyaltyLabel: string; stampShort: string; pointsShort: string;
    decrease: string; increase: string; remove: string; addressPlaceholder: string;
    notesPlaceholder: string; couponNote: string; track: string; previousOrder: string; redirecting: string; continueToPayment: string;
    sameDetailsQuestion: string; yesSameDetails: string; noNewDetails: string;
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
  const [couponCode, setCouponCode] = useState("");
  const [rewardId, setRewardId] = useState("");
  const [quote, setQuote] = useState<(OrderQuote & { key: string }) | null>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const [lastDetails, setLastDetails] = useState<LastDetails | null>(null);
  const [detailsChoice, setDetailsChoice] = useState<"same" | "new" | null>(null);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const pendingDetails = useRef<LastDetails | null>(null);

  useEffect(() => {
    const sync = () => setLastDetails(readLastDetails());
    sync();
  }, []);

  const applyLastDetails = () => {
    if (!lastDetails) return;
    if (!customer) {
      setName(lastDetails.name);
      setMobile(lastDetails.mobile);
      setEmail(lastDetails.email);
    }
    setChannel(lastDetails.channel);
    setAddress(lastDetails.address);
    setDetailsChoice("same");
  };

  const rememberDetails = (form: HTMLFormElement) => {
    const fd = new FormData(form);
    const nextName = customer?.name ?? String(fd.get("name") ?? "").trim();
    const nextMobile = customer?.mobile ?? String(fd.get("mobile") ?? "").trim();
    const nextChannel = fd.get("channel") === "DELIVERY" ? "DELIVERY" : "PICKUP";
    const nextAddress = String(fd.get("address") ?? "").trim();
    if (!nextName || !nextMobile) return;
    pendingDetails.current = {
      name: nextName,
      mobile: nextMobile,
      email: String(fd.get("email") ?? "").trim(),
      channel: nextChannel,
      address: nextChannel === "DELIVERY" ? nextAddress : "",
    };
  };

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
    if (!state.outcome) return;
    if (pendingDetails.current) {
      try {
        window.localStorage.setItem(LAST_DETAILS_KEY, JSON.stringify(pendingDetails.current));
      } catch {
        // storage unavailable — details just won't be remembered
      }
      pendingDetails.current = null;
    }
    clearCart();
    saveTrackedOrder({ orderNo: state.outcome.orderNo, trackPath: state.outcome.trackPath });
    scrollToTop();
    if (state.outcome.paymentUrl) window.location.assign(state.outcome.paymentUrl);
  }, [state.outcome]);

  const subtotal = useMemo(() => cartTotal(items), [items]);
  const deliveryFee = channel === "DELIVERY" ? 50 : 0;
  const cartKey = items.map((item) => `${item.id}x${item.quantity}`).join(",");
  const quoteKey = `${cartKey}|${couponCode.trim().toUpperCase()}|${rewardId}|${channel}`;
  const activeQuote = quote && quote.key === quoteKey ? quote : null;

  useEffect(() => {
    if (!items.length) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      const result = await quoteOrderAction({
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
        couponCode: couponCode.trim() || undefined,
        rewardId: rewardId || undefined,
        deliveryFee,
      });
      if (active) setQuote(result ? { ...result, key: quoteKey } : null);
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartKey, couponCode, rewardId, channel]);

  if (state.outcome?.paymentUrl) {
    return (
      <div className="lite-rise mx-auto max-w-md rounded-[2rem] bg-laam-cream p-10 text-center text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pomegranate/10 text-pomegranate">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-poster text-3xl font-extrabold uppercase text-navy">{dict.redirecting}</h1>
        <p className="mt-2 text-sm text-navy/70">
          {dict.orderNo}: <span className="font-mono font-bold">{state.outcome.orderNo}</span>
        </p>
        <a href={state.outcome.paymentUrl} className={buttonClass("primary", "md", "mt-6")}>
          {dict.continueToPayment}
        </a>
      </div>
    );
  }

  if (state.outcome) {
    const { outcome } = state;
    const text = encodeURIComponent(
      `Hello LAAM! My online order ${outcome.orderNo} — total Rs ${outcome.total.toFixed(0)}. Name: ${customer?.name ?? ""}.`
    );
    return (
      <div className="lite-rise relative mx-auto max-w-xl overflow-hidden rounded-[2rem] bg-laam-cream p-8 text-center text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-olive/15 text-olive">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-poster text-4xl font-extrabold uppercase tracking-[0.02em] text-navy">
          {dict.confirmation}
        </h1>
        <p className="mt-2 text-sm text-navy/70">{dict.confirmationText}</p>
        <div className="mt-6 rounded-2xl bg-white/70 p-5 text-sm">
          <div className="flex justify-between">
            <span className="text-navy/65">{dict.orderNo}</span>
            <span data-order-stamp className="inline-block font-mono font-bold">{outcome.orderNo}</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-navy/65">{dict.total}</span>
            <span className="font-bold">{formatMoney(outcome.total)}</span>
          </div>
          {outcome.scheduledFor ? (
            <div className="mt-2 flex justify-between">
              <span className="text-navy/65">{dict.scheduledFor}</span>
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
              <span>{dict.loyaltyLabel}</span>
              <span className="font-semibold">+{outcome.stampsEarned} {dict.stampShort} · +{outcome.pointsEarned} {dict.pointsShort}</span>
            </div>
          ) : null}
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={outcome.trackPath} className={buttonClass("primary", "md")}>
            {dict.track}
          </Link>
          <a
            href={`https://wa.me/${(() => {
              const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/[^0-9]/g, "");
              return digits.length >= 8 ? digits : "23057862535";
            })()}?text=${text}`}
            target="_blank"
            rel="noreferrer"
            className={buttonClass("outline", "md")}
          >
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
      <div className="space-y-5">
        <TrackedOrderBanner label={dict.previousOrder} ctaLabel={dict.track} />
        <div className="mx-auto max-w-md rounded-[2rem] border border-laam-sand/25 bg-navy-deep/70 p-10 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-laam-sand" />
          <h1 className="mt-4 font-poster text-4xl font-extrabold uppercase text-laam-cream">{dict.cartTitle}</h1>
          <p className="mt-2 text-sm text-laam-cream/70">{dict.cartEmpty}</p>
          <Link href={`/${locale}/menu`} className={buttonClass("primary", "md", "mt-6")}>
            {dict.browseMenu}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <TrackedOrderBanner label={dict.previousOrder} ctaLabel={dict.track} />
      <div className="rounded-2xl bg-laam-cream p-2.5 text-navy">
        <StepGuide
          steps={[
            { label: dict.stepBasket, hint: dict.stepBasketHint, done: true },
            { label: dict.stepDetails, hint: dict.stepDetailsHint },
            { label: dict.stepConfirm, hint: dict.stepConfirmHint },
          ]}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">

        {/* ── LEFT: basket ── */}
        <div className="space-y-4">
          <h1 className="font-poster text-4xl font-extrabold uppercase tracking-[0.02em] text-laam-cream sm:text-5xl">
            {dict.cartTitle}
          </h1>

          <div ref={ticketRef} className="flex flex-col gap-2.5 pb-2">
            {items.map((item) => (
              <BasketSlip
                key={item.id}
                item={item}
                dictDecrease={dict.decrease}
                dictIncrease={dict.increase}
                dictRemove={dict.remove}
                onRemove={removeFromCart}
                onQtyChange={setQuantity}
              />
            ))}
          </div>

          <Link href={`/${locale}/menu`} className="inline-block text-sm font-semibold text-laam-sand hover:underline">
            + {dict.browseMenu}
          </Link>
        </div>

        {/* ── RIGHT: checkout form ── */}
        <form
          action={formAction}
          onSubmit={(event) => rememberDetails(event.currentTarget)}
          className="space-y-4 rounded-[2rem] bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-32px_rgba(4,8,18,0.95)]"
        >
          <h2 className="font-poster text-2xl font-extrabold uppercase tracking-[0.02em]">{dict.checkout}</h2>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
          <input type="hidden" name="scheduledFor" value={scheduled ? `${scheduleDay}T${scheduleTime}` : ""} />
          <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ productId: i.id, quantity: i.quantity })))} />
          <FormMessage error={state.error} />

          {lastDetails && detailsChoice === null ? (
            <div className="rounded-xl border border-pomegranate/25 bg-pomegranate/5 p-3">
              <p className="text-sm font-semibold">{dict.sameDetailsQuestion}</p>
              <p className="mt-1 text-xs text-navy/65">
                {lastDetails.name} · {lastDetails.mobile}
                {lastDetails.channel === "DELIVERY" && lastDetails.address ? ` · ${lastDetails.address}` : ""}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={applyLastDetails}
                  className="rounded-full bg-pomegranate px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  {dict.yesSameDetails}
                </button>
                <button
                  type="button"
                  onClick={() => setDetailsChoice("new")}
                  className="rounded-full border border-navy/15 bg-white px-4 py-2 text-xs font-semibold text-navy/70 transition hover:bg-sand"
                >
                  {dict.noNewDetails}
                </button>
              </div>
            </div>
          ) : null}

          {customer ? (
            <p className="rounded-xl bg-olive/10 px-3 py-2 text-xs text-olive">
              {customer.name} · {customer.mobile} · {customer.stampsBalance} {dict.stampShort} · {customer.pointsBalance} {dict.pointsShort}
            </p>
          ) : (
            <>
              <Field label={dict.yourName} htmlFor="name">
                <Input id="name" name="name" required value={name} onChange={(event) => setName(event.target.value)} />
              </Field>
              <Field label={dict.yourMobile} htmlFor="mobile">
                <Input id="mobile" name="mobile" type="tel" placeholder="5712 3456" required value={mobile} onChange={(event) => setMobile(event.target.value)} />
              </Field>
              <Field label={dict.yourEmail} htmlFor="email">
                <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
              </Field>
              <p className="-mt-2 text-xs text-navy/65">{dict.emailHint}</p>
              <p className="text-xs text-navy/65">
                {dict.loginHint}{" "}
                <Link href={`/${locale}/login`} className="font-semibold text-pomegranate hover:underline">
                  {dict.signIn}
                </Link>
              </p>
            </>
          )}

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy/65">{dict.collection}</p>
            <div className="grid grid-cols-2 gap-2">
              {(["PICKUP", "DELIVERY"] as const).map((option) => (
                <label
                  key={option}
                  className={cn(
                    "cursor-pointer rounded-xl border px-4 py-3 text-center text-sm font-semibold transition",
                    channel === option ? "border-pomegranate bg-pomegranate/5 text-pomegranate" : "border-navy/10 bg-white text-navy/65"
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
                  {option === "DELIVERY" ? <span className="block text-[11px] font-normal text-navy/60">+ Rs 50</span> : null}
                </label>
              ))}
            </div>
          </div>

          {channel === "DELIVERY" ? (
            <Field label={dict.address} htmlFor="address">
              <Textarea id="address" name="address" required placeholder={dict.addressPlaceholder} value={address} onChange={(event) => setAddress(event.target.value)} />
            </Field>
          ) : null}

          <div className="rounded-2xl border border-navy/10 bg-white p-4">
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
                <p className="col-span-2 text-xs text-navy/65">{dict.scheduleHint}</p>
              </div>
            ) : null}
          </div>

          <Field label={dict.notes} htmlFor="notes">
            <Input id="notes" name="notes" placeholder={dict.notesPlaceholder} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Field label={dict.coupon} htmlFor="coupon">
                <Input
                  id="coupon"
                  name="coupon"
                  placeholder="WELCOME10"
                  value={couponCode}
                  onChange={(event) => setCouponCode(event.target.value)}
                />
              </Field>
              {activeQuote?.couponError ? (
                <p className="mt-1 text-[11px] font-semibold text-pomegranate">{activeQuote.couponError}</p>
              ) : null}
            </div>
            {customer && rewards.length ? (
              <div>
                <Field label={dict.rewardSelect} htmlFor="rewardId">
                  <Select id="rewardId" name="rewardId" value={rewardId} onChange={(event) => setRewardId(event.target.value)}>
                    <option value="">—</option>
                    {rewards.map((reward) => (
                      <option key={reward.id} value={reward.id}>
                        {reward.name} ({reward.code})
                      </option>
                    ))}
                  </Select>
                </Field>
                {activeQuote?.rewardError ? (
                  <p className="mt-1 text-[11px] font-semibold text-pomegranate">{activeQuote.rewardError}</p>
                ) : null}
              </div>
            ) : null}
          </div>

          <Field label={dict.payment} htmlFor="payment">
            <Select id="payment" name="payment" defaultValue="CASH">
              <option value="CASH">{dict.payAtCounter}</option>
              <option value="JUICE">{dict.payJuice}</option>
            </Select>
          </Field>

          <div className="space-y-1.5 border-t border-navy/10 pt-4 text-sm">
            <div className="flex justify-between text-navy/65">
              <span>{dict.subtotal}</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            {activeQuote && activeQuote.discountTotal > 0 ? (
              <div className="flex justify-between font-semibold text-pomegranate">
                <span>{dict.discount}</span>
                <span>-{formatMoney(activeQuote.discountTotal)}</span>
              </div>
            ) : null}
            {deliveryFee ? (
              <div className="flex justify-between text-navy/65">
                <span>{dict.deliveryFee}</span>
                <span>{formatMoney(deliveryFee)}</span>
              </div>
            ) : null}
            <div className="flex justify-between pt-2 text-base font-bold">
              <span>{dict.total}</span>
              <span>{formatMoney(activeQuote ? activeQuote.total : subtotal + deliveryFee)}</span>
            </div>
            <p className="text-[11px] text-navy/60">{dict.couponNote}</p>
          </div>

          <SubmitButton pending={pending} size="lg" className="w-full">
            {dict.placeOrder}
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
