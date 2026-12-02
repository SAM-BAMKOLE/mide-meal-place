import { NextRequest, NextResponse } from "next/server"
import { confirmOrderPayment } from "@/lib/data/order-payment"
import { verifyMonnifyPayment } from "@/lib/monnify"
import { isValidMonnifySignature } from "@/lib/monnify-webhook"
import { prisma } from "@/lib/prisma"

interface MonnifyEventData {
  paymentReference?: string
  transactionReference?: string
  paymentStatus?: string
  amountPaid?: number | string
}

interface MonnifyPayload {
  eventType?: string
  eventData?: MonnifyEventData
  data?: MonnifyEventData // older payload shape
}

// "SUCCESSFUL_TRANSACTION" is what Monnify sends today; "TRANSACTION_COMPLETED" was used before.
const SUCCESS_EVENTS = ["SUCCESSFUL_TRANSACTION", "TRANSACTION_COMPLETED"]

export async function POST(request: NextRequest) {
  try {
    // The signature covers the exact bytes sent, so read the raw text before parsing it.
    const rawBody = await request.text()
    const secret = process.env.MONNIFY_SECRET_KEY
    const isProduction = process.env.NODE_ENV === "production"

    if (isProduction && !secret) {
      console.error(
        "MONNIFY_SECRET_KEY is not set, so webhooks can't be verified"
      )
      return NextResponse.json(
        { error: "Webhook not configured" },
        { status: 500 }
      )
    }

    // Monnify's sandbox doesn't sign webhooks, so only production requires a signature.
    if (
      isProduction &&
      !isValidMonnifySignature(
        rawBody,
        request.headers.get("monnify-signature") ??
          request.headers.get("x-monnify-signature"),
        secret!
      )
    ) {
      console.error("Invalid Monnify webhook signature")
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }

    let payload: MonnifyPayload
    try {
      payload = JSON.parse(rawBody)
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
    }

    // Only successful collections matter here. Everything else is acknowledged and ignored.
    console.log(`Monnify webhook received: ${payload.eventType}`)
    if (!payload.eventType || !SUCCESS_EVENTS.includes(payload.eventType)) {
      return NextResponse.json({ received: true })
    }

    const {
      paymentReference,
      transactionReference,
      paymentStatus,
      amountPaid,
    } = payload.eventData ?? payload.data ?? {}
    if (!paymentReference && !transactionReference) {
      return NextResponse.json(
        { error: "Missing payment reference" },
        { status: 400 }
      )
    }

    const order = await prisma.order.findFirst({
      where: {
        OR: [paymentReference, transactionReference]
          .filter((ref): ref is string => Boolean(ref))
          .map((ref) => ({ paymentRef: ref })),
      },
      include: { orderItems: { include: { menuItem: true } } },
    })

    if (!order) {
      console.error(
        `No order for payment reference ${paymentReference ?? transactionReference}`
      )
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    if (order.paymentStatus === "SUCCESS") {
      return NextResponse.json({ received: true, message: "Already processed" })
    }

    if (paymentStatus !== "PAID" && paymentStatus !== "OVERPAID") {
      console.log(`Order ${order.id}: ignoring payment status ${paymentStatus}`)
      return NextResponse.json({ received: true })
    }

    // Ask Monnify directly as a second check.
    // In production the signature already proves the request came from Monnify, so a failed
    // lookup is logged but doesn't block the order. The unsigned sandbox must pass the lookup.
    const verification = await verifyMonnifyPayment(
      (transactionReference ?? paymentReference)!
    )
    if (!verification.success || verification.paymentStatus !== "SUCCESS") {
      console.error("Payment verification failed:", verification.error)
      if (!isProduction) {
        return NextResponse.json(
          { error: "Could not verify payment" },
          { status: 500 }
        )
      }
    }

    const verifiedAmount =
      verification.success && verification.paymentStatus === "SUCCESS"
        ? (verification.amount ?? amountPaid)
        : amountPaid
    await confirmOrderPayment(order, verifiedAmount)

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Monnify webhook error:", error)
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    )
  }
}
