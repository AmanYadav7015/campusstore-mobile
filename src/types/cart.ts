import type { Product } from './product';

// One row in the basket.
// - `product.quantity` is the PACKAGE size from the catalogue ("500 ml", "200 pages").
// - `count` is how many of that product the shopper selected.
// They are unrelated: 2 × "500 ml" bottles is count 2, not 1000.
export type CartItem = {
  product: Product;
  count: number;
};
