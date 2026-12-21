"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function TrackAutoRefresh({ label }: { label: string }) {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), 30000);
    return () => window.clearInterval(timer);
  }, [router]);

  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      title={label}
      aria-label={label}
      className="flex shrink-0 items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-3 py-2 text-[11px] font-semibold text-ink/60 hover:bg-white"
    >
      <RefreshCw className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
