import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CampusColors as C } from '@/constants/campus';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  // The count comes straight from the shared cart; the card keeps no count of its own.
  const count = getProductCount(product.id);
  // If the photo fails to load (e.g. no internet), show the first letter instead.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.imageBox}>
        {imageFailed ? (
          <Text style={styles.fallbackText}>{product.name.charAt(0)}</Text>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={product.name}
            onError={() => setImageFailed(true)}
          />
        )}
        <View style={styles.timeChip}>
          <Text style={styles.timeChipText}>⚡ 15 MINS</Text>
        </View>
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.quantity}>{product.quantity}</Text>

      <View style={styles.footer}>
        <Text style={styles.price}>₹{product.price}</Text>
        {count === 0 ? (
          <Pressable
            // Simple press feedback: the button shrinks a little while pressed.
            style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
            onPress={() => addToCart(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}
          >
            <Text style={styles.addText}>ADD</Text>
          </Pressable>
        ) : (
          <View style={styles.stepper}>
            <Pressable
              style={({ pressed }) => [styles.stepButton, pressed && styles.stepButtonPressed]}
              onPress={() => decrementQuantity(product.id)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Decrease ${product.name}`}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text
              style={styles.stepCount}
              accessibilityLabel={`${count} of ${product.name} in cart`}
            >
              {count}
            </Text>
            <Pressable
              style={({ pressed }) => [styles.stepButton, pressed && styles.stepButtonPressed]}
              onPress={() => addToCart(product)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Increase ${product.name}`}
            >
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 10,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: C.primarySoft,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackText: {
    fontSize: 34,
    fontWeight: '800',
    color: C.primary,
  },
  timeChip: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    backgroundColor: C.white,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  timeChipText: {
    fontSize: 9,
    fontWeight: '800',
    color: C.text,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
    marginTop: 8,
    minHeight: 36, // keeps cards aligned whether the name is 1 or 2 lines
  },
  quantity: {
    fontSize: 12,
    color: C.textMuted,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: C.text,
  },
  addButton: {
    backgroundColor: C.greenSoft,
    borderWidth: 1.5,
    borderColor: C.green,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  addButtonPressed: {
    backgroundColor: '#DCFCE7',
    transform: [{ scale: 0.92 }],
  },
  // Compact minus / count / plus so it still fits a half-width card.
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.green,
    borderRadius: 10,
    overflow: 'hidden',
  },
  stepButton: {
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  stepButtonPressed: {
    backgroundColor: C.primaryDark,
  },
  stepText: {
    fontSize: 16,
    fontWeight: '900',
    color: C.white,
  },
  stepCount: {
    minWidth: 18,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '800',
    color: C.white,
  },
  addText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.green,
  },
});
