import type { Category } from '@/types/category';
import type { Product } from '@/types/product';

// Raw rows as they arrive from Supabase: ids are bigints (JSON numbers) and
// price is numeric(10,2). TypeScript types are not runtime checks, so every
// screen converts rows through these two helpers before storing them.
type CategoryRow = { id: number | string; name: string; image: string };
type ProductRow = {
  id: number | string;
  name: string;
  image: string;
  category_id: number | string;
  quantity: string;
  price: number | string;
};

export const CATEGORY_COLUMNS = 'id,name,image';
export const PRODUCT_COLUMNS = 'id,name,image,category_id,quantity,price';

export function toCategory(row: CategoryRow): Category {
  return { id: String(row.id), name: row.name, image: row.image };
}

export function toProduct(row: ProductRow): Product {
  return {
    id: String(row.id),
    name: row.name,
    image: row.image,
    category_id: String(row.category_id),
    quantity: row.quantity,
    price: Number(row.price),
  };
}

// Route ids must look like a database id (digits only). Anything else, e.g.
// /category/abc, is "not found" without sending a request that Postgres would
// reject with "invalid input syntax for type bigint".
export function isDatabaseId(value: string | undefined): value is string {
  return typeof value === 'string' && /^\d+$/.test(value);
}
