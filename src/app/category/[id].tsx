import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import ProductCard from '@/components/ProductCard';
import { CampusColors as C } from '@/constants/campus';
import { categories } from '@/data/categories';
import { products } from '@/data/products';
import { showCartComingSoon } from '@/utils/cart-alert';

export default function CategoryScreen() {
  const router = useRouter();

  // Typed route param from /category/[id]
  const { id } = useLocalSearchParams<{ id: string }>();

  // find → ONE category (or undefined); filter → MANY products (possibly [])
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Unknown category ID
  if (!category) {
    return (
      <ScrollView
        style={styles.screen}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.centered}
      >
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFoundCard}>
          <Text style={styles.emoji}>🧭</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.text}>
            We couldn&apos;t find a category with ID &quot;{id ?? 'unknown'}&quot;.
          </Text>
          <Pressable style={styles.backButton} onPress={goBack} accessibilityRole="button">
            <Text style={styles.backButtonText}>← Back to Home</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  // A4: ScrollView + map (FlatList comes in A5)
  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />
      <Text style={styles.title}>{category.name}</Text>
      <Text style={styles.count}>{categoryProducts.length} items available on campus</Text>

      <View style={styles.grid}>
        {categoryProducts.map((product) => (
          <View key={product.id} style={styles.cell}>
            <ProductCard product={product} onAdd={showCartComingSoon} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.background,
  },
  content: {
    padding: 12,
    paddingBottom: 40,
  },
  centered: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: C.text,
    paddingHorizontal: 4,
  },
  count: {
    fontSize: 14,
    color: C.textMuted,
    marginTop: 4,
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
  },
  cell: {
    width: '50%',
    paddingHorizontal: 6,
  },
  notFoundCard: {
    alignItems: 'center',
    backgroundColor: C.dangerSoft,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 28,
  },
  emoji: {
    fontSize: 48,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: C.danger,
    marginTop: 12,
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
    color: C.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
  backButton: {
    marginTop: 18,
    backgroundColor: C.danger,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButtonText: {
    color: C.white,
    fontWeight: '800',
    fontSize: 15,
  },
});
