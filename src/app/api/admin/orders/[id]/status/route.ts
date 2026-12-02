import { NextRequest, NextResponse } from "next/server";
import { parseBody, prismaCode } from "@/lib/api";
import { forbidden, getAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import { orderStatusSchema } from "@/lib/validation/admin";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession(request))) return forbidden();

  // Only known statuses are accepted, so a bad request can't write junk to the order.
  const { data, error } = await parseBody(request, orderStatusSchema);
  if (error) return error;

  try {
    const { id } = await params;
    const order = await prisma.order.update({
      where: { id },
      data: {
        ...(data.status && { status: data.status }),
        ...(data.paymentStatus && { paymentStatus: data.paymentStatus }),
      },
    });
    return NextResponse.json(order);
  } catch (error) {
    if (prismaCode(error) === "P2025") {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    console.error("Order status update error:", error);
    return NextResponse.json({ error: "Failed to update order status" }, { status: 500 });
  }
}
