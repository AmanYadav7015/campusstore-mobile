// Category model for CampusStore.
// `id` is a URL-friendly slug because it is used in the /category/[id] route.
export type Category = {
  id: string;
  name: string;
  image: string;
};

// Real photos from Unsplash (free license). Square crop for the grid tiles.
const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=300&h=300&fit=crop&q=80`;

export const categories: Category[] = [
  { id: 'stationery', name: 'Stationery', image: photo('1620275765334-4ed948bb4502') },
  { id: 'snacks', name: 'Late-Night Snacks', image: photo('1528751014936-863e6e7a319c') },
  { id: 'study-gear', name: 'Study Gear', image: photo('1626266061368-46a8f578ddd6') },
  { id: 'bottles', name: 'Bottles & Mugs', image: photo('1625708458528-802ec79b1ed8') },
  { id: 'room-essentials', name: 'Hostel Room', image: photo('1632119289059-793dd347950f') },
  // A real category that intentionally has no products yet.
  // Used to demonstrate the FlatList ListEmptyComponent (Assignment 5).
  { id: 'lab-kits', name: 'Lab Kits', image: photo('1554475900-0a0350e3fc7b') },
];
