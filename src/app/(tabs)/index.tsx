import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';

import CategoryCard from '@/components/CategoryCard';
import ProductCard from '@/components/ProductCard';
import PromoBanner from '@/components/PromoBanner';
import StateMessage from '@/components/StateMessage';
import { useCart } from '@/context/CartContext';
import { banners, type Banner } from '@/constants/banners';
import { CampusColors as C } from '@/constants/campus';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { CATEGORY_COLUMNS, PRODUCT_COLUMNS, toCategory, toProduct } from '@/utils/normalize';
import { supabase, SUPABASE_NOT_CONFIGURED } from '../../../utils/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const { cartItems } = useCart();
  const { width } = useWindowDimensions();
  const bannerWidth = Math.min(width, 520) - 56;

  // Controlled search input (A2). Data is NOT filtered — only a preview is shown.
  const [searchQuery, setSearchQuery] = useState('');
  const clearSearch = () => setSearchQuery('');

  // Categories (A9) and bestseller products (A10) both come from Supabase.
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  // Missing .env → show the configuration error straight away, no request.
  const [loading, setLoading] = useState(supabase !== null);
  const [error, setError] = useState(supabase ? '' : SUPABASE_NOT_CONFIGURED);
  const [bestsellerError, setBestsellerError] = useState('');
  const [reloadKey, setReloadKey] = useState(0); // bump to fetch again after an error

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;

    // Ignore a response that arrives after this screen unmounted / re-ran.
    let active = true;

    // Two independent requests → run them together with Promise.all.
    Promise.all([
      client.from('category').select(CATEGORY_COLUMNS).order('id', { ascending: true }),
      client
        .from('products')
        .select(PRODUCT_COLUMNS)
        .eq('is_bestseller', true)
        .order('price', { ascending: true }),
    ])
      .then(([categoryResult, bestsellerResult]) => {
        if (!active) return;
        if (categoryResult.error) {
          setError(categoryResult.error.message);
          setCategoryList([]);
        } else {
          setCategoryList((categoryResult.data ?? []).map(toCategory)); // ids → strings
        }
        if (bestsellerResult.error) {
          setBestsellerError(bestsellerResult.error.message);
          setBestsellers([]);
        } else {
          setBestsellers((bestsellerResult.data ?? []).map(toProduct)); // price → number
        }
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Network request failed');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const retry = () => {
    setLoading(true);
    setError('');
    setBestsellerError('');
    setReloadKey((key) => key + 1);
  };

  // A3: category tap navigates to the single dynamic route /category/[id].
  const openCategory = (id: string) => {
    router.push({ pathname: '/category/[id]', params: { id } });
  };
  const handleCategoryPress = (category: Category) => openCategory(category.id);
  // Banners link by category NAME; resolve it against the fetched list.
  const handleBannerPress = (banner: Banner) => {
    const match = categoryList.find((category) => category.name === banner.categoryName);
    if (match) openCategory(match.id);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        stickyHeaderIndices={[1]}
      >
        {/* 0 — HEADER */}
        <View style={styles.header}>
          <View style={styles.topRow}>
            <View style={styles.brandBlock}>
              <Text style={styles.brand}>CAMPUSSTORE</Text>
              <Text style={styles.deliveryTime}>⚡ 15 minutes</Text>
              <Text style={styles.tagline}>Ready for your next class</Text>
            </View>
            {/* TEMPORARY (A11): visible cart count for testing; replaced by the floating bar in A13. */}
            <View style={styles.debugCount} accessibilityLabel={`Cart rows: ${cartItems.length}`}>
              <Text style={styles.debugCountText}>
                🛒 {cartItems.reduce((sum, item) => sum + item.count, 0)}
              </Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarEmoji}>🎓</Text>
            </View>
          </View>

          <View style={styles.locationRow}>
            <Text style={styles.locationIcon}>📍</Text>
            <View style={styles.locationDetails}>
              <Text style={styles.locationTitle}>Hostel Block C ▾</Text>
              <Text style={styles.locationSubtitle}>North Campus · Library Gate pickup</Text>
            </View>
          </View>
        </View>

        {/* 1 — SEARCH (sticks to the top while scrolling) */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder='Search "notebook", "noodles", "bottle"...'
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              accessibilityLabel="Search campus essentials"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            {searchQuery.length > 0 && (
              <Pressable
                onPress={clearSearch}
                style={styles.clearButton}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <Text style={styles.clearText}>✕</Text>
              </Pressable>
            )}
          </View>
          {searchQuery.trim().length > 0 && (
            <Text style={styles.searchPreview}>Searching for: {searchQuery.trim()}</Text>
          )}
        </View>

        {/* 2 — BODY */}
        <View>
          {/* Promo banners */}
          <Animated.View entering={FadeInDown.duration(500)}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={bannerWidth + 12}
              decelerationRate="fast"
              contentContainerStyle={styles.bannerRow}
            >
              {banners.map((banner) => (
                <PromoBanner
                  key={banner.id}
                  banner={banner}
                  width={bannerWidth}
                  onPress={handleBannerPress}
                />
              ))}
            </ScrollView>
          </Animated.View>

          {/* Categories */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Shop by Category</Text>
            <Text style={styles.sectionIntro}>
              Everything you need between lectures, labs and late-night study sessions.
            </Text>
            {loading && <StateMessage kind="loading" title="Loading categories…" />}
            {!loading && !!error && (
              <StateMessage
                kind="error"
                title="Couldn't load categories"
                message={error}
                actionLabel={supabase ? 'Try again' : undefined}
                onAction={retry}
              />
            )}
            {!loading && !error && categoryList.length === 0 && (
              <StateMessage
                kind="empty"
                title="No categories yet"
                message="The campus store hasn't added any categories. Check back soon!"
              />
            )}
            <View style={styles.categoryGrid}>
              {categoryList.map((category, index) => (
                <Animated.View
                  key={category.id}
                  style={styles.categoryWrapper}
                  entering={FadeInDown.delay(index * 70).duration(450)}
                >
                  <CategoryCard category={category} onPress={handleCategoryPress} />
                </Animated.View>
              ))}
            </View>
          </View>

          {/* Bestsellers */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>🔥 Campus Bestsellers</Text>
            </View>
            {!loading && !error && !!bestsellerError && (
              <Text style={styles.inlineError}>Couldn&apos;t load bestsellers: {bestsellerError}</Text>
            )}
            {!loading && !error && !bestsellerError && bestsellers.length === 0 && (
              <Text style={styles.inlineNote}>No bestsellers picked yet.</Text>
            )}
            <FlatList
              data={bestsellers}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.bestsellerRow}
              renderItem={({ item, index }) => (
                <Animated.View
                  style={styles.bestsellerCell}
                  entering={FadeInRight.delay(300 + index * 80).duration(450)}
                >
                  <ProductCard product={item} />
                </Animated.View>
              )}
            />
          </View>

          {/* Footer figure */}
          <View style={styles.footer}>
            <Text style={styles.footerFigure}>🎒 📚 ☕</Text>
            <Text style={styles.footerTitle}>Study hard, snack harder.</Text>
            <Text style={styles.footerText}>Made for campus life · CampusStore</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.primary,
  },
  scrollView: {
    flex: 1,
    backgroundColor: C.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },

  // HEADER
  header: {
    backgroundColor: C.primary,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandBlock: {
    flex: 1,
  },
  brand: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    color: C.accent,
  },
  deliveryTime: {
    fontSize: 28,
    fontWeight: '900',
    color: C.white,
    marginTop: 2,
  },
  tagline: {
    fontSize: 14,
    color: '#C7D2FE',
    marginTop: 2,
  },
  debugCount: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 12,
  },
  debugCountText: {
    color: C.white,
    fontWeight: '800',
    fontSize: 13,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: C.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  avatarEmoji: {
    fontSize: 24,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    padding: 10,
  },
  locationIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  locationDetails: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.white,
  },
  locationSubtitle: {
    fontSize: 12,
    color: '#C7D2FE',
    marginTop: 1,
  },

  // SEARCH
  searchSection: {
    backgroundColor: C.primary,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
  },
  searchIcon: {
    fontSize: 17,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: C.text,
    paddingVertical: 0,
  },
  clearButton: {
    padding: 8,
    marginLeft: 4,
  },
  clearText: {
    fontSize: 16,
    color: C.textMuted,
  },
  searchPreview: {
    fontSize: 14,
    color: C.accent,
    fontWeight: '700',
    marginTop: 10,
    marginLeft: 4,
  },

  // BANNERS
  bannerRow: {
    paddingHorizontal: 16,
    paddingTop: 18,
    gap: 12,
  },

  // SECTIONS
  section: {
    paddingTop: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.text,
    paddingHorizontal: 20,
  },
  sectionIntro: {
    fontSize: 14,
    lineHeight: 20,
    color: C.textMuted,
    marginTop: 4,
    marginBottom: 14,
    paddingHorizontal: 20,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
    paddingHorizontal: 14,
  },
  categoryWrapper: {
    width: '33.3333%',
    paddingHorizontal: 6,
  },
  bestsellerRow: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 12,
  },
  bestsellerCell: {
    width: 158,
  },
  inlineError: {
    fontSize: 13,
    color: C.danger,
    paddingHorizontal: 20,
    marginTop: 8,
  },
  inlineNote: {
    fontSize: 13,
    color: C.textMuted,
    paddingHorizontal: 20,
    marginTop: 8,
  },

  // FOOTER
  footer: {
    alignItems: 'center',
    marginTop: 32,
    marginHorizontal: 16,
    paddingVertical: 24,
    borderRadius: 20,
    backgroundColor: C.primarySoft,
  },
  footerFigure: {
    fontSize: 34,
    letterSpacing: 4,
  },
  footerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.primaryDark,
    marginTop: 8,
  },
  footerText: {
    fontSize: 12,
    color: C.textMuted,
    marginTop: 4,
  },
});
