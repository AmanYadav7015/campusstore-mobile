import React, { useEffect, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

import StateMessage from '@/components/StateMessage';
import { CampusColors as C } from '@/constants/campus';
import type { Category } from '@/types/category';
import { toCategory } from '@/utils/normalize';
import { supabase, SUPABASE_NOT_CONFIGURED } from '../../../utils/supabase';

type CategoryWithCount = Category & { count: number };

// Explore tab: every category with its live product count, plus a demo link
// to an unknown category ID so the "not found" state is easy to test.
export default function ExploreScreen() {
  const router = useRouter();

  const [rows, setRows] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(supabase !== null);
  const [error, setError] = useState(supabase ? '' : SUPABASE_NOT_CONFIGURED);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    // products(count) asks PostgREST to count each category's products through
    // the foreign key — one request, and RLS still hides unavailable products.
    supabase
      .from('category')
      .select('id,name,image,products(count)')
      .order('id', { ascending: true })
      .then(({ data, error: requestError }) => {
        if (!active) return;
        if (requestError) {
          setError(requestError.message);
        } else {
          setRows(
            (data ?? []).map((row) => ({
              ...toCategory(row),
              count: Number(row.products?.[0]?.count ?? 0),
            })),
          );
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const retry = () => {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  };

  const totalProducts = rows.reduce((sum, row) => sum + row.count, 0);

  const openCategory = (id: string) => {
    router.push({ pathname: '/category/[id]', params: { id } });
  };

  const renderCategory = ({ item, index }: { item: CategoryWithCount; index: number }) => {
    const count = item.count;
    return (
      <Animated.View entering={FadeInDown.delay(index * 70).duration(400)}>
        <Pressable
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          onPress={() => openCategory(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Open ${item.name}, ${count} items`}
        >
          <Image source={{ uri: item.image }} style={styles.thumb} />
          <View style={styles.rowText}>
            <Text style={styles.rowName}>{item.name}</Text>
            <Text style={count > 0 ? styles.rowCount : styles.rowSoon}>
              {count > 0 ? `${count} items in stock` : 'Coming soon'}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <FlatList
        data={loading || error ? [] : rows}
        keyExtractor={(item) => item.id}
        renderItem={renderCategory}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.figure}>🧭</Text>
            <Text style={styles.title}>Explore Campus</Text>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{loading ? '–' : rows.length}</Text>
                <Text style={styles.statLabel}>Categories</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{loading ? '–' : totalProducts}</Text>
                <Text style={styles.statLabel}>Products</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>15m</Text>
                <Text style={styles.statLabel}>Delivery</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <StateMessage kind="loading" title="Loading categories…" />
          ) : error ? (
            <StateMessage
              kind="error"
              title="Couldn't load categories"
              message={error}
              actionLabel={supabase ? 'Try again' : undefined}
              onAction={retry}
            />
          ) : (
            <StateMessage kind="empty" title="No categories yet" />
          )
        }
        ListFooterComponent={
          <Pressable
            style={styles.demoLink}
            onPress={() => openCategory('999')}
            accessibilityRole="button"
          >
            <Text style={styles.demoLinkText}>Test an unknown category ID (/category/999)</Text>
          </Pressable>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 18,
  },
  figure: {
    fontSize: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: C.text,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  stat: {
    flex: 1,
    backgroundColor: C.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: C.white,
  },
  statLabel: {
    fontSize: 12,
    color: '#C7D2FE',
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 10,
    marginBottom: 10,
  },
  pressed: {
    backgroundColor: C.primarySoft,
    transform: [{ scale: 0.98 }],
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: C.primarySoft,
  },
  rowText: {
    flex: 1,
    marginLeft: 12,
  },
  rowName: {
    fontSize: 16,
    fontWeight: '700',
    color: C.text,
  },
  rowCount: {
    fontSize: 13,
    color: C.green,
    fontWeight: '600',
    marginTop: 2,
  },
  rowSoon: {
    fontSize: 13,
    color: C.textMuted,
    marginTop: 2,
  },
  chevron: {
    fontSize: 28,
    color: C.textMuted,
    paddingHorizontal: 6,
  },
  demoLink: {
    marginTop: 8,
    alignItems: 'center',
    padding: 12,
  },
  demoLinkText: {
    fontSize: 14,
    color: C.danger,
    textDecorationLine: 'underline',
  },
});
