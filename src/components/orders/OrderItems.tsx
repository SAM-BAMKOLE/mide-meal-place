import { FoodImage } from "@/components/shared/FoodImage";
import { PriceSummary } from "@/components/shared/PriceSummary";
import { getOrderTotals, type OrderDetails } from "@/lib/orders";
import { formatNaira } from "@/lib/utils";

export function OrderItems({ order, totalLabel }: { order: OrderDetails; totalLabel?: string }) {
  const { subtotal, deliveryFee, total } = getOrderTotals(order);

  return (
    <section className="rounded-2xl border p-6">
      <h2 className="text-lg font-semibold">Your items</h2>
      <ul className="mt-2 divide-y">
        {order.orderItems.map((item) => {
          const price = Number(item.priceAtOrder);

          return (
            <li key={item.id} className="flex items-center gap-4 py-4">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                <FoodImage src={item.menuItem?.image} alt="" sizes="56px" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {item.menuItem?.name ?? "Dish no longer on the menu"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.quantity} × {formatNaira(price)}
                </p>
              </div>
              <p className="text-sm font-semibold tabular-nums">
                {formatNaira(price * item.quantity)}
              </p>
            </li>
          );
        })}
      </ul>
      <PriceSummary
        subtotal={subtotal}
        deliveryFee={deliveryFee}
        total={total}
        totalLabel={totalLabel}
        className="border-t pt-4"
      />
    </section>
  );
}
