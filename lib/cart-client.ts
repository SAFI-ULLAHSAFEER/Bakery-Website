export type CartItem = {
  id: string;
  name: string;
  price: number;
  image?: string | null;
  quantity: number;
};

const KEY = "sba_cart_v1";
export const CART_EVENT = "sba-cart-updated";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(parsed) ? parsed.filter((i) => i && i.id && i.quantity > 0) : [];
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_EVENT));
}

export function addToCart(item: Omit<CartItem, "quantity">, quantity = 1) {
  const cart = readCart();
  const existing = cart.find((i) => i.id === item.id);
  if (existing) existing.quantity = Math.min(existing.quantity + quantity, 30);
  else cart.push({ ...item, quantity: Math.min(Math.max(quantity, 1), 30) });
  writeCart(cart);
}

export function setQuantity(id: string, quantity: number) {
  const cart = readCart();
  const next = cart
    .map((i) => (i.id === id ? { ...i, quantity: Math.max(0, Math.min(quantity, 30)) } : i))
    .filter((i) => i.quantity > 0);
  writeCart(next);
}

export function removeFromCart(id: string) {
  writeCart(readCart().filter((i) => i.id !== id));
}

export function clearCart() {
  writeCart([]);
}

export function cartTotal(items: CartItem[]) {
  return Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
}

export function cartCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
