# Assignment 7 — seed & query evidence

All results below were produced by running `seed.sql` and `queries.sql` in the Supabase SQL Editor of my own `campusstore-aman` project.

## Seed

- `seed.sql` batch-inserted **6 categories** and **33 products** (category ids resolved by name via JOIN).
- **1 product inserted manually** in Table Editor → products → Insert row: *Laundry Basket* (Hostel Room, category_id 11, 40 L, ₹329, stock 20) → got id **37**. Screenshot: [`a7-table-editor-insert.jpg`](a7-table-editor-insert.jpg). It is *not* in the batch, so no duplicate.
- `seed.sql` is written to be re-run safely: `ON CONFLICT (name) DO NOTHING` for categories and `WHERE NOT EXISTS` for products, so a second run adds no duplicates.
- Orphan check: `orphan_products = 0`.

## Q1. All categories

| id | name |
|---|---|
| 7 | Stationery |
| 8 | Late-Night Snacks |
| 9 | Study Gear |
| 10 | Bottles & Mugs |
| 11 | Hostel Room |
| 12 | Lab Kits |

## Q1. All products (34)

| id | name | category_id | quantity | price |
|---|---|---|---|---|
| 4 | Spiral Notebook, A5 Ruled | 7 | 200 pages | 60.00 |
| 5 | Blue Gel Pens | 7 | Pack of 5 | 50.00 |
| 6 | Neon Highlighter Pen | 7 | 1 pen | 45.00 |
| 7 | Sticky Notes, Yellow | 7 | 100 sheets | 45.00 |
| 8 | HB Pencils | 7 | Pack of 10 | 40.00 |
| 9 | Steel Scissors | 7 | 1 pair | 75.00 |
| 10 | Pastel File Folders | 7 | Set of 3 | 120.00 |
| 11 | Instant Noodles Cup | 8 | 70 g | 45.00 |
| 12 | Roasted Peanuts | 8 | 150 g | 30.00 |
| 13 | Granola Energy Bar | 8 | 1 bar, 38 g | 40.00 |
| 14 | Butter Popcorn | 8 | 90 g | 35.00 |
| 15 | Dark Chocolate Bar | 8 | 100 g | 99.00 |
| 16 | Choco Chip Cookies | 8 | 150 g | 55.00 |
| 17 | Instant Coffee | 8 | 50 g jar | 145.00 |
| 18 | Mixed Fruit Juice Box | 8 | 200 ml | 25.00 |
| 19 | Scientific Calculator | 9 | 1 unit | 650.00 |
| 20 | Desk Lamp, Adjustable Arm | 9 | 1 unit | 499.00 |
| 21 | Ruler & Protractor Set | 9 | 2 pieces | 80.00 |
| 22 | Wireless Headphones | 9 | 1 unit | 1299.00 |
| 23 | College Backpack | 9 | 25 L | 899.00 |
| 24 | USB Flash Drive | 9 | 64 GB | 349.00 |
| 25 | Steel Water Bottle | 10 | 1 L | 349.00 |
| 26 | Insulated Coffee Flask | 10 | 500 ml | 425.00 |
| 27 | Glass Water Bottle | 10 | 750 ml | 199.00 |
| 28 | Gym Shaker Bottle | 10 | 600 ml | 249.00 |
| 29 | Ceramic Coffee Mug | 10 | 350 ml | 149.00 |
| 30 | Travel Tumbler | 10 | 450 ml | 299.00 |
| 31 | Extension Board, 4 Sockets | 11 | 1.5 m cord | 399.00 |
| 32 | Wooden Clothes Hangers | 11 | Pack of 4 | 180.00 |
| 33 | Cork Pin-up Board | 11 | 45 x 60 cm | 250.00 |
| 34 | Soft Bed Pillow | 11 | 1 piece | 349.00 |
| 35 | Warm Fairy Lights | 11 | 5 m | 199.00 |
| 36 | Twin-Bell Alarm Clock | 11 | 1 unit | 279.00 |
| 37 | Laundry Basket | 11 | 40 L | 329.00 |

## Q2. Products in one category (Late-Night Snacks, id resolved by name = 8)

| id | name | quantity | price |
|---|---|---|---|
| 11 | Instant Noodles Cup | 70 g | 45.00 |
| 12 | Roasted Peanuts | 150 g | 30.00 |
| 13 | Granola Energy Bar | 1 bar, 38 g | 40.00 |
| 14 | Butter Popcorn | 90 g | 35.00 |
| 15 | Dark Chocolate Bar | 100 g | 99.00 |
| 16 | Choco Chip Cookies | 150 g | 55.00 |
| 17 | Instant Coffee | 50 g jar | 145.00 |
| 18 | Mixed Fruit Juice Box | 200 ml | 25.00 |

## Q3. Case-insensitive search `name ILIKE '%BOTTLE%'`

| id | name | price |
|---|---|---|
| 27 | Glass Water Bottle | 199.00 |
| 28 | Gym Shaker Bottle | 249.00 |
| 25 | Steel Water Bottle | 349.00 |

## Q4a. Products under ₹100, cheapest first

| id | name | price |
|---|---|---|
| 18 | Mixed Fruit Juice Box | 25.00 |
| 12 | Roasted Peanuts | 30.00 |
| 14 | Butter Popcorn | 35.00 |
| 13 | Granola Energy Bar | 40.00 |
| 8 | HB Pencils | 40.00 |
| 11 | Instant Noodles Cup | 45.00 |
| 6 | Neon Highlighter Pen | 45.00 |
| 7 | Sticky Notes, Yellow | 45.00 |
| 5 | Blue Gel Pens | 50.00 |
| 16 | Choco Chip Cookies | 55.00 |
| 4 | Spiral Notebook, A5 Ruled | 60.00 |
| 9 | Steel Scissors | 75.00 |
| 21 | Ruler & Protractor Set | 80.00 |
| 15 | Dark Chocolate Bar | 99.00 |

## Q4b. All products by ascending price

| id | name | price |
|---|---|---|
| 18 | Mixed Fruit Juice Box | 25.00 |
| 12 | Roasted Peanuts | 30.00 |
| 14 | Butter Popcorn | 35.00 |
| 13 | Granola Energy Bar | 40.00 |
| 8 | HB Pencils | 40.00 |
| 11 | Instant Noodles Cup | 45.00 |
| 6 | Neon Highlighter Pen | 45.00 |
| 7 | Sticky Notes, Yellow | 45.00 |
| 5 | Blue Gel Pens | 50.00 |
| 16 | Choco Chip Cookies | 55.00 |
| 4 | Spiral Notebook, A5 Ruled | 60.00 |
| 9 | Steel Scissors | 75.00 |
| 21 | Ruler & Protractor Set | 80.00 |
| 15 | Dark Chocolate Bar | 99.00 |
| 10 | Pastel File Folders | 120.00 |
| 17 | Instant Coffee | 145.00 |
| 29 | Ceramic Coffee Mug | 149.00 |
| 32 | Wooden Clothes Hangers | 180.00 |
| 27 | Glass Water Bottle | 199.00 |
| 35 | Warm Fairy Lights | 199.00 |
| 28 | Gym Shaker Bottle | 249.00 |
| 33 | Cork Pin-up Board | 250.00 |
| 36 | Twin-Bell Alarm Clock | 279.00 |
| 30 | Travel Tumbler | 299.00 |
| 37 | Laundry Basket | 329.00 |
| 34 | Soft Bed Pillow | 349.00 |
| 25 | Steel Water Bottle | 349.00 |
| 24 | USB Flash Drive | 349.00 |
| 31 | Extension Board, 4 Sockets | 399.00 |
| 26 | Insulated Coffee Flask | 425.00 |
| 20 | Desk Lamp, Adjustable Arm | 499.00 |
| 19 | Scientific Calculator | 650.00 |
| 23 | College Backpack | 899.00 |
| 22 | Wireless Headphones | 1299.00 |

## Q5. JOIN products → category name

| id | product | category | price |
|---|---|---|---|
| 29 | Ceramic Coffee Mug | Bottles & Mugs | 149.00 |
| 27 | Glass Water Bottle | Bottles & Mugs | 199.00 |
| 28 | Gym Shaker Bottle | Bottles & Mugs | 249.00 |
| 26 | Insulated Coffee Flask | Bottles & Mugs | 425.00 |
| 25 | Steel Water Bottle | Bottles & Mugs | 349.00 |
| 30 | Travel Tumbler | Bottles & Mugs | 299.00 |
| 33 | Cork Pin-up Board | Hostel Room | 250.00 |
| 31 | Extension Board, 4 Sockets | Hostel Room | 399.00 |
| 37 | Laundry Basket | Hostel Room | 329.00 |
| 34 | Soft Bed Pillow | Hostel Room | 349.00 |
| 36 | Twin-Bell Alarm Clock | Hostel Room | 279.00 |
| 35 | Warm Fairy Lights | Hostel Room | 199.00 |
| 32 | Wooden Clothes Hangers | Hostel Room | 180.00 |
| 14 | Butter Popcorn | Late-Night Snacks | 35.00 |
| 16 | Choco Chip Cookies | Late-Night Snacks | 55.00 |
| 15 | Dark Chocolate Bar | Late-Night Snacks | 99.00 |
| 13 | Granola Energy Bar | Late-Night Snacks | 40.00 |
| 17 | Instant Coffee | Late-Night Snacks | 145.00 |
| 11 | Instant Noodles Cup | Late-Night Snacks | 45.00 |
| 18 | Mixed Fruit Juice Box | Late-Night Snacks | 25.00 |
| 12 | Roasted Peanuts | Late-Night Snacks | 30.00 |
| 5 | Blue Gel Pens | Stationery | 50.00 |
| 8 | HB Pencils | Stationery | 40.00 |
| 6 | Neon Highlighter Pen | Stationery | 45.00 |
| 10 | Pastel File Folders | Stationery | 120.00 |
| 4 | Spiral Notebook, A5 Ruled | Stationery | 60.00 |
| 9 | Steel Scissors | Stationery | 75.00 |
| 7 | Sticky Notes, Yellow | Stationery | 45.00 |
| 23 | College Backpack | Study Gear | 899.00 |
| 20 | Desk Lamp, Adjustable Arm | Study Gear | 499.00 |
| 21 | Ruler & Protractor Set | Study Gear | 80.00 |
| 19 | Scientific Calculator | Study Gear | 650.00 |
| 24 | USB Flash Drive | Study Gear | 349.00 |
| 22 | Wireless Headphones | Study Gear | 1299.00 |

## Q6. Products per category (LEFT JOIN keeps empty Lab Kits)

| id | name | total_products |
|---|---|---|
| 7 | Stationery | 7 |
| 8 | Late-Night Snacks | 8 |
| 9 | Study Gear | 6 |
| 10 | Bottles & Mugs | 6 |
| 11 | Hostel Room | 7 |
| 12 | Lab Kits | 0 |

Stationery and Hostel Room have **7** products, an odd count used to test the two-column grid.

## Q7. Targeted image update

Before:

| id | name | image |
|---|---|---|
| 29 | Ceramic Coffee Mug | https://images.unsplash.com/photo-1614767866551-fe60a95d0d19?… |

`UPDATE … WHERE name = 'Ceramic Coffee Mug' AND category_id = (SELECT id FROM category WHERE name = 'Bottles & Mugs') RETURNING …` → **1 row**:

| id | name | image |
|---|---|---|
| 29 | Ceramic Coffee Mug | https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?… |

Verify (`WHERE image LIKE '%1514228742587-6b1558fcca3d%'`) returns only id 29, so no other row changed.
