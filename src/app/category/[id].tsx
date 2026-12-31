import React, { useEffect, useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import FloatingCartBar, { CART_BAR_SPACE } from '@/components/FloatingCartBar';
import ProductCard from '@/components/ProductCard';
import StateMessage from '@/components/StateMessage';
import { CampusColors as C } from '@/constants/campus';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import {
  CATEGORY_COLUMNS,
  isDatabaseId,
  PRODUCT_COLUMNS,
  toCategory,
  toProduct,
} from '@/utils/normalize';
import { supabase, SUPABASE_NOT_CONFIGURED } from '../../../utils/supabase';

// Four different outcomes, so the UI never confuses them:
//   loading → request failed → category doesn't exist → category exists (maybe 0 products)
type ScreenState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'not-found' }
  | { status: 'ready'; category: Category; products: Product[] };

// A grid cell is either a real product or a layout-only spacer (never sent to the DB).
type GridItem = { key: string; product: Product | null };

export default function CategoryScreen() {
  const router = useRouter();
  const { totalItems } = useCart();

  // Typed route param from /category/[id] — always a string, e.g. "7".
  const { id } = useLocalSearchParams<{ id: string }>();
  const validId = isDatabaseId(id);

  const [reloadKey, setReloadKey] = useState(0);
  // The result is stored together with the request it belongs to. When `id`
  // changes, the old category/products no longer match, so they are never shown.
  const requestKey = `${id}#${reloadKey}`;
  const [result, setResult] = useState<{ key: string; state: ScreenState } | null>(null);

  useEffect(() => {
    if (!supabase || !validId) return;
    const client = supabase;

    // `active` is switched off when id changes or the screen closes, so a slow
    // response for an old category can't overwrite the current one.
    let active = true;

    const load = async (): Promise<ScreenState> => {
      try {
        // Two independent requests, run at the same time.
        const [categoryResult, productResult] = await Promise.all([
          client.from('category').select(CATEGORY_COLUMNS).eq('id', id).maybeSingle(),
          client
            .from('products')
            .select(PRODUCT_COLUMNS)
            .eq('category_id', id) // filtered on the server, not with products.filter
            .order('id', { ascending: true }),
        ]);

        if (categoryResult.error) return { status: 'error', message: categoryResult.error.message };
        if (productResult.error) return { status: 'error', message: productResult.error.message };
        // maybeSingle → null when no row matches: a valid-looking id that doesn't exist.
        if (!categoryResult.data) return { status: 'not-found' };

        return {
          status: 'ready',
          category: toCategory(categoryResult.data),
          products: (productResult.data ?? []).map(toProduct),
        };
      } catch (err) {
        return { status: 'error', message: err instanceof Error ? err.message : 'Network request failed' };
      }
    };

    load().then((state) => {
      if (active) setResult({ key: requestKey, state });
    });

    return () => {
      active = false;
    };
  }, [id, validId, requestKey]);

  let state: ScreenState;
  if (!supabase) state = { status: 'error', message: SUPABASE_NOT_CONFIGURED };
  else if (!validId) state = { status: 'not-found' };
  else if (result?.key === requestKey) state = result.state;
  else state = { status: 'loading' };

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const retry = () => setReloadKey((key) => key + 1);

  // LOADING
  if (state.status === 'loading') {
    return (
      <View style={styles.centerScreen}>
        <StatusBar style="dark" />
        <Stack.Screen options={{ title: 'Loading…' }} />
        <StateMessage kind="loading" title="Loading products…" />
      </View>
    );
  }

  // REQUEST FAILED (network, permissions, missing .env) — different from "not found"
  if (state.status === 'error') {
    return (
      <View style={styles.centerScreen}>
        <StatusBar style="dark" />
        <Stack.Screen options={{ title: 'Category' }} />
        <StateMessage
          kind="error"
          title="Couldn't load this category"
          message={state.message}
          actionLabel={supabase ? 'Try again' : undefined}
          onAction={retry}
        />
      </View>
    );
  }

  // INVALID / UNKNOWN ID → "Category not found"
  if (state.status === 'not-found') {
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

  // READY — category exists; it may have 0 products (valid empty category)
  const { category, products } = state;

  // Odd count → add ONE layout-only spacer so the last real card keeps half width.
  const gridItems: GridItem[] = products.map((product) => ({ key: `product-${product.id}`, product }));
  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-column', product: null });
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ title: category.name }} />
      <FlatList
        style={styles.list}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.listContent, totalItems > 0 && { paddingBottom: 40 + CART_BAR_SPACE }]}
        data={gridItems}
        keyExtractor={(item) => item.key}
        numColumns={2}
        columnWrapperStyle={styles.row}
        renderItem={({ item, index }) =>
          item.product ? (
            <Animated.View
              style={styles.cell}
              entering={FadeInDown.delay(index * 60).duration(400)}
            >
              <ProductCard product={item.product} />
            </Animated.View>
          ) : (
            <View style={styles.cell} accessibilityElementsHidden importantForAccessibility="no" />
          )
        }
        ListHeaderComponent={
          <Animated.View entering={FadeInDown.duration(400)} style={styles.hero}>
            <Image source={{ uri: category.image }} style={styles.heroImage} resizeMode="cover" />
            <View style={styles.heroOverlay} />
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>{category.name}</Text>
              <View style={styles.countChip}>
                <Text style={styles.countChipText}>
                  {/* real product count — the spacer cell is not counted */}
                  {products.length > 0
                    ? `${products.length} ${products.length === 1 ? 'item' : 'items'} · ⚡ delivered in 15 mins`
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
      <FloatingCartBar />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.background,
  },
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
    flex: 1, // both cells in a row (real card or spacer) share the width equally
    minWidth: 0,
  },
  centerScreen: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: C.background,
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
