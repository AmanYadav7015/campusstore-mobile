import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CampusColors as C } from '@/constants/campus';
import { categories, type Category } from '@/data/categories';
import { products } from '@/data/products';

// Explore tab: every category with its product count, plus a demo link
// to an invalid category ID so the "not found" state is easy to test.
export default function ExploreScreen() {
  const router = useRouter();

  const openCategory = (id: string) => {
    router.push({ pathname: '/category/[id]', params: { id } });
  };

  const renderCategory = ({ item, index }: { item: Category; index: number }) => {
    const count = products.filter((product) => product.categoryId === item.id).length;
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
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={renderCategory}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.figure}>🧭</Text>
            <Text style={styles.title}>Explore Campus</Text>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{categories.length}</Text>
                <Text style={styles.statLabel}>Categories</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{products.length}</Text>
                <Text style={styles.statLabel}>Products</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>15m</Text>
                <Text style={styles.statLabel}>Delivery</Text>
              </View>
            </View>
          </View>
        }
        ListFooterComponent={
          <Pressable
            style={styles.demoLink}
            onPress={() => openCategory('999')}
            accessibilityRole="button"
          >
            <Text style={styles.demoLinkText}>Test an invalid category (/category/999)</Text>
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
