import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { reconcilePendingOrderPayment } from "@/lib/data/order-payment";
import { serializePrisma } from "@/lib/data/serialize";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({ headers: request.headers });

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        orderItems: { include: { menuItem: { select: { id: true, name: true, image: true } } } },
      },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    // Orders placed while signed in belong to that customer (and admins).
    // Guest orders can be opened with their link, since the ID can't be guessed.
    const isAdmin = session?.user.role === "ADMIN";
    const isOwner = !!session && order.userId === session.user.id;
    const isGuestOrder = order.userId === null;

    if (!isAdmin && !isOwner && !isGuestOrder) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Fallback if the Monnify webhook hasn't arrived yet (e.g. local dev without a tunnel).
    const currentOrder = await reconcilePendingOrderPayment(order);

    return NextResponse.json(serializePrisma(currentOrder));
  } catch (error) {
    console.error("Order fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}
