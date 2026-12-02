"use client";

import { useEffect } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import { DeliveryDetails } from "@/components/orders/DeliveryDetails";
import { OrderItems } from "@/components/orders/OrderItems";
import { OrderState } from "@/components/orders/OrderState";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { useCart } from "@/hooks/use-cart";
import { useLiveOrder } from "@/hooks/use-live-order";
import { formatOrderNumber, type OrderDetails } from "@/lib/orders";
import { cn } from "@/lib/utils";

const isPaymentSettled = (order: OrderDetails) =>
  order.paymentStatus === "SUCCESS" || order.paymentStatus === "FAILED";

const RECENT_ORDER_MS = 60 * 60 * 1000;

/** Empties the cart once, the first time a new order is seen as paid. */
function useClearCartWhenPaid(order: OrderDetails | null) {
  const { clearCart } = useCart();

  useEffect(() => {
    if (order?.paymentStatus !== "SUCCESS") return;
    // Opening an old receipt must not empty a new cart.
    if (Date.now() - new Date(order.createdAt).getTime() > RECENT_ORDER_MS) return;

    const key = `cart-cleared:${order.id}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "true");
    } catch {
      // Storage is blocked. Clearing the cart is still the right thing to do.
    }
    clearCart();
  }, [order, clearCart]);
}

export function OrderSuccessClient({ orderId }: { orderId: string }) {
  const { order, problem } = useLiveOrder(orderId, isPaymentSettled);
  useClearCartWhenPaid(order);

  if (!order) return <OrderState problem={problem} returnTo={`/order/${orderId}/success`} />;

  const isPaid = order.paymentStatus === "SUCCESS";
  const isFailed = order.paymentStatus === "FAILED";
  const firstName = order.customerName.split(" ")[0];

  const message = isPaid
    ? {
        title: `Thank you, ${firstName}!`,
        text: `Your payment for order ${formatOrderNumber(order.id)} is confirmed.`,
      }
    : isFailed
      ? {
          title: "Payment didn't go through",
          text: "This order hasn't been paid. Your cart is a good place to try again.",
        }
      : {
          title: "Confirming your payment",
          text: "This can take a minute. The page updates by itself, so you don't need to pay again.",
        };

  const Icon = isPaid ? Check : isFailed ? X : LoaderCircle;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div role="status" className="text-center">
        <div
          className={cn(
            "mx-auto flex size-16 items-center justify-center rounded-full",
            isPaid && "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
            isFailed && "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
            !isPaid && !isFailed && "bg-muted text-primary",
          )}
        >
          <Icon className={cn("size-8", !isPaid && !isFailed && "animate-spin")} />
        </div>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">{message.title}</h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">{message.text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {isFailed ? (
            <ButtonLink href="/cart">Back to cart</ButtonLink>
          ) : (
            <ButtonLink href={`/order/${orderId}`}>Track order</ButtonLink>
          )}
          <ButtonLink href="/menu" variant="outline">
            Back to menu
          </ButtonLink>
        </div>
      </div>

      <div className="mt-12 space-y-6">
        <OrderItems order={order} totalLabel={isPaid ? "Total paid" : "Total"} />
        <DeliveryDetails order={order} />
      </div>
    </div>
  );
}
