import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CampusColors as C } from '@/constants/campus';
import type { Banner } from '@/constants/banners';

type PromoBannerProps = {
  banner: Banner;
  width: number;
  onPress: (banner: Banner) => void;
};

// A coloured promo card: text + emoji "figure" on the left, a photo on the right.
export default function PromoBanner({ banner, width, onPress }: PromoBannerProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.banner,
        { width, backgroundColor: banner.color },
        pressed && styles.pressed,
      ]}
      onPress={() => onPress(banner)}
      accessibilityRole="button"
      accessibilityLabel={`${banner.title}. ${banner.subtitle}`}
    >
      <View style={styles.textSide}>
        <Text style={styles.emoji}>{banner.emoji}</Text>
        <Text style={styles.title}>{banner.title}</Text>
        <Text style={styles.subtitle}>{banner.subtitle}</Text>
        <View style={styles.cta}>
          <Text style={styles.ctaText}>Shop now →</Text>
        </View>
      </View>
      <Image source={{ uri: banner.image }} style={styles.photo} resizeMode="cover" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    height: 170,
    borderRadius: 20,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.9,
  },
  textSide: {
    flex: 1.2,
    padding: 16,
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 30,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: C.white,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  cta: {
    alignSelf: 'flex-start',
    backgroundColor: C.white,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 10,
  },
  ctaText: {
    fontSize: 12,
    fontWeight: '800',
    color: C.text,
  },
  photo: {
    flex: 1,
    height: '100%',
    borderTopLeftRadius: 60,
  },
});
