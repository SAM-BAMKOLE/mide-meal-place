import { NextRequest, NextResponse } from "next/server";
import { parseBody } from "@/lib/api";
import { forbidden, getAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validation/admin";

export async function GET(request: NextRequest) {
  if (!(await getAdminSession(request))) return forbidden();

  try {
    const categories = await prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: { _count: { select: { menuItems: true } } },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Fetch categories error:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await getAdminSession(request))) return forbidden();

  const { data, error } = await parseBody(request, categorySchema);
  if (error) return error;

  try {
    const category = await prisma.category.create({
      data: {
        name: data.name,
        description: data.description ?? null,
        image: data.image ?? null,
        isActive: data.isActive ?? true,
        displayOrder: data.displayOrder ?? 0,
      },
    });
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
