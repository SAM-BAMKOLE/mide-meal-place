import type { Metadata } from "next";
import { CategoryTabsClient } from "@/components/menu/CategoryTabsClient";
import { PageHeader } from "@/components/shared/PageHeader";
import { getCategories, getMenuItems } from "@/lib/data/menu";
import { toMenuItem } from "@/lib/menu";

export const metadata: Metadata = {
  title: "Menu",
  description: "Browse our Nigerian menu featuring jollof rice, egusi soup, pounded yam and more.",
};

// Always show the current menu and availability.
export const dynamic = "force-dynamic";

interface MenuPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function MenuPage({ searchParams }: MenuPageProps) {
  const [{ category }, categories, menuItems] = await Promise.all([
    searchParams,
    getCategories(),
    getMenuItems(),
  ]);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <PageHeader
          title="Our menu"
          description="Authentic Nigerian dishes, made fresh for your order."
          className="mb-4"
        />
      </div>

      <CategoryTabsClient
        key={category ?? "all"}
        categories={categories}
        initialMenuItems={menuItems.map(toMenuItem)}
        initialCategoryId={category}
      />
    </>
  );
}
