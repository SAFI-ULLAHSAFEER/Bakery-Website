import { Sparkles } from "lucide-react";

export function Marquee({ items }: { items: string[] }) {
  const group = (
    <div className="flex shrink-0 items-center gap-10 pe-10">
      {items.map((item) => (
        <span key={item} className="flex items-center gap-10">
          <span className="whitespace-nowrap font-display text-sm uppercase tracking-[0.28em] text-cream/85">
            {item}
          </span>
          <Sparkles className="h-3.5 w-3.5 shrink-0 fill-gold text-gold" aria-hidden />
        </span>
      ))}
    </div>
  );

  return (
    <div className="marquee" dir="ltr">
      <div className="marquee-track">
        {group}
        <div aria-hidden>{group}</div>
      </div>
    </div>
  );
}
