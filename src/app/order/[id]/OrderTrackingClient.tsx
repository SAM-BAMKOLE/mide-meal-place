"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { formatDate, formatNaira } from "@/lib/utils";
import { toast } from "sonner";

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  status: string;
  paymentRef: string | null;
  paymentStatus: string;
  totalAmount: number | string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  orderItems: Array<{
    id: string;
    quantity: number;
    priceAtOrder: number | string;
    menuItem: { id: string; name: string; image: string | null } | null;
  }>;
}

interface OrderTrackingClientProps {
  orderId: string;
}

const POLLING_INTERVAL = 10000; // 10 seconds

export function OrderTrackingClient({ orderId }: OrderTrackingClientProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const previousOrderRef = useRef<Order | null>(null);

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (!res.ok) throw new Error("Order not found");
      const data = await res.json();

      // Detect status changes and notify
      if (previousOrderRef.current && previousOrderRef.current.status !== data.status) {
        toast(`Order status changed to ${data.status.replace("_", " ")}`);
      }
      previousOrderRef.current = data;

      setOrder(data);
      setLoading(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load order");
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();

    pollIntervalRef.current = setInterval(fetchOrder, POLLING_INTERVAL);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [fetchOrder]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
      } else if (pollIntervalRef.current === null) {
        pollIntervalRef.current = setInterval(fetchOrder, POLLING_INTERVAL);
        fetchOrder();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchOrder]);

  if (loading) return <OrderSkeleton />;
  if (error || !order) return <OrderNotFound />;

  const subtotal = order.orderItems.reduce((sum, item) => sum + Number(item.priceAtOrder) * item.quantity, 0);
  const DELIVERY_FEE = 1000;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Order Tracking</h1>
        <p className="text-muted-foreground mt-1">Order #{orderId.slice(0, 8).toUpperCase()}</p>
      </div>

      <OrderStatusTimeline status={order.status} />

      <div className="mt-8 grid gap-6">
        <OrderDetailsCard order={order} />
        <OrderItemsCard order={order} />
      </div>

      {order.status !== "COMPLETED" && order.status !== "CANCELLED" && (
        <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
          <p className="text-sm text-primary">
            Your order is being processed. You'll receive updates via email and SMS.
          </p>
        </div>
      )}
    </div>
  );
}

function OrderStatusTimeline({ status }: { status: string }) {
  const steps = [
    { id: "PENDING_PAYMENT", label: "Payment Pending", description: "Waiting for payment" },
    { id: "PAID", label: "Payment Confirmed", description: "Payment received" },
    { id: "PREPARING", label: "Preparing", description: "Kitchen is cooking your meal" },
    { id: "READY", label: "Ready for Delivery", description: "Order ready for pickup/delivery" },
    { id: "COMPLETED", label: "Completed", description: "Order delivered" },
    { id: "CANCELLED", label: "Cancelled", description: "Order was cancelled" },
  ];

  const currentIndex = steps.findIndex((s) => s.id === status);
  const isCancelled = status === "CANCELLED";

  return (
    <div className="relative">
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-muted" aria-hidden="true" />
      <div className="space-y-6">
        {steps.map((step, index) => {
          const isActive = index <= currentIndex || (isCancelled && index === currentIndex);
          const isCurrent = index === currentIndex && !isCancelled;
          const isCompleted = index < currentIndex;

          return (
            <div key={step.id} className="relative flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center relative z-10">
                <div
                  className={`w-4 h-4 rounded-full border-2 transition-all ${
                    isCompleted
                      ? "bg-primary border-primary"
                      : isActive
                      ? "bg-primary border-primary"
                      : "bg-background border-muted"
                  }`}
                />
                {isCompleted && (
                  <svg className="absolute w-4 h-4 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <div className="flex-1 pt-1">
                <div className="flex items-center gap-2">
                  <h3 className={`font-medium ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                    {step.label}
                  </h3>
                  {isCurrent && (
                    <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                      Current
                    </span>
                  )}
                  {isCancelled && index === currentIndex && (
                    <span className="text-xs px-2 py-0.5 bg-destructive/10 text-destructive rounded-full">
                      Cancelled
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderDetailsCard({ order }: { order: Order }) {
  return (
    <div className="bg-card border rounded-xl p-6">
      <h2 className="text-lg font-semibold mb-4">Order Details</h2>
      <dl className="grid gap-4 sm:grid-cols-2 text-sm">
        <div>
          <dt className="text-muted-foreground">Order ID</dt>
          <dd className="font-mono text-xs">{order.id}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Payment Reference</dt>
          <dd className="font-mono text-xs">{order.paymentRef || "N/A"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Payment Status</dt>
          <dd>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              order.paymentStatus === "SUCCESS" ? "bg-green-100 text-green-800" :
              order.paymentStatus === "FAILED" ? "bg-red-100 text-red-800" :
              "bg-yellow-100 text-yellow-800"
            }`}>
              {order.paymentStatus}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Order Status</dt>
          <dd>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              order.status === "COMPLETED" ? "bg-green-100 text-green-800" :
              order.status === "CANCELLED" ? "bg-red-100 text-red-800" :
              order.status === "READY" ? "bg-blue-100 text-blue-800" :
              "bg-yellow-100 text-yellow-800"
            }`}>
              {order.status.replace("_", " ")}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Placed On</dt>
          <dd>{formatDate(order.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Last Updated</dt>
          <dd>{formatDate(order.updatedAt)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Delivery Address</dt>
          <dd>{order.customerAddress}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Contact</dt>
          <dd>{order.customerPhone} · {order.customerEmail}</dd>
        </div>
        {order.notes && (
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Notes</dt>
            <dd>{order.notes}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

function OrderItemsCard({ order }: { order: Order }) {
  const subtotal = order.orderItems.reduce((sum, item) => sum + Number(item.priceAtOrder) * item.quantity, 0);
  const DELIVERY_FEE = 1000;

  return (
    <div className="bg-card border rounded-xl p-6">
      <h2 className="text-lg font-semibold mb-4">Items</h2>
      <div className="space-y-4">
        {order.orderItems.map((item) => (
          <div key={item.id} className="flex gap-4">
            {item.menuItem?.image ? (
              <img src={item.menuItem.image} alt={item.menuItem.name} className="w-16 h-16 object-cover rounded" />
            ) : (
              <div className="w-16 h-16 bg-muted rounded flex items-center justify-center text-xl">🍽️</div>
            )}
            <div className="flex-1">
              <h3 className="font-medium">{item.menuItem?.name || "Item"}</h3>
              <p className="text-sm text-muted-foreground">Qty: {item.quantity} × {formatNaira(Number(item.priceAtOrder))}</p>
            </div>
            <span className="font-semibold whitespace-nowrap">{formatNaira(Number(item.priceAtOrder) * item.quantity)}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 border-t pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{formatNaira(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Delivery Fee</span>
          <span>{formatNaira(DELIVERY_FEE)}</span>
        </div>
        <div className="flex justify-between font-semibold text-lg border-t pt-2">
          <span>Total</span>
          <span>{formatNaira(subtotal + DELIVERY_FEE)}</span>
        </div>
      </div>
    </div>
  );
}

function OrderSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="h-8 w-64 bg-muted animate-pulse rounded mb-8" />
      <div className="space-y-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex gap-4">
            <div className="w-12 h-12 bg-muted animate-pulse rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
              <div className="h-3 w-1/2 bg-muted animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrderNotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 text-center">
      <h2 className="text-2xl font-semibold mb-2">Order Not Found</h2>
      <p className="text-muted-foreground mb-6">The order you're looking for doesn't exist.</p>
      <a href="/menu" className="text-primary hover:underline">Browse Menu</a>
    </div>
  );
}