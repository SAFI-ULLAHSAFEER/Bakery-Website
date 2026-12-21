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
