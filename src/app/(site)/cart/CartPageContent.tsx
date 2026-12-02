"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartLine } from "@/components/cart/CartLine";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { PriceSummary } from "@/components/shared/PriceSummary";
import { useCart } from "@/hooks/use-cart";
import { DELIVERY_FEE } from "@/lib/config";
import { formatNaira } from "@/lib/utils";

export function CartPageContent() {
  const { state, itemCount, subtotal, clearCart } = useCart();
  const { items } = state;
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        description="You haven't added any meals yet."
      >
        <ButtonLink href="/menu">Browse the menu</ButtonLink>
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/menu"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Add more dishes
      </Link>

      <PageHeader
        title="Your cart"
        description={`${itemCount} ${itemCount === 1 ? "item" : "items"}`}
      />

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Items in your cart">
          <ul className="divide-y border-y">
            {items.map((item) => (
              <CartLine key={item.menuItemId} item={item} />
            ))}
          </ul>
          <Button
            type="button"
            variant="ghost"
            className="mt-4 text-muted-foreground hover:text-destructive"
            onClick={() => setIsConfirmingClear(true)}
          >
            Clear cart
          </Button>
        </section>

        <aside className="rounded-2xl border p-6 lg:sticky lg:top-24">
          <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
          <PriceSummary subtotal={subtotal} deliveryFee={DELIVERY_FEE} />
          <ButtonLink href="/checkout" className="mt-6 h-12 w-full text-base">
            Checkout
          </ButtonLink>
          <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
            Delivery is a flat {formatNaira(DELIVERY_FEE)} within Lagos. Payments are processed by
            Monnify.
          </p>
        </aside>
      </div>

      {isConfirmingClear && (
        <ConfirmDialog
          title="Clear your cart?"
          description="This removes every item from your cart."
          confirmLabel="Clear cart"
          onConfirm={clearCart}
          onClose={() => setIsConfirmingClear(false)}
        />
      )}
    </div>
  );
}
