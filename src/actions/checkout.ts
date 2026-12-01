"use server";

import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { initMonnifyPayment } from "@/lib/monnify";

interface CheckoutItem {
  menuItemId: string;
  quantity: number;
  price: number;
}

interface CheckoutData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  notes?: string;
  items: CheckoutItem[];
  totalAmount: number;
}

interface CheckoutResult {
  success?: boolean;
  error?: string;
  paymentUrl?: string;
  orderId?: string;
}

export async function createOrder(data: CheckoutData): Promise<CheckoutResult> {
  try {
    // Get current session
    const session = await auth.api.getSession({ headers: await headers() });
    const userId = session?.user?.id;

    // Create order in database with pending payment status
    const order = await prisma.order.create({
      data: {
        userId,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        customerAddress: data.customerAddress,
        notes: data.notes,
        status: "PENDING_PAYMENT",
        paymentStatus: "PENDING",
        totalAmount: data.totalAmount,
        orderItems: {
          create: data.items.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            priceAtOrder: item.price,
          })),
        },
      },
    });

    // Initialize Monnify payment
    const paymentRef = `MNFY_${order.id}_${Date.now()}`;
    
    const monnifyResult = await initMonnifyPayment({
      amount: data.totalAmount,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      paymentReference: paymentRef,
      paymentDescription: `Order ${order.id} - Mide's Meal Place`,
      redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/order/${order.id}/success`,
    });

    if (!monnifyResult.success) {
      // Update order with failed payment status
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      return { error: monnifyResult.error || "Failed to initiate payment" };
    }

    // Update order with payment reference
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentRef: monnifyResult.paymentRef || paymentRef },
    });

    return {
      success: true,
      paymentUrl: monnifyResult.paymentUrl,
      orderId: order.id,
    };
  } catch (error) {
    console.error("Checkout error:", error);
    return { error: "Failed to create order. Please try again." };
  }
}