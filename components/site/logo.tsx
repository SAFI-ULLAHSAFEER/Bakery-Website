import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  href,
  light = false,
  sub = "Shawarma · Falafel",
}: {
  className?: string;
  href?: string;
  light?: boolean;
  sub?: string;
}) {
  const content = (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-laam-sand/65 bg-navy shadow-[0_10px_24px_-14px_rgba(8,12,24,0.9)]">
        <Image
          src="/brand/logo/laam-logo.jpg"
          alt="LAAM"
          width={88}
          height={88}
          className="h-full w-full scale-[1.28] object-cover object-center"
        />
      </span>
      <span className="leading-none">
        <span
          dir="ltr"
          className={cn(
            "block font-poster text-[22px] font-extrabold uppercase tracking-[0.08em]",
            light ? "text-laam-cream" : "text-navy",
          )}
        >
          LAAM
        </span>
        <span
          className={cn(
            "mt-0.5 block text-[9px] font-bold uppercase tracking-[0.22em]",
            light ? "text-laam-sand" : "text-gold-dark",
          )}
        >
          {sub}
        </span>
      </span>
    </span>
  );
  if (href) return <Link href={href}>{content}</Link>;
  return content;
}
