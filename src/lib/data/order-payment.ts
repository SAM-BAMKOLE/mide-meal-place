import { sendAdminNewOrderEmail, sendOrderConfirmationEmail } from "@/lib/email";
import { verifyMonnifyPayment } from "@/lib/monnify";
import { prisma, type OrderStatus, type PaymentStatus } from "@/lib/prisma";

export interface ConfirmableOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  notes: string | null;
  status: OrderStatus;
  paymentRef: string | null;
  paymentStatus: PaymentStatus;
  totalAmount: unknown;
  createdAt: Date;
  orderItems: Array<{
    quantity: number;
    priceAtOrder: unknown;
    menuItem: { name: string } | null;
  }>;
}

/**
 * Atomically marks an order as PAID / SUCCESS if the paid amount covers the order total,
 * and sends customer + admin emails exactly once.
 */
export async function confirmOrderPayment(
  order: ConfirmableOrder,
  amountPaid: number | string | undefined,
): Promise<boolean> {
  if (Number(amountPaid) + 0.01 < Number(order.totalAmount)) {
    console.error(`Order ${order.id}: paid ${amountPaid}, expected ${String(order.totalAmount)}`);
    return false;
  }

  // Claim the order in one step so concurrent webhook/poll calls can't double-send emails.
  const claimed = await prisma.order.updateMany({
    where: { id: order.id, paymentStatus: { not: "SUCCESS" } },
    data: { status: "PAID", paymentStatus: "SUCCESS" },
  });

  if (claimed.count === 1) {
    sendOrderConfirmationEmail(order).catch(console.error);
    sendAdminNewOrderEmail(order).catch(console.error);
    console.log(`Order ${order.id} payment confirmed`);
  }

  return true;
}

/**
 * Fallback reconciliation for orders still in PENDING payment status:
 * queries Monnify directly and updates the order if payment is settled.
 */
export async function reconcilePendingOrderPayment<T extends ConfirmableOrder>(order: T): Promise<T> {
  if (order.paymentStatus !== "PENDING" || !order.paymentRef) {
    return order;
  }

  const verification = await verifyMonnifyPayment(order.paymentRef);
  if (!verification.success) {
    return order;
  }

  if (verification.paymentStatus === "SUCCESS") {
    const confirmed = await confirmOrderPayment(order, verification.amount);
    if (confirmed) {
      return {
        ...order,
        status: order.status === "PENDING_PAYMENT" ? ("PAID" as OrderStatus) : order.status,
        paymentStatus: "SUCCESS" as PaymentStatus,
      };
    }
    return order;
  }

  if (verification.paymentStatus === "FAILED") {
    await prisma.order.updateMany({
      where: { id: order.id, paymentStatus: "PENDING" },
      data: { paymentStatus: "FAILED" },
    });
    return {
      ...order,
      paymentStatus: "FAILED" as PaymentStatus,
    };
  }

  return order;
}
