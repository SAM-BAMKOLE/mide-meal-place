import { NextRequest, NextResponse } from "next/server";
import { parseBody, prismaCode } from "@/lib/api";
import { forbidden, getAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validation/admin";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  if (!(await getAdminSession(request))) return forbidden();

  const { data, error } = await parseBody(request, categorySchema.partial());
  if (error) return error;

  try {
    const { id } = await params;
    const category = await prisma.category.update({ where: { id }, data });
    return NextResponse.json(category);
  } catch (error) {
    if (prismaCode(error) === "P2025") {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
    console.error("Update category error:", error);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!(await getAdminSession(request))) return forbidden();

  try {
    const { id } = await params;
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    const code = prismaCode(error);
    if (code === "P2025") return NextResponse.json({ error: "Category not found" }, { status: 404 });
    if (code === "P2003" || code === "P2014") {
      return NextResponse.json(
        { error: "This category still has dishes. Move or delete them first." },
        { status: 409 },
      );
    }
    console.error("Delete category error:", error);
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
