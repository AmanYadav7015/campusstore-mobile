import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CampusColors as C } from '@/constants/campus';
import type { CartItem } from '@/types/cart';
import { formatRupees, getLineTotal } from '@/utils/cart-logic';

type CartRowProps = {
  item: CartItem;
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
  onRemove: (productId: string) => void;
};

// One basket row. It only displays a CartItem and reports taps upward;
// all the business logic lives in CartContext.
export default function CartRow({ item, onIncrease, onDecrease, onRemove }: CartRowProps) {
  const { product, count } = item;
  const [imageFailed, setImageFailed] = useState(false);
  const lineTotal = getLineTotal(item);

  return (
    <View style={styles.row}>
      <View style={styles.imageBox}>
        {imageFailed ? (
          <Text style={styles.fallback}>{product.name.charAt(0)}</Text>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={product.name}
            onError={() => setImageFailed(true)}
          />
        )}
      </View>

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        {/* package size from the catalogue, NOT the selected count */}
        <Text style={styles.meta}>
          {product.quantity} · {formatRupees(product.price)} each
        </Text>
        <View style={styles.controls}>
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepButton}
              onPress={() => onDecrease(product.id)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Decrease ${product.name}`}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.count} accessibilityLabel={`${count} selected`}>
              {count}
            </Text>
            <Pressable
              style={styles.stepButton}
              onPress={() => onIncrease(product.id)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Increase ${product.name}`}
            >
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => onRemove(product.id)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from cart`}
          >
            <Text style={styles.remove}>Remove</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.lineTotal} accessibilityLabel={`Line total ${formatRupees(lineTotal)}`}>
        {formatRupees(lineTotal)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 10,
    gap: 12,
  },
  imageBox: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: C.primarySoft,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: { width: '100%', height: '100%' },
  fallback: { fontSize: 24, fontWeight: '800', color: C.primary },
  details: { flex: 1, minWidth: 0 },
  name: { fontSize: 14, fontWeight: '700', color: C.text },
  meta: { fontSize: 12, color: C.textMuted, marginTop: 2 },
  controls: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 14 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.green,
    borderRadius: 10,
    overflow: 'hidden',
  },
  stepButton: { paddingHorizontal: 10, paddingVertical: 4 },
  stepText: { fontSize: 16, fontWeight: '900', color: C.white },
  count: { minWidth: 20, textAlign: 'center', fontSize: 13, fontWeight: '800', color: C.white },
  remove: { fontSize: 12, fontWeight: '700', color: C.danger },
  lineTotal: { fontSize: 15, fontWeight: '800', color: C.text },
});
