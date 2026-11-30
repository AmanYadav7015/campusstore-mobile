import React, { useState } from 'react';
import {
  Alert,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import CategoryCard from '@/components/CategoryCard';
import { CampusColors as C } from '@/constants/campus';
import { categories, type Category } from '@/data/categories';

export default function HomeScreen() {
  // Controlled search input (A2). Data is NOT filtered — only a preview is shown.
  const [searchQuery, setSearchQuery] = useState('');
  const clearSearch = () => setSearchQuery('');

  // A2: no navigation yet — tapping a category shows an alert with its name.
  const handleCategoryPress = (category: Category) => {
    const message = `You selected ${category.name}. Category pages are coming next!`;
    if (Platform.OS === 'web') {
      window.alert(message); // Alert.alert does nothing on web
    } else {
      Alert.alert(category.name, message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brandBlock}>
            <Text style={styles.brand}>CAMPUSSTORE</Text>
            <Text style={styles.deliveryTime}>⚡ 15 minutes</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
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

        {/* SEARCH */}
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

      {/* SCROLLABLE CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionTitle}>Shop by Category</Text>
        <Text style={styles.sectionIntro}>
          Everything you need between lectures, labs and late-night study sessions.
        </Text>
        <View style={styles.categoryGrid}>
          {categories.map((category) => (
            <View key={category.id} style={styles.categoryWrapper}>
              <CategoryCard category={category} onPress={handleCategoryPress} />
            </View>
          ))}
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
  header: {
    backgroundColor: C.primary,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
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
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: C.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    marginTop: 14,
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
  scrollView: {
    flex: 1,
    backgroundColor: C.background,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 20,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.text,
    paddingHorizontal: 6,
  },
  sectionIntro: {
    fontSize: 14,
    lineHeight: 20,
    color: C.textMuted,
    marginTop: 4,
    marginBottom: 14,
    paddingHorizontal: 6,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
  },
  categoryWrapper: {
    width: '33.3333%',
    paddingHorizontal: 6,
  },
});
