-- =====================================================================
-- CampusStore — Assignment 7: SQL query exercises
-- Run each block separately in the Supabase SQL Editor.
-- Recorded results: database/evidence/a7-query-results.md
-- =====================================================================

-- Q1. List all categories and all products ---------------------------
SELECT id, name, image FROM public.category ORDER BY id;

SELECT id, name, category_id, quantity, price
FROM public.products
ORDER BY id;

-- Q2. Products belonging to one selected category (Late-Night Snacks) -
--     The category id is resolved from its name, never assumed.
SELECT id, name, quantity, price
FROM public.products
WHERE category_id = (SELECT id FROM public.category WHERE name = 'Late-Night Snacks')
ORDER BY id;

-- Q3. Case-insensitive partial-name search ----------------------------
--     ILIKE ignores case: matches "Steel Water Bottle", "Glass Water Bottle", "Gym Shaker Bottle"
SELECT id, name, price
FROM public.products
WHERE name ILIKE '%BOTTLE%'
ORDER BY name;

-- Q4a. Products priced below ₹100 -------------------------------------
SELECT id, name, price
FROM public.products
WHERE price < 100
ORDER BY price ASC, name;

-- Q4b. All products sorted by ascending price -------------------------
SELECT id, name, price
FROM public.products
ORDER BY price ASC, name;

-- Q5. JOIN products to their category names ---------------------------
SELECT p.id, p.name AS product, c.name AS category, p.price
FROM public.products AS p
JOIN public.category AS c ON c.id = p.category_id
ORDER BY c.name, p.name;

-- Q6. Count products per category, INCLUDING empty categories ---------
--     LEFT JOIN keeps "Lab Kits" (0 products); COUNT(p.id) ignores NULLs.
SELECT c.id, c.name, COUNT(p.id) AS total_products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q7. Targeted UPDATE of ONE product's image, then verify -------------
--     Before:
SELECT id, name, image FROM public.products WHERE name = 'Ceramic Coffee Mug';

--     Update exactly one row (WHERE on name + category, RETURNING shows what changed):
UPDATE public.products
SET image = 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400&h=400&fit=crop&q=80'
WHERE name = 'Ceramic Coffee Mug'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Bottles & Mugs')
RETURNING id, name, image;

--     Verify: only that row has the new URL
SELECT id, name, image
FROM public.products
WHERE image LIKE '%1514228742587-6b1558fcca3d%';
