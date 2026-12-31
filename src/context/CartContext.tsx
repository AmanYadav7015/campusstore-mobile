import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';
import { addItem, decrementItem } from '@/utils/cart-logic';

type CartContextValue = {
  cartItems: CartItem[];
  // Add one unit: creates the row the first time, bumps its count afterwards.
  addToCart: (product: Product) => void;
  // How many units of this product are in the basket (0 when absent).
  getProductCount: (productId: string) => number;
  // Remove one unit; the row disappears at zero. Unknown ids do nothing.
  decrementQuantity: (productId: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Functional updates: always start from the latest state, never mutate it.
  const addToCart = useCallback((product: Product) => {
    setCartItems((current) => addItem(current, product));
  }, []);

  const decrementQuantity = useCallback((productId: string) => {
    setCartItems((current) => decrementItem(current, productId));
  }, []);

  const getProductCount = useCallback(
    (productId: string) => cartItems.find((item) => item.product.id === productId)?.count ?? 0,
    [cartItems],
  );

  const value = useMemo(
    () => ({ cartItems, addToCart, getProductCount, decrementQuantity }),
    [cartItems, addToCart, getProductCount, decrementQuantity],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside <CartProvider>.');
  return context;
}
