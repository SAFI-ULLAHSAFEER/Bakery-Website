"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PackageSearch, ArrowRight } from "lucide-react";
import { readTrackedOrder, subscribeTrackedOrder, type TrackedOrder } from "@/lib/tracking-client";

export function TrackedOrderBanner({
  label,
  ctaLabel,
}: {
  label: string;
  ctaLabel: string;
}) {
  const [tracked, setTracked] = useState<TrackedOrder | null>(null);

  useEffect(() => {
    const sync = () => setTracked(readTrackedOrder());
    sync();
    return subscribeTrackedOrder(sync);
  }, []);

  if (!tracked) return null;

  return (
    <div className="mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-laam-sand/30 bg-navy-deep/80 px-5 py-3.5 text-laam-cream shadow-[0_20px_44px_-28px_rgba(4,8,18,0.95)]">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-laam-sand/15 text-laam-sand">
          <PackageSearch className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-laam-sand/75">{label}</p>
          <p className="truncate text-sm font-semibold">
            <span className="font-mono">{tracked.orderNo}</span>
          </p>
        </div>
      </div>
      <Link
        href={tracked.trackPath}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-laam-sand/60 bg-laam-cream px-4 py-2 font-poster text-xs font-extrabold uppercase tracking-[0.06em] text-navy transition hover:bg-laam-sand"
      >
        {ctaLabel}
        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
      </Link>
    </div>
  );
}
