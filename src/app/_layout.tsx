import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CampusColors as C } from '@/constants/campus';
import { CartProvider, useCart } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

// Mounted inside the CartProvider so it can reach the basket.
//  - Native only: refresh tokens while the app is in the foreground and pause when it
//    goes to the background (the SDK's recommended AppState wiring). The listener is
//    removed on cleanup.
//  - Any sign-out (button, expired refresh token, another tab) empties the in-memory
//    basket, so the next shopper never sees the previous one's selection.
function AuthLifecycle() {
  const { clearCart } = useCart();

  useEffect(() => {
    if (!supabase || Platform.OS === 'web') return;
    const client = supabase;
    if (AppState.currentState === 'active') client.auth.startAutoRefresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    });
    return () => {
      subscription.remove();
      client.auth.stopAutoRefresh();
    };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    // Only synchronous work inside the callback (the SDK warns against awaiting Auth calls here).
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') clearCart();
    });
    return () => data.subscription.unsubscribe();
  }, [clearCart]);

  return null;
}

// The CartProvider wraps the whole Stack once, so the basket belongs to the app and
// survives navigating between screens (a provider inside a screen would reset).
// Root Stack: the (tabs) group is the first screen; category/[id] is pushed on top of it.
// CampusStore uses one light colour scheme everywhere so headers match the screens.
export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <CartProvider>
        <AuthLifecycle />
        <AnimatedSplashOverlay />
        <Stack
          screenOptions={{
            headerTintColor: C.primary,
            headerTitleStyle: { fontWeight: '800', color: C.text },
            contentStyle: { backgroundColor: C.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="category/[id]"
            options={{ title: 'Category', headerBackTitle: 'Home' }}
          />
          <Stack.Screen name="cart" options={{ title: 'Your Cart', headerBackTitle: 'Back' }} />
          <Stack.Screen name="signup" options={{ title: 'Account', headerBackTitle: 'Back' }} />
          <Stack.Screen name="profile" options={{ title: 'Profile', headerBackTitle: 'Back' }} />
        </Stack>
      </CartProvider>
    </ThemeProvider>
  );
}
