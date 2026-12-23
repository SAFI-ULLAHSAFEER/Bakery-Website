"use client";

import { useEffect } from "react";
import { saveTrackedOrder } from "@/lib/tracking-client";

/** Remembers the viewed order so it stays reachable after leaving the tracking page. */
export function TrackRemember({ orderNo, trackPath }: { orderNo: string; trackPath: string }) {
  useEffect(() => {
    saveTrackedOrder({ orderNo, trackPath });
  }, [orderNo, trackPath]);

  return null;
}
