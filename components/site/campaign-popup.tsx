"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Sparkles, X } from "lucide-react";

export function CampaignPopup({
  campaign,
  locale,
  eyebrow,
  ctaLabel,
  closeLabel,
}: {
  campaign: { id: string; name: string; message: string };
  locale: string;
  eyebrow: string;
  ctaLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const storageKey = `laam_campaign_popup_${campaign.id}`;

  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey)) return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => setOpen(true), 1400);
    return () => window.clearTimeout(timer);
  }, [storageKey]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function dismiss() {
    setOpen(false);
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch {
      // ignore storage failures (private mode)
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-deep/75 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={campaign.name}
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-laam-sand/80 bg-laam-cream p-6 text-navy shadow-[0_36px_80px_-30px_rgba(4,8,18,0.95)] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label={closeLabel}
          className="absolute end-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-navy/15 bg-white/70 text-navy transition hover:bg-laam-sand"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-laam-sand">
          <Sparkles className="h-3.5 w-3.5" />
          {eyebrow}
        </span>

        <h2 className="mt-3 pe-8 font-display text-2xl font-semibold leading-tight sm:text-3xl">{campaign.name}</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-navy/75">{campaign.message}</p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href={`/${locale}/menu`}
            onClick={dismiss}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-navy bg-navy px-5 py-2.5 font-poster text-sm font-extrabold uppercase tracking-[0.06em] text-laam-cream transition hover:bg-navy-light"
          >
            {ctaLabel}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="rounded-full px-3 py-2 text-xs font-semibold text-navy/60 transition hover:text-navy"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
