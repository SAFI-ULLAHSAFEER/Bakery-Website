"use client";

import { type FormEvent, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";
import { QRCodeSVG } from "qrcode.react";
import {
  Banknote,
  Camera,
  ChefHat,
  Minus,
  Plus,
  Printer,
  ScanLine,
  Search,
  Store,
  Trash2,
  UserRound,
  X,
  XCircle,
} from "lucide-react";
import {
  cancelPosOrderAction,
  lookupCustomerAction,
  posCheckoutAction,
  posQuoteAction,
  resolveCustomerQrAction,
  type PosCheckoutState,
  type PosCustomer,
  type PosLookupState,
  type PosQuoteState,
} from "@/app/actions/pos";
import { formatMoney } from "@/lib/money";
import { SafeImage } from "@/components/site/safe-image";
import { buttonClass } from "@/components/ui/button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { StepGuide } from "@/components/ui/steps";
import { cn } from "@/lib/utils";
import { scrollToTop } from "@/lib/lenis-store";

type Product = { id: string; name: string; price: number; image: string | null; category: string };
type CartLine = { product: Product; quantity: number };

function Scanner({ onToken, onClose }: { onToken: (token: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let controls: { stop: () => void } | null = null;
    let stopped = false;
    const reader = new BrowserQRCodeReader();
    reader
      .decodeFromVideoDevice(undefined, videoRef.current!, (result) => {
        if (result && !stopped) {
          stopped = true;
          controls?.stop();
          onToken(result.getText());
        }
      })
      .then((c) => {
        controls = c;
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Camera unavailable"));
    return () => {
      stopped = true;
      controls?.stop();
    };
  }, [onToken]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur">
      <div className="w-full max-w-md rounded-3xl bg-cream p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-semibold">Scan customer QR</p>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-ink/5" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl bg-ink">
          <video ref={videoRef} className="aspect-square w-full object-cover" muted playsInline />
        </div>
        {error ? <p className="mt-3 text-sm text-pomegranate">{error}</p> : null}
        <p className="mt-3 text-xs text-ink/65">Point the camera at the customer&apos;s loyalty card. The code refreshes every 60 seconds.</p>
      </div>
    </div>
  );
}

export function PosClient({
  branches,
  products,
  staffName,
  registerUrls,
}: {
  branches: { id: string; name: string; code: string }[];
  products: Product[];
  staffName: string;
  registerUrls: Record<string, string>;
}) {
  const [lookupState, setLookupState] = useState<PosLookupState>({});
  const [lookupPending, startLookup] = useTransition();
  const [checkoutState, setCheckoutState] = useState<PosCheckoutState>({});
  const [checkoutPending, startCheckout] = useTransition();
  const [customer, setCustomer] = useState<PosCustomer | null>(null);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [query, setQuery] = useState("");
  const [branchId, setBranchId] = useState(branches[0]?.id ?? "");
  const [payment, setPayment] = useState<"CASH" | "CARD_TERMINAL" | "JUICE">("CASH");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [coupon, setCoupon] = useState("");
  const [rewardId, setRewardId] = useState("");
  const [notes, setNotes] = useState("");
  const [schedule, setSchedule] = useState("");
  const [cashReceived, setCashReceived] = useState("");
  const [quote, setQuote] = useState<PosQuoteState | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [receipt, setReceipt] = useState<PosCheckoutState["outcome"] | null>(null);
  const [receiptCancelled, setReceiptCancelled] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancellingReceipt, startCancelReceipt] = useTransition();

  function handleLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startLookup(async () => {
      const result = await lookupCustomerAction({}, formData);
      setLookupState(result);
      if (result.customer) {
        setCustomer(result.customer);
        setResolveError(null);
        setQuery("");
        setRewardId("");
      }
    });
  }

  function handleCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startCheckout(async () => {
      const result = await posCheckoutAction({}, formData);
      setCheckoutState(result);
      if (result.outcome) {
        setReceipt(result.outcome);
        setReceiptCancelled(false);
        setCancelError(null);
        setCart([]);
        setCustomer(null);
        setQuery("");
        setCoupon("");
        setRewardId("");
        setNotes("");
        setSchedule("");
        setCashReceived("");
        setPayment("CASH");
        setQuote(null);
        setIdempotencyKey(crypto.randomUUID());
        scrollToTop();
      }
    });
  }

  function cancelPlacedOrder() {
    if (!receipt || receiptCancelled || cancellingReceipt) return;
    if (
      !window.confirm(
        `Cancel order ${receipt.orderNo}? It will be removed from the kitchen, marked CANCELLED, shown as cancelled in reports, and any loyalty earned on it will be reversed.`
      )
    ) {
      return;
    }
    startCancelReceipt(async () => {
      const result = await cancelPosOrderAction(receipt.orderId);
      if (result.error) {
        setCancelError(result.error);
        return;
      }
      setCancelError(null);
      setReceiptCancelled(true);
    });
  }

  function cancelSale() {
    if (!cart.length && !customer) return;
    if (!window.confirm("Cancel this sale and empty the cart?")) return;
    setCart([]);
    setCustomer(null);
    setQuery("");
    setCoupon("");
    setRewardId("");
    setNotes("");
    setCashReceived("");
    setPayment("CASH");
    setQuote(null);
    setCheckoutState({});
    setResolveError(null);
    setIdempotencyKey(crypto.randomUUID());
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle || customer) return products;
    return products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(needle));
  }, [products, query, customer]);

  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const itemsJson = useMemo(
    () => JSON.stringify(cart.map((line) => ({ productId: line.product.id, quantity: line.quantity }))),
    [cart]
  );
  const customerId = customer?.id ?? "";

  useEffect(() => {
    if (itemsJson === "[]") {
      setQuote(null);
      setQuoting(false);
      return;
    }
    let cancelled = false;
    setQuoting(true);
    const timer = setTimeout(async () => {
      try {
        const result = await posQuoteAction({
          items: JSON.parse(itemsJson) as { productId: string; quantity: number }[],
          couponCode: coupon,
          rewardId,
          customerId,
        });
        if (!cancelled) setQuote(result);
      } catch {
        if (!cancelled) setQuote(null);
      } finally {
        if (!cancelled) setQuoting(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [itemsJson, coupon, rewardId, customerId]);

  const discount = quote?.discount ?? 0;
  const total = quote && !quote.error ? quote.total : subtotal;
  const received = Math.round(Number(cashReceived.replace(/[^\d]/g, "")) || 0);
  const change = Math.round((received - total) * 100) / 100;
  const cashReady = payment !== "CASH" || total <= 0 || received >= total;
  const noteOptions = useMemo(() => {
    if (total <= 0) return [];
    const notes = [50, 100, 200, 500, 1000, 2000].filter((note) => note >= total && note !== total);
    return [total, ...notes].slice(0, 4);
  }, [total]);

  function addProduct(product: Product) {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) {
        return current.map((line) =>
          line.product.id === product.id ? { ...line, quantity: Math.min(line.quantity + 1, 30) } : line
        );
      }
      return [...current, { product, quantity: 1 }];
    });
  }

  function changeQuantity(id: string, delta: number) {
    setCart((current) =>
      current
        .map((line) => (line.product.id === id ? { ...line, quantity: Math.max(0, Math.min(30, line.quantity + delta)) } : line))
        .filter((line) => line.quantity > 0)
    );
  }

  async function handleToken(token: string) {
    setScanning(false);
    const result = await resolveCustomerQrAction(token);
    if (result.customer) {
      setCustomer(result.customer);
      setResolveError(null);
      setQuery("");
      setRewardId("");
    } else {
      setResolveError(result.error ?? "Could not resolve QR.");
    }
  }

  if (receipt) {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <div className="rounded-[2rem] border border-ink/10 bg-white p-7 shadow-[var(--shadow-soft)]">
          <div className="text-center">
            <p className="eyebrow">{receiptCancelled ? "Order cancelled" : "Payment received"}</p>
            <h1 className="mt-2 font-display text-3xl font-semibold">{formatMoney(receipt.total)}</h1>
            <p className="mt-1 font-mono text-sm text-ink/65">{receipt.orderNo}</p>
            {receiptCancelled ? (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-pomegranate/10 px-3.5 py-1.5 text-xs font-semibold text-pomegranate">
                <XCircle className="h-3.5 w-3.5" /> Cancelled — removed from kitchen and marked in reports
              </p>
            ) : (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-olive/10 px-3.5 py-1.5 text-xs font-semibold text-olive">
                <ChefHat className="h-3.5 w-3.5" /> Sent to the kitchen — chef board updated
              </p>
            )}
          </div>
          <div className="mt-6 space-y-2 border-y border-dashed border-ink/15 py-4 text-sm">
            <div className="flex justify-between text-ink/60"><span>Cashier</span><span className="font-medium text-ink">{staffName}</span></div>
            {receipt.customerName ? (
              <div className="flex justify-between text-ink/60"><span>Customer</span><span className="font-medium text-ink">{receipt.customerName}</span></div>
            ) : null}
            <div className="flex justify-between text-ink/60"><span>Subtotal</span><span>{formatMoney(receipt.subtotal)}</span></div>
            {receipt.discount > 0 ? (
              <div className="flex justify-between text-pomegranate"><span>Discount</span><span>-{formatMoney(receipt.discount)}</span></div>
            ) : null}
            <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatMoney(receipt.total)}</span></div>
          </div>
          {!receiptCancelled && receipt.stampsEarned ? (
            <div className="mt-4 rounded-2xl bg-olive/10 p-4 text-sm text-olive">
              <p className="font-semibold">Loyalty applied</p>
              <p className="mt-1 text-xs">
                +{receipt.stampsEarned} stamp · +{receipt.pointsEarned} points
                {receipt.stampsBalance !== null ? ` · balance ${receipt.stampsBalance} stamps / ${receipt.pointsBalance} pts` : ""}
              </p>
              {receipt.stampRewardCode ? <p className="mt-2 font-mono text-xs font-bold">Free bread reward: {receipt.stampRewardCode}</p> : null}
              {receipt.welcomeRewardCode ? <p className="mt-2 font-mono text-xs font-bold">Welcome reward: {receipt.welcomeRewardCode}</p> : null}
            </div>
          ) : null}
          {!receiptCancelled && receipt.claimPath ? (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-saffron/70 bg-saffron/10 p-3">
              <QRCodeSVG
                value={`${window.location.origin}${receipt.claimPath}`}
                size={96}
                level="M"
                bgColor="#ffffff"
                fgColor="#1A1614"
              />
              <div>
                <p className="text-xs font-semibold">Customer collects on their phone</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink/60">
                  Customer scans once — the stamps and points go straight to their loyalty card.
                </p>
              </div>
            </div>
          ) : !receiptCancelled && registerUrls[branchId] ? (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-ink/15 p-3">
              <QRCodeSVG value={registerUrls[branchId]} size={84} level="M" bgColor="#ffffff" fgColor="#1A1614" />
              <div>
                <p className="text-xs font-semibold">Join the loyalty club</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink/60">
                  Scan with a phone camera to earn stamps and points on every visit.
                </p>
              </div>
            </div>
          ) : null}
          {receiptCancelled ? (
            <p className="mt-4 rounded-2xl bg-pomegranate/10 p-3 text-center text-xs leading-relaxed text-pomegranate">
              This order is cancelled. Payment is marked refunded and loyalty earned on it has been reversed. It will show as
              CANCELLED in reports.
            </p>
          ) : null}
          {cancelError ? (
            <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-center text-xs text-red-700">{cancelError}</p>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3 print:hidden">
            {!receiptCancelled ? (
              <>
                <button type="button" onClick={() => window.print()} className={buttonClass("outline", "md", "flex-1")}>
                  <Printer className="h-4 w-4" /> Print
                </button>
                <button
                  type="button"
                  onClick={cancelPlacedOrder}
                  disabled={cancellingReceipt}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-pomegranate/40 bg-white px-4 py-2.5 text-sm font-semibold text-pomegranate transition hover:bg-pomegranate/5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" /> {cancellingReceipt ? "Cancelling…" : "Cancel order"}
                </button>
              </>
            ) : null}
            <button type="button" onClick={() => setReceipt(null)} className={buttonClass("primary", "md", "flex-1")}>
              New sale
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-6">
      {scanning ? <Scanner onToken={handleToken} onClose={() => setScanning(false)} /> : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Till · new sale</h1>
          <p className="text-xs text-ink/60">Scan or skip the customer, tap the items, then take payment.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="olive"><Store className="h-3 w-3" /> {branches.length} branch</Badge>
          <button type="button" onClick={() => setScanning(true)} className={buttonClass("secondary", "md")}>
            <Camera className="h-4 w-4" /> Scan QR
          </button>
        </div>
      </div>

      <StepGuide
        className="mt-5"
        steps={[
          {
            label: "Find the customer",
            hint: customer ? `${customer.name} selected` : "Scan their QR, or skip for a walk-in.",
            done: Boolean(customer),
          },
          {
            label: "Tap the items",
            hint: cart.length ? `${cart.reduce((n, line) => n + line.quantity, 0)} item(s) in the cart` : "Tap a product to add it.",
            done: cart.length > 0,
          },
          { label: "Take payment", hint: "Choose cash, card or Juice, then charge." },
        ]}
      />

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-ink/10 bg-white/70 p-4">
            <form onSubmit={handleLookup} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/65" />
                <Input name="query" placeholder="Mobile number, customer ID or email" className="ps-10" />
              </div>
              <button type="submit" disabled={lookupPending} className={buttonClass("outline", "md")}>
                {lookupPending ? "…" : "Find"}
              </button>
            </form>
            <FormMessage error={lookupState.error ?? resolveError ?? undefined} />
            {customer ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-olive/10 p-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-olive/20 text-olive">
                    <UserRound className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{customer.name}</p>
                    <p className="text-xs text-ink/65">{customer.mobile} · {customer.publicId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="rounded-full bg-white px-3 py-1 font-semibold">{customer.stampsBalance} stamps</span>
                  <span className="rounded-full bg-white px-3 py-1 font-semibold">{customer.pointsBalance} pts</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomer(null);
                      setRewardId("");
                    }}
                    className="text-ink/60 hover:text-pomegranate"
                    aria-label="Remove customer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="grid max-h-[62vh] gap-3 overflow-y-auto pe-1 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => addProduct(product)}
                className="overflow-hidden rounded-xl border border-ink/10 bg-white/70 text-start transition hover:border-saffron hover:shadow-md"
              >
                <span className="relative block aspect-[4/3] w-full overflow-hidden bg-cream">
                  <SafeImage src={product.image} alt={product.name} sizes="(max-width: 640px) 50vw, 220px" className="transition-transform duration-300 hover:scale-105" />
                </span>
                <span className="block p-3">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-ink/60">{product.category}</span>
                  <span className="mt-1 line-clamp-2 block text-sm font-semibold leading-tight">{product.name}</span>
                  <span className="mt-2 block text-sm font-bold text-pomegranate">{formatMoney(product.price)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleCheckout} className="h-fit space-y-4 rounded-2xl border border-ink/10 bg-white/80 p-5 shadow-[var(--shadow-card)]">
          <input type="hidden" name="items" value={itemsJson} />
          <input type="hidden" name="customerId" value={customer?.id ?? ""} />
          <input type="hidden" name="branchId" value={branchId} />
          <input type="hidden" name="payment" value={payment} />
          <input type="hidden" name="idempotencyKey" value={idempotencyKey} />

          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">Current sale</h2>
            <div className="flex items-center gap-2">
              <Badge tone="outline"><ScanLine className="h-3 w-3" /> {cart.reduce((n, l) => n + l.quantity, 0)} items</Badge>
              <button
                type="button"
                onClick={cancelSale}
                disabled={checkoutPending || (!cart.length && !customer)}
                className="inline-flex items-center gap-1 rounded-full border border-pomegranate/30 px-2.5 py-1 text-[11px] font-semibold text-pomegranate transition hover:bg-pomegranate/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <XCircle className="h-3 w-3" /> Cancel sale
              </button>
            </div>
          </div>

          <FormMessage error={checkoutState.error} />

          <div className="max-h-56 space-y-2 overflow-y-auto">
            {cart.length ? (
              cart.map((line) => (
                <div key={line.product.id} className="flex items-center gap-2 rounded-xl bg-cream/70 p-2">
                  <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-cream">
                    <SafeImage src={line.product.image} alt={line.product.name} sizes="40px" fallbackLabel={line.product.name} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold">{line.product.name}</p>
                    <p className="text-[11px] text-ink/60">{formatMoney(line.product.price)}</p>
                  </div>
                  <button type="button" onClick={() => changeQuantity(line.product.id, -1)} className="rounded-full border border-ink/10 p-1"><Minus className="h-3 w-3" /></button>
                  <span className="w-5 text-center text-xs font-bold">{line.quantity}</span>
                  <button type="button" onClick={() => changeQuantity(line.product.id, 1)} className="rounded-full border border-ink/10 p-1"><Plus className="h-3 w-3" /></button>
                  <button type="button" onClick={() => setCart((c) => c.filter((l) => l.product.id !== line.product.id))} className="text-ink/65 hover:text-pomegranate"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-ink/15 p-4 text-center text-xs text-ink/60">
                No items yet — tap a product from the list to add it here.
              </p>
            )}
          </div>

          {branches.length > 1 ? (
            <Field label="Branch" htmlFor="branchSelect">
              <Select id="branchSelect" value={branchId} onChange={(event) => setBranchId(event.target.value)}>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>{branch.name} ({branch.code})</option>
                ))}
              </Select>
            </Field>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Field label="Coupon" htmlFor="coupon">
                <Input
                  id="coupon"
                  name="coupon"
                  placeholder="Optional"
                  value={coupon}
                  onChange={(event) => setCoupon(event.target.value)}
                  autoComplete="off"
                />
              </Field>
              {quote?.couponError ? <p className="mt-1 text-[11px] text-pomegranate">{quote.couponError}</p> : null}
            </div>
            <div>
              <Field label="Reward" htmlFor="rewardId">
                <Select
                  id="rewardId"
                  name="rewardId"
                  value={rewardId}
                  onChange={(event) => setRewardId(event.target.value)}
                  disabled={!customer?.rewards.length}
                >
                  <option value="">None</option>
                  {customer?.rewards.map((reward) => (
                    <option key={reward.id} value={reward.id}>{reward.name} ({reward.code})</option>
                  ))}
                </Select>
              </Field>
              {quote?.rewardError ? <p className="mt-1 text-[11px] text-pomegranate">{quote.rewardError}</p> : null}
            </div>
          </div>
          <p className="text-[11px] text-ink/60">
            Both are optional. Rewards only appear after you select a customer.
          </p>

          <Field label="Collect later" htmlFor="scheduledFor" hint="Optional — leave empty for a now order. WhatsApp and phone orders should use this.">
            <Input id="scheduledFor" name="scheduledFor" type="datetime-local" value={schedule} onChange={(event) => setSchedule(event.target.value)} />
          </Field>

          <Field label="Kitchen notes" htmlFor="notes">
            <Textarea id="notes" name="notes" className="min-h-16" value={notes} onChange={(event) => setNotes(event.target.value)} />
          </Field>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/60">Payment</p>
            <div className="grid grid-cols-3 gap-2">
              {([
                ["CASH", "Cash"],
                ["CARD_TERMINAL", "Card"],
                ["JUICE", "Juice"],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPayment(value)}
                  className={cn(
                    "rounded-xl border px-2 py-2 text-xs font-semibold transition",
                    payment === value ? "border-pomegranate bg-pomegranate/5 text-pomegranate" : "border-ink/10 bg-white text-ink/65"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 border-t border-ink/10 pt-3 text-sm">
            <div className="flex justify-between text-ink/60">
              <span>Subtotal</span>
              <span>{formatMoney(quote && !quote.error ? quote.subtotal : subtotal)}</span>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-pomegranate">
                <span>Discount</span>
                <span>-{formatMoney(discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between pt-1 text-base font-bold">
              <span>Total {quoting ? <span className="text-[11px] font-normal text-ink/50">calculating…</span> : null}</span>
              <span>{formatMoney(total)}</span>
            </div>
          </div>
          {quote?.error ? <p className="rounded-lg bg-red-50 px-2 py-1.5 text-[11px] text-red-700">{quote.error}</p> : null}

          {payment === "CASH" ? (
            <div className="space-y-2 rounded-xl border border-dashed border-gold/50 bg-cream/60 p-3">
              <div className="flex items-center gap-2">
                <Banknote className="h-4 w-4 text-olive" />
                <p className="text-xs font-semibold uppercase tracking-wide text-ink/70">Cash calculator</p>
              </div>
              <Field label="Cash received (Rs)" htmlFor="cashReceived">
                <Input
                  id="cashReceived"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={`Total to collect ${formatMoney(total)}`}
                  value={cashReceived}
                  onChange={(event) => setCashReceived(event.target.value.replace(/[^\d]/g, ""))}
                />
              </Field>
              {noteOptions.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {noteOptions.map((note, index) => (
                    <button
                      key={note}
                      type="button"
                      onClick={() => setCashReceived(String(note))}
                      className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink/70 hover:border-gold"
                    >
                      {index === 0 ? `Exact ${formatMoney(note)}` : formatMoney(note)}
                    </button>
                  ))}
                </div>
              ) : null}
              {received > 0 && total > 0 ? (
                received >= total ? (
                  <div className="rounded-lg bg-olive/10 p-3 text-olive">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide">Change to give back</span>
                      <span className="font-display text-2xl font-semibold">{formatMoney(Math.max(0, change))}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-olive/80">
                      Received {formatMoney(received)} − Total {formatMoney(total)}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-lg bg-pomegranate/10 p-3 text-pomegranate">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide">Still to pay</span>
                      <span className="font-display text-2xl font-semibold">{formatMoney(total - received)}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-pomegranate/80">
                      Received {formatMoney(received)} of {formatMoney(total)}
                    </p>
                  </div>
                )
              ) : null}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={checkoutPending || quoting || !cart.length || !branchId || !cashReady}
            className={buttonClass("primary", "lg", "w-full")}
          >
            {checkoutPending ? "Processing…" : `Charge ${formatMoney(total)}`}
          </button>
          {payment === "CASH" && cart.length && !cashReady ? (
            <p className="text-center text-[11px] text-ink/60">
              {cashReceived ? "Cash received is less than the total." : "Enter the cash received to calculate change."}
            </p>
          ) : null}
          <p className="text-center text-[11px] text-ink/60">Sandbox payments auto-approve. Live Juice requires credentials.</p>
        </form>
      </div>
    </div>
  );
}
