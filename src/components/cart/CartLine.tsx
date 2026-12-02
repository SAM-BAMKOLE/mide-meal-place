"use client";

import { Button } from "@/components/ui/button";
import { FoodImage } from "@/components/shared/FoodImage";
import { QuantityStepper } from "@/components/shared/QuantityStepper";
import { useCart, type CartItem } from "@/hooks/use-cart";
import { formatNaira } from "@/lib/utils";

/** One row of the cart, used by both the drawer and the cart page. */
export function CartLine({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem } = useCart();
  const price = Number(item.price);

  return (
    <li className="flex gap-4 py-5">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
        <FoodImage src={item.image} alt="" sizes="80px" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-sm font-medium">{item.name}</h3>
          <p className="text-sm font-semibold tabular-nums">{formatNaira(price * item.quantity)}</p>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{formatNaira(price)} each</p>

        <div className="mt-3 flex items-center justify-between">
          <QuantityStepper
            itemName={item.name}
            quantity={item.quantity}
            onChange={(quantity) => updateQuantity(item.menuItemId, quantity)}
            onRemove={() => removeItem(item.menuItemId)}
          />
          {item.quantity > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => removeItem(item.menuItemId)}
              aria-label={`Remove all ${item.name}`}
            >
              Remove
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
