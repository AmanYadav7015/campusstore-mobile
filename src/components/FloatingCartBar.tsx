import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CampusColors as C } from '@/constants/campus';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/utils/cart-logic';

// Space a scrolling screen should add at the bottom while the bar is visible,
// so the last product is never hidden behind it.
export const CART_BAR_SPACE = 84;

// Summary pill shown above the content on Home and category screens.
// Hidden while the basket is empty; everything it shows is derived in CartContext.
export default function FloatingCartBar() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { totalItems, totalAmount } = useCart();

  if (totalItems === 0) return null;

  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { bottom: insets.bottom + 12 }]}>
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && styles.barPressed]}
        onPress={() => router.push('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${totalItems} ${totalItems === 1 ? 'item' : 'items'}, ${formatRupees(totalAmount)}`}
      >
        <View>
          <Text style={styles.count}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Text>
          <Text style={styles.amount}>{formatRupees(totalAmount)}</Text>
        </View>
        <Text style={styles.action}>View Cart ›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.green,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  barPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  count: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DCFCE7',
  },
  amount: {
    fontSize: 17,
    fontWeight: '900',
    color: C.white,
  },
  action: {
    fontSize: 15,
    fontWeight: '800',
    color: C.white,
  },
});
