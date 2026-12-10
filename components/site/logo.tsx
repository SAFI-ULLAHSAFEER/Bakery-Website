import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, href }: { className?: string; href?: string }) {
  const content = (
    <span className={cn("flex items-center gap-3", className)}>
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pomegranate shadow-[0_10px_24px_-14px_rgba(168,50,45,0.9)]">
        <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
          <path d="M24 6c8 0 14 6 14 14v22a2 2 0 0 1-2 2h-6V24a6 6 0 0 0-12 0v20H12a2 2 0 0 1-2-2V20C10 12 16 6 24 6Z" fill="#FAF5EC" />
          <circle cx="24" cy="17" r="2.6" fill="#E3A33C" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block font-display text-[17px] font-semibold tracking-tight text-ink">Bab-AlYemen</span>
        <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.28em] text-pomegranate">Shawarma &amp; Bakery</span>
      </span>
    </span>
  );
  if (href) return <Link href={href}>{content}</Link>;
  return content;
}
