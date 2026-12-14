-- =====================================================================
-- CampusStore — Assignment 6: controlled constraint tests
-- Safe to run any number of times. Every test runs inside its own
-- sub-transaction (BEGIN … EXCEPTION … END) and is rolled back, so
-- NO rows are left behind. Results are collected into a temp table.
-- =====================================================================

CREATE TEMP TABLE IF NOT EXISTS constraint_test (test text, outcome text);
TRUNCATE constraint_test;

DO $$
DECLARE
  new_category_id bigint;
BEGIN
  -- 1. Identity: a new category receives a generated id
  BEGIN
    INSERT INTO public.category (name, image)
    VALUES ('__test category__', 'https://example.com/test.png')
    RETURNING id INTO new_category_id;
    RAISE EXCEPTION 'rollback test row';
  EXCEPTION WHEN raise_exception THEN NULL;  -- undo the insert, keep the variable
  END;
  INSERT INTO constraint_test VALUES ('generated id', 'OK: new category got id ' || new_category_id);

  -- 2. NOT NULL: a category without a name is rejected
  BEGIN
    INSERT INTO public.category (name, image) VALUES (NULL, 'https://example.com/x.png');
    INSERT INTO constraint_test VALUES ('null name', 'FAIL: was accepted');
  EXCEPTION WHEN not_null_violation THEN
    INSERT INTO constraint_test VALUES ('null name', 'REJECTED: ' || SQLERRM);
  END;

  -- 3. CHECK: a negative price is rejected
  BEGIN
    INSERT INTO public.category (name, image)
    VALUES ('__test category__', 'https://example.com/test.png')
    RETURNING id INTO new_category_id;
    INSERT INTO public.products (name, category_id, quantity, price, image)
    VALUES ('Negative Pen', new_category_id, '1 pen', -10, 'https://example.com/pen.png');
    INSERT INTO constraint_test VALUES ('negative price', 'FAIL: was accepted');
  EXCEPTION WHEN check_violation THEN
    INSERT INTO constraint_test VALUES ('negative price', 'REJECTED: ' || SQLERRM);
  END;

  -- 4. FOREIGN KEY: a product pointing at a category that does not exist is rejected
  BEGIN
    INSERT INTO public.products (name, category_id, quantity, price, image)
    VALUES ('Orphan Pen', 999999, '1 pen', 10, 'https://example.com/pen.png');
    INSERT INTO constraint_test VALUES ('invalid category_id', 'FAIL: was accepted');
  EXCEPTION WHEN foreign_key_violation THEN
    INSERT INTO constraint_test VALUES ('invalid category_id', 'REJECTED: ' || SQLERRM);
  END;

  -- 5. ON DELETE RESTRICT: a category that still has products cannot be deleted
  BEGIN
    INSERT INTO public.category (name, image)
    VALUES ('__test category__', 'https://example.com/test.png')
    RETURNING id INTO new_category_id;
    INSERT INTO public.products (name, category_id, quantity, price, image)
    VALUES ('Test Pen', new_category_id, '1 pen', 10, 'https://example.com/pen.png');
    DELETE FROM public.category WHERE id = new_category_id;
    INSERT INTO constraint_test VALUES ('delete used category', 'FAIL: was deleted');
  EXCEPTION WHEN foreign_key_violation THEN
    INSERT INTO constraint_test VALUES ('delete used category', 'REJECTED: ' || SQLERRM);
  END;

  -- 6. UNIQUE: two categories cannot share a name
  BEGIN
    INSERT INTO public.category (name, image) VALUES ('__dup__', 'https://example.com/a.png');
    INSERT INTO public.category (name, image) VALUES ('__dup__', 'https://example.com/b.png');
    INSERT INTO constraint_test VALUES ('duplicate name', 'FAIL: was accepted');
  EXCEPTION WHEN unique_violation THEN
    INSERT INTO constraint_test VALUES ('duplicate name', 'REJECTED: ' || SQLERRM);
  END;
END $$;

SELECT * FROM constraint_test;

-- Nothing was left behind:
SELECT count(*) AS leftover_test_rows
FROM public.category
WHERE name IN ('__test category__', '__dup__');
