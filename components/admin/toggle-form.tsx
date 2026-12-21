"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import type { CatalogState } from "@/app/actions/catalog";

export function ToggleForm({
  action,
  fields,
  label,
  variant = "outline",
  confirm,
}: {
  action: (state: CatalogState, formData: FormData) => Promise<CatalogState>;
  fields: Record<string, string>;
  label: string;
  variant?: "primary" | "outline" | "ghost" | "danger" | "gold" | "secondary";
  confirm?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      className="inline-flex flex-col items-start gap-1"
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <SubmitButton pending={pending} variant={variant} size="sm">
        {label}
      </SubmitButton>
      {state.error ? (
        <span role="alert" className="max-w-40 text-[11px] text-red-700">
          {state.error}
        </span>
      ) : null}
    </form>
  );
}
