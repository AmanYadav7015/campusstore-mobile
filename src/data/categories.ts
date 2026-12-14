// ⚠️ A9 TEMPORARY MIGRATION DATA — Home now loads categories from Supabase.
// This local copy is only used by the category screen and Explore tab until
// Assignment 10. IDs are aligned with the generated IDs in the database
// (Stationery = 7 … Lab Kits = 12 in my project — the constraint tests used ids 1–6) so navigation from live Home cards works.
import type { Category } from '@/types/category';

export type { Category };

// Real photos from Unsplash (free license). Square crop for the grid tiles.
const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=300&h=300&fit=crop&q=80`;

export const categories: Category[] = [
  { id: '7', name: 'Stationery', image: photo('1620275765334-4ed948bb4502') },
  { id: '8', name: 'Late-Night Snacks', image: photo('1528751014936-863e6e7a319c') },
  { id: '9', name: 'Study Gear', image: photo('1626266061368-46a8f578ddd6') },
  { id: '10', name: 'Bottles & Mugs', image: photo('1625708458528-802ec79b1ed8') },
  { id: '11', name: 'Hostel Room', image: photo('1632119289059-793dd347950f') },
  // A real category that intentionally has no products yet.
  // Used to demonstrate the FlatList ListEmptyComponent (Assignment 5).
  { id: '12', name: 'Lab Kits', image: photo('1554475900-0a0350e3fc7b') },
];
