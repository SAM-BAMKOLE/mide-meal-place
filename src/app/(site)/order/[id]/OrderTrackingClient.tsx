"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { DeliveryDetails } from "@/components/orders/DeliveryDetails";
import { OrderItems } from "@/components/orders/OrderItems";
import { OrderState } from "@/components/orders/OrderState";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { PageHeader } from "@/components/shared/PageHeader";
import { useLiveOrder } from "@/hooks/use-live-order";
import {
  formatDateTime,
  formatOrderNumber,
  getStatusLabel,
  isOrderClosed,
  type OrderDetails,
} from "@/lib/orders";

const isTrackingDone = (order: OrderDetails) => isOrderClosed(order.status);

export function OrderTrackingClient({ orderId }: { orderId: string }) {
  const { order, problem } = useLiveOrder(orderId, isTrackingDone);
  const status = order?.status;
  const previousStatus = useRef(status);

  useEffect(() => {
    if (previousStatus.current && status && previousStatus.current !== status) {
      toast(`Order update: ${getStatusLabel(status)}`);
    }
    previousStatus.current = status;
  }, [status]);

  if (!order) return <OrderState problem={problem} returnTo={`/order/${orderId}`} />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        title={`Order ${formatOrderNumber(order.id)}`}
        description={`Placed ${formatDateTime(order.createdAt)}`}
        action={<StatusBadge status={order.status} />}
      />

      {problem === "unreachable" ? (
        <p role="status" className="mb-6 rounded-xl bg-muted px-4 py-3 text-sm">
          Connection lost. Showing the last update while we reconnect.
        </p>
      ) : (
        !isOrderClosed(order.status) && (
          <p className="mb-6 text-sm text-muted-foreground">This page updates automatically.</p>
        )
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <OrderTimeline status={order.status} />
          <OrderItems order={order} />
        </div>
        <DeliveryDetails order={order} />
      </div>
    </div>
  );
}
