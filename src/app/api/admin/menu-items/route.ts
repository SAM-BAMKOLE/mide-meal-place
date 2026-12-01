"use node";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";
import { serializePrisma } from "@/lib/data/serialize";

async function checkAdmin(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session || session.user.role !== "ADMIN") {
    return null;
  }
  return session;
}

export async function GET(request: NextRequest) {
  const session = await checkAdmin(request);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const items = await prisma.menuItem.findMany({
      orderBy: { displayOrder: "asc" },
      include: { category: { select: { id: true, name: true } } },
    });
    return NextResponse.json({ items: serializePrisma(items) });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await checkAdmin(request);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const body = await request.json();
    const item = await prisma.menuItem.create({
      data: {
        name: body.name,
        description: body.description,
        price: body.price,
        categoryId: body.categoryId,
        isAvailable: body.isAvailable ?? true,
        displayOrder: body.displayOrder ?? 0,
      },
    });
    return NextResponse.json(serializePrisma(item));
  } catch (error) {
    return NextResponse.json({ error: "Failed to create item" }, { status: 500 });
  }
}