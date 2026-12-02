import { StatusBadge } from "@/components/orders/StatusBadge";
import type { OrderDetails } from "@/lib/orders";

export function DeliveryDetails({ order }: { order: OrderDetails }) {
  const rows = [
    { label: "Name", value: order.customerName },
    { label: "Address", value: order.customerAddress },
    { label: "Phone", value: order.customerPhone },
    { label: "Email", value: order.customerEmail },
    { label: "Notes", value: order.notes },
  ];

  return (
    <section className="rounded-2xl border p-6">
      <h2 className="text-lg font-semibold">Delivery details</h2>
      <dl className="mt-4 space-y-4 text-sm">
        {rows.map(
          (row) =>
            row.value && (
              <div key={row.label}>
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="mt-0.5 break-words">{row.value}</dd>
              </div>
            ),
        )}
        <div>
          <dt className="text-muted-foreground">Payment</dt>
          <dd className="mt-1">
            <StatusBadge status={order.paymentStatus} type="payment" />
          </dd>
        </div>
        {order.paymentRef && (
          <div>
            <dt className="text-muted-foreground">Payment reference</dt>
            <dd className="mt-0.5 break-all font-mono text-xs">{order.paymentRef}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
