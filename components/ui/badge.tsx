import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "gold" | "red" | "olive" | "ink" | "outline";
  className?: string;
}) {
  const tones = {
    neutral: "bg-sand/80 text-navy/80",
    gold: "bg-laam-sand/30 text-navy",
    red: "bg-pomegranate/12 text-pomegranate",
    olive: "bg-olive/15 text-olive",
    ink: "bg-navy text-laam-cream",
    outline: "border border-navy/20 text-navy/75",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, "neutral" | "gold" | "red" | "olive" | "ink"> = {
    PAID: "olive",
    DRAFT: "neutral",
    CANCELLED: "neutral",
    REFUNDED: "red",
    AVAILABLE: "gold",
    REDEEMED: "olive",
    EXPIRED: "neutral",
    PENDING: "gold",
    SENT: "olive",
    QUEUED: "gold",
    FAILED: "red",
    SKIPPED: "neutral",
    OWNER: "ink",
    STAFF: "neutral",
    SANDBOX: "gold",
    LIVE: "olive",
  };
  return <Badge tone={map[status] ?? "neutral"}>{status.replaceAll("_", " ")}</Badge>;
}
