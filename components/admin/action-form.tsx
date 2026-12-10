"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import type { AdminState } from "@/app/actions/admin";

export function ActionForm({
  action,
  children,
  submitLabel,
  variant = "primary",
  size = "sm",
  className,
  confirm,
}: {
  action: (state: AdminState, formData: FormData) => Promise<AdminState>;
  children: ReactNode;
  submitLabel: string;
  variant?: "primary" | "secondary" | "outline" | "gold" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  className?: string;
  confirm?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      {children}
      {state.error ? <p role="alert" className="mt-2 rounded-lg bg-red-50 px-2 py-1.5 text-xs text-red-700">{state.error}</p> : null}
      {state.success ? <p className="mt-2 rounded-lg bg-olive/10 px-2 py-1.5 text-xs text-olive">{state.success}</p> : null}
      <SubmitButton pending={pending} variant={variant} size={size} className="mt-2 w-full">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
