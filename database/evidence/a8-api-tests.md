# Assignment 8 — Data API security evidence

Keys/URLs are redacted: `<project-ref>` = my project, `<publishable-key>` = the
`sb_publishable_…` key. No secret / service_role key or DB password was used anywhere.

## 1. Grants after `permissions.sql`

| role_name | table_name | can_read | can_insert | can_update | can_delete |
|---|---|---|---|---|---|
| anon | public.category | true | false | false | false |
| anon | public.products | true | false | false | false |
| authenticated | public.category | true | false | false | false |
| authenticated | public.products | true | false | false | false |

Screenshot: [`a8-grants.jpg`](a8-grants.jpg)

## 2. RLS policies (`pg_policies`)

| tablename | policyname | roles | cmd | qual |
|---|---|---|---|---|
| category | Anyone can read categories | {anon,authenticated} | SELECT | true |
| products | Anyone can read available products | {anon,authenticated} | SELECT | (is_available = true) |

RLS: `category = true`, `products = true`. No INSERT/UPDATE/DELETE policies exist.

## 3. Postman collection run (`database/postman/CampusStore.postman_collection.json`)

Run with newman (Postman's CLI) using only the publishable key in the `apikey` header:

```text
CampusStore Data API (read-only)

→ 1. GET all categories
  GET https://<project-ref>.supabase.co/rest/v1/category?select=id,name,image&order=id.asc [200 OK, 1.88kB, 303ms]
  ✓  HTTP 200
  ✓  JSON array
  ✓  6 categories

→ 2. GET all products
  GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name,category_id,quantity,price,image&order=id.asc [200 OK, 7.57kB, 447ms]
  ✓  HTTP 200
  ✓  JSON array
  ✓  34 available products

→ 3. GET products in one category
  GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name,category_id,price&category_id=eq.8 [200 OK, 1.68kB, 473ms]
  ✓  HTTP 200
  ✓  JSON array
  ✓  all rows match category

→ 4. GET products under ₹100, cheapest first
  GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name,price&price=lt.100&order=price.asc [200 OK, 1.87kB, 179ms]
  ✓  HTTP 200
  ✓  JSON array
  ✓  all under 100
  ✓  sorted ascending

→ 5. GET search name ilike *bottle*
  GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name&name=ilike.*bottle* [200 OK, 1.22kB, 161ms]
  ✓  HTTP 200
  ✓  JSON array
  ✓  every name contains bottle

→ 6. PATCH price as guest (must be DENIED)
  PATCH https://<project-ref>.supabase.co/rest/v1/products?id=eq.25 [401 Unauthorized, 1.22kB, 195ms]
  ✓  write denied (401/403)
  ✓  permission denied error

→ 7. POST new product as guest (must be DENIED)
  POST https://<project-ref>.supabase.co/rest/v1/products [401 Unauthorized, 1.22kB, 167ms]
  ✓  insert denied (401/403)

→ 8. GET product after write attempts (unchanged)
  GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name,price&id=eq.25 [200 OK, 1.13kB, 169ms]
  ✓  HTTP 200
  ✓  JSON array
  ✓  price still 349

┌─────────────────────────┬─────────────────────┬────────────────────┐
│                         │            executed │             failed │
├─────────────────────────┼─────────────────────┼────────────────────┤
│              iterations │                   1 │                  0 │
├─────────────────────────┼─────────────────────┼────────────────────┤
│                requests │                   8 │                  0 │
├─────────────────────────┼─────────────────────┼────────────────────┤
│            test-scripts │                   8 │                  0 │
├─────────────────────────┼─────────────────────┼────────────────────┤
│      prerequest-scripts │                   0 │                  0 │
├─────────────────────────┼─────────────────────┼────────────────────┤
│              assertions │                  22 │                  0 │
├─────────────────────────┴─────────────────────┴────────────────────┤
│ total run duration: 2.2s                                           │
├────────────────────────────────────────────────────────────────────┤
│ total data received: 9.08kB (approx)                               │
├────────────────────────────────────────────────────────────────────┤
│ average response time: 261ms [min: 161ms, max: 473ms, s.d.: 122ms] │
└────────────────────────────────────────────────────────────────────┘
```

## 4. Guest write attempts (raw responses)

```text
$ curl -X PATCH "$SUPABASE_URL/rest/v1/products?id=eq.25" -H "apikey: <publishable-key>" -H "Content-Type: application/json" -d '{"price":349}'
HTTP/2 401 
{"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT UPDATE ON public.products TO anon;","message":"permission denied for table products"}

$ curl -X POST "$SUPABASE_URL/rest/v1/products" ...
HTTP/2 401 
{"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT INSERT ON public.products TO anon;","message":"permission denied for table products"}

$ curl -X DELETE "$SUPABASE_URL/rest/v1/category?id=eq.12" ...
HTTP/2 401 
{"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT DELETE ON public.category TO anon;","message":"permission denied for table category"}

$ curl "$SUPABASE_URL/rest/v1/products?select=id,name,price&id=eq.25" ...
[{"id":25,"name":"Steel Water Bottle","price":349.00}]
```

The `hint` from PostgREST confirms the cause is a **missing privilege** — which is
exactly what we want. Steel Water Bottle (id 25) is still ₹349.

## 5. `is_available` row policy demo

In the SQL Editor (privileged) I ran `UPDATE products SET is_available = false WHERE id = 30` (Travel Tumbler), then read as a guest:

```text
# while is_available = false for id 30 (Travel Tumbler):
$ curl "$SUPABASE_URL/rest/v1/products?select=id,name&category_id=eq.10&order=id.asc"
[{"id":25,"name":"Steel Water Bottle"}, 
 {"id":26,"name":"Insulated Coffee Flask"}, 
 {"id":27,"name":"Glass Water Bottle"}, 
 {"id":28,"name":"Gym Shaker Bottle"}, 
 {"id":29,"name":"Ceramic Coffee Mug"}]
total visible products: 33
# after restoring is_available = true:
total visible products: 34
```

Then `UPDATE products SET is_available = true WHERE id = 30` restored it.

## 6. Exposure vs privileges vs policies

| Layer | Question it answers | CampusStore setting |
|---|---|---|
| **Data API exposure** | Can `/rest/v1/<table>` be reached at all? | Data API on, `public` schema exposed, auto-grant for new tables **off** |
| **GRANT (privileges)** | Which *operations* may a role run? | `anon`, `authenticated`: `SELECT` only |
| **RLS policy** | Which *rows* does an allowed SELECT see? | all categories; products where `is_available = true` |

A request must pass all three. The PATCH above passes exposure but fails at the
privilege layer (401 / 42501), so RLS is never even consulted.

**Why the publishable key may be in the app:** it only identifies the project; every request
it makes runs as `anon`, which the database limits to read-only. The **database password** and
**secret / service_role key** bypass those limits (service_role bypasses RLS), so they must never
be shipped in a mobile bundle, where anyone can extract them.

**Why test with the guest key:** a SQL Editor query runs as a privileged role, so it proves nothing
about what a public client can do. Only a request made with the publishable key shows the real
client permissions.
