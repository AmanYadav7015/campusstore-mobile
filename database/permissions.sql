-- =====================================================================
-- CampusStore — Assignment 8: read-only public catalogue
-- Three separate layers decide what a client request may do:
--   1. Data API exposure  — is the table reachable over /rest/v1 at all?
--      (Dashboard → Settings → Data API: public schema exposed)
--   2. GRANTs (privileges) — which OPERATIONS a role may run
--      (anon/authenticated: SELECT only — no INSERT/UPDATE/DELETE)
--   3. RLS policies        — which ROWS a permitted SELECT can see
--      (all categories; only products with is_available = true)
-- Safe to re-run: REVOKE/GRANT are idempotent and policies are dropped
-- by name before being recreated (no duplicate policies).
-- =====================================================================

-- 1) Privileges: start from nothing, then allow reads only ------------
REVOKE ALL PRIVILEGES ON TABLE public.category, public.products
  FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;

-- 2) RLS stays ON (enabled in schema.sql; repeated here harmlessly) ----
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 3) SELECT-only policies. No INSERT/UPDATE/DELETE policies exist. -----
-- Inspect first:  SELECT * FROM pg_policies WHERE schemaname = 'public';
DROP POLICY IF EXISTS "Anyone can read categories" ON public.category;
CREATE POLICY "Anyone can read categories"
  ON public.category
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Anyone can read available products" ON public.products;
CREATE POLICY "Anyone can read available products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (is_available = true);

-- 4) Verify ------------------------------------------------------------
-- a) RLS is enabled on both tables (expect true, true)
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- b) Policies (expect exactly the two SELECT policies above)
SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category', 'products')
ORDER BY tablename;

-- c) Privileges (expect can_read = true, every write = false)
SELECT role_name, table_name,
  has_table_privilege(role_name, table_name, 'SELECT') AS can_read,
  has_table_privilege(role_name, table_name, 'INSERT') AS can_insert,
  has_table_privilege(role_name, table_name, 'UPDATE') AS can_update,
  has_table_privilege(role_name, table_name, 'DELETE') AS can_delete
FROM (VALUES ('anon'), ('authenticated')) AS r(role_name)
CROSS JOIN (VALUES ('public.category'), ('public.products')) AS t(table_name)
ORDER BY role_name, table_name;
