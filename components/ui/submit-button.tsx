"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { ComponentProps } from "react";

export function SubmitButton({
  pending,
  children,
  variant = "primary",
  size = "md",
  className,
}: {
  pending?: boolean;
  children: ReactNode;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
}) {
  return (
    <Button type="submit" disabled={pending} variant={variant} size={size} className={className}>
      {pending ? "Please wait…" : children}
    </Button>
  );
}
