// A category row from Supabase (public.category).
// The database id is a bigint; we store it as a STRING because Expo Router
// params are always strings (/category/[id] → id: "3").
export type Category = {
  id: string;
  name: string;
  image: string;
};
