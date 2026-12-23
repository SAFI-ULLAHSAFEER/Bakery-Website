export type LenisHandle = {
  on: (event: "scroll", callback: () => void) => () => void;
  destroy: () => void;
};

let current: LenisHandle | null = null;
const listeners = new Set<(lenis: LenisHandle | null) => void>();

export function setLenis(next: LenisHandle | null) {
  current = next;
  listeners.forEach((listener) => listener(next));
}

export function getLenis() {
  return current;
}

export function onLenis(callback: (lenis: LenisHandle | null) => void) {
  listeners.add(callback);
  callback(current);
  return () => {
    listeners.delete(callback);
  };
}

/**
 * Jump back to the top of the page. Works with Lenis when active and falls
 * back to native scrolling otherwise. Needed when a view swaps in place
 * (e.g. checkout form -> order confirmation) without a route change.
 */
export function scrollToTop() {
  const lenis = current as unknown as {
    scrollTo?: (target: number, opts?: Record<string, unknown>) => void;
  } | null;
  if (lenis?.scrollTo) {
    lenis.scrollTo(0, { immediate: true, force: true });
    return;
  }
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}
