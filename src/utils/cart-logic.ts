import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Pure cart transitions. Each one takes the old array and returns a NEW array
// (or the same one when nothing changes). CartContext feeds them to setCartItems
// as functional updates, so rapid taps never lose a count.

// Add one unit: append a row the first time, bump its count afterwards.
// Identity is Product.id, never the display name.
export function addItem(items: CartItem[], product: Product): CartItem[] {
  // Robustness (A15): a product whose price isn't a usable number (e.g. a bad
  // row that normalised to NaN) would turn every total into NaN, so it is refused.
  if (!Number.isFinite(product.price) || product.price < 0) return items;
  if (!items.some((item) => item.product.id === product.id)) {
    return [...items, { product, count: 1 }];
  }
  return items.map((item) =>
    item.product.id === product.id ? { ...item, count: item.count + 1 } : item,
  );
}

// Remove one unit. A row that reaches zero is filtered out (no invisible zero rows).
// An unknown id is a no-op and returns the same array.
export function decrementItem(items: CartItem[], productId: string): CartItem[] {
  const row = items.find((item) => item.product.id === productId);
  if (!row) return items;
  if (row.count <= 1) return items.filter((item) => item.product.id !== productId);
  return items.map((item) =>
    item.product.id === productId ? { ...item, count: item.count - 1 } : item,
  );
}

// Totals are DERIVED from the rows every time, never stored in state, so they
// can't drift out of sync with the basket. Two units of one product are two
// items but one row.
export function getTotalItems(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.count, 0);
}

// Summed in paise (integers) and converted back, so 0.1 + 0.2 style float noise
// never shows up in a bill.
export function getLineTotal(item: CartItem): number {
  return (Math.round(item.product.price * 100) * item.count) / 100;
}

export function getTotalAmount(items: CartItem[]): number {
  const paise = items.reduce((sum, item) => sum + Math.round(item.product.price * 100) * item.count, 0);
  return paise / 100;
}

export function formatRupees(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

// Drop one whole row regardless of its count. Unknown id → same array.
export function removeItem(items: CartItem[], productId: string): CartItem[] {
  if (!items.some((item) => item.product.id === productId)) return items;
  return items.filter((item) => item.product.id !== productId);
}
