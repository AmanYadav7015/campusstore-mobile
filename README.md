# CampusStore 🎓

A mobile campus-essentials **browsing** app built with Expo + React Native + Expo Router.
Students can browse stationery, late-night snacks, study gear, bottles and hostel-room
essentials. There is no cart or checkout: the **ADD** button only shows a placeholder alert.

<p align="center">
  <img src="docs/screenshots/home.png" width="260" alt="Home screen" />
  <img src="docs/screenshots/category.png" width="260" alt="Stationery category" />
</p>

## Run it

```bash
npm install
npx expo start        # press i / a / w for iOS, Android or web
npx tsc --noEmit      # typecheck
npx expo lint         # lint
```

## Milestone change summary

| Tag | What was added |
| --- | --- |
| assignment-1 | Static Home: header (name, tagline, campus location in a `flexDirection: 'row'`), search `TextInput`, `ScrollView` with a "Shop by Category" title and intro text, `StyleSheet.create`, `SafeAreaView`. |
| assignment-2 | Controlled search (`useState`, `value`/`onChangeText`), clear button only when the input isn't empty, "Searching for: …" preview, typed `Category` data, reusable `CategoryCard` with an `onPress` callback, 3-column `flexWrap` grid from `categories.map`. |
| assignment-3 | Root `Stack` + `(tabs)` NativeTabs (Home / Explore), dynamic `category/[id].tsx`, `router.push` with params, typed `useLocalSearchParams`, `categories.find`, `category?.name ?? 'Category'` title, "Category not found" for bad IDs. |
| assignment-4 | Typed `Product` data with `categoryId → Category.id`, 34 campus products, reusable `ProductCard` with a typed `onAdd`, `₹` added in the UI, product-specific "cart coming soon" alert. |
| assignment-5 | Two-column `FlatList` (`keyExtractor`, `numColumns={2}`, `columnWrapperStyle`), `ListHeaderComponent` with name and count, `ListEmptyComponent` for a valid empty category (**Lab Kits**), a separate not-found view, Explore tab listing categories with counts, image-load fallbacks. |
| UI polish | Quick-commerce style redesign: real product photos (Unsplash), promo banner carousel, sticky search, "Campus Bestsellers" row, emoji illustrations for empty/not-found states, simple entry animations (`react-native-reanimated` `FadeInDown`/`ZoomIn`) and press feedback, phone-style bottom tab bar on web. |

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
 ├─ (tabs)  ── NativeTabs (src/app/(tabs)/_layout.tsx)
 │    ├─ Home    /          → categories.map → CategoryCard onPress
 │    │                       → router.push({ pathname: '/category/[id]', params: { id } })
 │    └─ Explore /explore   → category list with product counts → same push
 └─ category/[id]           → useLocalSearchParams<{ id: string }>()
        ├─ categories.find(...)  undefined → "Category not found" view
        └─ products.filter(...)  → FlatList of ProductCard (or ListEmptyComponent)
```

The category screen opens on the root Stack, above the tabs, so the native Back button returns to Home.

## Folder tree

```text
src/
  app/
    _layout.tsx            # root Stack
    (tabs)/
      _layout.tsx          # NativeTabs (Home, Explore)
      index.tsx            # Home: header, search, banners, category grid, bestsellers
      explore.tsx          # Explore: all categories + counts
    category/
      [id].tsx             # one dynamic screen for every category
  components/
    CategoryCard.tsx
    ProductCard.tsx
    PromoBanner.tsx
    app-tabs.tsx         # native tabs
    app-tabs.web.tsx     # bottom tab bar for web
  constants/
    campus.ts            # shared colours
  data/
    categories.ts
    products.ts
    banners.ts
  utils/
    cart-alert.ts        # ADD placeholder alert (Alert.alert / window.alert on web)
```

## TypeScript models

```ts
export type Category = {
  id: string;      // slug, e.g. 'stationery' — used in /category/[id]
  name: string;
  image: string;
};

export type Product = {
  id: string;
  categoryId: string; // must equal a Category.id
  name: string;
  price: number;      // number in data, "₹" added in the UI
  quantity: string;   // pack size, e.g. "Pack of 5"
  image: string;
};
```

## Test scenarios

| # | Steps | Expected |
| --- | --- | --- |
| 1 | Launch the app | Home shows the CampusStore header, search box and "Shop by Category" grid |
| 2 | Type "pens" in search | ✕ clear button appears; "Searching for: pens" shows; the grid is **not** filtered |
| 3 | Type only spaces | ✕ appears, but no preview (because of `trim()`) |
| 4 | Tap ✕ | Input clears, preview and ✕ disappear |
| 5 | Tap **Stationery** | Header title "Stationery", 7 items, 2 cards per row |
| 6 | Tap each other category | Only that category's items appear (no item in the wrong category) |
| 7 | Tap ADD on "Blue Gel Pens" | "🛒 Cart coming soon!" alert names "Blue Gel Pens" and its price; nothing else changes |
| 8 | Tap **Lab Kits** | Valid category, so the "Nothing here yet" empty state shows (ListEmptyComponent) |
| 9 | Explore → "Test an invalid category", or open `/category/999` | Red "Category not found" view with a Back to Home button, no crash |
| 10 | Press Back from any category | Returns to Home, and the search text is still there |
| 11 | Switch between Home and Explore tabs | Tabs work; the category screen hides the tab bar (it's on the root Stack) |
| 12 | Turn off network | Image areas show the item's first letter instead of a blank box |

## Screenshots & demo

Captured at phone size (390 × 844) in the web build.

| Home | Category |
| --- | --- |
| <img src="docs/screenshots/home.png" width="260" alt="Home screen" /> | <img src="docs/screenshots/category.png" width="260" alt="Stationery category" /> |

**Demo video (~40 s):** [docs/screenshots/demo.mp4](docs/screenshots/demo.mp4). It shows search, clear, categories,
bestsellers, ADD alert, Explore, the Lab Kits empty state and the invalid-category view.

<img src="docs/screenshots/demo.gif" width="260" alt="Demo recording" />
