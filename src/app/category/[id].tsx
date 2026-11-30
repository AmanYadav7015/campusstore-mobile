import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import { CampusColors as C } from '@/constants/campus';
import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const router = useRouter();

  // Typed route param from /category/[id]
  const { id } = useLocalSearchParams<{ id: string }>();

  // find → ONE category, or undefined if the ID is unknown
  const category = categories.find((item) => item.id === id);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <View style={styles.card}>
          <Text style={styles.emoji}>🛍️</Text>
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.idText}>Category ID: {category.id}</Text>
          <Text style={styles.text}>Products coming next!</Text>
        </View>
      ) : (
        <View style={[styles.card, styles.notFoundCard]}>
          <Text style={styles.emoji}>🧭</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.text}>
            We couldn&apos;t find a category with ID &quot;{id ?? 'unknown'}&quot;.
          </Text>
          <Pressable style={styles.backButton} onPress={goBack} accessibilityRole="button">
            <Text style={styles.backButtonText}>← Back to Home</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.background,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 28,
  },
  notFoundCard: {
    backgroundColor: C.dangerSoft,
    borderColor: '#FECACA',
  },
  emoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: C.text,
    marginTop: 12,
  },
  idText: {
    fontSize: 13,
    color: C.textMuted,
    marginTop: 4,
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
    color: C.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: C.danger,
    marginTop: 12,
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
