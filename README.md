# CampusStore 🎓

A mobile campus-essentials **browsing** app built with Expo + React Native + Expo Router.
Students can browse stationery, late-night snacks, study gear, bottles and hostel-room
essentials. Since Assignment 10 the whole catalogue lives in a **Supabase (PostgreSQL)** database
and is read through a secure, read-only API. There is no cart or checkout: the **ADD** button only
shows a placeholder alert and writes nothing to the database.

<p align="center">
  <img src="docs/screenshots/home.png" width="260" alt="Home screen" />
  <img src="docs/screenshots/category.png" width="260" alt="Stationery category" />
</p>

## Run it

```bash
npm install
cp .env.example .env  # then fill in your Supabase URL + publishable key (see "Connect the app" below)
npx expo start -c     # press i / a / w for iOS, Android or web
npx tsc --noEmit      # typecheck
npm test              # cart logic unit tests (Node's built-in runner, no extra deps)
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

## Week 3 — Supabase backend (A6–A10)

| Tag | What was added |
| --- | --- |
| assignment-6 | Own Supabase project `campusstore-aman`. `database/schema.sql`: `category` and `products` tables with identity PKs, `NOT NULL`, `UNIQUE` name, `numeric(10,2)` price with `CHECK (price >= 0)`, FK `products.category_id → category.id` (`ON DELETE RESTRICT`), RLS on. `database/constraint-tests.sql` proves bad rows are rejected. App unchanged (still local arrays). |
| assignment-7 | `database/seed.sql`: 6 original campus categories + 33 products batch-inserted with category IDs **resolved by name** (never assumed), plus 1 product (Laundry Basket) added by hand in Table Editor. Re-runnable without duplicates. `database/queries.sql`: list all, filter by category, `ILIKE` search, price filter + sort, `JOIN`, `COUNT … GROUP BY` with `LEFT JOIN`, and a targeted `UPDATE … RETURNING`. |
| assignment-8 | Read-only public Data API. `database/permissions.sql`: revoke everything, `GRANT SELECT` only to `anon`/`authenticated`, RLS `SELECT` policies (all categories; products where `is_available = true`), no write policies, plus verification queries. Postman collection in `database/postman/` (publishable key only); 22/22 assertions pass, guest PATCH/POST/DELETE are denied with `401 / 42501`, and toggling `is_available` hides and restores a product. |
| assignment-9 | `@supabase/supabase-js` installed with `npx expo install`. Root `utils/supabase.ts` builds the client from `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_KEY`, or `null` when missing, so screens show a readable message instead of crashing. `.env.example` has blank values, and `.env` is git-ignored. `Category` type moved to `src/types/category.ts`. **Home fetches categories live** (`useEffect` once per mount, explicit `select('id,name,image')`, ids → strings, an `active` flag guards stale responses). It shows loading, error with **Try again**, and empty states using a reusable `StateMessage`. Banners link by category *name*. **Checkpoint:** the category screen, Explore and Bestsellers still use temporary local arrays whose ids are aligned with the real DB ids (7–12); A10 removes them. |
| assignment-10 | Live product catalogue. `Product` moved to `src/types/product.ts` with `category_id`. `category/[id].tsx` reads the route id and runs `Promise.all` of `category … eq('id').maybeSingle()` and `products … eq('category_id')`, both filtered on the server. It re-fetches when the id changes and ignores stale responses. It has four distinct states: loading, request error (with retry), *Category not found* (unknown or non-numeric id) and a valid empty category. Ids are normalised to strings and price with `Number()` (`src/utils/normalize.ts`). The odd-count grid gets a **layout-only spacer cell**, which is never sent to the DB and is excluded from the header count. Home bestsellers (`is_bestseller`) and Explore counts (`products(count)`) are live too. **`src/data/` deleted**, so every category and product now comes from Supabase. ADD is still only an alert. |

## Week 4 — Shared cart (A11–A15)

| Tag | What was added |
| --- | --- |
| assignment-11 | `src/types/cart.ts` (`CartItem = { product, count }`), `src/context/CartContext.tsx` with `CartProvider` and `useCart`, mounted **once** around the root `Stack` in `src/app/_layout.tsx`. `addToCart` and `getProductCount`, using `Product.id` as identity. `ProductCard` calls the real action; the placeholder alert (`cart-alert.ts`) is deleted. |
| assignment-12 | `ProductCard` shows **ADD** when the shared count is 0, otherwise **− count +**. `decrementQuantity` removes the row at zero and ignores unknown ids. The card keeps no count of its own; buttons have accessibility labels. |
| assignment-13 | `totalItems` and `totalAmount` derived with `reduce` (never stored). `FloatingCartBar` (hidden when empty) on Home and category screens, with reserved bottom space. `View Cart` opens `/cart`. |
| assignment-14 | Real `/cart` screen: `FlatList` keyed by product id, `CartRow` (image, name, package size, unit price, count, line total), plus/minus, `removeFromCart`, `clearCart` behind a confirmation, footer totals, empty state with **Start Shopping**. |
| assignment-15 | Hardening: `addItem` refuses a product whose price is not a finite, non-negative number (a bad row would otherwise make every total `NaN`). Documentation and regression matrix below. |

### Cart state shape and action contracts

```ts
type CartItem = { product: Product; count: number };   // one row per product id
// CartContext value
cartItems: CartItem[]            // the ONLY stored cart state
totalItems: number               // derived: sum of count
totalAmount: number              // derived: sum of price × count (computed in paise)
addToCart(product)               // +1; creates the row on first add
decrementQuantity(productId)     // −1; row removed at 0; unknown id → no-op
removeFromCart(productId)        // delete the row; unknown id → no-op
clearCart()                      // empty basket
getProductCount(productId)       // 0 when absent
```

- **Package quantity ≠ selected count.** `product.quantity` (`"500 ml"`, `"200 pages"`) is a label from the catalogue. `CartItem.count` is how many the shopper picked. Two 500 ml bottles is `count: 2`, never 1000.
- **One source of truth.** `ProductCard`, `FloatingCartBar`, `CartRow` and the cart footer all read the same `cartItems`. Totals are derived on every render, so they can't drift. Every update is a functional `setCartItems(current => …)` over pure helpers in `src/utils/cart-logic.ts`, so rapid taps don't lose counts.
- **Why the cart resets after a cold restart.** It lives in React state inside `CartProvider`, which is memory only. Closing the app destroys the JS runtime. Persisting the cart is out of scope for this stage. Cart actions only change local state; they never write to Supabase, so the catalogue tables are untouched.

### Regression matrix (what was actually run)

| Case | How | Result |
| --- | --- | --- |
| Same product twice → one row, count 2 | `npm test` (A11) | Pass |
| Same name, different id → two rows | `npm test` (A11) | Pass |
| Add never mutates old state | `npm test` (A11) | Pass |
| ADD → + → − → − back to ADD; unknown id no-op; five rapid adds → 6 | `npm test` (A12) | Pass |
| ₹50×2 + ₹30 → 3 items ₹130.00; minus one → 2 items ₹80.00; remove all → 0 | `npm test` (A13) | Pass |
| ₹80×2 + ₹25×3 → 5 units, 2 rows, ₹235.00; remove ₹80 row → ₹75.00 | `npm test` (A14) | Pass |
| NaN / negative price refused, totals stay numeric (**robustness fix, A15**) | `npm test` (A15) | Pass |
| Clear then re-add works | `npm test` (A15) | Pass |
| TypeScript | `npx tsc --noEmit` | Pass |
| Web bundle builds | `npx expo export --platform web` | Pass |
| Navigation, floating bar placement, clear-confirm dialog, tab bar overlap, live Supabase catalogue (empty / invalid / network-error states) | Needs a device or emulator with `.env` | **Not run in this session; verify on a device before relying on it** |

## Week 5 — Accounts (A16–A20)

| Tag | What was added |
| --- | --- |
| assignment-16 | `src/app/signup.tsx`: one screen with a Sign in / Sign up switch, controlled inputs, `secureTextEntry`, email keyboard, keyboard-aware scrollable form. Rules live in `src/utils/auth-validation.ts` (name/email trimmed, password never trimmed, 8+ characters on signup, matching confirmation). Switching modes clears passwords and errors. |
| assignment-17 | `signUp` (with `options.data.full_name`) and `signInWithPassword` through the existing `utils/supabase.ts`. Double-submit blocked with a ref, progress text, network errors caught, passwords cleared after success. `src/utils/auth-result.ts` only counts a response **with a session** as signed in; a user without a session shows a "confirmation required" message and never opens the profile. |
| assignment-18 | `src/app/profile.tsx`: `getSession` (no session → `/signup`), then `getUser` for the server-confirmed identity. Shows name from `user_metadata.full_name`, email, initials, member-since date, with safe fallbacks. Distinct loading / not-configured / network (Retry) / expired-session (Sign In) states; effect cleanup prevents updates after unmount. Home 🎓 opens it. |
| assignment-19 | Session persistence through the SDK's AsyncStorage adapter (native) with `persistSession` + `autoRefreshToken`; web keeps the SDK's default. `AppState` start/stop of token refresh in the root layout (listener removed on cleanup). **Sign out** uses `signOut({ scope: 'local' })`, is disabled while running, shows an error on failure, then clears the basket and replaces the route with `/signup`. The profile re-checks the session whenever it regains focus. Any `SIGNED_OUT` event also clears the basket. |
| assignment-20 | Integration and documentation: setup, navigation/state diagram, auth flow, test matrix and known limitations below. `database/permissions.sql` already grants `anon` **and** `authenticated` SELECT only, with no write policies, so no schema change was needed. |

### Session vs cart persistence (A19)

- **Session persistence** is handled by the Supabase Auth client: it stores the session in AsyncStorage and refreshes the token. The app has no `isLoggedIn` flag of its own and writes no tokens or passwords anywhere else.
- **Cart persistence** is a separate thing and does **not** exist: the basket is React state in memory (see the cart section), so it is empty after a cold restart, and it is deliberately cleared on sign-out so the next account never sees it.
- **Limits of this setup.** AsyncStorage is unencrypted. It is acceptable for a classroom project but is **not** a complete production security solution (production apps would use hardware-backed secure storage). A client-side route guard is a UX convenience, not an access policy: real protection is Row Level Security in the database. `user_metadata` can be edited by the user, so it is used for display only.

### Setup for a new developer (A20)

1. `npm install`
2. Create **your own** Supabase project (use a separate development project, not production).
3. In the SQL editor run, in order: `database/schema.sql`, `database/seed.sql`, `database/permissions.sql`.
4. `cp .env.example .env` and fill in your project URL and **publishable** key (Dashboard → Project Settings → API). Never put a secret / `service_role` key or the database password in the app.
5. Auth → Providers → Email: for classroom testing you may turn **Confirm email** off so signup returns a session immediately. Never do this on a production project. If confirmation stays on, signup shows a "confirm your email" message and the profile stays locked.
6. `npx expo start -c`, then press `i` / `a` / `w`.

`.env` is git-ignored; `.env.example` holds blank placeholders only.

### Navigation and state

```text
RootLayout
 └─ ThemeProvider
     └─ CartProvider          ← cartItems (the only cart state); totals derived
         ├─ AuthLifecycle      ← native AppState token refresh; SIGNED_OUT → clearCart()
         └─ Stack
             ├─ (tabs) Home · Explore        ← ProductCard + FloatingCartBar read the cart
             ├─ category/[id]                ← ProductCard + FloatingCartBar
             ├─ cart                         ← CartRow list, totals footer, clear (confirmed)
             ├─ signup                       ← Sign in / Sign up form
             └─ profile                      ← session guard (guest → /signup), sign out
```

### Auth flow

```text
Home 🎓 ─► /profile ─ getSession ─┬─ none ─────────────► replace('/signup')   (no private UI rendered)
                                  └─ session ─ getUser ─┬─ ok ────────► show name / email / initials / date
                                                        ├─ network ───► "Couldn't reach the server" + Retry
                                                        └─ rejected ──► "Session expired" + Sign In
/signup ─ validate ─ signUp | signInWithPassword ─┬─ error ───────► message, stay
                                                  ├─ no session ──► "confirm your email" message, stay
                                                  └─ session ─────► replace('/profile')
/profile ─ Sign out ─ signOut({ scope: 'local' }) ─┬─ error ─► message, stay signed in
                                                   └─ ok ────► clearCart() → replace('/signup')
```

### Test matrix (A16–A20): observed results only

| Case | How | Result |
| --- | --- | --- |
| Blank / malformed email blocked; email trimmed | `npm test` (`auth-validation`) | Pass |
| Short (7) vs valid (8) signup password; mismatched / empty confirmation | `npm test` | Pass |
| Password never trimmed; sign-in has no confirmation or name rule | `npm test` | Pass |
| Session response = signed in; user **without** session = not signed in; SDK error never signs in | `npm test` (`auth-result`, fake responses) | Pass |
| Name fallback, initials, missing/garbage date, network-vs-expired classification | `npm test` (`profile`) | Pass |
| Cart rules (add, decrement, remove, totals, invalid price) | `npm test` (`cart-logic`) | Pass |
| TypeScript | `npx tsc --noEmit` | Pass |
| Web bundle builds | `npx expo export --platform web` | Pass |
| Catalogue grants: `anon` and `authenticated` are SELECT-only | `database/permissions.sql` check (c) | Defined in SQL; **re-run it in your project and record the output** |
| Real signup/sign-in, wrong password, offline, restart persistence, two-account logout isolation, floating bar placement, live catalogue, invalid category | Needs a device/emulator and a Supabase project | **Not run in this session. No screenshots or demo are included, because none were captured** |

### Known limitations

- The cart is memory only (resets on a cold restart) and there is no checkout, order or payment.
- No email verification, password reset or OTP.
- AsyncStorage is not encrypted; production apps should use secure storage.
- Route guards are UX only; data protection relies on RLS and grants.
- The automated tests cover the pure logic (cart, validation, auth-response interpretation, profile helpers). The screens themselves still need on-device testing.
- Final 60–90 second demo video: **not recorded yet.**

### Schema: one category → many products

```text
 category                         products
 ─────────────────────            ──────────────────────────────
 id          bigint PK  ◄──┐      id            bigint PK (identity)
 name        text UNIQUE   └───── category_id   bigint NOT NULL FK
 image       text                 name          text
 created_at  timestamptz          quantity      text   ("200 pages", "1 L")
                                  price         numeric(10,2) CHECK >= 0
                                  image         text
                                  stock         int  DEFAULT 0 CHECK >= 0
                                  is_available  bool DEFAULT true
                                  is_bestseller bool DEFAULT false
                                  created_at    timestamptz
```

- A category can have many products; each product belongs to exactly one category.
- The foreign key rejects a product whose `category_id` does not exist, and `ON DELETE RESTRICT` stops a category from being deleted while products still point at it, so no orphans.
- `price` is a number (₹ is added only in the UI); `quantity` is the pack size text, not inventory (`stock`).
- RLS is enabled on both tables. With no policies yet, client roles see nothing.

Run order in the SQL Editor of a **fresh** project: `schema.sql` → `constraint-tests.sql`.
Evidence: [`database/evidence/a6-schema-tests.md`](database/evidence/a6-schema-tests.md).

### Seeded catalogue

| Category | Products | Note |
| --- | ---: | --- |
| Stationery | 7 | odd count → tests the grid's last row |
| Late-Night Snacks | 8 | |
| Study Gear | 6 | |
| Bottles & Mugs | 6 | |
| Hostel Room | 7 | 6 from seed + 1 manual Table Editor row |
| Lab Kits | 0 | valid empty category |

All 34 images are real Unsplash photos over HTTPS (no placeholders). In my project the
generated category IDs are **7–12**, not 1–6, because the constraint tests consumed IDs 1–6.
That is why nothing in the SQL or the app assumes IDs.
Run order: `seed.sql` → `queries.sql` (one block at a time). Results:
[`database/evidence/a7-query-results.md`](database/evidence/a7-query-results.md).

### Security model (A8)

| Layer | Decides | CampusStore |
| --- | --- | --- |
| Data API exposure | whether `/rest/v1/<table>` is reachable | Data API on; auto-grant for new tables **off** |
| GRANT | which operations a role may run | `anon`, `authenticated`: **SELECT only** |
| RLS policy | which rows a SELECT can see | all categories; products with `is_available = true` |

- The app ships only the **project URL** and **publishable key**. Requests made with it run as `anon`, which the database limits to reads.
- The **database password** and **secret / service_role key** are never in the app, the repo or Postman, because they bypass those limits.
- Postman: import `database/postman/CampusStore.postman_collection.json` and the example environment. Fill your own URL and publishable key in a *local* copy (`*.local.json` is git-ignored).
- Evidence: [`database/evidence/a8-api-tests.md`](database/evidence/a8-api-tests.md).

### Connect the app to your own Supabase project

```bash
cp .env.example .env        # .env is git-ignored
# fill in from Dashboard → Project Settings → API Keys:
#   EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
#   EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...      (publishable key ONLY)
npx expo start -c           # restart with a clean cache after changing .env
```

`EXPO_PUBLIC_*` values are compiled into the app bundle, so they are public by design. That is
fine for the publishable key because the database only lets it read (A8).

### A9 test evidence (Home, live categories)

| State | How it was produced | Screenshot |
| --- | --- | --- |
| Live data | Renamed *Study Gear* → *Study Gear & Tech* in the DB, reloaded Home, no source edit; then renamed it back | [a9-live-edit.png](docs/screenshots/week3/a9-live-edit.png) |
| Empty catalogue | Temporarily dropped the category `SELECT` policy (RLS → 0 rows), reloaded, restored the policy | [a9-empty.png](docs/screenshots/week3/a9-empty.png) |
| Request error | Temporarily `REVOKE SELECT … FROM anon` → `permission denied`, then re-granted and pressed **Try again** | [a9-error.png](docs/screenshots/week3/a9-error.png) |
| Missing config | Started Metro without `.env` | [a9-missing-config.png](docs/screenshots/week3/a9-missing-config.png) |

<p align="center">
  <img src="docs/screenshots/week3/a9-live-edit.png" width="220" alt="Live category rename" />
  <img src="docs/screenshots/week3/a9-error.png" width="220" alt="Request error state" />
</p>

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
 ├─ (tabs)  ── NativeTabs (src/app/(tabs)/_layout.tsx)
 │    ├─ Home    /          → Supabase: category + bestseller products (Promise.all)
 │    │                       → categoryList.map → CategoryCard onPress
 │    │                       → router.push({ pathname: '/category/[id]', params: { id } })   id = "7"
 │    └─ Explore /explore   → Supabase: category with products(count) → same push
 └─ category/[id]           → useLocalSearchParams<{ id: string }>()
        ├─ id not digits                       → "Category not found" (no request)
        ├─ Promise.all([
        │    category.eq('id', id).maybeSingle(),
        │    products.eq('category_id', id) ])
        ├─ request error                       → error box + Try again
        ├─ category = null                     → "Category not found"
        └─ category found                      → FlatList of ProductCard (or ListEmptyComponent)
```

The category screen opens on the root Stack, above the tabs, so the native Back button returns to Home.

### Architecture (A10)

```text
React Native screens ──► utils/supabase.ts (createClient, publishable key)
        │                         │  HTTPS  /rest/v1/category, /rest/v1/products
        │                         ▼
        │                 Supabase Data API (PostgREST)
        │                         │  runs as role "anon"
        │                         ▼
        │          GRANT SELECT only  →  RLS SELECT policies
        │                         ▼
        │                 PostgreSQL: category ──< products
        ▼
 normalize (id → string, price → number) → useState → CategoryCard / ProductCard
```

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
    StateMessage.tsx     # shared loading / error / empty box
  constants/
    campus.ts            # shared colours
    banners.ts           # promo banners (UI content, link to categories by name)
  types/
    category.ts          # Category { id, name, image }
    product.ts           # Product { id, name, image, category_id, quantity, price }
  utils/
    cart-alert.ts        # ADD placeholder alert (Alert.alert / window.alert on web)
    normalize.ts         # DB row → app type (ids → strings, price → number)
utils/
  supabase.ts            # Supabase client from EXPO_PUBLIC_* env vars (or null)
database/
  schema.sql             # A6 tables, constraints, RLS
  constraint-tests.sql   # A6 rejected-insert tests
  seed.sql               # A7 catalogue
  queries.sql            # A7 SQL exercises
  permissions.sql        # A8 grants + policies
  postman/               # A8 collection + example environment (no keys)
  evidence/              # query results, API test output, dashboard screenshots
.env.example             # blank EXPO_PUBLIC_SUPABASE_URL / _KEY
```

`src/data/` (the old local arrays) was deleted in A10.

## TypeScript models

```ts
// src/types/category.ts
export type Category = {
  id: string;      // DB bigint as a string, e.g. "7" (route params are strings)
  name: string;
  image: string;
};

// src/types/product.ts
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // = Category.id (replaces the old local categoryId)
  quantity: string;    // pack size, e.g. "Pack of 5"
  price: number;       // numeric(10,2) → Number(); "₹" added in the UI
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

### A10 live-catalogue tests (all run against my Supabase project)

| # | Steps | Expected | Result |
| --- | --- | --- | --- |
| 13 | Open every category from Home | Only rows with that `category_id` appear; header count is the real count | ✅ 7 / 8 / 6 / 6 / 7 / 0 |
| 14 | Open **Stationery** (7 items) | Last row has one half-width card + an invisible spacer; header says 7 items | ✅ [a10-odd-grid.png](docs/screenshots/week3/a10-odd-grid.png) |
| 15 | Open **Lab Kits** | "Nothing here yet" (valid category, 0 products) | ✅ [a10-empty-category.png](docs/screenshots/week3/a10-empty-category.png) |
| 16 | Open `/category/999` and `/category/abc` | "Category not found", no crash; `abc` sends no request | ✅ [a10-not-found.png](docs/screenshots/week3/a10-not-found.png) |
| 17 | Insert *Safety Goggles (test row)* into Lab Kits in the DB, reopen Lab Kits | New product shows, "1 item" | ✅ [a10-new-product.png](docs/screenshots/week3/a10-new-product.png), then the test row was deleted |
| 18 | Change Blue Gel Pens price 50 → 55 in the DB, reopen Stationery | Card shows ₹55 | ✅ [a10-price-update.png](docs/screenshots/week3/a10-price-update.png), then set back to 50 |
| 19 | Home bestsellers | 7 products with `is_bestseller = true`, cheapest first | ✅ [a10-home-bestsellers.png](docs/screenshots/week3/a10-home-bestsellers.png) |
| 20 | Explore tab | Counts come from `products(count)`: 6 categories, 34 products | ✅ [a10-explore.png](docs/screenshots/week3/a10-explore.png) |
| 21 | Category → Back → another category | Each screen shows only its own data, Back returns to Home, search text kept | ✅ (demo) |
| 22 | ADD on any card | Product-specific "Cart coming soon" alert; no DB write | ✅ (demo) |
| 23 | Request failure / missing `.env` | Distinct error box (not "not found", not empty) | ✅ A9 screenshots |
| 24 | `npx tsc --noEmit` | No errors | ✅ |

**Known limitations**
- Images are external Unsplash URLs. If Unsplash is slow or blocked, the card falls back to the
  first letter of the name. Owning the images (Supabase Storage) is a later topic.
- Data is fetched when a screen mounts. A change in the DB appears after re-opening the screen
  or reloading; there is no realtime or pull-to-refresh yet.
- Search is still only a preview; it does not query the database.

## Screenshots & demo

### Week 3 (A10, live Supabase data)

| Home (live bestsellers) | Odd-count grid | Explore (live counts) |
| --- | --- | --- |
| <img src="docs/screenshots/week3/a10-home-bestsellers.png" width="220" alt="Home with live bestsellers" /> | <img src="docs/screenshots/week3/a10-odd-grid.png" width="220" alt="Stationery 7 items" /> | <img src="docs/screenshots/week3/a10-explore.png" width="220" alt="Explore live counts" /> |

**A10 demo (40 s):** [docs/screenshots/week3/a10-demo.mp4](docs/screenshots/week3/a10-demo.mp4). It shows Home with live
categories, the search preview, ADD on a bestseller, Late-Night Snacks from the DB, Back, the Lab Kits empty
state, live Explore counts and `/category/999`. Recorded in the web build at phone size. On web, ADD's
browser alert is shown as an on-page box, because native browser dialogs can't be recorded.

### Week 1–2 (A1–A5)

Captured at phone size (390 × 844) in the web build.

| Home | Category |
| --- | --- |
| <img src="docs/screenshots/home.png" width="260" alt="Home screen" /> | <img src="docs/screenshots/category.png" width="260" alt="Stationery category" /> |

**Demo video (~40 s):** [docs/screenshots/demo.mp4](docs/screenshots/demo.mp4). It shows search, clear, categories,
bestsellers, ADD alert, Explore, the Lab Kits empty state and the invalid-category view.

<img src="docs/screenshots/demo.gif" width="260" alt="Demo recording" />
