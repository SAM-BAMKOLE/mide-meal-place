"use client";

import { useState, useEffect } from "react";
import { formatDate, formatNaira } from "@/lib/utils";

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

interface OrderSuccessClientProps {
  orderId: string;
}

export function OrderSuccessClient({ orderId }: OrderSuccessClientProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/orders/${orderId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Order not found");
        return res.json();
      })
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [orderId]);

  if (loading) return <SuccessSkeleton />;
  if (error || !order) return <OrderNotFound />;

  const subtotal = order.orderItems.reduce((sum, item) => sum + Number(item.priceAtOrder) * item.quantity, 0);
  const DELIVERY_FEE = 1000;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="text-center mb-8">
        <div className="mx-auto mb-4 w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold">Order Confirmed!</h1>
        <p className="text-muted-foreground mt-2">
          Thank you for your order. We&apos;ll start preparing it right away.
        </p>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-green-800">Payment Successful</p>
            <p className="text-sm text-green-700">Your payment has been processed securely via Monnify</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        <OrderSummaryCard order={order} subtotal={subtotal} />
        <OrderItemsCard order={order} />
      </div>

      <div className="mt-8 text-center">
        <p className="text-muted-foreground mb-4">
          A confirmation email has been sent to <strong>{order.customerEmail}</strong>
        </p>
        <a href={`/order/${orderId}`} className="inline-flex items-center gap-2 text-primary hover:underline font-medium">
          Track Your Order
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </a>
      </div>
    </div>
  );
}

function OrderSummaryCard({ order, subtotal }: { order: Order; subtotal: number }) {
  const DELIVERY_FEE = 1000;

  return (
    <div className="bg-card border rounded-xl p-6">
      <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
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
          <dt className="text-muted-foreground">Placed On</dt>
          <dd>{formatDate(order.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Delivery Address</dt>
          <dd>{order.customerAddress}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Contact</dt>
          <dd>{order.customerPhone} · {order.customerEmail}</dd>
        </div>
      </dl>

      <div className="mt-6 border-t pt-6 space-y-2">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{formatNaira(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Delivery Fee</span>
          <span>{formatNaira(DELIVERY_FEE)}</span>
        </div>
        <div className="flex justify-between font-semibold text-lg border-t pt-2">
          <span>Total Paid</span>
          <span>{formatNaira(subtotal + DELIVERY_FEE)}</span>
        </div>
      </div>
    </div>
  );
}

function OrderItemsCard({ order }: { order: Order }) {
  return (
    <div className="bg-card border rounded-xl p-6">
      <h2 className="text-lg font-semibold mb-4">Items Ordered</h2>
      <div className="space-y-3">
        {order.orderItems.map((item) => (
          <div key={item.id} className="flex gap-3">
            {item.menuItem?.image ? (
              <img src={item.menuItem.image} alt={item.menuItem.name} className="w-12 h-12 object-cover rounded" />
            ) : (
              <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">🍽️</div>
            )}
            <div className="flex-1">
              <p className="font-medium">{item.menuItem?.name || "Item"}</p>
              <p className="text-sm text-muted-foreground">Qty: {item.quantity} × {formatNaira(Number(item.priceAtOrder))}</p>
            </div>
            <span className="font-semibold">{formatNaira(Number(item.priceAtOrder) * item.quantity)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SuccessSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="text-center mb-8">
        <div className="mx-auto mb-4 w-20 h-20 bg-muted animate-pulse rounded-full" />
        <div className="h-8 w-64 bg-muted animate-pulse rounded mx-auto mb-2" />
        <div className="h-4 w-80 bg-muted animate-pulse rounded mx-auto" />
      </div>
      <div className="grid gap-6">
        <div className="h-64 bg-muted animate-pulse rounded-xl" />
        <div className="h-64 bg-muted animate-pulse rounded-xl" />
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