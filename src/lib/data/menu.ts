import { prisma } from "@/lib/prisma";
import { cache } from "react";
import { serializePrisma } from "@/lib/data/serialize";
import type { Category, MenuItem, Prisma } from "@prisma/client";

type CategoryWithCount = Prisma.CategoryGetPayload<{
  include: { _count: { select: { menuItems: true } } };
}>;

type MenuItemWithCategory = Prisma.MenuItemGetPayload<{
  include: { category: { select: { id: true; name: true } } };
}>;

export const getCategories = cache(async (): Promise<CategoryWithCount[]> => {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
    include: {
      _count: {
        select: { menuItems: { where: { isAvailable: true } } },
      },
    },
  });
  return categories.map((cat) => serializePrisma(cat)) as CategoryWithCount[];
});

export const getMenuItems = cache(async (categoryId?: string): Promise<MenuItemWithCategory[]> => {
  const items = await prisma.menuItem.findMany({
    where: {
      isAvailable: true,
      ...(categoryId ? { categoryId } : {}),
      category: { isActive: true },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: {
      category: { select: { id: true, name: true } },
    },
  });
  return items.map((item) => serializePrisma(item)) as MenuItemWithCategory[];
});

export const getMenuItemById = cache(async (id: string): Promise<MenuItemWithCategory | null> => {
  const item = await prisma.menuItem.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true } },
    },
  });
  return item ? (serializePrisma(item) as MenuItemWithCategory) : null;
});

export const getMenuWithCategories = cache(async () => {
  const categories = await getCategories();
  const menuItems = await getMenuItems();

  return categories.map((category) => ({
    ...category,
    menuItems: menuItems.filter((item) => item.categoryId === category.id),
  }));
});
