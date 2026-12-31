import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { CampusColors as C } from '@/constants/campus';

// TEMPORARY (A17): proves the sign-in redirect works. It deliberately shows no
// account details; the real, protected profile arrives in A18.
export default function ProfileScreen() {
  const router = useRouter();
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Signed in ✅</Text>
      <Text style={styles.text} onPress={() => router.replace('/')}>
        Back to Home
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.background },
  title: { fontSize: 22, fontWeight: '900', color: C.text },
  text: { fontSize: 15, color: C.primary, fontWeight: '700', marginTop: 12 },
});
