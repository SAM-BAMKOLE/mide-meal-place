import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, prismaCode } from "@/lib/api";
import { forbidden, getAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession(request))) return forbidden();

  const { data, error } = await parseBody(request, z.object({ isAvailable: z.boolean() }));
  if (error) return error;

  try {
    const { id } = await params;
    const item = await prisma.menuItem.update({ where: { id }, data: { isAvailable: data.isAvailable } });
    return NextResponse.json(item);
  } catch (error) {
    if (prismaCode(error) === "P2025") {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    console.error("Update availability error:", error);
    return NextResponse.json({ error: "Failed to update availability" }, { status: 500 });
  }
}
