import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

/** Returns the admin's session, or null for everyone else. */
export async function getAdminSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.role === "ADMIN" ? session : null;
}

export const forbidden = () => NextResponse.json({ error: "Unauthorized" }, { status: 403 });
