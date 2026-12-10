import { cn } from "@/lib/utils";

export function StampRow({ stamps, total = 10, size = "md" }: { stamps: number; total?: number; size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? "h-10 w-10 text-sm" : size === "sm" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-xs";
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={`${stamps} of ${total} stamps`}>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "flex items-center justify-center rounded-full border font-bold transition",
            dims,
            i < stamps
              ? "border-saffron bg-gradient-to-br from-saffron to-[#d18a1e] text-ink shadow-[0_6px_14px_-8px_rgba(227,163,60,0.9)]"
              : "border-dashed border-ink/20 bg-white/40 text-ink/25"
          )}
        >
          {i < stamps ? "★" : i + 1}
        </span>
      ))}
    </div>
  );
}
