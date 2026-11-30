import React from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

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

  // INVALID ID → "Category not found" (different from the empty-list state below)
  if (!category) {
    return (
      <ScrollView
        style={styles.notFoundScreen}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.notFoundContainer}
      >
        <StatusBar style="dark" />
        <Stack.Screen options={{ title: 'Category' }} />
        <Animated.View entering={ZoomIn.duration(450)} style={styles.figureCircleDanger}>
          <Text style={styles.figureEmoji}>🧭</Text>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(150).duration(450)} style={styles.centerBlock}>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We couldn&apos;t find a category with ID &quot;{id ?? 'unknown'}&quot;. It may have
            been moved, or the link is wrong.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
            onPress={goBack}
            accessibilityRole="button"
          >
            <Text style={styles.backButtonText}>← Back to Home</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />
      <FlatList
        style={styles.list}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.listContent}
        data={categoryProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        renderItem={({ item, index }) => (
          <Animated.View
            style={styles.cell}
            entering={FadeInDown.delay(index * 60).duration(400)}
          >
            <ProductCard product={item} onAdd={showCartComingSoon} />
          </Animated.View>
        )}
        ListHeaderComponent={
          <Animated.View entering={FadeInDown.duration(400)} style={styles.hero}>
            <Image source={{ uri: category.image }} style={styles.heroImage} resizeMode="cover" />
            <View style={styles.heroOverlay} />
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>{category.name}</Text>
              <View style={styles.countChip}>
                <Text style={styles.countChipText}>
                  {categoryProducts.length > 0
                    ? `${categoryProducts.length} ${categoryProducts.length === 1 ? 'item' : 'items'} · ⚡ delivered in 15 mins`
                    : 'Restocking soon'}
                </Text>
              </View>
            </View>
          </Animated.View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Animated.View entering={ZoomIn.duration(450)} style={styles.figureCircle}>
              <Text style={styles.figureEmoji}>📦</Text>
            </Animated.View>
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptyText}>
              {category.name} is a real category, but nothing is in stock right now. Check back
              after the next restock!
            </Text>
            <Pressable
              style={({ pressed }) => [styles.emptyButton, pressed && styles.backButtonPressed]}
              onPress={goBack}
              accessibilityRole="button"
            >
              <Text style={styles.emptyButtonText}>Browse other categories</Text>
            </Pressable>
          </View>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: C.background,
  },
  listContent: {
    padding: 12,
    paddingBottom: 40,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  cell: {
    flex: 1,
    maxWidth: '50%', // a lone last card stays half-width instead of stretching
  },

  // HEADER (category photo + title)
  hero: {
    height: 150,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    justifyContent: 'flex-end',
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  heroText: {
    padding: 16,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: C.white,
  },
  countChip: {
    alignSelf: 'flex-start',
    backgroundColor: C.accent,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 6,
  },
  countChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: C.text,
  },

  // FIGURES (big emoji in a circle)
  figureCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: C.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  figureCircleDanger: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  figureEmoji: {
    fontSize: 52,
  },

  // EMPTY (valid category, zero products)
  emptyBox: {
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 28,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.text,
    marginTop: 14,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: C.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  emptyButton: {
    marginTop: 18,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  emptyButtonText: {
    color: C.white,
    fontWeight: '700',
    fontSize: 14,
  },

  // NOT FOUND (invalid ID)
  notFoundScreen: {
    flex: 1,
    backgroundColor: C.dangerSoft,
  },
  notFoundContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  centerBlock: {
    alignItems: 'center',
  },
  notFoundTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: C.danger,
    marginTop: 18,
  },
  notFoundText: {
    fontSize: 15,
    lineHeight: 21,
    color: '#7F1D1D',
    textAlign: 'center',
    marginTop: 8,
  },
  backButton: {
    marginTop: 22,
    backgroundColor: C.danger,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  backButtonPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },
  backButtonText: {
    color: C.white,
    fontWeight: '800',
    fontSize: 15,
  },
});
