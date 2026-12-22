"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Remounts the page body on navigation so the 3D entrance replays per route. */
export function PageStage({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-stage-3d">
      {children}
    </div>
  );
}
