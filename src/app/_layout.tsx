import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CampusColors as C } from '@/constants/campus';

// Root Stack: the (tabs) group is the first screen; category/[id] is pushed on top of it.
// CampusStore uses one light colour scheme everywhere so headers match the screens.
export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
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
      </Stack>
    </ThemeProvider>
  );
}
