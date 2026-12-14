# Assignment 6 — schema & constraint test evidence

Project: my own Supabase dev project `campusstore-aman` (Free plan). Created with
**Enable Data API = on**, **Grant API access to new tables automatically = off**,
**Enable RLS on new tables automatically = on**.

## 1. `schema.sql` — tables created, RLS enabled

| tablename | rowsecurity |
|---|---|
| category | true |
| products | true |

Screenshot: [`a6-schema-rls.jpg`](a6-schema-rls.jpg)

## 2. `constraint-tests.sql` — controlled rejection tests

Every test runs in its own rolled-back sub-transaction.

| test | outcome |
|---|---|
| generated id | OK: new category got id 1 |
| null name | REJECTED: null value in column "name" of relation "category" violates not-null constraint |
| negative price | REJECTED: new row for relation "products" violates check constraint "products_price_check" |
| invalid category_id | REJECTED: insert or update on table "products" violates foreign key constraint "products_category_id_fkey" |
| delete used category | REJECTED: update or delete on table "category" violates foreign key constraint "products_category_id_fkey" on table "products" |
| duplicate name | REJECTED: duplicate key value violates unique constraint "category_name_key" |

Screenshot: [`a6-constraint-tests.jpg`](a6-constraint-tests.jpg)

Afterwards: `categories = 0, products = 0, leftover_test_rows = 0` — nothing was left behind.

> Side effect worth knowing: identity sequences are **not** rolled back, so the test
> run used up a few IDs. When the real seed ran, the first category got **id 7**, not 1.
> This is exactly why the seed resolves category IDs by name and the app never assumes IDs.
