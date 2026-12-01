/**
 * Shapes the UI needs. Prisma results satisfy these once `price` is converted,
 * because a Decimal cannot be passed from a Server to a Client Component:
 *
 *   const menuItems = rows.map((row) => ({ ...row, price: Number(row.price) }));
 */
export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number | string;
  image: string | null;
  categoryId: string;
  isAvailable: boolean;
  category?: { id: string; name: string } | null;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  _count?: { menuItems: number };
}
