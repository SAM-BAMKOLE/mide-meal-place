/** Order statuses, labels and formatting shared by the storefront, admin and API. */
export const ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "PAID",
  "PREPARING",
  "READY",
  "COMPLETED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PREPARING: "Preparing",
  READY: "Ready for delivery",
  COMPLETED: "Delivered",
  CANCELLED: "Cancelled",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  SUCCESS: "Paid",
  FAILED: "Failed",
};

/** Falls back to readable text for any status not listed above. */
function toWords(value: string) {
  const words = value.replaceAll("_", " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function getStatusLabel(status: string) {
  return ORDER_STATUS_LABELS[status as OrderStatus] ?? toWords(status);
}

export function getPaymentLabel(status: string) {
  return PAYMENT_STATUS_LABELS[status] ?? toWords(status);
}

export function isOrderClosed(status: string) {
  return status === "COMPLETED" || status === "CANCELLED";
}

/** A short number people can read out. The end of an ID varies more than the start. */
export function formatOrderNumber(id: string) {
  return `#${id.slice(-8).toUpperCase()}`;
}

export function formatDateTime(value: string | Date) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(value));
}

export interface OrderDetails {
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

/** Uses the stored total, so old orders stay correct if the delivery fee changes. */
export function getOrderTotals(order: OrderDetails) {
  const subtotal = order.orderItems.reduce(
    (sum, item) => sum + Number(item.priceAtOrder) * item.quantity,
    0,
  );
  const total = Number(order.totalAmount);

  return { subtotal, total, deliveryFee: Math.max(total - subtotal, 0) };
}
