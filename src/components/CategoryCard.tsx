import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CampusColors as C } from '@/constants/campus';
import type { Category } from '@/data/categories';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  // If the photo fails to load (e.g. no internet), show the first letter instead.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`Browse ${category.name}`}
    >
      <View style={styles.imageBox}>
        {imageFailed ? (
          <Text style={styles.fallbackText}>{category.name.charAt(0)}</Text>
        ) : (
          <Image
            source={{ uri: category.image }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        )}
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {category.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 18,
    backgroundColor: C.primarySoft,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackText: {
    fontSize: 32,
    fontWeight: '800',
    color: C.primary,
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: C.text,
    textAlign: 'center',
    marginTop: 8,
  },
});
