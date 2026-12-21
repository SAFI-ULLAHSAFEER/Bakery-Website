"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function KitchenAutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => router.refresh();
    const timer = window.setInterval(refresh, 15000);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router]);

  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      className="flex items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-3 py-2 text-xs font-semibold text-ink/65 hover:bg-white"
    >
      <RefreshCw className="h-3.5 w-3.5" /> Refresh now
    </button>
  );
}
