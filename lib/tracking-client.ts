export type TrackedOrder = {
  orderNo: string;
  trackPath: string;
  savedAt: number;
};

const STORAGE_KEY = "laam_tracked_order";
const MAX_AGE_MS = 29 * 24 * 60 * 60 * 1000;

export const TRACKED_ORDER_EVENT = "laam:tracked-order";

export function saveTrackedOrder(order: { orderNo: string; trackPath: string }) {
  if (typeof window === "undefined") return;
  try {
    const value: TrackedOrder = { ...order, savedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    window.dispatchEvent(new Event(TRACKED_ORDER_EVENT));
  } catch {
    // Storage can be unavailable in private mode; tracking still works via the URL.
  }
}

export function readTrackedOrder(): TrackedOrder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TrackedOrder>;
    if (
      typeof parsed.orderNo !== "string" ||
      typeof parsed.trackPath !== "string" ||
      typeof parsed.savedAt !== "number" ||
      !parsed.trackPath.startsWith("/") ||
      Date.now() - parsed.savedAt > MAX_AGE_MS
    ) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return { orderNo: parsed.orderNo, trackPath: parsed.trackPath, savedAt: parsed.savedAt };
  } catch {
    return null;
  }
}

export function clearTrackedOrder() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(TRACKED_ORDER_EVENT));
  } catch {
    // Ignore storage errors.
  }
}

export function subscribeTrackedOrder(callback: () => void) {
  window.addEventListener(TRACKED_ORDER_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(TRACKED_ORDER_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
