import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Pure cart transitions. Each one takes the old array and returns a NEW array
// (or the same one when nothing changes). CartContext feeds them to setCartItems
// as functional updates, so rapid taps never lose a count.

// Add one unit: append a row the first time, bump its count afterwards.
// Identity is Product.id, never the display name.
export function addItem(items: CartItem[], product: Product): CartItem[] {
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
