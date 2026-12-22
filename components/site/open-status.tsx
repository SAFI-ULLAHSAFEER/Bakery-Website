"use client";

import { useEffect, useState } from "react";

const MAURITIUS_OFFSET_MS = 4 * 60 * 60 * 1000;

type StatusState = {
  open: boolean;
  remaining: number;
};

/** Opening hours: Sat–Thu 10:00–22:00, Fri 14:00–22:00 (Mauritius, UTC+4). */
function getStatus(): StatusState {
  const now = new Date(Date.now() + MAURITIUS_OFFSET_MS);
  const day = now.getUTCDay(); // 0 Sun … 5 Fri, 6 Sat
  const secs = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
  const openSec = day === 5 ? 14 * 3600 : 10 * 3600;
  const closeSec = 22 * 3600;

  if (secs >= openSec && secs < closeSec) {
    return { open: true, remaining: closeSec - secs };
  }

  let remaining = secs < openSec ? openSec - secs : 24 * 3600 - secs + openSec;
  // Skip to Friday's late opening / Saturday's normal opening when needed.
  if (secs >= closeSec) {
    const nextDay = (day + 1) % 7;
    if (nextDay === 5) remaining = 24 * 3600 - secs + 14 * 3600;
  }
  return { open: false, remaining };
}

function format(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export function OpenStatus({
  labels,
}: {
  labels: { openNow: string; closedNow: string; closesIn: string; opensIn: string };
}) {
  const [status, setStatus] = useState<StatusState | null>(null);

  useEffect(() => {
    const tick = () => setStatus(getStatus());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-laam-sand/35 bg-navy-deep/60 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-laam-cream/85 backdrop-blur">
      <span aria-hidden className={`live-dot ${status?.open ? "is-open" : "is-closed"}`} />
      {status ? (
        <span suppressHydrationWarning className="inline-flex items-center gap-1.5">
          <span>{status.open ? labels.openNow : labels.closedNow}</span>
          <span className="text-laam-sand/70">·</span>
          <span>{status.open ? labels.closesIn : labels.opensIn}</span>
          <span dir="ltr" className="tabular-nums text-laam-sand">
            {format(status.remaining)}
          </span>
        </span>
      ) : (
        <span className="opacity-60">· · ·</span>
      )}
    </span>
  );
}
