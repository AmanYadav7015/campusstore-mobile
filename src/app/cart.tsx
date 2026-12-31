import React from 'react';
import { Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CartRow from '@/components/CartRow';
import { CampusColors as C } from '@/constants/campus';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/utils/cart-logic';

// Alert.alert with buttons does nothing on web, so use window.confirm there.
function confirmClear(onConfirm: () => void) {
  const title = 'Clear cart?';
  const message = 'This removes every item from your cart.';
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear Cart', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartItems, totalItems, totalAmount, addToCart, decrementQuantity, removeFromCart, clearCart } =
    useCart();

  const startShopping = () => router.navigate('/');

  // Empty basket: friendly message, no stale total or checkout button.
  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyScreen}>
        <Stack.Screen options={{ title: 'Your Cart' }} />
        <View style={styles.emptyCircle}>
          <Text style={styles.emptyEmoji}>🛒</Text>
        </View>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>Add some campus essentials and they will show up here.</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          onPress={startShopping}
          accessibilityRole="button"
        >
          <Text style={styles.primaryText}>Start Shopping</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: 'Your Cart',
          headerRight: () => (
            <Pressable
              onPress={() => confirmClear(clearCart)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear cart"
            >
              <Text style={styles.clear}>Clear</Text>
            </Pressable>
          ),
        }}
      />
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <CartRow
            item={item}
            onIncrease={() => addToCart(item.product)}
            onDecrease={decrementQuantity}
            onRemove={removeFromCart}
          />
        )}
      />
      <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
        <View>
          <Text style={styles.footerLabel}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'} · {cartItems.length}{' '}
            {cartItems.length === 1 ? 'product' : 'products'}
          </Text>
          <Text style={styles.footerTotal}>{formatRupees(totalAmount)}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          onPress={startShopping}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>Keep shopping</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  listContent: { padding: 12 },
  separator: { height: 10 },
  clear: { fontSize: 15, fontWeight: '800', color: C.danger },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  footerLabel: { fontSize: 12, color: C.textMuted, fontWeight: '600' },
  footerTotal: { fontSize: 22, fontWeight: '900', color: C.text },
  secondaryButton: {
    borderWidth: 1.5,
    borderColor: C.green,
    backgroundColor: C.greenSoft,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  secondaryText: { color: C.green, fontWeight: '800', fontSize: 14 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.97 }] },

  emptyScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: C.background,
  },
  emptyCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: C.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji: { fontSize: 50 },
  emptyTitle: { fontSize: 22, fontWeight: '900', color: C.text, marginTop: 16 },
  emptyText: { fontSize: 14, color: C.textMuted, textAlign: 'center', marginTop: 6 },
  primaryButton: {
    marginTop: 20,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  primaryText: { color: C.white, fontWeight: '800', fontSize: 15 },
});
