"use client"

import { useState } from "react"
import Link from "next/link"
import { ShoppingBag } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { FoodImage } from "@/components/shared/FoodImage"
import { QuantityStepper } from "@/components/shared/QuantityStepper"
import { useCart } from "@/hooks/use-cart"
import { DELIVERY_FEE } from "@/lib/config"
import { cn, formatNaira } from "@/lib/utils"

export function CartDrawer() {
  const {
    state,
    itemCount,
    subtotal,
    removeItem,
    updateQuantity,
    clearCart,
    openCart,
    closeCart,
  } = useCart()
  const { items, isOpen } = state
  const [isConfirmingClear, setIsConfirmingClear] = useState(false)

  const isEmpty = items.length === 0

  function handleOpenChange(open: boolean) {
    if (open) {
      openCart()
    } else {
      setIsConfirmingClear(false)
      closeCart()
    }
  }

  function handleClear() {
    clearCart()
    setIsConfirmingClear(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 data-[side=right]:w-full sm:max-w-md data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle className="text-xl font-semibold tracking-tight">
            Your cart
          </SheetTitle>
          <SheetDescription>
            {isEmpty
              ? "Nothing here yet"
              : `${itemCount} ${itemCount === 1 ? "item" : "items"}`}
          </SheetDescription>
        </SheetHeader>

        {isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <ShoppingBag className="size-7 text-muted-foreground" />
            </div>
            <h3 className="mt-5 text-base font-semibold">Your cart is empty</h3>
            <p className="mt-1 max-w-60 text-sm leading-6 text-muted-foreground">
              Add a meal you like and it will show up here.
            </p>
            <Button
              type="button"
              className="mt-6 h-11 rounded-full px-6"
              onClick={closeCart}
            >
              Browse the menu
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y overflow-y-auto px-6">
              {items.map((item) => (
                <li key={item.menuItemId} className="flex gap-4 py-5">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                    <FoodImage src={item.image} alt="" sizes="80px" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="line-clamp-2 text-sm font-medium">
                        {item.name}
                      </h3>
                      <p className="text-sm font-semibold tabular-nums">
                        {formatNaira(item.price * item.quantity)}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatNaira(item.price)} each
                    </p>

                    <div className="mt-3 flex items-center justify-between">
                      <QuantityStepper
                        itemName={item.name}
                        quantity={item.quantity}
                        onChange={(quantity) =>
                          updateQuantity(item.menuItemId, quantity)
                        }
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
              ))}
            </ul>

            <SheetFooter className="gap-4 border-t px-6 py-5">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="tabular-nums">{formatNaira(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Delivery fee</dt>
                  <dd className="tabular-nums">{formatNaira(DELIVERY_FEE)}</dd>
                </div>
                <div className="flex justify-between border-t pt-3 text-base font-semibold">
                  <dt>Total</dt>
                  <dd className="tabular-nums">
                    {formatNaira(subtotal + DELIVERY_FEE)}
                  </dd>
                </div>
              </dl>

              <Link
                href="/checkout"
                onClick={closeCart}
                className={cn(
                  buttonVariants(),
                  "h-12 w-full rounded-full text-base"
                )}
              >
                Checkout
              </Link>

              {isConfirmingClear ? (
                <div className="flex h-9 items-center justify-center gap-2 text-sm">
                  <span className="text-muted-foreground">
                    Remove all items?
                  </span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleClear}
                  >
                    Yes, clear
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsConfirmingClear(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  className="h-9 text-muted-foreground"
                  onClick={() => setIsConfirmingClear(true)}
                >
                  Clear cart
                </Button>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
