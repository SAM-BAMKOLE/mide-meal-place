"use client";

import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";

/** Opens the cart drawer, so <CartDrawer /> must be rendered once in the layout. */
export function CartIcon() {
  const { itemCount, openCart } = useCart();
  const label =
    itemCount === 0
      ? "Open cart, empty"
      : `Open cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="relative size-10 rounded-full"
      onClick={() => openCart()}
      aria-label={label}
    >
      <ShoppingBag className="size-5" aria-hidden="true" />
      {itemCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[0.6875rem] font-semibold tabular-nums text-primary-foreground ring-2 ring-background">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </Button>
  );
}
