import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartContextValue = {
  cartItems: CartItem[];
  // Add one unit: creates the row the first time, bumps its count afterwards.
  addToCart: (product: Product) => void;
  // How many units of this product are in the basket (0 when absent).
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = useCallback((product: Product) => {
    // Functional update: always starts from the latest state, never mutates it.
    setCartItems((current) => {
      // Identity is Product.id, NOT the name — two products can share a name.
      const exists = current.some((item) => item.product.id === product.id);
      if (!exists) return [...current, { product, count: 1 }];
      return current.map((item) =>
        item.product.id === product.id ? { ...item, count: item.count + 1 } : item,
      );
    });
  }, []);

  const getProductCount = useCallback(
    (productId: string) => cartItems.find((item) => item.product.id === productId)?.count ?? 0,
    [cartItems],
  );

  const value = useMemo(
    () => ({ cartItems, addToCart, getProductCount }),
    [cartItems, addToCart, getProductCount],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside <CartProvider>.');
  return context;
}
