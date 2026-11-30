import { Alert, Platform } from 'react-native';

import type { Product } from '@/data/products';

// ADD is only a placeholder (no cart state in this project).
// Alert.alert does nothing on web (react-native-web leaves it empty),
// so the browser's built-in alert is used there instead.
export function showCartComingSoon(product: Product) {
  const title = '🛒 Cart coming soon!';
  const message = `You picked ${product.name} (₹${product.price}). Ordering will be available in a future update.`;

  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}
