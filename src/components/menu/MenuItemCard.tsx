"use client"

import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FoodImage } from "@/components/shared/FoodImage"
import { QuantityStepper } from "@/components/shared/QuantityStepper"
import { useCart } from "@/hooks/use-cart"
import { cn, formatNaira } from "@/lib/utils"
import type { MenuItem } from "@/types/menu"

interface MenuItemCardProps {
  item: MenuItem
  variant?: "default" | "compact"
  showCategory?: boolean
}

export function MenuItemCard({
  item,
  variant = "default",
  showCategory = true,
}: MenuItemCardProps) {
  const { state, addItem, updateQuantity, removeItem } = useCart()
  const quantity =
    state.items.find((line) => line.menuItemId === item.id)?.quantity ?? 0
  const price = Number(item.price)
  const isCompact = variant === "compact"

  function handleAdd() {
    addItem({
      id: item.id,
      menuItemId: item.id,
      name: item.name,
      price,
      image: item.image ?? undefined,
    })
  }

  let action: React.ReactNode

  if (!item.isAvailable) {
    action = <span className="text-sm text-muted-foreground">Unavailable</span>
  } else if (quantity > 0) {
    action = (
      <QuantityStepper
        itemName={item.name}
        quantity={quantity}
        onChange={(next) => updateQuantity(item.id, next)}
        onRemove={() => removeItem(item.id)}
      />
    )
  } else {
    action = (
      <Button
        type="button"
        className="h-9 rounded-full px-4"
        onClick={handleAdd}
        aria-label={`Add ${item.name} to cart`}
      >
        <Plus className="size-4" />
        Add
      </Button>
    )
  }

  return (
    <article
      className={cn(
        "group flex h-full",
        isCompact ? "items-center gap-4 rounded-2xl border p-3" : "flex-col"
      )}
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-muted",
          isCompact ? "size-24 rounded-xl" : "aspect-[4/3] rounded-2xl"
        )}
      >
        <FoodImage
          src={item.image}
          alt={item.name}
          sizes={
            isCompact
              ? "96px"
              : "(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          }
          className={cn(
            "transition-transform duration-500",
            item.isAvailable ? "group-hover:scale-105" : "opacity-60 grayscale"
          )}
        />
      </div>

      <div className={cn("flex min-w-0 flex-1 flex-col", !isCompact && "pt-4")}>
        {showCategory && !isCompact && item.category && (
          <p className="mb-1 text-xs font-medium text-muted-foreground">
            {item.category.name}
          </p>
        )}
        <h3 className="line-clamp-2 leading-snug font-semibold">{item.name}</h3>
        {item.description && (
          <p
            className={cn(
              "mt-1 text-sm leading-6 text-muted-foreground",
              isCompact ? "line-clamp-1" : "line-clamp-2"
            )}
          >
            {item.description}
          </p>
        )}

        <div
          className={cn(
            "mt-auto flex items-center justify-between gap-3",
            isCompact ? "min-h-12 pt-2" : "min-h-14 pt-4"
          )}
        >
          <p className="font-semibold tabular-nums">{formatNaira(price)}</p>
          {action}
        </div>
      </div>
    </article>
  )
}
