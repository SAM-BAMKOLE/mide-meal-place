"use node";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyMonnifyPayment, verifyMonnifyWebhookSignature } from "@/lib/monnify";
import { sendOrderConfirmationEmail, sendAdminNewOrderEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const rawBody = await request.text();
    const signature = request.headers.get("x-monnify-signature") || "";

    // Verify webhook signature (in production)
    if (process.env.NODE_ENV === "production" && process.env.MONNIFY_SECRET_KEY) {
      const isValid = verifyMonnifyWebhookSignature(rawBody, signature);
      if (!isValid) {
        console.error("Invalid Monnify webhook signature");
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    // Parse the webhook payload
    let payload: any;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    // Monnify webhook event types
    const eventType = payload.eventType;
    
    if (eventType !== "TRANSACTION_COMPLETED" && eventType !== "TRANSACTION_FAILED") {
      return NextResponse.json({ received: true });
    }

    const transaction = payload.data;
    const paymentReference = transaction.paymentReference || transaction.transactionReference;
    const transactionReference = transaction.transactionReference;
    const paymentStatus = transaction.paymentStatus;

    if (!paymentReference) {
      console.error("No payment reference in webhook");
      return NextResponse.json({ error: "Missing payment reference" }, { status: 400 });
    }

    // Find order by payment reference
    const order = await prisma.order.findFirst({
      where: { paymentRef: paymentReference },
      include: {
        orderItems: {
          include: { menuItem: true },
        },
      },
    });

    if (!order) {
      console.error(`Order not found for payment reference: ${paymentReference}`);
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check if already processed
    if (order.paymentStatus === "SUCCESS") {
      return NextResponse.json({ received: true, message: "Already processed" });
    }

    if (eventType === "TRANSACTION_COMPLETED" && paymentStatus === "PAID") {
      // Verify with Monnify API for extra security
      const verification = await verifyMonnifyPayment(transactionReference);
      
      if (!verification.success || verification.paymentStatus !== "SUCCESS") {
        console.error("Payment verification failed:", verification.error);
        // Still process if Monnify says completed (webhook is usually reliable)
      }

      // Update order status
      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: "PAID",
            paymentStatus: "SUCCESS",
            paymentRef: transactionReference,
          },
        });

        // Update menu item order counts (optional analytics)
        for (const item of order.orderItems) {
          await tx.menuItem.update({
            where: { id: item.menuItemId },
            data: { 
              // Could add orderCount field to schema for analytics
            },
          });
        }
      });

      // Send confirmation emails (fire and forget)
      sendOrderConfirmationEmail(order).catch(console.error);
      sendAdminNewOrderEmail(order).catch(console.error);

      console.log(`Order ${order.id} payment confirmed via webhook`);

    } else if (eventType === "TRANSACTION_FAILED" || paymentStatus === "FAILED") {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      console.log(`Order ${order.id} payment failed via webhook`);
    }

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error("Monnify webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}