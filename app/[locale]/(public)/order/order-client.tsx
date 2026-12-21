"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useActionState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { placeOrderAction, type CheckoutState } from "@/app/actions/checkout";
import { cartTotal, clearCart, readCart, removeFromCart, setQuantity, type CartItem, CART_EVENT } from "@/lib/cart-client";
import { afterIntro } from "@/lib/after-intro";
import { formatMoney } from "@/lib/money";
import { buttonClass } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/field";
import { StepGuide } from "@/components/ui/steps";
import { OrderCelebration } from "@/components/site/order-celebration";
import { cn } from "@/lib/utils";

type RewardOption = { id: string; name: string; code: string };

/** Slight rotation per slot so slips look hand-stacked in a basket */
const SLIP_ROTATIONS = [-2, 1.5, -1, 2.5, -1.5, 1, -2.5];

/** Wicker basket SVG — decorative bottom of the basket section */
function BasketSVG() {
  return (
    <svg
      viewBox="0 0 600 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="pointer-events-none w-full select-none"
    >
      {/* basket body */}
      <path
        d="M10 30 Q300 10 590 30 L570 85 Q300 70 30 85 Z"
        fill="#c9a97a"
        opacity="0.18"
      />
      {/* horizontal weave lines */}
      {[38, 52, 66, 80].map((y) => (
        <line
          key={y}
          x1="28"
          y1={y}
          x2="572"
          y2={y}
          stroke="#a07840"
          strokeWidth="1.4"
          strokeDasharray="8 6"
          opacity="0.5"
        />
      ))}
      {/* vertical weave lines */}
      {Array.from({ length: 24 }, (_, i) => 32 + i * 23).map((x) => (
        <line
          key={x}
          x1={x}
          y1="30"
          x2={x - 4}
          y2="84"
          stroke="#a07840"
          strokeWidth="1"
          opacity="0.35"
        />
      ))}
      {/* top rim */}
      <path
        d="M10 30 Q300 10 590 30"
        stroke="#c9a97a"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* bottom rim */}
      <path
        d="M30 84 Q300 70 570 84"
        stroke="#a07840"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

/** Individual receipt slip */
function BasketSlip({
  item,
  index,
  total,
  dictDecrease,
  dictIncrease,
  dictRemove,
  onRemove,
  onQtyChange,
}: {
  item: CartItem;
  index: number;
  total: number;
  dictDecrease: string;
  dictIncrease: string;
  dictRemove: string;
  onRemove: (id: string, element: HTMLDivElement) => void;
  onQtyChange: (id: string, qty: number) => void;
}) {
  const slipRef = useRef<HTMLDivElement>(null);
  const rotation = SLIP_ROTATIONS[index % SLIP_ROTATIONS.length] ?? 0;

  return (
    <div
      ref={slipRef}
      data-ticket-row={item.id}
      style={{ rotate: `${rotation}deg`, zIndex: total - index }}
      className="relative rounded-2xl border border-gold/30 bg-laam-cream px-4 py-3 shadow-[0_4px_18px_-6px_rgba(10,16,30,0.18)] transition-shadow"
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
          <p className="mt-0.5 text-xs text-ink/55">{formatMoney(item.price)} × {item.quantity}</p>
        </div>

        {/* qty controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onQtyChange(item.id, item.quantity - 1)}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 text-ink/60 hover:bg-white"
            aria-label={dictDecrease}
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-5 text-center text-sm font-semibold tabular-nums text-ink">{item.quantity}</span>
          <button
            type="button"
            onClick={() => onQtyChange(item.id, item.quantity + 1)}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 text-ink/60 hover:bg-white"
            aria-label={dictIncrease}
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        <p data-ticket-total className="w-20 text-end text-sm font-bold text-ink">
          {formatMoney(item.price * item.quantity)}
        </p>

        {/* remove — triggers hand animation */}
        <button
          type="button"
          onClick={() => slipRef.current && onRemove(item.id, slipRef.current)}
          className="flex h-7 w-7 items-center justify-center rounded-full text-ink/40 hover:text-pomegranate"
          aria-label={dictRemove}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2 4h12M6 4V2h4v2M6 7v5M10 7v5M3 4l1 9h8l1-9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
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
    notesPlaceholder: string; couponNote: string; track: string; redirecting: string; continueToPayment: string;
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
  const ticketRef = useRef<HTMLDivElement>(null);
  const printedRef = useRef(false);
  const qtySnapshot = useRef<Record<string, number> | null>(null);
  /** The hand overlay element (rendered once, moved via GSAP) */
  const handRef = useRef<HTMLSpanElement>(null);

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

  /* Scan-print entrance animation (unchanged) */
  useEffect(() => {
    const list = ticketRef.current;
    if (!list || printedRef.current || items.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      printedRef.current = true;
      return;
    }
    printedRef.current = true;
    let cancelled = false;
    let timeline: { kill: () => void } | null = null;

    const stopIntro = afterIntro(() => {
      void (async () => {
        try {
          const { gsap } = await import("gsap");
          if (cancelled) return;
          const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-ticket-row]"));
          if (!rows.length) return;
          const scan = document.createElement("span");
          scan.className = "order-scan";
          scan.setAttribute("aria-hidden", "true");
          list.appendChild(scan);
          const isRtl = document.documentElement.dir === "rtl";
          const height = list.offsetHeight;
          gsap.set(rows, { clipPath: isRtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" });
          const tl = gsap.timeline({
            onComplete: () => {
              rows.forEach((row) => row.style.removeProperty("clip-path"));
              scan.remove();
            },
          });
          tl.to(rows, { clipPath: "inset(0 0% 0 0%)", duration: 0.55, ease: "power2.out", stagger: 0.11 })
            .fromTo(scan, { y: 0, opacity: 0 }, { opacity: 1, duration: 0.12 }, 0)
            .to(scan, { y: Math.max(12, height - 10), duration: 0.72, ease: "power1.inOut" }, 0.05)
            .to(scan, { opacity: 0, duration: 0.2 }, 0.76);
          timeline = tl;
        } catch {
          /* static ticket is fine */
        }
      })();
    });

    return () => {
      cancelled = true;
      stopIntro();
      timeline?.kill();
      list.querySelector(".order-scan")?.remove();
    };
  }, [items.length]);

  /* Gold flash on qty change */
  useEffect(() => {
    const previous = qtySnapshot.current;
    qtySnapshot.current = Object.fromEntries(items.map((item) => [item.id, item.quantity]));
    if (!previous || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const changed = items.filter((item) => previous[item.id] !== undefined && previous[item.id] !== item.quantity);
    if (!changed.length) return;

    void import("gsap").then(({ gsap }) => {
      for (const item of changed) {
        const row = ticketRef.current?.querySelector<HTMLElement>(`[data-ticket-row="${item.id}"]`);
        if (!row) continue;
        gsap.fromTo(
          row,
          { boxShadow: "0 0 0 2px rgba(214,162,58,0.55)" },
          { boxShadow: "0 0 0 0 rgba(214,162,58,0)", duration: 0.6, ease: "power2.out", clearProps: "boxShadow" },
        );
        const totalEl = row.querySelector<HTMLElement>("[data-ticket-total]");
        if (totalEl) {
          gsap.fromTo(
            totalEl,
            { y: -7, opacity: 0.2 },
            { y: 0, opacity: 1, duration: 0.4, ease: "back.out(2.4)", clearProps: "transform,opacity" },
          );
        }
      }
    });
  }, [items]);

  useEffect(() => {
    if (!state.outcome) return;
    clearCart();
    if (state.outcome.paymentUrl) window.location.assign(state.outcome.paymentUrl);
  }, [state.outcome]);

  /** Animated hand-grab remove */
  const handleRemove = (id: string, slipEl: HTMLDivElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      removeFromCart(id);
      return;
    }

    const hand = handRef.current;
    if (!hand) {
      removeFromCart(id);
      return;
    }

    void import("gsap").then(({ gsap }) => {
      const slipRect = slipEl.getBoundingClientRect();
      const targetX = slipRect.left + slipRect.width / 2;
      const targetY = slipRect.top + slipRect.height / 2;

      // start off-screen right, vertically centred on the slip
      gsap.set(hand, {
        display: "block",
        x: window.innerWidth + 40,
        y: targetY - 20,
        opacity: 1,
        scale: 1,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(hand, { display: "none" });
          removeFromCart(id);
        },
      });

      tl
        // slide hand in to the slip centre
        .to(hand, { x: targetX - 18, duration: 0.42, ease: "power2.out" })
        // brief pause — hand "grabs"
        .to(hand, { scale: 0.88, duration: 0.12, ease: "power1.in" })
        // lift slip + hand up and off-screen together
        .to([hand, slipEl], { y: "-=220", opacity: 0, duration: 0.48, ease: "power2.in" }, "+=0.08")
        // reset slip opacity for the React rerender
        .call(() => { slipEl.style.opacity = ""; slipEl.style.transform = ""; });
    });
  };

  const subtotal = useMemo(() => cartTotal(items), [items]);
  const deliveryFee = channel === "DELIVERY" ? 50 : 0;

  if (state.outcome?.paymentUrl) {
    return (
      <div className="mx-auto max-w-md rounded-[2rem] border border-ink/10 bg-white/70 p-10 text-center shadow-[var(--shadow-soft)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pomegranate/10 text-pomegranate">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold">{dict.redirecting}</h1>
        <p className="mt-2 text-sm text-ink/65">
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
      `Hello Bab-AlYemen! My online order ${outcome.orderNo} — total Rs ${outcome.total.toFixed(0)}. Name: ${customer?.name ?? ""}.`
    );
    return (
      <div data-celebrate-scope className="relative mx-auto max-w-xl overflow-hidden rounded-[2rem] border border-ink/10 bg-white/70 p-8 text-center shadow-[var(--shadow-soft)]">
        <OrderCelebration />
        <span data-celebrate-icon className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-olive/15 text-olive">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold">{dict.confirmation}</h1>
        <p className="mt-2 text-sm text-ink/65">{dict.confirmationText}</p>
        <div className="mt-6 rounded-2xl bg-cream/70 p-5 text-sm">
          <div className="flex justify-between">
            <span className="text-ink/65">{dict.orderNo}</span>
            <span data-order-stamp className="inline-block font-mono font-bold">{outcome.orderNo}</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-ink/65">{dict.total}</span>
            <span className="font-bold">{formatMoney(outcome.total)}</span>
          </div>
          {outcome.scheduledFor ? (
            <div className="mt-2 flex justify-between">
              <span className="text-ink/65">{dict.scheduledFor}</span>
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
      <div className="mx-auto max-w-md rounded-[2rem] border border-dashed border-ink/15 bg-white/50 p-10 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-ink/65" />
        <h1 className="mt-4 font-display text-2xl font-semibold">{dict.cartTitle}</h1>
        <p className="mt-2 text-sm text-ink/65">{dict.cartEmpty}</p>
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

        {/* ── LEFT: stacked basket ── */}
        <div className="space-y-4">
          <h1 className="font-display text-3xl font-semibold">{dict.cartTitle}</h1>

          {/* basket wrapper — slips sit above the wicker edge */}
          <div className="relative">
            {/* hand overlay — absolutely positioned, hidden until an item is removed */}
            <span
              ref={handRef}
              aria-hidden
              className="pointer-events-none fixed z-50 hidden text-4xl"
              style={{ top: 0, left: 0 }}
            >
              ✋
            </span>

            {/* stacked slips */}
            <div
              ref={ticketRef}
              className="relative flex flex-col gap-2.5 pb-2"
            >
              {items.map((item, index) => (
                <BasketSlip
                  key={item.id}
                  item={item}
                  index={index}
                  total={items.length}
                  dictDecrease={dict.decrease}
                  dictIncrease={dict.increase}
                  dictRemove={dict.remove}
                  onRemove={handleRemove}
                  onQtyChange={setQuantity}
                />
              ))}
            </div>

            {/* decorative wicker basket bottom */}
            <div className="relative -mt-1 w-full overflow-hidden rounded-b-2xl opacity-80">
              <BasketSVG />
            </div>
          </div>

          <Link href={`/${locale}/menu`} className="inline-block text-sm font-semibold text-pomegranate hover:underline">
            + {dict.browseMenu}
          </Link>
        </div>

        {/* ── RIGHT: checkout form (unchanged) ── */}
        <form action={formAction} className="space-y-4 rounded-[2rem] border border-ink/10 bg-white/70 p-6 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-xl font-semibold">{dict.checkout}</h2>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
          <input type="hidden" name="scheduledFor" value={scheduled ? `${scheduleDay}T${scheduleTime}` : ""} />
          <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ productId: i.id, quantity: i.quantity })))} />
          <FormMessage error={state.error} />

          {customer ? (
            <p className="rounded-xl bg-olive/10 px-3 py-2 text-xs text-olive">
              {customer.name} · {customer.mobile} · {customer.stampsBalance} {dict.stampShort} · {customer.pointsBalance} {dict.pointsShort}
            </p>
          ) : (
            <>
              <Field label={dict.yourName} htmlFor="name">
                <Input id="name" name="name" required />
              </Field>
              <Field label={dict.yourMobile} htmlFor="mobile">
                <Input id="mobile" name="mobile" type="tel" placeholder="5712 3456" required />
              </Field>
              <Field label={dict.yourEmail} htmlFor="email">
                <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" />
              </Field>
              <p className="-mt-2 text-xs text-ink/60">{dict.emailHint}</p>
              <p className="text-xs text-ink/60">
                {dict.loginHint}{" "}
                <Link href={`/${locale}/login`} className="font-semibold text-pomegranate hover:underline">
                  {dict.signIn}
                </Link>
              </p>
            </>
          )}

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/60">{dict.collection}</p>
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
                  {option === "DELIVERY" ? <span className="block text-[11px] font-normal text-ink/60">+ Rs 50</span> : null}
                </label>
              ))}
            </div>
          </div>

          {channel === "DELIVERY" ? (
            <Field label={dict.address} htmlFor="address">
              <Textarea id="address" name="address" required placeholder={dict.addressPlaceholder} />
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
                <p className="col-span-2 text-xs text-ink/60">{dict.scheduleHint}</p>
              </div>
            ) : null}
          </div>

          <Field label={dict.notes} htmlFor="notes">
            <Input id="notes" name="notes" placeholder={dict.notesPlaceholder} />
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
            <p className="text-[11px] text-ink/60">{dict.couponNote}</p>
          </div>

          <SubmitButton pending={pending} size="lg" className="w-full">
            {dict.placeOrder}
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
