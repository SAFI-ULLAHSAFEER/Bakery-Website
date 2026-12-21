import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-sand text-ink/65">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <p className="text-sm font-semibold">{title}</p>
      {description ? <p className="max-w-sm text-xs text-ink/65">{description}</p> : null}
    </div>
  );
}
