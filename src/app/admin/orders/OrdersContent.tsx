"use client";

import { useState } from "react";
import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { NativeSelect } from "@/components/shared/NativeSelect";
import { PageHeader } from "@/components/shared/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useOrders } from "@/hooks/use-orders";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, formatDateTime, formatOrderNumber } from "@/lib/orders";
import { formatNaira } from "@/lib/utils";

const statusOptions = ORDER_STATUSES.map((status) => ({
  value: status,
  label: ORDER_STATUS_LABELS[status],
}));
const filterOptions = [{ value: "", label: "All orders" }, ...statusOptions];

export function AdminOrdersContent() {
  const { orders, loading, statusFilter, setStatusFilter, updateOrderStatus } = useOrders();
  const [pendingCancel, setPendingCancel] = useState<string | null>(null);

  async function changeStatus(orderId: string, status: string) {
    try {
      await updateOrderStatus(orderId, status);
      toast.success(`Order marked as ${ORDER_STATUS_LABELS[status as keyof typeof ORDER_STATUS_LABELS] ?? status}`);
    } catch {
      toast.error("Couldn't update the order. Please try again.");
    }
  }

  function handleStatusSelect(orderId: string, status: string) {
    if (status === "CANCELLED") setPendingCancel(orderId);
    else void changeStatus(orderId, status);
  }

  return (
    <>
      <PageHeader
        compact
        title="Orders"
        description="Follow orders from payment to delivery."
        action={
          <div className="w-full sm:w-52">
            <NativeSelect
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              options={filterOptions}
            />
          </div>
        }
      />

      {loading ? (
        <div className="h-80 animate-pulse rounded-2xl bg-muted" aria-busy="true" />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No orders found"
          description={statusFilter ? "No orders have this status." : "Orders will appear here as customers place them."}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="pr-5">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="pl-5">
                    <Link
                      href={`/order/${order.id}`}
                      className="font-mono text-xs font-medium hover:text-primary hover:underline"
                    >
                      {formatOrderNumber(order.id)}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">{formatDateTime(order.createdAt)}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{order.customerName}</p>
                    <a
                      href={`tel:${order.customerPhone}`}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      {order.customerPhone}
                    </a>
                  </TableCell>
                  <TableCell className="max-w-56">
                    <p className="line-clamp-2 whitespace-normal text-sm text-muted-foreground">
                      {order.orderItems
                        ?.map((item) => `${item.quantity} × ${item.menuItem?.name ?? "Dish"}`)
                        .join(", ")}
                    </p>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatNaira(Number(order.totalAmount))}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.paymentStatus} type="payment" />
                  </TableCell>
                  <TableCell className="pr-5">
                    <NativeSelect
                      aria-label={`Status of order ${formatOrderNumber(order.id)}`}
                      value={order.status}
                      onChange={(event) => handleStatusSelect(order.id, event.target.value)}
                      options={statusOptions}
                      className="h-9 w-44"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="border-t px-5 py-3 text-sm text-muted-foreground">
            Showing {orders.length} {orders.length === 1 ? "order" : "orders"}
          </p>
        </div>
      )}

      {pendingCancel && (
        <ConfirmDialog
          title="Cancel this order?"
          description="The customer will see it as cancelled. If they've already paid, remember to refund them."
          confirmLabel="Cancel order"
          onConfirm={() => changeStatus(pendingCancel, "CANCELLED")}
          onClose={() => setPendingCancel(null)}
        />
      )}
    </>
  );
}
