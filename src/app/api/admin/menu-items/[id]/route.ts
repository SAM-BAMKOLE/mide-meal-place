import { NextRequest, NextResponse } from "next/server";
import { parseBody, prismaCode } from "@/lib/api";
import { forbidden, getAdminSession } from "@/lib/auth/admin";
import { serializePrisma } from "@/lib/data/serialize";
import { prisma } from "@/lib/prisma";
import { menuItemSchema } from "@/lib/validation/admin";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  if (!(await getAdminSession(request))) return forbidden();

  const { data, error } = await parseBody(request, menuItemSchema.partial());
  if (error) return error;

  try {
    const { id } = await params;
    const item = await prisma.menuItem.update({ where: { id }, data });
    return NextResponse.json(serializePrisma(item));
  } catch (error) {
    if (prismaCode(error) === "P2025") {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    console.error("Update menu item error:", error);
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!(await getAdminSession(request))) return forbidden();

  try {
    const { id } = await params;
    await prisma.menuItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    const code = prismaCode(error);
    if (code === "P2025") return NextResponse.json({ error: "Item not found" }, { status: 404 });
    if (code === "P2003" || code === "P2014") {
      return NextResponse.json(
        { error: "This dish is part of past orders. Mark it unavailable instead." },
        { status: 409 },
      );
    }
    console.error("Delete menu item error:", error);
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}
