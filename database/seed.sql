-- =====================================================================
-- CampusStore — Assignment 7: seed the campus catalogue
-- Run in the Supabase SQL Editor AFTER schema.sql.
-- Safe to re-run: categories use ON CONFLICT (name) DO NOTHING and
-- products are only inserted if the same name doesn't already exist in
-- that category, so a second run inserts 0 rows (no duplicates).
-- Category IDs are never hard-coded: products JOIN on category name.
-- Images: real Unsplash photos over HTTPS (free licence). None are placeholders.
-- =====================================================================

-- 1) Six original campus categories ---------------------------------
--    "Lab Kits" intentionally gets NO products (valid empty-category test).
INSERT INTO public.category (name, image)
VALUES
 ('Stationery',        'https://images.unsplash.com/photo-1620275765334-4ed948bb4502?w=300&h=300&fit=crop&q=80'),
 ('Late-Night Snacks', 'https://images.unsplash.com/photo-1528751014936-863e6e7a319c?w=300&h=300&fit=crop&q=80'),
 ('Study Gear',        'https://images.unsplash.com/photo-1626266061368-46a8f578ddd6?w=300&h=300&fit=crop&q=80'),
 ('Bottles & Mugs',    'https://images.unsplash.com/photo-1625708458528-802ec79b1ed8?w=300&h=300&fit=crop&q=80'),
 ('Hostel Room',       'https://images.unsplash.com/photo-1632119289059-793dd347950f?w=300&h=300&fit=crop&q=80'),
 ('Lab Kits',          'https://images.unsplash.com/photo-1554475900-0a0350e3fc7b?w=300&h=300&fit=crop&q=80')
ON CONFLICT (name) DO NOTHING;

SELECT id, name FROM public.category ORDER BY id;

-- 2) 33 products, batch insert --------------------------------------
--    The 34th product (Laundry Basket, Hostel Room) is added MANUALLY
--    through Table Editor → products → Insert row, to demonstrate the
--    UI method (see README "Assignment 7"). It is NOT in this batch, so
--    the two methods never create the same row twice.
INSERT INTO public.products (name, category_id, quantity, price, image, stock, is_bestseller)
SELECT v.name, c.id, v.quantity, v.price, v.image, v.stock, v.is_bestseller
FROM (VALUES
 ('Stationery', 'Spiral Notebook, A5 Ruled', '200 pages', 60, 'https://images.unsplash.com/photo-1612367980327-7454a7276aa7?w=400&h=400&fit=crop&q=80', 40, false),
 ('Stationery', 'Blue Gel Pens', 'Pack of 5', 50, 'https://images.unsplash.com/photo-1785063418404-4ca80251f14a?w=400&h=400&fit=crop&q=80', 120, true),
 ('Stationery', 'Neon Highlighter Pen', '1 pen', 45, 'https://images.unsplash.com/photo-1616964666162-31f61986d9aa?w=400&h=400&fit=crop&q=80', 60, false),
 ('Stationery', 'Sticky Notes, Yellow', '100 sheets', 45, 'https://images.unsplash.com/photo-1580934174026-8142803ebb5b?w=400&h=400&fit=crop&q=80', 80, false),
 ('Stationery', 'HB Pencils', 'Pack of 10', 40, 'https://images.unsplash.com/photo-1667687435942-4fdff73a3ed6?w=400&h=400&fit=crop&q=80', 150, false),
 ('Stationery', 'Steel Scissors', '1 pair', 75, 'https://images.unsplash.com/photo-1503792501406-2c40da09e1e2?w=400&h=400&fit=crop&q=80', 25, false),
 ('Stationery', 'Pastel File Folders', 'Set of 3', 120, 'https://images.unsplash.com/photo-1654610285929-a1b63280dd60?w=400&h=400&fit=crop&q=80', 30, false),
 ('Late-Night Snacks', 'Instant Noodles Cup', '70 g', 45, 'https://images.unsplash.com/photo-1766871139471-6d381e37b651?w=400&h=400&fit=crop&q=80', 200, true),
 ('Late-Night Snacks', 'Roasted Peanuts', '150 g', 30, 'https://images.unsplash.com/photo-1575399872095-9363bf262e64?w=400&h=400&fit=crop&q=80', 90, false),
 ('Late-Night Snacks', 'Granola Energy Bar', '1 bar, 38 g', 40, 'https://images.unsplash.com/photo-1633360821154-1935fb5671e6?w=400&h=400&fit=crop&q=80', 75, false),
 ('Late-Night Snacks', 'Butter Popcorn', '90 g', 35, 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=400&h=400&fit=crop&q=80', 60, false),
 ('Late-Night Snacks', 'Dark Chocolate Bar', '100 g', 99, 'https://images.unsplash.com/photo-1623660053975-cf75a8be0908?w=400&h=400&fit=crop&q=80', 45, true),
 ('Late-Night Snacks', 'Choco Chip Cookies', '150 g', 55, 'https://images.unsplash.com/photo-1598839950984-034f6dc7b495?w=400&h=400&fit=crop&q=80', 110, false),
 ('Late-Night Snacks', 'Instant Coffee', '50 g jar', 145, 'https://images.unsplash.com/photo-1745892477174-61d2145109ed?w=400&h=400&fit=crop&q=80', 35, false),
 ('Late-Night Snacks', 'Mixed Fruit Juice Box', '200 ml', 25, 'https://images.unsplash.com/photo-1788374589327-93dc03820451?w=400&h=400&fit=crop&q=80', 180, false),
 ('Study Gear', 'Scientific Calculator', '1 unit', 650, 'https://images.unsplash.com/photo-1574607383077-47ddc2dc51c4?w=400&h=400&fit=crop&q=80', 15, true),
 ('Study Gear', 'Desk Lamp, Adjustable Arm', '1 unit', 499, 'https://images.unsplash.com/photo-1519219788971-8d9797e0928e?w=400&h=400&fit=crop&q=80', 20, false),
 ('Study Gear', 'Ruler & Protractor Set', '2 pieces', 80, 'https://images.unsplash.com/photo-1789369136673-1d585b2cfa62?w=400&h=400&fit=crop&q=80', 40, false),
 ('Study Gear', 'Wireless Headphones', '1 unit', 1299, 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=400&fit=crop&q=80', 10, true),
 ('Study Gear', 'College Backpack', '25 L', 899, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&q=80', 25, false),
 ('Study Gear', 'USB Flash Drive', '64 GB', 349, 'https://images.unsplash.com/photo-1587145820098-23e484e69816?w=400&h=400&fit=crop&q=80', 50, false),
 ('Bottles & Mugs', 'Steel Water Bottle', '1 L', 349, 'https://images.unsplash.com/photo-1625708458528-802ec79b1ed8?w=400&h=400&fit=crop&q=80', 30, true),
 ('Bottles & Mugs', 'Insulated Coffee Flask', '500 ml', 425, 'https://images.unsplash.com/photo-1616170919057-5946e5f0c9f6?w=400&h=400&fit=crop&q=80', 45, false),
 ('Bottles & Mugs', 'Glass Water Bottle', '750 ml', 199, 'https://images.unsplash.com/photo-1591704951890-0862b2e98acb?w=400&h=400&fit=crop&q=80', 35, false),
 ('Bottles & Mugs', 'Gym Shaker Bottle', '600 ml', 249, 'https://images.unsplash.com/photo-1642539088032-41a1fb000bc5?w=400&h=400&fit=crop&q=80', 60, false),
 ('Bottles & Mugs', 'Ceramic Coffee Mug', '350 ml', 149, 'https://images.unsplash.com/photo-1614767866551-fe60a95d0d19?w=400&h=400&fit=crop&q=80', 40, false),
 ('Bottles & Mugs', 'Travel Tumbler', '450 ml', 299, 'https://images.unsplash.com/photo-1544003484-3cd181d17917?w=400&h=400&fit=crop&q=80', 55, false),
 ('Hostel Room', 'Extension Board, 4 Sockets', '1.5 m cord', 399, 'https://images.unsplash.com/photo-1581558775369-0fe7925f0035?w=400&h=400&fit=crop&q=80', 20, false),
 ('Hostel Room', 'Wooden Clothes Hangers', 'Pack of 4', 180, 'https://images.unsplash.com/photo-1519220279207-fddf068f2141?w=400&h=400&fit=crop&q=80', 50, false),
 ('Hostel Room', 'Cork Pin-up Board', '45 x 60 cm', 250, 'https://images.unsplash.com/photo-1570649236495-42fa5fe5c48b?w=400&h=400&fit=crop&q=80', 25, false),
 ('Hostel Room', 'Soft Bed Pillow', '1 piece', 349, 'https://images.unsplash.com/photo-1628746234641-28eb583a51b4?w=400&h=400&fit=crop&q=80', 30, false),
 ('Hostel Room', 'Warm Fairy Lights', '5 m', 199, 'https://images.unsplash.com/photo-1511461744085-90a4d1c66be3?w=400&h=400&fit=crop&q=80', 35, true),
 ('Hostel Room', 'Twin-Bell Alarm Clock', '1 unit', 279, 'https://images.unsplash.com/photo-1698502574196-6df6636782c0?w=400&h=400&fit=crop&q=80', 15, false)
) AS v(category_name, name, quantity, price, image, stock, is_bestseller)
JOIN public.category AS c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.products AS p
  WHERE p.name = v.name AND p.category_id = c.id
);

-- 3) Verify ---------------------------------------------------------
-- Expected after seed + the manual Table Editor row:
--   Stationery 7 · Late-Night Snacks 8 · Study Gear 6 · Bottles & Mugs 6
--   Hostel Room 7 · Lab Kits 0   → 6 categories, 34 products
--   (7 = odd count, used to test the two-column grid's last row)
SELECT c.name, COUNT(p.id) AS products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Every product points at a real category (should return 0)
SELECT COUNT(*) AS orphan_products
FROM public.products AS p
LEFT JOIN public.category AS c ON c.id = p.category_id
WHERE c.id IS NULL;

-- ---------------------------------------------------------------------
-- Manual Table Editor row (for reference only — inserted via the UI):
--   name: Laundry Basket   category_id: <id of "Hostel Room">
--   quantity: 40 L         price: 329      stock: 20
--   image: https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400&h=400&fit=crop&q=80
-- ---------------------------------------------------------------------
