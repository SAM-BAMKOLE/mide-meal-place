import { NextRequest, NextResponse } from "next/server";
import { forbidden, getAdminSession } from "@/lib/auth/admin";
import { serializePrisma } from "@/lib/data/serialize";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/orders";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  if (!(await getAdminSession(request))) return forbidden();

  try {
    const { searchParams } = new URL(request.url);
    const requestedStatus = searchParams.get("status");
    const status = ORDER_STATUSES.includes(requestedStatus as OrderStatus)
      ? (requestedStatus as OrderStatus)
      : undefined;

    // Invalid numbers fall back to sensible values instead of crashing the query.
    const page = Math.max(Number.parseInt(searchParams.get("page") ?? "", 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(searchParams.get("limit") ?? "", 10) || 50, 1), 100);
    const where = status ? { status } : {};

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: { orderItems: { include: { menuItem: { select: { id: true, name: true } } } } },
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      orders: serializePrisma(orders),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Admin orders fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
