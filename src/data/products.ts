// Product model for CampusStore.
// `categoryId` must match a `Category.id` from categories.ts — that is the
// relationship used by products.filter(...) on the category screen.
// `price` is a plain number; the ₹ symbol is added only in the UI.
export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

// Real photos from Unsplash (free license), cropped square.
const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=400&h=400&fit=crop&q=80`;

export const products: Product[] = [
  // STATIONERY
  { id: 'p-101', categoryId: 'stationery', name: 'Spiral Notebook, A5 Ruled', price: 60, quantity: '200 pages', image: photo('1612367980327-7454a7276aa7') },
  { id: 'p-102', categoryId: 'stationery', name: 'Blue Gel Pens', price: 50, quantity: 'Pack of 5', image: photo('1785063418404-4ca80251f14a') },
  { id: 'p-103', categoryId: 'stationery', name: 'Neon Highlighter Pen', price: 45, quantity: '1 pen', image: photo('1616964666162-31f61986d9aa') },
  { id: 'p-104', categoryId: 'stationery', name: 'Sticky Notes, Yellow', price: 45, quantity: '100 sheets', image: photo('1580934174026-8142803ebb5b') },
  { id: 'p-105', categoryId: 'stationery', name: 'HB Pencils', price: 40, quantity: 'Pack of 10', image: photo('1667687435942-4fdff73a3ed6') },
  { id: 'p-106', categoryId: 'stationery', name: 'Steel Scissors', price: 75, quantity: '1 pair', image: photo('1503792501406-2c40da09e1e2') },
  { id: 'p-107', categoryId: 'stationery', name: 'Pastel File Folders', price: 120, quantity: 'Set of 3', image: photo('1654610285929-a1b63280dd60') },

  // LATE-NIGHT SNACKS
  { id: 'p-201', categoryId: 'snacks', name: 'Instant Noodles Cup', price: 45, quantity: '70 g', image: photo('1766871139471-6d381e37b651') },
  { id: 'p-202', categoryId: 'snacks', name: 'Roasted Peanuts', price: 30, quantity: '150 g', image: photo('1575399872095-9363bf262e64') },
  { id: 'p-203', categoryId: 'snacks', name: 'Granola Energy Bar', price: 40, quantity: '1 bar, 38 g', image: photo('1633360821154-1935fb5671e6') },
  { id: 'p-204', categoryId: 'snacks', name: 'Butter Popcorn', price: 35, quantity: '90 g', image: photo('1578849278619-e73505e9610f') },
  { id: 'p-205', categoryId: 'snacks', name: 'Dark Chocolate Bar', price: 99, quantity: '100 g', image: photo('1623660053975-cf75a8be0908') },
  { id: 'p-206', categoryId: 'snacks', name: 'Choco Chip Cookies', price: 55, quantity: '150 g', image: photo('1598839950984-034f6dc7b495') },
  { id: 'p-207', categoryId: 'snacks', name: 'Instant Coffee', price: 145, quantity: '50 g jar', image: photo('1745892477174-61d2145109ed') },
  { id: 'p-208', categoryId: 'snacks', name: 'Mixed Fruit Juice Box', price: 25, quantity: '200 ml', image: photo('1788374589327-93dc03820451') },

  // STUDY GEAR
  { id: 'p-301', categoryId: 'study-gear', name: 'Scientific Calculator', price: 650, quantity: '1 unit', image: photo('1574607383077-47ddc2dc51c4') },
  { id: 'p-302', categoryId: 'study-gear', name: 'Desk Lamp, Adjustable Arm', price: 499, quantity: '1 unit', image: photo('1519219788971-8d9797e0928e') },
  { id: 'p-303', categoryId: 'study-gear', name: 'Ruler & Protractor Set', price: 80, quantity: '2 pieces', image: photo('1789369136673-1d585b2cfa62') },
  { id: 'p-304', categoryId: 'study-gear', name: 'Wireless Headphones', price: 1299, quantity: '1 unit', image: photo('1618366712010-f4ae9c647dcb') },
  { id: 'p-305', categoryId: 'study-gear', name: 'College Backpack', price: 899, quantity: '25 L', image: photo('1553062407-98eeb64c6a62') },
  { id: 'p-306', categoryId: 'study-gear', name: 'USB Flash Drive', price: 349, quantity: '64 GB', image: photo('1587145820098-23e484e69816') },

  // BOTTLES & MUGS
  { id: 'p-401', categoryId: 'bottles', name: 'Steel Water Bottle', price: 349, quantity: '1 L', image: photo('1625708458528-802ec79b1ed8') },
  { id: 'p-402', categoryId: 'bottles', name: 'Insulated Coffee Flask', price: 425, quantity: '500 ml', image: photo('1616170919057-5946e5f0c9f6') },
  { id: 'p-403', categoryId: 'bottles', name: 'Glass Water Bottle', price: 199, quantity: '750 ml', image: photo('1591704951890-0862b2e98acb') },
  { id: 'p-404', categoryId: 'bottles', name: 'Gym Shaker Bottle', price: 249, quantity: '600 ml', image: photo('1642539088032-41a1fb000bc5') },
  { id: 'p-405', categoryId: 'bottles', name: 'Ceramic Coffee Mug', price: 149, quantity: '350 ml', image: photo('1614767866551-fe60a95d0d19') },
  { id: 'p-406', categoryId: 'bottles', name: 'Travel Tumbler', price: 299, quantity: '450 ml', image: photo('1544003484-3cd181d17917') },

  // HOSTEL ROOM
  { id: 'p-501', categoryId: 'room-essentials', name: 'Extension Board, 4 Sockets', price: 399, quantity: '1.5 m cord', image: photo('1581558775369-0fe7925f0035') },
  { id: 'p-502', categoryId: 'room-essentials', name: 'Wooden Clothes Hangers', price: 180, quantity: 'Pack of 4', image: photo('1519220279207-fddf068f2141') },
  { id: 'p-503', categoryId: 'room-essentials', name: 'Cork Pin-up Board', price: 250, quantity: '45 x 60 cm', image: photo('1570649236495-42fa5fe5c48b') },
  { id: 'p-504', categoryId: 'room-essentials', name: 'Soft Bed Pillow', price: 349, quantity: '1 piece', image: photo('1628746234641-28eb583a51b4') },
  { id: 'p-505', categoryId: 'room-essentials', name: 'Warm Fairy Lights', price: 199, quantity: '5 m', image: photo('1511461744085-90a4d1c66be3') },
  { id: 'p-506', categoryId: 'room-essentials', name: 'Twin-Bell Alarm Clock', price: 279, quantity: '1 unit', image: photo('1698502574196-6df6636782c0') },
  { id: 'p-507', categoryId: 'room-essentials', name: 'Laundry Basket', price: 329, quantity: '40 L', image: photo('1582735689369-4fe89db7114c') },
];

// Products shown in the "Campus bestsellers" row on Home.
export const bestsellerIds = ['p-201', 'p-102', 'p-401', 'p-301', 'p-205', 'p-505', 'p-304'];
