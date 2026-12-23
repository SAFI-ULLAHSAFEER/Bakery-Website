"use client";

import { type FormEvent, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";
import { QRCodeSVG } from "qrcode.react";
import {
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
} from "lucide-react";
import {
  lookupCustomerAction,
  posCheckoutAction,
  resolveCustomerQrAction,
  type PosCheckoutState,
  type PosCustomer,
  type PosLookupState,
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
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [receipt, setReceipt] = useState<PosCheckoutState["outcome"] | null>(null);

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
        setCart([]);
        setCustomer(null);
        setQuery("");
        setIdempotencyKey(crypto.randomUUID());
        scrollToTop();
      }
    });
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle || customer) return products;
    return products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(needle));
  }, [products, query, customer]);

  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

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
    } else {
      setResolveError(result.error ?? "Could not resolve QR.");
    }
  }

  if (receipt) {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <div className="rounded-[2rem] border border-ink/10 bg-white p-7 shadow-[var(--shadow-soft)]">
          <div className="text-center">
            <p className="eyebrow">Payment received</p>
            <h1 className="mt-2 font-display text-3xl font-semibold">{formatMoney(receipt.total)}</h1>
            <p className="mt-1 font-mono text-sm text-ink/65">{receipt.orderNo}</p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-olive/10 px-3.5 py-1.5 text-xs font-semibold text-olive">
              <ChefHat className="h-3.5 w-3.5" /> Sent to the kitchen — chef board updated
            </p>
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
          {receipt.stampsEarned ? (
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
          {receipt.claimPath ? (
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
          ) : registerUrls[branchId] ? (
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
          <div className="mt-6 flex gap-3 print:hidden">
            <button type="button" onClick={() => window.print()} className={buttonClass("outline", "md", "flex-1")}>
              <Printer className="h-4 w-4" /> Print
            </button>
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
                  <button type="button" onClick={() => setCustomer(null)} className="text-ink/60 hover:text-pomegranate">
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
          <input type="hidden" name="items" value={JSON.stringify(cart.map((line) => ({ productId: line.product.id, quantity: line.quantity })))} />
          <input type="hidden" name="customerId" value={customer?.id ?? ""} />
          <input type="hidden" name="branchId" value={branchId} />
          <input type="hidden" name="payment" value={payment} />
          <input type="hidden" name="idempotencyKey" value={idempotencyKey} />

          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Current sale</h2>
            <Badge tone="outline"><ScanLine className="h-3 w-3" /> {cart.reduce((n, l) => n + l.quantity, 0)} items</Badge>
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
            <Field label="Coupon" htmlFor="coupon"><Input id="coupon" name="coupon" placeholder="Optional" /></Field>
            <Field label="Reward" htmlFor="rewardId">
              <Select id="rewardId" name="rewardId" defaultValue="" disabled={!customer?.rewards.length}>
                <option value="">None</option>
                {customer?.rewards.map((reward) => (
                  <option key={reward.id} value={reward.id}>{reward.name} ({reward.code})</option>
                ))}
              </Select>
            </Field>
          </div>
          <p className="text-[11px] text-ink/60">
            Both are optional. Rewards only appear after you select a customer.
          </p>

          <Field label="Kitchen notes" htmlFor="notes"><Textarea id="notes" name="notes" className="min-h-16" /></Field>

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

          <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-bold">
            <span>Total</span>
            <span>{formatMoney(subtotal)}</span>
          </div>

          <button
            type="submit"
            disabled={checkoutPending || !cart.length || !branchId}
            className={buttonClass("primary", "lg", "w-full")}
          >
            {checkoutPending ? "Processing…" : `Charge ${formatMoney(subtotal)}`}
          </button>
          <p className="text-center text-[11px] text-ink/60">Sandbox payments auto-approve. Live Juice requires credentials.</p>
        </form>
      </div>
    </div>
  );
}
