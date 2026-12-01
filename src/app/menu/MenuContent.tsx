import { getCategories, getMenuItems } from "@/lib/data/menu";
import { CategoryTabsClient } from "@/components/menu/CategoryTabsClient";
import { MenuItemCard } from "@/components/menu/MenuItemCard";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Suspense } from "react";

export async function MenuContent() {
  const [categories, menuItems] = await Promise.all([getCategories(), getMenuItems()]);

  return (
    <>
      <section className="bg-primary text-primary-foreground py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">Our Menu</h1>
          <p className="mt-2 text-primary-foreground/80">
            Discover authentic Nigerian flavors made with love
          </p>
        </div>
      </section>

      <section className="py-8 lg:py-12" aria-labelledby="menu-heading">
        <div className="mx-auto max-w-7xl px-4">
          <Suspense fallback={<CategoryTabsSkeleton />}>
            <CategoryTabsClient categories={categories} initialMenuItems={menuItems} />
          </Suspense>
          
          <MenuGrid initialMenuItems={menuItems} />
        </div>
      </section>

      <CartDrawer />
    </>
  );
}

function MenuGrid({ 
  initialMenuItems 
}: { 
  initialMenuItems: Awaited<ReturnType<typeof getMenuItems>>;
}) {
  return (
    <div id="menu-grid" className="mt-6">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {initialMenuItems.map((item) => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </div>
      
      {initialMenuItems.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">No menu items available at the moment.</p>
        </div>
      )}
    </div>
  );
}

function CategoryTabsSkeleton() {
  return (
    <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-sm border-b">
      <div className="mx-auto max-w-7xl px-4 py-3">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-10 w-24 bg-muted animate-pulse rounded whitespace-nowrap" />
          ))}
        </div>
      </div>
    </div>
  );
}