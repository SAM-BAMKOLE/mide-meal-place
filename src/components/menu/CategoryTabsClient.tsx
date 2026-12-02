"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Category, MenuItem } from "@/types/menu";
import { ALL_CATEGORIES, CategoryTabs } from "./CategoryTabs";
import { MenuItemCard } from "./MenuItemCard";

interface CategoryTabsClientProps {
  categories: Category[];
  initialMenuItems: MenuItem[];
  /** Preselects a category, e.g. from /menu?category=… */
  initialCategoryId?: string;
}

interface MenuSection {
  id: string;
  title: string;
  description?: string | null;
  items: MenuItem[];
}

export function CategoryTabsClient({
  categories,
  initialMenuItems,
  initialCategoryId,
}: CategoryTabsClientProps) {
  const [activeCategoryId, setActiveCategoryId] = useState(() =>
    initialMenuItems.some((item) => item.categoryId === initialCategoryId)
      ? initialCategoryId!
      : ALL_CATEGORIES,
  );
  const [query, setQuery] = useState("");

  const searchTerm = query.trim().toLowerCase();
  const activeCategory = categories.find((category) => category.id === activeCategoryId);

  // Make sure every item carries its category name, even if the query didn't include it.
  const menuItems = initialMenuItems.map((item) => ({
    ...item,
    category: item.category ?? categories.find((category) => category.id === item.categoryId),
  }));

  // Count from the items actually shown, and hide categories with nothing in them.
  const filledCategories = categories
    .map((category) => ({
      ...category,
      _count: { menuItems: menuItems.filter((item) => item.categoryId === category.id).length },
    }))
    .filter((category) => category._count.menuItems > 0);

  const visibleItems = menuItems.filter((item) => {
    const inCategory =
      activeCategoryId === ALL_CATEGORIES || item.categoryId === activeCategoryId;
    const matchesSearch = `${item.name} ${item.description ?? ""}`
      .toLowerCase()
      .includes(searchTerm);

    return inCategory && matchesSearch;
  });

  // "All" without a search reads like a printed menu: one section per category.
  const isGrouped = activeCategoryId === ALL_CATEGORIES && !searchTerm;

  function buildSections(): MenuSection[] {
    if (!isGrouped) {
      return [
        {
          id: activeCategoryId,
          title: searchTerm ? "Search results" : (activeCategory?.name ?? "Menu"),
          description: searchTerm
            ? `${visibleItems.length} ${visibleItems.length === 1 ? "dish" : "dishes"} for “${query.trim()}”`
            : activeCategory?.description,
          items: visibleItems,
        },
      ];
    }

    const grouped = filledCategories.map((category) => ({
      id: category.id,
      title: category.name,
      description: category.description,
      items: visibleItems.filter((item) => item.categoryId === category.id),
    }));
    const others = visibleItems.filter(
      (item) => !categories.some((category) => category.id === item.categoryId),
    );

    return others.length > 0
      ? [...grouped, { id: "others", title: "More dishes", items: others }]
      : grouped;
  }

  function resetFilters() {
    setActiveCategoryId(ALL_CATEGORIES);
    setQuery("");
  }

  return (
    <>
      <CategoryTabs
        categories={filledCategories}
        activeCategoryId={activeCategoryId}
        onCategoryChange={setActiveCategoryId}
        totalCount={menuItems.length}
        trailing={
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search dishes"
              aria-label="Search dishes"
              className="h-10 rounded-full pl-10"
            />
          </div>
        }
      />

      <div id="menu-grid" className="mx-auto mt-10 max-w-7xl scroll-mt-40 space-y-16 px-4 pb-16 sm:px-6 lg:px-8">
        {visibleItems.length === 0 ? (
          <div className="py-20 text-center">
            <h2 className="text-lg font-semibold">No dishes found</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search or category.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-6 h-10 rounded-full px-5"
              onClick={resetFilters}
            >
              Show the full menu
            </Button>
          </div>
        ) : (
          buildSections().map((section) => (
            <section key={section.id} aria-labelledby={`section-${section.id}`}>
              <header className="mb-6">
                <h2 id={`section-${section.id}`} className="text-2xl font-semibold tracking-tight">
                  {section.title}
                </h2>
                {section.description && (
                  <p className="mt-1 text-sm text-muted-foreground">{section.description}</p>
                )}
              </header>
              <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {section.items.map((item) => (
                  <MenuItemCard key={item.id} item={item} showCategory={!isGrouped} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </>
  );
}
