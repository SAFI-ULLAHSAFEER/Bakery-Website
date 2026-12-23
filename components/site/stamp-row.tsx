import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export function StampRow({ stamps, total = 10, size = "md" }: { stamps: number; total?: number; size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? "h-10 w-10 text-sm" : size === "sm" ? "h-7 w-7 text-[11px]" : "h-9 w-9 text-xs";
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={`${stamps} of ${total} stamps`}>
      {Array.from({ length: total }).map((_, i) => {
        const filled = i < stamps;
        return (
          <span
            key={i}
            style={{ "--stamp-i": `${Math.min(i, 14) * 55}ms` } as CSSProperties}
            className={cn(
              "flex items-center justify-center rounded-full border font-bold transition",
              dims,
              filled
                ? "stamp-pop border-saffron bg-gradient-to-br from-saffron to-[#d18a1e] text-ink shadow-[0_6px_14px_-8px_rgba(227,163,60,0.9)]"
                : "stamp-empty border-dashed border-ink/20 bg-white/40 text-ink/65"
            )}
          >
            {filled ? "★" : i + 1}
          </span>
        );
      })}
    </div>
  );
}
