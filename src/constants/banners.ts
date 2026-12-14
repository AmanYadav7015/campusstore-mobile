// Promo banners for the Home carousel (UI marketing content, NOT catalogue data).
// Each banner links to a category by NAME; Home looks that name up in the
// categories fetched from Supabase, so no database IDs are hard-coded here.
export type Banner = {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  image: string;
  categoryName: string;
};

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=800&h=420&fit=crop&q=80`;

export const banners: Banner[] = [
  {
    id: 'b-exams',
    title: 'Exam Week Kit',
    subtitle: 'Pens, notebooks & calculators',
    emoji: '📚',
    color: '#4338CA',
    image: photo('1517971129774-8a2b38fa128e'),
    categoryName: 'Stationery',
  },
  {
    id: 'b-snacks',
    title: 'Midnight Munchies',
    subtitle: 'Fuel for 2 AM study sessions',
    emoji: '🍿',
    color: '#C2410C',
    image: photo('1761321626747-a2da185beab3'),
    categoryName: 'Late-Night Snacks',
  },
  {
    id: 'b-hostel',
    title: 'Hostel Move-in',
    subtitle: 'Make your room feel like home',
    emoji: '🛏️',
    color: '#0F766E',
    image: photo('1709805619372-40de3f158e83'),
    categoryName: 'Hostel Room',
  },
];
