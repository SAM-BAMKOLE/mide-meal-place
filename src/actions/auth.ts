"use server";

import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";

export async function signOut() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) {
    await auth.api.signOut({ headers: await headers() });
  }
}

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}