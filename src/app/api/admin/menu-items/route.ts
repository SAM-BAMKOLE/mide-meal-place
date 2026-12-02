import { NextRequest, NextResponse } from "next/server";
import { parseBody } from "@/lib/api";
import { forbidden, getAdminSession } from "@/lib/auth/admin";
import { serializePrisma } from "@/lib/data/serialize";
import { prisma } from "@/lib/prisma";
import { menuItemSchema } from "@/lib/validation/admin";

export async function GET(request: NextRequest) {
  if (!(await getAdminSession(request))) return forbidden();

  try {
    const items = await prisma.menuItem.findMany({
      orderBy: { displayOrder: "asc" },
      include: { category: { select: { id: true, name: true } } },
    });
    return NextResponse.json({ items: serializePrisma(items) });
  } catch (error) {
    console.error("Fetch menu items error:", error);
    return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await getAdminSession(request))) return forbidden();

  const { data, error } = await parseBody(request, menuItemSchema);
  if (error) return error;

  try {
    const item = await prisma.menuItem.create({
      data: {
        name: data.name,
        description: data.description ?? null,
        price: data.price,
        categoryId: data.categoryId,
        image: data.image ?? null, // the image was never saved before
        isAvailable: data.isAvailable ?? true,
        displayOrder: data.displayOrder ?? 0,
      },
    });
    return NextResponse.json(serializePrisma(item), { status: 201 });
  } catch (error) {
    console.error("Create menu item error:", error);
    return NextResponse.json({ error: "Failed to create item" }, { status: 500 });
  }
}
