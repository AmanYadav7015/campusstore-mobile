import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CampusColors as C } from '@/constants/campus';
import { CartProvider } from '@/context/CartContext';

// The CartProvider wraps the whole Stack once, so the basket belongs to the app and
// survives navigating between screens (a provider inside a screen would reset).
// Root Stack: the (tabs) group is the first screen; category/[id] is pushed on top of it.
// CampusStore uses one light colour scheme everywhere so headers match the screens.
export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <CartProvider>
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
