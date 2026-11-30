# CampusStore 🎓

A mobile campus-essentials **browsing** app built with Expo + React Native + Expo Router.
Students can browse stationery, late-night snacks, study gear, bottles and hostel-room
essentials. There is no cart or checkout: the **ADD** button only shows a placeholder alert.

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

_Current milestone: **assignment-4**. The full README (navigation flow, folder tree, models, test scenarios, screenshots) arrives with assignment-5._
