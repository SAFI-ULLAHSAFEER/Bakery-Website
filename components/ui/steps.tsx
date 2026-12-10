import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type Step = { label: string; hint?: string; done?: boolean };

export function StepGuide({ steps, className }: { steps: Step[]; className?: string }) {
  return (
    <ol className={cn("grid gap-2 sm:grid-cols-3", className)}>
      {steps.map((step, index) => (
        <li
          key={step.label}
          className={cn(
            "flex items-start gap-2.5 rounded-2xl border px-3 py-2.5",
            step.done ? "border-olive/30 bg-olive/10" : "border-ink/10 bg-white/60"
          )}
        >
          <span
            className={cn(
              "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
              step.done ? "bg-olive text-white" : "bg-pomegranate/10 text-pomegranate"
            )}
          >
            {step.done ? <Check className="h-3.5 w-3.5" /> : index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-ink">{step.label}</p>
            {step.hint ? <p className="text-[11px] leading-snug text-ink/45">{step.hint}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
