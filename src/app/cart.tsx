import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CampusColors as C } from '@/constants/campus';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/utils/cart-logic';

// Placeholder until the full cart screen (A14): proves the route works and that
// the basket is shared.
export default function CartScreen() {
  const { totalItems, totalAmount } = useCart();
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Your cart</Text>
      <Text style={styles.text}>
        {totalItems} {totalItems === 1 ? 'item' : 'items'} · {formatRupees(totalAmount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.background },
  title: { fontSize: 22, fontWeight: '900', color: C.text },
  text: { fontSize: 15, color: C.textMuted, marginTop: 6 },
});
