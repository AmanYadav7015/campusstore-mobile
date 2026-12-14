// A product row from Supabase (public.products).
// - id / category_id are bigints in the database → stored as strings in the app
//   (route params are strings, and keys must be strings).
// - category_id replaces the old local `categoryId` and matches the DB column name.
// - price comes back from numeric(10,2); we always convert it with Number().
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string;
  price: number;
};
